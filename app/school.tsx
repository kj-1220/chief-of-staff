'use client';

import {useEffect, useState} from 'react';
import {plannerStorage} from './planner-storage';

const termGroups = [
  ['2026 A', '2026 B'],
  ['2027 A', '2027 B'],
  ['2027 Winter'],
  ['2028 A', '2028 B'],
];
const seasons = ['Spring', 'Summer', 'Fall'];
const storageKey = 'chief-of-staff-school-plan-v1';
const completedKey = 'chief-of-staff-school-completed-v1';
type Plan = Record<string, string>;

function readPlan(): Plan {
  return JSON.parse(plannerStorage().getItem(storageKey) ?? '{}');
}

export default function School() {
  const [plan, setPlan] = useState<Plan>({});
  const [completed, setCompleted] = useState<Record<string, string[]>>({});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    function load() {
      try {
        setPlan(readPlan());
        setCompleted(JSON.parse(plannerStorage().getItem(completedKey) ?? '{}'));
        setReady(true);
        setError('');
      } catch {
        setError('Your MBA plan could not be loaded.');
        setReady(false);
      }
    }
    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === completedKey || event.key === null) load();
    }
    load();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function update(cell: string, value: string) {
    setPlan(previous => ({...previous, [cell]: value}));
    try {
      const latest = readPlan();
      latest[cell] = value;
      plannerStorage().setItem(storageKey, JSON.stringify(latest));
      setError('');
    } catch {
      setError('Your course changes could not be saved.');
    }
  }

  return <section className="panel school-panel">
    {error && <p role="alert">{error}</p>}
    <div className="school-scroll">
      <table className="school-plan" aria-label="MBA program plan">
        <colgroup><col className="school-term-column" /><col span={3} /></colgroup>
        <thead><tr>
          <th scope="col">Term</th>
          {seasons.map(season => <th scope="col" key={season}>{season}</th>)}
        </tr></thead>
        {termGroups.map(group => <tbody key={group[0]}>
          {group.map(term => <tr key={term}>
            <th scope="row">{term}</th>
            {seasons.map(season => {
              const cell = term + ' ' + season;
              const value = plan[cell] ?? '';
              const lines = value.split('\n');
              const courses = lines.map(line => line.trim()).filter(Boolean);
              const done = courses.filter(course => completed[cell]?.includes(course));
              const allDone = courses.length > 0 && done.length === courses.length;
              const cellStyle = !courses.length ? 'school-empty' : allDone ? 'school-complete' : undefined;
              return <td key={season} className={cellStyle}>
                <div className="school-entry">
                  <div className="school-course-preview" aria-hidden="true">
                    {lines.map((line, i) => <div key={i}>
                      {done.includes(line.trim()) ? <s>{line}</s> : line || '\u00a0'}
                    </div>)}
                  </div>
                  <textarea aria-label={cell} aria-description={done.length ? 'Completed: ' + done.join(', ') : undefined}
                    rows={1} disabled={!ready} value={value} onChange={event => update(cell, event.target.value)} />
                </div>
              </td>;
            })}
          </tr>)}
        </tbody>)}
      </table>
    </div>
  </section>;
}
