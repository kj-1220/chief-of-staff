'use client';
import { useState, useEffect } from 'react';
import type plan from './plan.json';

// Keep each original session ID for saved cards, case files and attempts. January sessions may span two study dates.
type Day = (typeof plan)[number];
type Attempt = { picks: string; start?: number; submitted?: number };
type RecordBook = {
  ratings: Record<string, string>;
  attempts: Record<string, Attempt>;
  first: Record<string, Attempt>;
};
const storageKey = 'chief-of-staff-cfa-2027-v1';
const dateLabel = (date: string) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
const count = (key: string, picks: string) =>
  [...key].filter((a, i) => a === picks[i]).length;

export default function Practice({
  days,
  nextDate,
}: {
  days: Day[];
  nextDate?: string;
}) {
  // On a shared date, start with the first session in study order.
  const [index, select] = useState(() => days.findIndex(d => d.date === days[days.length - 1].date));
  const [book, save] = useState<RecordBook>({
    ratings: {},
    attempts: {},
    first: {},
  });
  const [ready, setReady] = useState(false);
  const [warning, warn] = useState(false);
  const [tab, switchTab] = useState('Session');
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const data = JSON.parse(raw);
        if (!data.ratings || !data.attempts || !data.first) throw Error();
        save(data);
      }
    } catch {
      warn(true);
    }
    const search = new URLSearchParams(location.search);
    const target = days.findIndex(d => d.sessionId === search.get('session'));
    if (target >= 0) select(target);
    const tabName = search.get('tab');
    if (tabName === 'flashcards' || tabName === 'flagged') switchTab('Flashcards');
    if (tabName === 'questions') switchTab('Questions');
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && !warning)
      try {
        localStorage.setItem(storageKey, JSON.stringify(book));
      } catch {
        warn(true);
      }
  }, [ready, warning, book]);
  const day = days[index];
  const cards = days.filter((d) => d.cards.length);
  const first = days[43] && book.first[days[43].sessionId];
  return (
    <div className="cfastudy">
      <div className="cfatop">
        <a href="/">← Chief of Staff</a>
        <span>75Hard / CFA Level II</span>
      </div>
      <div className="cfahead">
        <div>
          <small>JAN 1 – FEB 9 · CHICAGO</small>
          <h1>Study room</h1>
        </div>
        <strong>{days.length} / 46 sessions available</strong>
      </div>
      {warning && (
        <p role="alert">
          Browser storage unavailable. Save a copy of your answers before
          leaving.
        </p>
      )}
      {!day ? (
        <div className="cfapanel">
          <small>FIRST SESSION</small>
          <h2>Opens January 1, 2027</h2>
          <p>
            Return at midnight Chicago time for the first flashcard, practice
            problems and case.
          </p>
        </div>
      ) : !ready ? (
        <p>Loading your progress…</p>
      ) : (
        <>
          <div className="cfabar">
            <select
              aria-label="Study day"
              value={index}
              onChange={(e) => {
                select(+e.target.value);
                switchTab('Session');
              }}
            >
              {days.map((d, i) => (
                <option key={d.sessionId} value={i}>
                  {dateLabel(d.date)} · {d.title}
                </option>
              ))}
            </select>
            {days[42] && (index === 41 || index === 42) && (
              <button onClick={() => {
                select(index === 41 ? 42 : 41);
                switchTab('Session');
              }}>
                Feb 7 · {days[index === 41 ? 42 : 41].title}
              </button>
            )}
            {days[45] && index >= 44 && (
              <button onClick={() => {
                select(index === 45 ? 44 : 45);
                switchTab('Session');
              }}>
                {index === 45 ? 'Feb 9 · Review the misses' : 'Feb 9 · Check-in'}
              </button>
            )}
            {['Session', 'Flashcards', 'Questions'].map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => switchTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === 'Session' && (
            <div className="cfapanel">
              <small>
                SESSION {index + 1} · {day.minutes} MINUTES
              </small>
              <h2>{day.title}</h2>
              {day.parts.length > 1 && <p>{day.parts.map(p=>dateLabel(p.date)+' · '+p.minutes+' min').join(' / ')}</p>}
              <p>{day.goal}</p>
              {index >= 44 && (
                <>
                  <button
                    onClick={() => {
                      select(43);
                      switchTab('Questions');
                    }}
                  >
                    Review assessment
                  </button>
                  {first && <Result attempt={first} day={days[43]} />}
                  {index === 45 && (
                    <p>
                      Check for 31/44 overall, 10/16 each on statements and
                      equity and 8/12 on bonds within 132 minutes. Weigh 90
                      hours logged and room for 14–16 hours weekly before
                      paying. These are personal targets.{' '}
                      <a href="https://www.cfainstitute.org/programs/cfa-program/dates-fees">
                        Check dates and fees
                      </a>
                    </p>
                  )}
                </>
              )}
              {day.cards.length > 0 && (
                <button onClick={() => switchTab('Flashcards')}>
                  Review cards
                </button>
              )}
              {day.sets.length > 0 && (
                <button className="go" onClick={() => switchTab('Questions')}>
                  {index === 43 ? 'Open assessment' : 'Practice questions'} →
                </button>
              )}
              {index !== 43 && <Problems key={day.sessionId} day={day} />}
            </div>
          )}
          {tab === 'Flashcards' && (
            <Deck
              key={index}
              cards={cards}
              index={index}
              book={book}
              save={save}
            />
          )}
          {tab === 'Questions' && (
            <Sheet
              key={day.sessionId}
              day={day}
              book={book}
              save={save}
              review={() => {
                select(43);
                switchTab('Questions');
              }}
            />
          )}
        </>
      )}
      <p className="cfanote">
        {nextDate &&
          'Next session ' + dateLabel(nextDate) + '. Refresh after midnight. '}
        Progress stays in this browser. Independent study materials from
        AnalystPrep and Analyst Dojo.
      </p>
    </div>
  );
}

