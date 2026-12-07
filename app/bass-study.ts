import data from './bass-study-data.json';
import type { BassProgress } from './bass-progress';
export const study = data;
export const tracks = [
  'Fretboard',
  'Fingerstyle',
  'Pick',
  'Slap',
  'Theory',
] as const;
export type StudyTrack = (typeof tracks)[number];
export const studyPeriods = [...data.blocks, data.finalWeek];
export const studyDates = new Set(studyPeriods.flatMap((b) => b.dates));
export function studyTaskId(date: string, track: StudyTrack) {
  const b = studyPeriods.find((p) => p.dates.includes(date));
  return `v3:${b?.id}:${track}`;
}
export function completedMap(p: BassProgress) {
  const out: Record<string, boolean> = {};
  for (const [date, s] of Object.entries(p.sessions)) {
    if (!studyDates.has(date)) continue;
    for (const t of tracks)
      out[date + '|' + t] =
        s.status === 'completed' ||
        (s.status !== 'planned' && !!s.tasks?.[studyTaskId(date, t)]?.done);
  }
  return out;
}
export function tempoMap(p: BassProgress) {
  const out: Record<string, number> = {};
  for (const date of studyDates)
    for (const t of tracks) {
      const v = p.tempos?.[studyTaskId(date, t)];
      if (typeof v === 'number') out[date + '|' + t] = v;
    }
  return out;
}
export function completeStudy(
  p: BassProgress,
  date: string,
  track: StudyTrack,
  value: boolean,
): BassProgress {
  if (!studyDates.has(date) || !tracks.includes(track)) return p;
  const old = p.sessions[date] || {},
    tasks = { ...old.tasks };
  for (const t of tracks) {
    const id = studyTaskId(date, t);
    tasks[id] = {
      ...tasks[id],
      done:
        t === track
          ? value
          : old.status === 'completed' ||
            (old.status !== 'planned' && !!tasks[id]?.done),
    };
  }
  return {
    ...p,
    sessions: {
      ...p.sessions,
      [date]: {
        ...old,
        tasks,
        status: tracks.every((t) => tasks[studyTaskId(date, t)].done)
          ? 'completed'
          : 'in_progress',
      },
    },
  };
}
export function studyTempo(
  p: BassProgress,
  date: string,
  track: StudyTrack,
  value: number,
): BassProgress {
  if (
    !studyDates.has(date) ||
    !tracks.includes(track) ||
    !Number.isFinite(value)
  )
    return p;
  return {
    ...p,
    tempos: {
      ...p.tempos,
      [studyTaskId(date, track)]: Math.max(30, Math.min(250, value)),
    },
  };
}
