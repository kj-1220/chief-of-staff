'use client';
import { useState, useEffect } from 'react';
import type plan from './plan.json';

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
  const [index, select] = useState(days.length - 1);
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
  const first = book.first['2027-02-07'];
  return (
    <div className="cfastudy">
      <div className="cfatop">
        <a href="/">← Chief of Staff</a>
        <span>75Hard / CFA Level II</span>
      </div>
      <div className="cfahead">
        <div>
          <small>DEC 26 – FEB 9 · CHICAGO</small>
          <h1>Study room</h1>
        </div>
        <strong>{days.length} / 46 days available</strong>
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
          <h2>Opens December 26, 2026</h2>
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
                <option key={d.date} value={i}>
                  {dateLabel(d.date)} · {d.title}
                </option>
              ))}
            </select>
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
                DAY {index + 1} · {day.minutes} MINUTES
              </small>
              <h2>{day.title}</h2>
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
              {index !== 43 && (
                <>
                  <h3>AnalystPrep · examples and short problems</h3>
                  {day.resources.map(([label, url]) => (
                    <div key={url} className="cfalink">
                      <a href={url} target="_blank" rel="noopener">
                        {label}
                      </a>
                      <a
                        href={url + '#:~:text=Question'}
                        target="_blank"
                        rel="noopener"
                      >
                        Problem ↗
                      </a>
                    </div>
                  ))}
                </>
              )}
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
              key={day.date}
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
  const [pos, move] = useState(0);
  const [flip, show] = useState(false);
  const review = [index, index - 1, index - 7, index - 21]
    .filter((i) => cards[i])
    .map((i) => cards[i]);
  const deck =
    mode === 'All'
      ? cards
      : mode === 'Again'
        ? cards.filter((c) => book.ratings[c.date] === 'Again')
        : review;
  const current = pos % Math.max(1, deck.length);
  const card = deck[current];
  function step(next: number) {
    move((next + Math.max(1, deck.length)) % Math.max(1, deck.length));
    show(false);
  }
  function rate(value: string) {
    save({ ...book, ratings: { ...book.ratings, [card.date]: value } });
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
          {t}
        </button>
      ))}
      <p>
        {mode === 'Review'
          ? 'Selected day and cards from 1, 7 and 21 days earlier.'
          : mode === 'Again'
            ? 'Cards marked for another try.'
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
        <p>No cards in this group. Select All to browse.</p>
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

function Sheet({
  day,
  book,
  save,
  review,
}: Controls & { day: Day; review: () => void }) {
  const { date, sets } = day;
  const key = sets.map((s) => s.key).join('');
  const daily = key.length === 6;
  const attempt = book.attempts[date] || { picks: '-'.repeat(key.length) };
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
      attempts: { ...book.attempts, [date]: a },
      first:
        a.submitted && !book.first[date]
          ? { ...book.first, [date]: a }
          : book.first,
    });
  }
  if (!sets.length)
    return (
      <div className="cfapanel">
        <button onClick={review}>Review February 7 answers</button>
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
      <p>
        Read the published questions in a separate tab. Record A, B or C here
        before choosing anything on Analyst Dojo. Use its explanations after
        scoring. If a jump misses, scroll to Checkpoint.
      </p>
      {book.first[date] && (
        <>
          <small>FIRST SUBMISSION</small>
          <Result day={day} attempt={book.first[date]} />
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
      {sets.map((s, i) => (
        <div className="cfaset" key={s.url}>
          {daily && (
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
            const isCase = !daily || j >= 2;
            if (isCase && !start) return null;
            return (
              <div key={q}>
                {isCase && j === (daily ? 2 : 0) && (
                  <h3>
                    Set {i + 1} ·{' '}
                    <a href={s.url} target="_blank" rel="noopener">
                      {s.name} ↗
                    </a>
                  </h3>
                )}
                <div className="cfapicks">
                  <strong>Q{daily ? j + 1 : j + 3}</strong>
                  {['A', 'B', 'C'].map((l) => (
                    <button
                      key={l}
                      aria-label={
                        'Set ' +
                        (i + 1) +
                        ' question ' +
                        (daily ? j + 1 : j + 3) +
                        ' ' +
                        l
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
                    </button>
                  ))}
                  {submitted && (
                    <b>{picks[q] === answer ? '✓' : 'Key ' + answer}</b>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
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