type Controls = { book: RecordBook; save: (b: RecordBook) => void };
function Deck({
  cards,
  index,
  book,
  save,
}: Controls & { cards: Day[]; index: number }) {
  const [mode, setMode] = useState('Review');
  useEffect(() => {
    if (new URLSearchParams(location.search).get('tab') === 'flagged') setMode('Again');
  }, []);
  const flagged = cards.filter(c => book.ratings[c.sessionId] === 'Again');
  const [pos, move] = useState(0);
  const [flip, show] = useState(false);
  const review = [index, index - 1, index - 7, index - 21]
    .filter((i) => cards[i])
    .map((i) => cards[i]);
  const deck =
    mode === 'All'
      ? cards
      : mode === 'Again'
        ? flagged
        : review;
  const current = pos % Math.max(1, deck.length);
  const card = deck[current];
  function step(next: number) {
    move((next + Math.max(1, deck.length)) % Math.max(1, deck.length));
    show(false);
  }
  function rate(value: string) {
    save({ ...book, ratings: { ...book.ratings, [card.sessionId]: value } });
    step(current + (mode === 'Again' && value !== 'Again' ? 0 : 1));
  }
  return (
    <div className="cfapanel">
      {['Review', 'Again', 'All'].map((t) => (
        <button
          key={t}
          aria-pressed={mode === t}
          onClick={() => {
            setMode(t);
            step(0);
          }}
        >
          {t === 'Again' ? 'Flagged (' + flagged.length + ')' : t === 'All' ? 'All (' + cards.length + ')' : t}
        </button>
      ))}
      <p>
        {mode === 'Review'
          ? 'Selected day and cards from 1, 7 and 21 days earlier. Flip a card and choose Again to flag it.'
          : mode === 'Again'
            ? 'Cards marked Again across all unlocked days. Choose Got it to remove a flag.'
            : 'All released cards.'}
      </p>
      {card ? (
        <>
          <button className="flip" onClick={() => show(!flip)}>
            <small>
              {dateLabel(card.date)} · {current + 1} / {deck.length}
            </small>
            <strong>{card.cards[0][0]}</strong>
            <span>{flip ? card.cards[0][1] : 'Tap to reveal'}</span>
          </button>
          <button onClick={() => step(current - 1)}>Previous</button>
          <button onClick={() => step(current + 1)}>Next</button>
          {flip && (
            <>
              <button onClick={() => rate('Again')}>Again</button>
              <button className="go" onClick={() => rate('Known')}>
                Got it
              </button>
            </>
          )}
        </>
      ) : (
        <p>No cards here yet. Select All, flip a card and choose Again to flag it.</p>
      )}
    </div>
  );
}

