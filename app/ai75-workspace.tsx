'use client';
import {Interview,ReviewList} from './interview-practice';
import {LearnAstra} from './learnastra';
import {Fragment, useEffect, useRef, useState, type ReactNode} from 'react';
import {fmt, type Activity} from './data';
import {plan, scheduledItems, planDays, labName, timeLabel, workKey, decisionKey, noteKey, replaced,
  type Lab, type PlanDay, type Progress} from './ai75';

type Tracking = {progress:Progress; change:(values:Progress)=>void};
const references: Record<string,string> = {
  '75-Day-Work-Plan.pdf':'Archived work plan (previous dates)', 'TOURNAMENT.md':'Tournament guide',
  'Tournament-RAG-Playbook.pdf':'Tournament RAG playbook (PDF)', 'FUND.md':'Fund operations guide',
  'rag/BUILD.md':'Scouting card build guide','rag/RETRIEVAL.md':'Retrieval guide',
  'rag/pilot.json':'Pilot evidence','rag/development-cases.json':'Development cases',
  'rag/writer-example.json':'Writer example','rag/lexical-check.sql':'Lexical exercise','rag/lexical-results.json':'Lexical results',
};
function Reference({file}:{file:string}) {
  return <a href={'/ai75/'+file} target="_blank" rel="noreferrer">{references[file] || file}</a>;
}
export function PlanDialog({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=ref.current;el?.showModal();return ()=>el?.close()},[]);
  return <dialog ref={ref} className="plan-dialog" aria-label={title} onCancel={e=>{e.preventDefault();close()}}>
    <header className="toolbar"><h2>{title}</h2><button className="secondary" onClick={close}>Close</button></header>{children}</dialog>;
}
export function StudyChecks({day,progress,change,room=false}:{day:PlanDay;room?:boolean}&Tracking) {
  return <div className="study-checks">{plan.course.groups[day.day-1].topics.map((topic,i)=>{
    const key=day.checklistKeys[i], lesson=day.lessons[i];
    return <Fragment key={key}><label><input type="checkbox" checked={progress[key]===true} onChange={e=>change({[key]:e.target.checked})}/>
      <span>{lesson && <small>Lesson {lesson.lesson} · </small>}{topic}</span></label>
      {lesson ? (<LearnAstra lesson={lesson.lesson} title={lesson.title} date={day.date}/>)
        : day.quizzes[i-day.lessons.length] && <LearnAstra title={day.quizzes[i-day.lessons.length]} date={day.date}/>}
    </Fragment>;
  })}{!room&&<><a href={'/learnastra?tab=flashcards&day='+day.day}>LearnAstra · Flashcards ↗</a><Interview day={day.day} progress={progress} change={change}/></>}</div>;
}
export function PlanCourse({progress,change,hideFinished}:{hideFinished:boolean}&Tracking) {
  const done=(d:PlanDay)=>d.checklistKeys.every(key=>progress[key]===true);
  return <section><div className="toolbar"><h2>AI System Design</h2><small>{plan.days.filter(done).length} of 75 days complete</small></div>
    <ReviewList progress={progress} change={change}/>
    {plan.days.filter(d=>!hideFinished||!done(d)).map(d=><details key={d.id} className="plan-group"><summary>
      {fmt(d.date)} · {plan.course.groups[d.day-1].title}{done(d)?' ✓':''}</summary><StudyChecks day={d} progress={progress} change={change}/></details>)}</section>;
}
export function DayDetail({day:d,progress,change,openLab}:{day:PlanDay;openLab:(lab:Lab)=>void}&Tracking) {
  const lab=labName(d.project),week=plan.weeks[d.week-1];
  const prior=scheduledItems.filter(x=>lab && x.project===d.project && x.date<d.date && progress[decisionKey(x)]);
  return <div className="plan-detail">
    <p className="subtle">{fmt(d.date,{dateStyle:'full'})} · America/Chicago · Day {d.day} of 75</p>
    {lab&&<button className="activity-page-link" onClick={()=>openLab(lab)}>{lab}{d.minutes.study > 0 && <> · Project day {d.projectDay}</>} ↗</button>}
    <p><strong>{timeLabel(d.minutes.planned)} planned</strong> · {d.minutes.study===0?'Build':<>{timeLabel(d.minutes.study)} study{d.type==='review'?' including review':''}{d.minutes.project>0?' + '+timeLabel(d.minutes.project)+' build':''}</>}</p>
    {d.minutes.optional>0&&<p><strong>Optional · {timeLabel(d.minutes.optional)}</strong> for a blocker or rehearsal</p>}
    {prior.length>0&&<section><h3>Earlier open decisions</h3>{prior.map(x=><p key={x.id}>{fmt(x.date)} · {progress[decisionKey(x)]}</p>)}</section>}
    {d.work&&<section><h3>{d.type==='review'?'Review':'Build'}</h3><p>{d.work}</p></section>}
    <section><h3>Finish when</h3><p>{d.doneWhen}</p></section>
    {d.work&&<label className="plan-check"><input type="checkbox" checked={progress[workKey(d)]===true} onChange={e=>change({[workKey(d)]:e.target.checked})}/>{d.type==='review'?'Review':'Project work'} complete</label>}
    {d.minutes.study>0&&<section><h3>AI System Design</h3><StudyChecks day={d} progress={progress} change={change}/></section>}
    {lab&&d.minutes.study>0&&<details><summary>Week {d.week} · {week.name}</summary><p>{week.review}</p><p>{week.ifBehind}</p></details>}
    <div className="plan-links">{[d.guide,d.detail].filter((x):x is string=>!!x).map(f=><Reference key={f} file={f}/>)}</div>
    <label>Notes<textarea value={String(progress[noteKey(d)]||'')} onChange={e=>change({[noteKey(d)]:e.target.value})}/></label>
    {lab&&<label>Open decision<textarea value={String(progress[decisionKey(d)]||'')} onChange={e=>change({[decisionKey(d)]:e.target.value})}/></label>}
  </div>;
}
export function DayList({days,progress,open}:{days:PlanDay[];progress:Progress;open:(d:PlanDay)=>void}) {
  return <div className="plan-days">{days.map(d=><button key={d.id} onClick={()=>open(d)}>
    <small>{fmt(d.date)}</small><span>{d.title}</span><small>{progress[workKey(d)]===true?'Complete':d.type==='review'?'Review':'2h build'}</small></button>)}</div>;
}
export function LabWorkspace({lab,progress,open,hideFinished,extra,edit}:{lab:Lab;progress:Progress;open:(d:PlanDay)=>void;hideFinished:boolean;extra:Activity[];edit:(a:Activity)=>void}) {
  const [query,setQuery]=useState('');
  const bars=plan.calendar.activities.filter(b=>labName(b.project)===lab);
  const all=scheduledItems.filter(d=>labName(d.project)===lab);
  const term=query.trim().toLowerCase();
  const groups=bars.map(b=>({b,dates:planDays(b).filter(d=>(!hideFinished||progress[workKey(d)]!==true)&&
    [b.title,d.title,d.work,d.date,d.doneWhen].join(' ').toLowerCase().includes(term))})).filter(g=>g.dates.length);
  const files=lab==='NCAA Tournament'?Object.keys(references).filter(f=>f!=='FUND.md'&&!f.endsWith('Work-Plan.pdf')):lab==='KJ Quant Lab'?['FUND.md']:['TOURNAMENT.md'];
  const additional=extra.filter(a=>(!hideFinished||!a.completed)&&a.title.toLowerCase().includes(term));
  return <section className="panel category-panel lab-workspace">
    <div className="toolbar"><div><h2>{lab==='KJ Quant Lab'?'Fund operations':lab==='NCAA Tournament'?'Tournament preparation':'Florida · Team skill'}</h2>
      <p className="subtle">{all.length} days · {all.filter(d=>d.type==='build').length} builds · {all.filter(d=>d.type==='review').length} reviews · {timeLabel(all.reduce((n,d)=>n+d.minutes.project,0))} build time</p></div>
      <input type="search" aria-label={'Search '+lab} placeholder="Search scheduled work" value={query} onChange={e=>setQuery(e.target.value)}/></div>
    <details className="plan-resources"><summary>Project references</summary><div className="plan-links">{files.map(f=><Reference key={f} file={f}/>)}</div></details>
    {term&&<p role="status">{groups.reduce((n,g)=>n+g.dates.length,0)} scheduled dates across {groups.length} milestones</p>}
    {groups.map(({b,dates})=><details key={b.id+Boolean(term)} className="plan-group" open={term?true:undefined}><summary>
      <strong>{b.title}</strong><small>{fmt(b.start)} – {fmt(b.end)} · {dates.length} dates</small></summary>
      <p>{b.notes}</p><DayList days={dates} progress={progress} open={open}/></details>)}
    {additional.map(a=><button className="road-title" key={a.id} onClick={()=>edit(a)}>{a.title}<small>{fmt(a.start)} – {fmt(a.end)}</small></button>)}
    {!groups.length&&!additional.length&&<p className="empty">No matching work.</p>}</section>;
}
export function PlanHistory({activities}:{activities:Activity[]}) {
  const old=activities.filter(a=>replaced(a)&&a.end>=plan.calendar.start&&a.start<=plan.calendar.finish);
  const checks=activities.flatMap(a=>['AI Project','AI Learn'].flatMap(name=>{
    const row=a.checklist?.[name as 'AI Project'|'AI Learn'];
    return row?.done||row?.task?[{a,name,row}]:[];
  }));
  return <div className="plan-detail"><p>{fmt(plan.calendar.start)} – {fmt(plan.calendar.finish)} · 75 study days · 38 NCAA days · 31 Quant Lab days · 6 Team Skill days</p>
    <p>Feb 21–26 is reserved for the Data Science Team Skill in Florida. Mar 13–16 is dedicated to the NCAA Tournament. Mar 11 includes two optional hours.</p>
    <h3>Earlier calendar entries ({old.length})</h3>{old.map(a=><p key={a.id}><strong>{a.title}</strong> · {fmt(a.start)} – {fmt(a.end)}{a.completed?' · Completed':''}{a.notes&&<><br/>{a.notes}</>}</p>)}
    <h3>Earlier AI checklist records ({checks.length})</h3>{checks.map(({a,name,row})=><p key={a.id+name}>{fmt(a.start)} · {name} · {row.task || 'Earlier assignment'}{row.done?' · Completed':''}</p>)}
    <p>Earlier entries keep their saved notes and checks. Revised assignments track completion by task and lesson identity.</p><Reference file="75-Day-Work-Plan.pdf"/></div>;
}
