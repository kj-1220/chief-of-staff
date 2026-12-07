'use client';
import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { fmt, type Activity } from './data';
import { localDate } from './bass-data';
import {
  epoch,
  seconds,
  clock,
  sessionSeconds,
  stopTimer,
  toggleTaskTimer,
  changeSessionStatus,
  type BassProgress,
  type TaskLog,
} from './bass-progress';
import {
  revised,
  routines,
  periods,
  assessment,
  segments,
  minutes,
  routineIndex,
  revisedTaskId,
  revisedTaskIds,
  tabText,
  type Pattern,
} from './bass-curriculum';
function AudioExample({ path }: { path: string }) {
  return <audio controls preload="none" src={'/bass-v2/' + path} />;
}
function Example({ pattern, title }: { pattern: Pattern; title: string }) {
  return (
    <div className="pattern">
      <header>
        <strong>{title}</strong>
        <small>{pattern.id || 'Original groove'}</small>
      </header>
      <pre>{tabText(pattern)}</pre>
      <AudioExample path={pattern.audio} />
      <p className="note">
        Synthetic pitch and rhythm reference
        {pattern.demo_bpm ? ' · ' + pattern.demo_bpm + ' BPM' : ''}; not a
        physical technique demonstration. r = rest · x = ghost · ~ = sustain · T
        = thumb · P = pop.
      </p>
    </div>
  );
}
function Metronome({ bpm, sub }: { bpm: number; sub: number }) {
  const [running, setRunning] = useState(false),
    [beat, setBeat] = useState(0),
    ctx = useRef<AudioContext | null>(null),
    timer = useRef<ReturnType<typeof setInterval> | null>(null);
  function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    const c = ctx.current;
    ctx.current = null;
    if (c) void c.close();
  }
  useEffect(() => () => stop(), []);
  useEffect(() => {
    stop();
    setRunning(false);
    setBeat(0);
  }, [bpm, sub]);
  async function start() {
    if (ctx.current) return;
    try {
      const c = new AudioContext();
      ctx.current = c;
      await c.resume();
      if (ctx.current !== c) return;
      let next = c.currentTime + 0.04,
        n = 0;
      setRunning(true);
      timer.current = setInterval(() => {
        if (next < c.currentTime - 0.1) next = c.currentTime + 0.04;
        while (next < c.currentTime + 0.1) {
          const o = c.createOscillator(),
            g = c.createGain();
          o.frequency.value = n % (4 * sub) === 0 ? 1400 : 850;
          g.gain.setValueAtTime(0.1, next);
          g.gain.exponentialRampToValueAtTime(0.001, next + 0.045);
          o.connect(g);
          g.connect(c.destination);
          o.start(next);
          o.stop(next + 0.05);
          setBeat((Math.floor(n / sub) % 4) + 1);
          n++;
          next += 60 / bpm / sub;
        }
      }, 25);
    } catch {
      stop();
      setRunning(false);
    }
  }
  return (
    <>
      <button
        onClick={() => {
          if (running) {
            stop();
            setRunning(false);
          } else void start();
        }}
      >
        {running ? 'Stop metronome' : 'Start metronome'}
      </button>
      {running && <small>Beat {beat}</small>}
    </>
  );
}
export default function Bass({
  progress,
  setProgress,
  initialDate,
  ready,
}: {
  progress: BassProgress;
  setProgress: Dispatch<SetStateAction<BassProgress>>;
  activities: Activity[];
  initialDate: string;
  ready: boolean;
}) {
  const [date, setDate] = useState(
      routineIndex(initialDate) >= 0 ? initialDate : periods[0].start,
    ),
    [view, setView] = useState('Practice'),
    [step, setStep] = useState(1),
    [now, setNow] = useState(0),
    [sub, setSubdivision] = useState(1);
  useEffect(() => {
    if (!progress.timer) return;
    setNow(epoch());
    const t = setInterval(() => setNow(epoch()), 250);
    return () => clearInterval(t);
  }, [progress.timer]);
  const blockIndex = routineIndex(date),
    period = periods[blockIndex],
    block = routines[blockIndex],
    id = revisedTaskId(period.id, step),
    log = progress.sessions[date] || {},
    task = log.tasks?.[id] || {},
    bpm = task.working ?? progress.tempos?.[id] ?? 60;
  const elapsed = seconds(progress, date, id, now),
    active = progress.timer?.date === date && progress.timer.task === id,
    ids = revisedTaskIds(period.id),
    done = ids.filter((k) => log.tasks?.[k]?.done).length;
  function updateTask(changes: Partial<TaskLog>) {
    setProgress((p) => {
      const l = p.sessions[date] || {};
      return {
        ...p,
        sessions: {
          ...p.sessions,
          [date]: {
            ...l,
            status: l.status === 'completed' ? 'completed' : 'in_progress',
            tasks: { ...l.tasks, [id]: { ...l.tasks?.[id], ...changes } },
          },
        },
      };
    });
  }
  function jump(d: string) {
    if (routineIndex(d) < 0) return;
    setProgress((p) => stopTimer(p));
    setDate(d);
    setStep(1);
    setView('Practice');
  }
  function selectStep(i: number) {
    setProgress((p) => stopTimer(p));
    setStep(i);
    setSubdivision(1);
  }
  function changeView(v: string) {
    setProgress((p) => stopTimer(p));
    setView(v);
  }
  function saveTempo(n: number) {
    setProgress((p) => {
      const l = p.sessions[date] || {};
      return {
        ...p,
        tempos: { ...p.tempos, [id]: n },
        sessions: {
          ...p.sessions,
          [date]: {
            ...l,
            tasks: { ...l.tasks, [id]: { ...l.tasks?.[id], working: n } },
          },
        },
      };
    });
  }
  function complete(v: boolean) {
    setProgress((p) => {
      const l = p.sessions[date] || {},
        tasks = { ...l.tasks, [id]: { ...l.tasks?.[id], done: v } };
      const next = {
        ...p,
        sessions: {
          ...p.sessions,
          [date]: {
            ...l,
            tasks,
            status: (ids.every((k) => tasks[k]?.done)
              ? 'completed'
              : 'in_progress') as 'completed' | 'in_progress',
          },
        },
      };
      return next.timer?.date === date && next.timer.task === id
        ? stopTimer(next)
        : next;
    });
  }
  if (!ready)
    return (
      <section className="panel bass-v2">
        <p>Loading practice history…</p>
      </section>
    );
  const t = block && step >= 1 && step <= 3 ? block.tracks[step - 1] : null;
  return (
    <section className="panel bass-v2">
      <div className="newtabs">
        {['Practice', 'Curriculum', 'Exercise Library', 'Progress'].map((v) => (
          <button
            key={v}
            className={view === v ? 'on' : ''}
            aria-pressed={view === v}
            onClick={() => changeView(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="inner">
        {view === 'Curriculum' ? (
          <>
            <h2>Training blocks</h2>
            <p className="note">Select a routine to open its lessons.</p>
            <div className="block-list">
              {periods.map((p) => (
                <button
                  key={p.id}
                  className="block-row"
                  onClick={() => jump(p.start)}
                >
                  <span>
                    <strong>
                      {p.id} — {p.title}
                    </strong>
                    <br />
                    <small>
                      {fmt(p.start)} – {fmt(p.end)}
                    </small>
                  </span>
                  <small>60 min / day ›</small>
                </button>
              ))}
            </div>
          </>
        ) : view === 'Exercise Library' ? (
          <>
            <h2>Exercise library</h2>
            {routines.map((b) => (
              <details className="lesson" key={b.id}>
                <summary>
                  <strong>
                    {b.id} — {b.title}
                  </strong>
                </summary>
                {b.tracks.map((t) => (
                  <div key={t.track}>
                    <h3>{t.track}</h3>
                    <p>{t.instruction}</p>
                    {t.patterns.map((p) => (
                      <Example
                        key={p.id}
                        pattern={p}
                        title={
                          p.level === 'base'
                            ? 'Base pattern'
                            : 'Conditional variation'
                        }
                      />
                    ))}
                    <p>{t.correction}</p>
                    <a href={t.resource} target="_blank" rel="noreferrer">
                      Free supporting lesson ↗
                    </a>
                  </div>
                ))}
              </details>
            ))}
            <h3>Supporting resources</h3>
            {Object.entries(revised.sources).map(([k, u]) => (
              <p key={k}>
                <a href={u} target="_blank" rel="noreferrer">
                  {k}
                </a>
              </p>
            ))}
          </>
        ) : view === 'Progress' ? (
          <>
            <h2>Practice history</h2>
            <p className="note">
              Actual time is separate from completed assignments. Earlier
              curriculum records remain stored.
            </p>
            {Object.entries(progress.sessions)
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([d, l]) => (
                <details key={d} className="lesson">
                  <summary>
                    {fmt(d)} · {l.status || 'planned'}
                  </summary>
                  {Object.entries(l.tasks || {}).map(([k, v]) => (
                    <div key={k} className="progress-row">
                      <span>
                        {k.startsWith('v2:')
                          ? segments[Number(k.split(':').at(-1))]
                          : `Legacy · ${k}`}
                      </span>
                      <span>
                        {v.done ? 'Complete · ' : ''}
                        {v.working ?? '—'} BPM ·{' '}
                        {clock(seconds(progress, d, k, now))} ·{' '}
                        {v.cleanTakes ?? 0} clean takes
                      </span>
                      {v.notes && <span>{v.notes}</span>}
                    </div>
                  ))}
                  {l.notes && <p>{l.notes}</p>}
                </details>
              ))}
            {!Object.keys(progress.sessions).length && (
              <p className="note">No practice entries yet.</p>
            )}
          </>
        ) : (
          <>
            <div className="topline">
              <div>
                <h2>{period.title}</h2>
                <p className="muted">
                  {fmt(period.start)} – {fmt(period.end)} · 60 minutes daily
                </p>
              </div>
              <div className="bass-actions">
                <select
                  aria-label="Training block"
                  value={blockIndex}
                  onChange={(e) => jump(periods[+e.target.value].start)}
                >
                  {periods.map((p, i) => (
                    <option key={p.id} value={i}>
                      {p.id} · {fmt(p.start)} – {fmt(p.end)}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Practice date"
                  type="date"
                  min={periods[0].start}
                  max={periods.at(-1)!.end}
                  value={date}
                  onChange={(e) => jump(e.target.value)}
                />
                <button
                  className="secondary"
                  onClick={() =>
                    jump(
                      routineIndex(localDate()) >= 0
                        ? localDate()
                        : periods[0].start,
                    )
                  }
                >
                  Today
                </button>
              </div>
            </div>
            <div className="session-nav">
              {segments.map((n, i) => (
                <button
                  key={n}
                  className={step === i ? 'on' : ''}
                  onClick={() => selectStep(i)}
                >
                  {log.tasks?.[ids[i]]?.done ? '✓ ' : ''}
                  {n}
                  <small>{minutes[i]} min</small>
                </button>
              ))}
            </div>
            <div className="lesson">
              <div className="topline">
                <h2>{segments[step]}</h2>
                <span className="pilltext">{minutes[step]} minutes</span>
              </div>
              {!block ? (
                <>
                  <p>{assessment.routine[step].task}</p>
                  {step >= 1 &&
                    step <= 3 &&
                    routines[0].tracks[step - 1].patterns.map((p) => (
                      <Example
                        key={p.id}
                        pattern={p}
                        title="December baseline"
                      />
                    ))}
                  {step === 5 && (
                    <>
                      <Example
                        pattern={routines[0].application}
                        title="December groove"
                      />
                      <Example
                        pattern={routines[9].application}
                        title="Final block groove"
                      />
                    </>
                  )}
                  <p className="call">{assessment.criteria}</p>
                </>
              ) : t ? (
                <>
                  <p>{t.instruction}</p>
                  <h3>How to practice</h3>
                  <p>{t.practice}</p>
                  <p className="muted">{t.starting_bpm}</p>
                  {t.patterns.map((p) => (
                    <Example
                      key={p.id}
                      pattern={p}
                      title={
                        p.level === 'base'
                          ? 'Base pattern'
                          : 'Variation — after passing the base'
                      }
                    />
                  ))}
                  <h3>Correction</h3>
                  <p>{t.correction}</p>
                  <h3>Advancement</h3>
                  <p className="call">{t.pass}</p>
                  <a href={t.resource} target="_blank" rel="noreferrer">
                    Free supporting lesson ↗
                  </a>
                </>
              ) : step === 0 ? (
                <>
                  <p>{block.warmup.instructions}</p>
                  <div className="pattern">
                    <pre>{block.warmup.pattern}</pre>
                  </div>
                </>
              ) : step === 4 ? (
                <>
                  <h3>{block.musicianship.topic}</h3>
                  <p>{block.musicianship.exercise}</p>
                  <p>{block.musicianship.ear_task}</p>
                  <AudioExample path={block.musicianship.ear_audio} />
                  <details className="pattern">
                    <summary>Reveal answer</summary>
                    <pre>{block.musicianship.answer}</pre>
                  </details>
                  {block.musicianship.resources.map((u) => (
                    <p key={u}>
                      <a href={u} target="_blank" rel="noreferrer">
                        {u} ↗
                      </a>
                    </p>
                  ))}
                </>
              ) : step === 5 ? (
                <>
                  <p>
                    <strong>{block.application.chords}</strong>
                  </p>
                  <p>{block.application.purpose}</p>
                  <p>{block.application.instructions}</p>
                  <Example
                    pattern={block.application}
                    title="Original musical application"
                  />
                </>
              ) : (
                <p>
                  Five minutes of breaks distributed throughout the session.
                </p>
              )}
              <div className="tools">
                <label>
                  <input
                    type="checkbox"
                    checked={!!task.done}
                    onChange={(e) => complete(e.target.checked)}
                  />{' '}
                  Complete
                </label>
                <button
                  className="run"
                  onClick={() =>
                    setProgress((p) => toggleTaskTimer(p, date, id))
                  }
                >
                  {active
                    ? 'Pause timer'
                    : elapsed
                      ? 'Resume timer'
                      : 'Start timer'}
                </button>
                <span>
                  {clock(elapsed)} / {minutes[step]}:00
                </span>
                {step !== 6 && (
                  <>
                    <label>
                      Practice BPM{' '}
                      <input
                        type="number"
                        min="30"
                        max="250"
                        key={date + id}
                        defaultValue={bpm}
                        onBlur={(e) => {
                          const input = e.currentTarget;
                          const value = input.valueAsNumber;
                          const next = Number.isFinite(value)
                            ? Math.max(30, Math.min(250, value))
                            : bpm;
                          input.value = String(next);
                          if (next !== bpm) saveTempo(next);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur();
                        }}
                      />
                    </label>
                    <label>
                      Click subdivision
                      <select
                        value={sub}
                        onChange={(e) => setSubdivision(+e.target.value)}
                      >
                        <option value={1}>Quarter</option>
                        <option value={2}>Eighth</option>
                        <option value={4}>Sixteenth</option>
                      </select>
                    </label>
                    <Metronome key={date + ':' + step} bpm={bpm} sub={sub} />
                  </>
                )}
                {step >= 1 && step <= 3 && (
                  <label>
                    Clean takes{' '}
                    <input
                      type="number"
                      min="0"
                      max="3"
                      value={task.cleanTakes ?? 0}
                      onChange={(e) =>
                        updateTask({
                          cleanTakes: Math.max(0, Math.min(3, +e.target.value)),
                        })
                      }
                    />
                  </label>
                )}
              </div>
              <textarea
                aria-label="Practice notes"
                placeholder="Practice notes / corrections"
                value={task.notes || ''}
                onChange={(e) => updateTask({ notes: e.target.value })}
              />
            </div>
            <p className="note">{block?.advancement || assessment.criteria}</p>
            <div className="tools">
              <button
                disabled={step === 0}
                onClick={() => selectStep(step - 1)}
              >
                Previous exercise
              </button>
              <button
                disabled={step === 6}
                onClick={() => selectStep(step + 1)}
              >
                Next exercise
              </button>
              <span>
                {done} / 7 segments complete ·{' '}
                {clock(sessionSeconds(progress, date, now))} actual
              </span>
              <button
                onClick={() =>
                  setProgress((p) => changeSessionStatus(p, date, 'completed'))
                }
              >
                Mark session complete
              </button>
              <button
                onClick={() =>
                  setProgress((p) => changeSessionStatus(p, date, 'skipped'))
                }
              >
                Skip session
              </button>
              <small>{log.status || 'planned'}</small>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