function Result({ day, attempt }: { day: Day; attempt: Attempt }) {
  const key = day.sets.map((s) => s.key).join('');
  const part = (a: number, b: number) =>
    count(key.slice(a, b), attempt.picks.slice(a, b));
  return (
    <p>
      <strong>
        {part(0, key.length)} / {key.length}
      </strong>
      {key.length === 44 &&
        ' · Statements ' +
          part(0, 16) +
          '/16 · Equity ' +
          part(16, 32) +
          '/16 · Bonds ' +
          part(32, 44) +
          '/12'}
      {key.length === 6 &&
        ' · Quick checks ' + part(0, 2) + '/2 · Case ' + part(2, 6) + '/4'}
      {attempt.start &&
        attempt.submitted &&
        ' · ' +
          Math.ceil((attempt.submitted - attempt.start) / 60000) +
          ' min elapsed'}
    </p>
  );
}

type Reading = {
  name: string;
  vignette: string;
  exhibits?: string[];
  questions: { prompt: string; choices: string[]; explanation?: string }[];
};

function validReading(
  data: unknown,
  set: Day['sets'][number],
): data is Reading {
  const item = data as Reading;
  const text = (v: unknown) => typeof v === 'string' && v.trim().length > 0;
  return (
    item?.name === set.name &&
    text(item.vignette) &&
    (item.exhibits === undefined ||
      (Array.isArray(item.exhibits) && item.exhibits.every(text))) &&
    Array.isArray(item.questions) &&
    item.questions.length === set.key.length &&
    item.questions.every(
      (q) =>
        text(q?.prompt) &&
        Array.isArray(q.choices) &&
        q.choices.length === 3 &&
        q.choices.every(text) &&
        (q.explanation === undefined || text(q.explanation)),
    )
  );
}

