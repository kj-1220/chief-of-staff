'use client';

import {useEffect, useRef} from 'react';
import {fmt, type Activity} from './data';
import {duration, sections, type Section} from './full-checklist';
import {cleanTasks} from './full-checklist-clean';
import {aiProjectTasks} from './full-checklist-ai-project';
import {aiLearnTasks} from './full-checklist-ai-learn';
import {workAiTasks} from './full-checklist-work-ai';

type Props = {
  activity: Activity;
  onCheck: (name: Section, done: boolean) => void;
  onClose: () => void;
};

export default function FullChecklistDialog({activity, onCheck, onClose}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  const rows = activity.checklist ?? {};
  const total = sections.reduce((sum, s) => sum + s.minutes, 0);
  const completed = sections.filter(s => rows[s.name]?.done).length;
  return <dialog ref={dialog} className="panel full-checklist" aria-labelledby="checklist-title"
    onCancel={event => {event.preventDefault(); close();}}
    onClick={event => {if (event.target === dialog.current) close();}}>
    <div className="checklist-body">
      <header className="checklist-header">
        <div>
          <h2 id="checklist-title">{activity.title}</h2>
          <p>{fmt(activity.start, {dateStyle: 'full'})}</p>
        </div>
        <button type="button" className="secondary checklist-close" onClick={close}>Close</button>
      </header>
      <table aria-label="Daily checklist">
        <colgroup><col className="done-col"/><col className="section-col"/><col/><col className="time-col"/></colgroup>
        <thead><tr>
          <th scope="col" className="check-cell">Done</th>
          <th scope="col">Section</th>
          <th scope="col">Task</th>
          <th scope="col" className="checklist-time">Time</th>
        </tr></thead>
        <tbody>{sections.map(({name, minutes, fixed}) => {
          const row = rows[name];
          let task = row?.task;
          if (name === 'Fitness') task = activity.workout?.name;
          if (name === 'Clean') task = cleanTasks[activity.start] ?? task;
          if (name === 'AI Project') task = aiProjectTasks[activity.start];
          if (name === 'AI Learn') task = aiLearnTasks[activity.start] ?? task;
          if (name === 'Work AI') task = workAiTasks[activity.start] ?? task;
          return <tr key={name} className={row?.done ? 'checked-row' : undefined}>
            <td className="check-cell"><label><input type="checkbox" checked={!!row?.done}
              aria-label={'Complete ' + name} onChange={event => onCheck(name, event.target.checked)} /></label></td>
            <th scope="row">{name}</th>
            <td className="checklist-task">{fixed ? '-' : task}</td>
            <td className="checklist-time">{duration(minutes)}</td>
          </tr>;
        })}</tbody>
        <tfoot><tr>
          <th scope="row" colSpan={3}>Daily total</th>
          <td className="checklist-time">{duration(total)}</td>
        </tr></tfoot>
      </table>
      <footer className="checklist-footer">
        <p role="status">{completed} of {sections.length} sections complete</p>
      </footer>
    </div>
  </dialog>;
}
