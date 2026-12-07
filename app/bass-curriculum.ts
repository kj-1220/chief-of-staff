import curriculum from './bass-curriculum.json';
export const revised = curriculum;
export const assessment = curriculum.assessment;
export const routines = curriculum.blocks;
export const periods = [
  ...routines.map((b) => ({
    id: b.id,
    title: b.title,
    start: b.start,
    end: b.end,
  })),
  {
    id: assessment.id,
    title: 'Final assessment',
    start: assessment.start,
    end: assessment.end,
  },
];
export const segments = [
  'Warm-up',
  'Fingerstyle',
  'Pick',
  'Slap',
  'Musicianship',
  'Musical application',
  'Breaks',
];
export const minutes = [5, 12, 12, 10, 8, 8, 5];
export const routineIndex = (date: string) =>
  periods.findIndex((p) => date >= p.start && date <= p.end);
export const revisedTaskId = (block: string, step: number) =>
  `v2:${block}:${step}`;
export const revisedTaskIds = (block: string) =>
  segments.map((_, i) => revisedTaskId(block, i));
export type Pattern = {
  id?: string;
  level?: string;
  notation: string;
  demo_bpm?: number;
  audio: string;
  bars: {
    subdivision: number;
    events: {
      string: string | null;
      fret: number | null;
      action: string | null;
      kind: string;
    }[];
  }[];
};
export function tabText(p: Pattern) {
  return p.bars
    .map((bar, i) => {
      const slot = (v: unknown) => String(v ?? '').padStart(3, ' ');
      const sub = bar.subdivision;
      const counts = bar.events
        .map((_, j) =>
          slot(
            j % sub === 0
              ? Math.floor(j / sub) + 1
              : sub === 2
                ? '&'
                : sub === 4
                  ? ['', 'e', '&', 'a'][j % 4]
                  : j % sub === 1
                    ? '&'
                    : '+',
          ),
        )
        .join(' ');
      const strings = ['G', 'D', 'A', 'E'].map(
        (s) =>
          s +
          ' | ' +
          bar.events
            .map((e) =>
              slot(
                e.string === s && e.kind === 'note'
                  ? e.fret
                  : e.string === s && e.kind === 'ghost'
                    ? 'x'
                    : '–',
              ),
            )
            .join(' '),
      );
      const marks = bar.events
        .map((e) =>
          slot(
            e.kind === 'rest'
              ? 'r'
              : e.kind === 'ghost'
                ? 'x'
                : e.kind === 'sustain'
                  ? '~'
                  : e.action || '',
          ),
        )
        .join(' ');
      return [
        `Bar ${i + 1} · ${sub === 1 ? 'Quarter' : sub === 2 ? 'Eighth' : sub === 4 ? 'Sixteenth' : sub + ' subdivisions'} notes`,
        '    ' + counts,
        ...strings,
        '    ' + marks,
      ].join('\n');
    })
    .join('\n\n');
}