function ReadingFiles({
  sets,
  storeKey,
  readings,
  onRead,
}: {
  sets: Day['sets'];
  storeKey: string;
  readings: Reading[];
  onRead: (r: Reading[]) => void;
}) {
  const [notice, setNotice] = useState('');
  const template = sets.map((s) => ({
    name: s.name,
    vignette: '',
    exhibits: [],
    questions: Array.from(s.key, () => ({ prompt: '', choices: ['', '', ''] })),
  }));
  async function attach(file: File) {
    try {
      if (file.size > 1000000) throw Error();
      const data = JSON.parse(await file.text());
      if (
        !Array.isArray(data) ||
        !data.length ||
        !data.every((r) => sets.some((s) => validReading(r, s))) ||
        new Set(data.map((r) => r.name)).size !== data.length
      )
        throw Error();
      const next = [
        ...readings.filter((r) => !data.some((d) => d.name === r.name)),
        ...data,
      ];
      onRead(next);
      try {
        localStorage.setItem(storeKey, JSON.stringify(next));
        setNotice('Saved in this browser.');
      } catch {
        setNotice('Opened for this session only. Browser storage unavailable.');
      }
    } catch {
      setNotice(
        'Use the JSON template for this date. Check case names, prompts and all three choices. Maximum size is 1 MB.',
      );
    }
  }
  return (
    <details className="pack">
      <summary>
        Case materials · {readings.length} of {sets.length} attached
      </summary>
      <p>
        Attach authorized text for the assigned sets. Match the original
        question and choice order so that scores stay accurate. Include both
        warm-ups on daily sessions. Use Q3–6 only for timed multi-case sessions.
        Each exhibit is a plain-text table. Optional explanations appear after
        scoring.
      </p>
      <a
        href={
          'data:application/json;charset=utf-8,' +
          encodeURIComponent(JSON.stringify(template, null, 2))
        }
        download={storeKey + '.json'}
      >
        Download this session’s JSON template
      </a>
      <p>
        <input
          aria-label="Attach case materials"
          type="file"
          accept=".json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void attach(f);
            e.target.value = '';
          }}
        />
      </p>
      {readings.length > 0 && (
        <button
          onClick={() => {
            try {
              localStorage.removeItem(storeKey);
              onRead([]);
              setNotice('Removed from this browser.');
            } catch {
              setNotice('Unable to clear storage.');
            }
          }}
        >
          Remove local materials
        </button>
      )}
      <p role="status">{notice}</p>
    </details>
  );
}

