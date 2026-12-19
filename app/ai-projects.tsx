'use client';
import {aiProjectTasks} from './full-checklist-ai-project';
import {useState,type CSSProperties} from 'react';
import {add,days,fmt,overlaps,planningStart,planningEnd,projectGroups,type Activity} from './data';
const projectColor=(group?:string)=>group==='Legal AI'?'#668ac5':'#439da8';
const months=[['December','2026-12-07'],['January','2027-01-01'],['February','2027-02-01'],['March','2027-03-01'],['April','2027-04-01'],['May','2027-05-01']];
const span=days(planningStart,planningEnd)+1;
export default function AIProjects({activities,hideFinished,onEdit}:{activities:Activity[];hideFinished:boolean;onEdit:(a:Activity)=>void}){
 const [filter,setFilter]=useState('All');
 const all=activities.filter(a=>a.category==='AI Projects');
 const filters=['All',...projectGroups,...(all.some(a=>!a.project)?['Unassigned']:[])];
 const tasks=all.filter(a=>(!hideFinished||!a.completed)&&(filter==='All'||(a.project||'Unassigned')===filter)&&overlaps(a,planningStart,planningEnd)).sort((a,b)=>a.start.localeCompare(b.start));
 const assignments = activities.filter(a => a.checklist && aiProjectTasks[a.start] &&
   (!hideFinished || !a.checklist['AI Project']?.done)).sort((a,b) => a.start.localeCompare(b.start));
 return <><section className="panel ai-roadmap"><div className="ai-road-toolbar"><h2>Project Roadmap</h2><div className="ai-road-filters" aria-label="Project filter">{filters.map(f=><button key={f} aria-pressed={f===filter} className={f===filter?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
 <div className="ai-road-scroll"><div className="ai-road-inner"><div className="ai-road-row ai-road-heading"><div className="ai-road-label">Project / Task</div><div className="ai-road-time"><div className="ai-road-months">{months.map(([name,start],i)=>{const left=days(planningStart,start);const width=(i+1<months.length?days(start,months[i+1][1]):days(start,planningEnd)+1);return <span key={name} style={{left:`${left/span*100}%`,width:`${width/span*100}%`}} title={name}>{name==='May'?'M':name}</span>})}</div><div className="ai-road-weeks">{Array.from({length:21},(_,i)=><span key={i}>{Number(add(planningStart,i*7).slice(-2))}</span>)}</div></div></div>
 {tasks.map(a=>{const left=Math.max(0,days(planningStart,a.start));const right=Math.min(span,days(planningStart,a.end)+1);return <div className="ai-road-row" key={a.id}><button id={'activity-'+a.id} className="ai-road-task" onClick={()=>onEdit(a)}><span className={a.completed?'done':''}>{a.title}</span><small>{a.project||'Unassigned'} · {fmt(a.start)} – {fmt(a.end)}</small></button><div className="ai-road-track"><button className={'ai-road-bar '+(a.completed?'completed':'')} style={{'--project-color':projectColor(a.project),left:`${left/span*100}%`,width:`${(right-left)/span*100}%`} as CSSProperties} onClick={()=>onEdit(a)} aria-label={`Edit ${a.title}, ${fmt(a.start)} to ${fmt(a.end)}`} title={`${a.title}: ${fmt(a.start)} – ${fmt(a.end)}`}/></div></div>})}
 {!tasks.length&&<p className="empty">No projects scheduled in this planning period.</p>}</div></div>
 <div className="ai-road-legend">{projectGroups.map(g=><span key={g}><i className="dot" style={{background:projectColor(g)}}/>{g}</span>)}</div></section>
 <section className="panel category-panel">
   <h2>Daily AI Project tasks</h2>
   {assignments.map(day => <div className="task" key={day.id}>
     <button className="task-text" onClick={() => onEdit(day)}>
       <span className={day.checklist?.['AI Project']?.done ? 'done' : undefined}>{aiProjectTasks[day.start]}</span>
       <small>{fmt(day.start, {dateStyle: 'medium'})}</small>
     </button>
   </div>)}
   {!assignments.length && <p className="empty">No scheduled tasks to show.</p>}
 </section></>
}
