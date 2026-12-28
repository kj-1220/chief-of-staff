'use client';

import {useEffect, useRef} from 'react';
import {cardio, strength, combined, longClean, trainingDay} from './workout-plan';
import {fmt, type Activity} from './data';
import {duration, sectionsFor, type Section} from './full-checklist';
import {cleanTaskFor} from './full-checklist-clean';
import {aiProjectTasks} from './full-checklist-ai-project';
import {buildsOn, keysFor, workKey, type PlanDay, type Progress} from './ai75';
import {aiLearnTasks} from './full-checklist-ai-learn';

type Props = {
  activity: Activity;
  initialSection?: Section;
  onCheck: (name: Section, done: boolean) => void;
  onClose: () => void;
  agenda?: {day: PlanDay; progress: Progress; change:(values:Progress)=>void; open:(item:PlanDay)=>void};
};

export default function FullChecklistDialog({activity, initialSection, onCheck, onClose, agenda}: Props) {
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

  const training = trainingDay(activity);
  const rows = activity.checklist ?? {};
  const sections = sectionsFor(activity, !!agenda);
  const agendaRows = [];
  if (agenda) {
    const {day} = agenda;
    for (const item of [day, ...buildsOn(day.date)]) {
      if (item.type === 'build') agendaRows.push({item, name:'AI Project', task:item.title, keys:[workKey(item)], minutes:item.minutes.project});
    }
    agendaRows.push({item:day, name:day.type==='review'?'AI Learn + review':'AI Learn',
      task:day.type==='review'?day.title+' · '+day.lessonFocus:day.lessonFocus,
      keys:day.type==='review'?keysFor(day):day.checklistKeys, minutes:day.minutes.study});
  }
  const total = agendaRows.reduce((sum,row)=>sum+row.minutes,0) + sections.reduce((sum, s) => sum + s.minutes, 0);
  const completed = agendaRows.filter(row=>row.keys.every(key=>agenda?.progress[key]===true)).length + sections.filter(s => rows[s.name]?.done).length;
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
      {agenda && <button className="activity-page-link checklist-agenda" onClick={()=>agenda.open(agenda.day)}>Open daily agenda · {agenda.day.title} ↗</button>}
      <table aria-label="Daily checklist">
        <colgroup><col className="done-col"/><col className="section-col"/><col/><col className="time-col"/></colgroup>
        <thead><tr>
          <th scope="col" className="check-cell">Done</th>
          <th scope="col">Section</th>
          <th scope="col">Task</th>
          <th scope="col" className="checklist-time" title="Hours and minutes">Time</th>
        </tr></thead>
        <tbody>{agenda && agendaRows.map(row=>{
          const checked=row.keys.every(key=>agenda.progress[key]===true);
          return <tr key={row.item.id+row.name} className={checked?'checked-row':undefined}>
            <td className="check-cell"><label><input type="checkbox" aria-label={'Complete '+row.name} checked={checked}
              onChange={e=>agenda.change(Object.fromEntries(row.keys.map(key=>[key,e.target.checked])))}/></label></td>
            <th scope="row">{row.name}</th><td><button className="road-title" onClick={()=>agenda.open(row.item)}>{row.task}</button></td>
            <td className="checklist-time">{duration(row.minutes)}</td></tr>;
        })}{sections.map(({name, minutes, fixed}) => {
          const row = rows[name];
          let task = row?.task;
          if (name === strength) task = activity.workout?.name ?? task;
          if (name === cardio) task = training?.plan?.title ?? task;
          if (name === combined) task = longClean;
          if (name === 'Clean') task = cleanTaskFor(activity.start) ?? task;
          if (name === 'AI Project') task = aiProjectTasks[activity.start] ?? 'No task assigned';
          if (name === 'AI Learn') task = aiLearnTasks[activity.start] ?? task;
          return <tr key={name} className={row?.done ? 'checked-row' : undefined}>
            <td className="check-cell"><label><input type="checkbox" checked={!!row?.done}
              aria-label={'Complete ' + name} onChange={event => onCheck(name, event.target.checked)} /></label></td>
            <th scope="row">{name}</th>
            <td className="checklist-task">
              {name === cardio && training?.plan ? (
                <details open={initialSection === name}>
                  <summary style={{cursor:'pointer'}}>{task}</summary>
                  <ol style={{paddingLeft:'1.3em',margin:'6px 0'}}>
                    {training.plan.steps.map((step, i) => <li key={i}>{step}</li>)}
                  </ol>
                </details>
              ) : name === strength && training?.exercises.length ? (
                <details open={initialSection === name}>
                  <summary style={{cursor:'pointer'}}>{task}</summary>
                  <ol style={{paddingLeft:'1.3em',margin:'6px 0'}}>
                    {training.exercises.map(e => <li key={e.id}>{e.exercise} · {e.sets} × {e.reps}
                      {e.exercise === 'Single-Arm Lat Pulldown' ? ' per arm' : ''} · {e.rest}s rest</li>)}
                  </ol>
                </details>
              ) : fixed ? '-' : task}
            </td>
            <td className="checklist-time">{duration(minutes)}</td>
          </tr>;
        })}</tbody>
        <tfoot><tr>
          <th scope="row" colSpan={3}>Daily total</th>
          <td className="checklist-time">{duration(total)}</td>
        </tr></tfoot>
      </table>
      <footer className="checklist-footer">
        <p role="status">{completed} of {sections.length+agendaRows.length} sections complete</p>
      </footer>
    </div>
  </dialog>;
}