function Sheet({
  day,
  book,
  save,
  review,
}: Controls & { day: Day; review: () => void }) {
  const { sessionId, sets } = day;
  const storeKey = storageKey + '-materials-' + sessionId;
  const [readings, setReadings] = useState<Reading[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem(storeKey) || '[]');
      return Array.isArray(data)
        ? data.filter((r) => sets.some((s) => validReading(r, s)))
        : [];
    } catch {
      return [];
    }
  });
  const key = sets.map((s) => s.key).join('');
  const daily = key.length === 6;
  const attempt = book.attempts[sessionId] || { picks: '-'.repeat(key.length) };
  const { picks, start, submitted } = attempt;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!start || submitted) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [start, submitted]);
  function record(a: Attempt) {
    save({
      ...book,
      attempts: { ...book.attempts, [sessionId]: a },
      first:
        a.submitted && !book.first[sessionId]
          ? { ...book.first, [sessionId]: a }
          : book.first,
    });
  }
  if (!sets.length)
    return (
      <div className="cfapanel">
        <button onClick={review}>Review February 8 answers</button>
      </div>
    );
  const seconds =
    sets.length * 720 -
    Math.floor(((submitted || now) - (start || now)) / 1000);
  return (
    <div className="cfapanel">
      <small>
        {day.title} · {sets.length} × 12 MINUTES
      </small>
      <h2>
        {daily ? 'Two quick checks and one case' : sets.length + ' timed cases'}
      </h2>
      <ReadingFiles
        sets={sets}
        storeKey={storeKey}
        readings={readings}
        onRead={setReadings}
      />
      {readings.length < sets.length && (
        <p>
          Use the Analyst Dojo link for any set without attached text. Answer
          here before revealing the publisher’s solutions.
        </p>
      )}
      {book.first[sessionId] && (
        <>
          <small>FIRST SUBMISSION</small>
          <Result day={day} attempt={book.first[sessionId]} />
        </>
      )}
      {!submitted && (
        <div className="cfaclock">
          {start ? (
            <strong>
              {seconds < 0 ? 'Over by ' : ''}
              {Math.floor(Math.abs(seconds) / 60)}:
              {String(Math.abs(seconds) % 60).padStart(2, '0')} ·{' '}
              {[...picks].filter((p) => p !== '-').length}/{key.length} answered
            </strong>
          ) : (
            <button
              className="go"
              disabled={daily && picks.slice(0, 2).includes('-')}
              onClick={() => {
                const t = Date.now();
                setNow(t);
                record({ ...attempt, start: t });
              }}
            >
              Start {sets.length * 12} minutes
            </button>
          )}
        </div>
      )}
      {submitted && (
        <>
          <small>CURRENT RESULT</small>
          <Result day={day} attempt={attempt} />
        </>
      )}
      {sets.map((s, i) => {
        const reading = readings.find((r) => r.name === s.name);
        return (
          <div className="cfaset" key={s.url}>
            {daily && !reading && (
              <a
                href={s.url.split('#')[0] + '#checkpoint'}
                target="_blank"
                rel="noopener"
              >
                Quick checks 1–2 ↗
              </a>
            )}
            {s.key.split('').map((answer, j) => {
              const q = i * 4 + j;
              const question = reading?.questions[j];
              const isCase = !daily || j >= 2;
              if (isCase && !start) return null;
              return (
                <div key={q}>
                  {isCase && j === (daily ? 2 : 0) && (
                    <>
                      <h3>
                        Set {i + 1} ·{' '}
                        {reading ? (
                          s.name
                        ) : (
                          <a href={s.url} target="_blank" rel="noopener">
                            {s.name} ↗
                          </a>
                        )}
                      </h3>
                      {reading && (
                        <div className="vignette">
                          <p>{reading.vignette}</p>
                          {reading.exhibits?.map((ex, k) => (
                            <pre key={k} tabIndex={0}>
                              {ex}
                            </pre>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                  {question && <p className="stem">{question.prompt}</p>}
                  <div className={'cfapicks' + (question ? ' full' : '')}>
                    <strong>Q{daily ? j + 1 : j + 3}</strong>
                    {['A', 'B', 'C'].map((l, k) => (
                      <button
                        key={l}
                        aria-label={
                          'Set ' +
                          (i + 1) +
                          ' question ' +
                          (daily ? j + 1 : j + 3) +
                          ' ' +
                          l +
                          (question ? ' ' + question.choices[k] : '')
                        }
                        aria-pressed={picks[q] === l}
                        disabled={!!submitted}
                        onClick={() =>
                          record({
                            ...attempt,
                            picks: picks.slice(0, q) + l + picks.slice(q + 1),
                          })
                        }
                      >
                        {l}
                        {question && ' · ' + question.choices[k]}
                      </button>
                    ))}
                    {submitted && (
                      <b>{picks[q] === answer ? '✓' : 'Key ' + answer}</b>
                    )}
                  </div>
                  {submitted && question?.explanation && (
                    <p>{question.explanation}</p>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
      {submitted ? (
        <button onClick={() => record({ picks: '-'.repeat(key.length) })}>
          Retry · keep first score
        </button>
      ) : (
        <button
          className="go"
          disabled={!start || picks.includes('-')}
          onClick={() => record({ ...attempt, submitted: Date.now() })}
        >
          Score answers
        </button>
      )}
    </div>
  );
}

function Problems({ day }: { day: Day }) {
  const [active, open] = useState('');
  return (
    <>
      <h3>AnalystPrep · examples and short problems</h3>
      <p className="cfanote">
        Open a live problem below. Scroll to Question near the end if the page
        starts at the top. Stop before the solution.
      </p>
      {day.resources.map(([label, url], i) => (
        <div key={url}>
          <div className="cfalink">
            <a href={url} target="_blank" rel="noopener">
              {label} ↗
            </a>
            <button
              aria-expanded={active === url}
              onClick={() => open(active === url ? '' : url)}
            >
              {active === url ? 'Close' : 'Read here'}
            </button>
          </div>
          {active === url && (
            <div className="reader">
              <iframe
                title={'AnalystPrep problem ' + (i + 1)}
                src={url + '#:~:text=Question'}
                sandbox="allow-scripts allow-same-origin"
                referrerPolicy="no-referrer"
              />
              <a
                href={url + '#:~:text=Question'}
                target="_blank"
                rel="noopener"
              >
                Open on AnalystPrep if the reader is unavailable ↗
              </a>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
