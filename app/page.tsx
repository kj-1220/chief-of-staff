'use client';
import {plan, labs, labName, dayById, dayByDate, barById, planDays, timeLabel, roadmapBars, retainedSchedule, replaced, keysFor, dayKeys, finished, type Lab, type PlanDay} from './ai75';
import {calendarTasks, cfaLabel, cfaColor, chicagoDate, type CalendarTask} from './calendar-tasks';
import links from './study-links.module.css';
import {useAi75} from './use-ai75';
import {DayDetail, StudyChecks, DayList, PlanCourse, LabWorkspace, PlanDialog, PlanHistory} from './ai75-workspace';
import {loadPublication} from './published-planner';
import {plannerStorage} from './planner-storage';
import {useEffect,useRef,useState,type FormEvent,type CSSProperties} from 'react';
import {categories,colors,seed,currentActivities,withErrands,planningStart,planningDate,inPlanningWindow,fitnessPhases,date,iso,add,days,weekStart,overlaps,fmt,type Activity,type Category} from './data';
import LocalPlanner from './local-planner';
import Fitness from './fitness';
import Diet from './diet';
import School from './school';
import WardrobePage from './wardrobe/WardrobePage';
import FullChecklistDialog from './full-checklist-dialog';
import {loadFullChecklists,toggleDay,setRowDone,isComplete,type Section} from './full-checklist';
import AIProjects from './ai-projects';
import ProjectBacklog from './project-backlog';
import {aiProjectSeed,projectGroups,learningSupplementSeed,migrateFitnessDates} from './data';
import {mergeLearningActivities} from './learning-supplements';
import Learning from './learning';
import Bass from './bass';
import {emptyProgress,previousProgressKey,progressKey,setSessionCompletion,stopTimer,type BassProgress} from './bass-progress';
import {mergeBass,bassKey,currentBassId,rescheduleBassProgress,localDate,bassSeed} from './bass-data';
const workspaces=[...categories.filter(category=>category!=='Work Projects'),...labs,'School','Wardrobe'] as const;
const pages=['Calendar','Project Roadmap',...workspaces] as const;
type Page=typeof pages[number]; type View='Month'|'Week'|'Day';
const completionFilterPages: Page[] = ['AI Projects','AI Learning','Calendar','Project Roadmap',...labs];
const completionFilterKey = (page: Page) => 'chief-of-staff-hide-finished:' + page;
const storageKey='chief-of-staff-activities-v1';
const errandsKey='chief-of-staff-errands-2026-12-27';
const fitnessMigrationKey='chief-of-staff-fitness-75hard-v1';
const roadmapEnd=fitnessPhases[fitnessPhases.length-1].end;
const roadmapDays=days(planningStart,roadmapEnd)+1;
const firstSundayOffset=(7-date(planningStart).getUTCDay())%7;
const roadmapWeeks=Array.from({length:Math.ceil((roadmapDays-firstSundayOffset)/7)},(_,i)=>{
 const offset=firstSundayOffset+i*7;
 return {sunday:add(planningStart,offset),left:offset/roadmapDays*100};
});
const roadmapGridStyle={
 '--week-offset':(firstSundayOffset/roadmapDays*100)+'%',
 '--week-width':(7/roadmapDays*100)+'%',
} as CSSProperties;
const tint=(c:Category)=>({'--accent':colors[c]} as CSSProperties);
const taskColor=(a:CalendarTask)=>a.action?.kind==='cfa' ? cfaColor : a.project===labs[1] ? '#95611d' : a.project===labs[2] ? '#5965a0' : colors[a.category];
const taskLabel=(a:CalendarTask)=>a.dailyChecklist ? 'Daily checklist' : a.action?.kind==='study' ? 'AI System Design' : a.project || a.category;
const taskInfo=(a:CalendarTask)=>[taskLabel(a),a.minutes ? timeLabel(a.minutes) : ''].filter(Boolean).join(' · ');
function shortLabel(a:CalendarTask){
 if(a.dailyChecklist)return '75Hard';
 switch(a.action?.kind){
  case 'workout': return a.action.section==='Strength Workout'?a.action.host.workout?.name:a.action.section==='Cardio Workout'?'Cardio':'Clean';
  case 'cfa': return 'CFA';
  case 'project': return a.project===labs[1]?'Quant':a.project===labs[2]?'Team':'NCAA';
  case 'study': return 'AI';
  default: return a.title;
 }
}
function ActivityPageLink({activity}:{activity:Activity}){
 if(activity.category==='Work Projects')return null;
 const workspace=labName(activity.project) || activity.category;
 const query=new URLSearchParams({workspace,activity:activity.id});
 return <a className="activity-page-link" href={`?${query}`} target="_blank" rel="noopener">Open {workspace} in a new tab <span aria-hidden="true">↗</span></a>;
}
export default function App(){
 const published = process.env.NEXT_PUBLIC_PLANNER_PUBLICATION || '';
 const [ready,setReady] = useState(!published);
 const [problem,setProblem] = useState(false);
 useEffect(()=>{
   if (!published) return;
   try {loadPublication(window.localStorage,published);setReady(true)}
   catch {setProblem(true)}
 },[published]);
 if(process.env.NEXT_PUBLIC_LOCAL_PLANNER === '1') return <LocalPlanner><Planner/></LocalPlanner>;
 if(problem) return <p role="alert">The published planner could not be loaded. <button onClick={()=>location.reload()}>Retry</button></p>;
 return ready ? <Planner/> : <p>Opening planner…</p>;
}
function loadActivities(rows:Activity[]){return loadFullChecklists(mergeBass(currentActivities(rows)))}
function Planner(){
 const openedLink=useRef(false);
 const tracking=useAi75();
 const [planSelection,setPlanSelection]=useState('');
 const [section,setSection]=useState<Section>();
 const [lesson,setLesson]=useState<CalendarTask>();
 const planDay=dayById.get(planSelection);
 const planBar=barById.get(planSelection);
 function openDay(d:PlanDay){setEditing(null);setPlanSelection(d.id)}

 const [hiddenByPage,setHiddenByPage]=useState<Partial<Record<Page,boolean>>>({});
 useEffect(()=>{
  try {
   const saved: Partial<Record<Page,boolean>> = {};
   for(const name of completionFilterPages) saved[name]=plannerStorage().getItem(completionFilterKey(name))==='true';
   setHiddenByPage(saved);
  } catch { /* The filters also work in memory when browser storage is unavailable. */ }
 },[]);
 const [linkedId,setLinkedId]=useState('');

 const [bassProgress,setBassProgress]=useState<BassProgress>(emptyProgress);const [bassDate,setBassDate]=useState(()=>bassSeed.some(a=>a.start===localDate())?localDate():bassSeed[0].start);
 const [page,setPage]=useState<Page>('Calendar');const [activities,setActivities]=useState<Activity[]>(()=>loadActivities(withErrands(seed)));const [loaded,setLoaded]=useState(false);const [anchor,setAnchorDate]=useState(planningStart);const setAnchor=(value:string)=>setAnchorDate(planningDate(value));const [view,setView]=useState<View>('Month');const [filter,setFilter]=useState<Category|Lab|typeof cfaLabel|'All'>('All');const [editing,setEditing]=useState<Activity|null>(null);const [error,setError]=useState('');
 useEffect(()=>{
  setAnchor(chicagoDate());
  if(window.matchMedia('(max-width: 600px)').matches)setView('Day');
 },[]);
 useEffect(()=>{try{const stored=plannerStorage().getItem(storageKey);if(stored){const savedActivities=JSON.parse(stored);if(Array.isArray(savedActivities)){
 const rows=plannerStorage().getItem(errandsKey)?savedActivities:withErrands(savedActivities);
 const parsed=plannerStorage().getItem(fitnessMigrationKey)?rows:migrateFitnessDates(rows);
 const supplementMigration='chief-of-staff-learning-supplements-v08';if(!plannerStorage().getItem(supplementMigration)){const merged=mergeLearningActivities(parsed,learningSupplementSeed);parsed.splice(0,parsed.length,...merged);plannerStorage().setItem(storageKey,JSON.stringify(parsed));plannerStorage().setItem(supplementMigration,'1')}const projectMigration='chief-of-staff-ai-projects-v06';if(!plannerStorage().getItem(projectMigration)){for(const a of aiProjectSeed)if(!parsed.some((x:Activity)=>x.id===a.id))parsed.push(a);plannerStorage().setItem(storageKey,JSON.stringify(parsed));plannerStorage().setItem(projectMigration,'1')}const migration='chief-of-staff-learning-schedule-v05';if(!plannerStorage().getItem(migration)){const updated=parsed.map((a:Activity)=>a.id==='learn-1'&&a.start==='2026-12-07'&&a.end==='2026-12-31'?{...a,title:'AI Engineering',end:'2026-12-20',notes:'Chip Huyen'}:a);for(const a of seed.filter(a=>['learn-llm','learn-agentic','learn-fde','learn-production'].includes(a.id)))if(!updated.some((x:Activity)=>x.id===a.id))updated.push(a);plannerStorage().setItem(storageKey,JSON.stringify(updated));plannerStorage().setItem(migration,'1');setActivities(loadActivities(updated))}else setActivities(loadActivities(parsed))}}}catch{setError('Saved data could not be loaded.')}try{const saved=plannerStorage().getItem(progressKey);if(saved)setBassProgress(stopTimer({...emptyProgress(),...JSON.parse(saved)}));else {const prior=plannerStorage().getItem(previousProgressKey);if(prior)setBassProgress(rescheduleBassProgress(stopTimer({...emptyProgress(),...JSON.parse(prior)})))}}catch{setError('Bass progress could not be loaded.')}setLoaded(true)},[]);
 useEffect(()=>{if(loaded){try{plannerStorage().setItem(storageKey,JSON.stringify(activities));plannerStorage().setItem(errandsKey,'1');plannerStorage().setItem(fitnessMigrationKey,'1');plannerStorage().setItem('chief-of-staff-ai-projects-v06','1');plannerStorage().setItem('chief-of-staff-learning-supplements-v08','1')}catch{setError('Browser storage unavailable; changes may not persist.')}}},[activities,loaded]);
 useEffect(()=>{if(loaded){try{plannerStorage().setItem(progressKey,JSON.stringify(bassProgress))}catch{setError('Bass progress could not be saved.')}}},[loaded,bassProgress]);
 useEffect(()=>{if(loaded)setActivities(old=>old.map(a=>a.id.startsWith(bassKey)?{...a,completed:bassProgress.sessions[a.start]?.status==='completed'}:a))},[loaded,bassProgress]);
 useEffect(()=>{
  if(!loaded || openedLink.current)return;
  openedLink.current=true;
  const query=new URLSearchParams(window.location.search);
  const id=currentBassId(query.get('activity')||'');
  const linkedDay=dayById.get(id);
  const linkedBar=barById.get(id);
  if(linkedDay || linkedBar) {
   const target=labName((linkedDay || linkedBar)!.project);
   setPage(target || 'AI Learning');setPlanSelection(id);return;
  }
  const activity=activities.find(a=>a.id===id);
  if(activity?.category==='Work Projects'){
   setEditing(activity);
   return;
  }
  const workspace=labName(activity?.project || null) ?? activity?.category ?? pages.find(name=>name===query.get('workspace'));
  if(!workspace)return;
  setPage(workspace);
  if(activity){
   setLinkedId(activity.id);
   if(activity.completed && workspace==='AI Projects'){
    setHiddenByPage(old=>({...old,[workspace]:false}));
   }
   if(workspace==='Bass')setBassDate(activity.start);
  }
 },[loaded,activities]);
 useEffect(()=>{
  if(linkedId)document.getElementById('activity-'+linkedId)?.focus();
 },[linkedId]);
 useEffect(()=>{
  function refresh(event:StorageEvent){
   if(event.storageArea!==localStorage || !event.newValue)return;
   try{
    if(event.key===storageKey)setActivities(loadActivities(JSON.parse(plannerStorage().getItem(storageKey) || '[]')));
    if(event.key===progressKey)setBassProgress({...emptyProgress(),...JSON.parse(plannerStorage().getItem(progressKey) || '{}')});
   }catch{setError('Updated activity or practice data could not be loaded.')}
  }
  window.addEventListener('storage',refresh);
  return ()=>window.removeEventListener('storage',refresh);
 },[]);
 function openActivity(a:CalendarTask){
  if(a.dailyChecklist){setSection(undefined);setEditing(a);return}
  const action=a.action;
  if(action?.kind==='workout'){
   setSection(action.section);setEditing(action.host);return;
  }
  if(action?.kind==='study'){setLesson(a);return}
  if(action?.kind==='cfa'){
   if(a.start>chicagoDate())setLesson(a);
   else window.location.assign('/cfa?session='+encodeURIComponent(action.session));
   return;
  }
  if(dayById.has(a.id)||barById.has(a.id)){setPlanSelection(a.id);return}
  if(page!=='Calendar' && a.id.startsWith(bassKey)){setBassDate(a.start);navigate('Bass')}else setEditing(activities.find(row=>row.id===a.id) || a)}
 const hideFinished=!!hiddenByPage[page];
 function changeHideFinished(checked:boolean){
  setHiddenByPage(old=>({...old,[page]:checked}));
  try {plannerStorage().setItem(completionFilterKey(page),String(checked))}
  catch {setError('The filter applies for this visit. Your preference could not be saved.')}
 }
 const retained=retainedSchedule(activities).map(a=>a.checklist&&dayByDate.has(a.start)?{...a,completed:isComplete(a,a.checklist,true)&&dayKeys(dayByDate.get(a.start)!).every(key=>tracking.progress[key]===true)}:a);
 const bars=roadmapBars(tracking.progress);
 const schedule:CalendarTask[]=page==='Calendar'?calendarTasks(retained,tracking.progress):inPlanningWindow(currentActivities([...retained,...bars]));
 const visible=schedule.filter(a=>(page!=='Calendar'||a.onCalendar!==false)&&(filter==='All'||(a.action?.kind==='cfa'?filter===cfaLabel:a.category===filter||a.project===filter))&&(!hideFinished||!a.completed));
 const workspaceTasks=visible.filter(a=>a.category===page).sort((a,b)=>a.start.localeCompare(b.start));
 const roadmapPeriod=page==='Project Roadmap'?visible.filter(a=>overlaps(a,planningStart,roadmapEnd)):[];
 const roadmapActivities=roadmapPeriod.filter(a=>a.onRoadmap!==false).sort((a,b)=>a.start.localeCompare(b.start));
 const removedFromRoadmap=roadmapPeriod.filter(a=>a.onRoadmap===false);
 function restoreRoadmapActivity(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const id=new FormData(event.currentTarget).get('activity');
  setActivities(old=>old.map(a=>a.id===id?{...a,onRoadmap:true}:a));
  event.currentTarget.reset();
 }
 const ws=weekStart(anchor);const we=add(ws,6);
 function navigate(p:Page){
  const url=new URL(window.location.href);
  if(labName(p) || url.searchParams.has('workspace') || url.searchParams.has('activity')){
   url.searchParams.delete('workspace');url.searchParams.delete('activity');
   if(labName(p))url.searchParams.set('workspace',p);
   window.history.replaceState(window.history.state,'',url);
  }
  setLinkedId('');setPage(p);setFilter('All');
 }
 function shift(n:number){if(view==='Month'){const d=date(anchor);d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);setAnchor(iso(d))}else setAnchor(add(anchor,n*(view==='Week'?7:1)))}
 function create(){setEditing({id:'',title:'',category:labName(page)?'AI Projects':categories.includes(page as Category)?page as Category:filter==='All'?'Work Projects':filter===cfaLabel?'AI Learning':labName(filter)?'AI Projects':filter as Category,start:anchor,end:anchor,notes:'',completed:false,project:labName(page) || labName(filter) || (page==='AI Projects'?'NCAA Tournament':undefined)})}
 const calendarItem=page==='Calendar' && editing?.id ? activities.find(a=>a.id===editing.id) : undefined;
 const checklistItem=editing?.checklist?activities.find(a=>a.id===editing.id):undefined;
 const practiceItem=calendarItem?.id.startsWith(bassKey) ? calendarItem : undefined;
 function save(e:FormEvent){e.preventDefault();if(!editing||!editing.title.trim()||editing.end<editing.start)return;const a={...editing,title:editing.title.trim(),id:editing.id||crypto.randomUUID()};setActivities(old=>[...old.filter(x=>x.id!==a.id),{...a,completed:old.find(x=>x.id===a.id)?.completed??a.completed}]);setEditing(null)}
 function toggleTask(a:CalendarTask){
  const action=a.action;
  if(!action){toggle(a.id);return}
  if(action.kind==='workout'){
   setActivities(old=>old.map(host=>host.id===action.host.id
    ?setRowDone(host,action.section,!a.completed,dayByDate.has(host.start)):host));
   return;
  }
  tracking.change(Object.fromEntries(action.keys.map(key=>[key,!a.completed])));
 }
 function toggle(id:string){
  const d=dayById.get(id);
  if(d){const done=!finished(d,tracking.progress);tracking.change(Object.fromEntries(keysFor(d).map(k=>[k,done])));return}
  const host=retained.find(a=>a.id===id&&a.checklist), agenda=host&&dayByDate.get(host.start);
  if(host&&agenda) tracking.change(Object.fromEntries(dayKeys(agenda).map(k=>[k,!host.completed])));
  if(id.startsWith(bassKey)){const d=id.slice(bassKey.length);setBassProgress(p=>setSessionCompletion(p,d,p.sessions[d]?.status!=='completed'));return}setActivities(old=>old.map(a=>a.id!==id?a:a.checklist?toggleDay({...a,completed:host?.completed ?? a.completed},dayByDate.has(a.start)):{...a,completed:!a.completed}))}
 const monthFirst=anchor.slice(0,7)+'-01';const first=weekStart(monthFirst);const nextMonth=date(monthFirst);nextMonth.setUTCMonth(nextMonth.getUTCMonth()+1);const last=add(iso(nextMonth),-1);const weekCount=Math.ceil((days(first,last)+1)/7);
 function weekRow(start:string){const end=add(start,6);const events=visible.filter(a=>overlaps(a,start,end));return <div className="calendar-week" key={start}><div className="day-grid">{Array.from({length:7},(_,i)=>{const d=add(start,i);if(d<planningStart)return <span key={d} aria-hidden="true"/>;return <button key={d} className={'day-cell '+(view==='Month'&&d.slice(0,7)!==anchor.slice(0,7)?'muted ':'')+(d===anchor?'selected':'')} onClick={()=>{setAnchor(d);if(window.matchMedia('(max-width: 600px)').matches)setView('Day')}} aria-label={fmt(d,{dateStyle:'full'})}>{date(d).getUTCDate()}</button>})}</div><div className="event-grid">{events.map(a=><button key={a.id} className={'event '+(a.completed?'done':'')} style={{'--accent':taskColor(a),gridColumn:`${Math.max(0,days(start,a.start))+1} / ${Math.min(6,days(start,a.end))+2}`} as CSSProperties} onClick={()=>openActivity(a)} aria-label={a.title} title={a.title+' · '+taskInfo(a)}><span className="calendar-name">{a.compact || a.title}</span><span className="calendar-short" aria-hidden="true">{shortLabel(a)}</span></button>)}</div></div>}
 function task(a:CalendarTask){
  return <div className="task" key={a.id}>
   <input type="checkbox" checked={a.completed} onChange={()=>toggleTask(a)} aria-label={'Complete '+a.title}/>
   <button className="task-text" onClick={()=>openActivity(a)}>
    <span className={a.completed?'done':''}>{a.title}</span>
    <small><i className="dot" style={{background:taskColor(a)}}/>{taskInfo(a)}</small>
   </button>
  </div>
 }
 function weekList(){
  const groups=new Map<string,CalendarTask[]>();
  for(const a of visible){
   if(!overlaps(a,ws,we))continue;
   const start=a.start<ws?ws:a.start;
   if(!groups.has(start))groups.set(start,[]);
   groups.get(start)!.push(a);
  }
  return [...groups].map(([start,rows])=><section className="agenda-date" key={start}>
   <h3><button onClick={()=>{setAnchor(start);setView('Day')}}>{fmt(start,{weekday:'long',month:'short',day:'numeric'})}</button></h3>
   {rows.map(task)}
  </section>)
 }
 return <div className="shell"><aside className="sidebar"><div className="brand">Chief of Staff</div><div className="nav-label">Planning</div>{pages.slice(0,2).map((p,i)=><button key={p} onClick={()=>navigate(p)} className={'nav '+(page===p?'active':'')}><span className="nav-icon" aria-hidden>{i===0?'▦':'☷'}</span>{p}</button>)}<div className="nav-label workspace-label">Workspaces</div>{workspaces.map(p=><button key={p} onClick={()=>navigate(p)} className={'nav '+(page===p?'active':'')}><i className="dot" style={{background:p==='NCAA Tournament'?'#439da8':p==='KJ Quant Lab'?'#aa793e':p===labs[2]?'#5965a0':p==='School'?'#4f7f83':p==='Wardrobe'?'#8a6a50':colors[p]}}/>{p}</button>)}<a className="nav" href="/learnastra" style={{textDecoration:"none"}}><i className="dot" style={{background:"#175679"}}/>LearnAstra</a><a className="nav" href="/cfa" style={{textDecoration:"none"}}><i className="dot" style={{background:"#187766"}}/>CFA Level II</a></aside><main><header className="page-header"><div><h1>{page}</h1>{page==='Calendar'&&<p>Your commitments, projects and routines in one place.</p>}</div><div className="page-actions">
 {page==='Calendar'&&<button className="secondary" onClick={()=>setPlanSelection('history')}>75-day plan</button>}
 {completionFilterPages.includes(page)&&<label className="completion-filter"><input type="checkbox" checked={hideFinished} onChange={e=>changeHideFinished(e.target.checked)}/>Hide finished tasks</label>}
 {page!=='School'&&page!=='Wardrobe'&&<button className="primary" onClick={create}>{page==='AI Projects'?'+ Add project':'+ Add activity'}</button>}</div></header>{(error||tracking.problem)&&<p role="alert">{error||tracking.problem}</p>}
 {page==='Calendar'&&<nav aria-label="Study rooms" className={links.rooms}>
   <div><a href="/cfa">CFA Level II ↗</a><span><a href="/cfa?tab=flashcards">Flashcards</a><a href="/cfa?tab=questions">Questions</a><a href="/cfa?tab=flagged">Flagged</a></span></div>
   <div><a href="/learnastra">LearnAstra ↗</a><span><a href="/learnastra?tab=flashcards">Flashcards</a><a href="/learnastra?tab=practice">Interview practice</a><a href="/learnastra?tab=review">Revisit</a></span></div>
 </nav>}
 {page==='Calendar'?<div className="calendar-layout"><section className="panel calendar-panel"><div className="calendar-toolbar"><h2>{fmt(anchor,{month:'long',year:'numeric'})}</h2><div className="arrows"><button disabled={(view==='Month'?monthFirst:view==='Week'?ws:anchor)<=planningStart} onClick={()=>shift(-1)} aria-label="Previous period">‹</button><button onClick={()=>shift(1)} aria-label="Next period">›</button></div><button className="calendar-today" onClick={()=>setAnchor(chicagoDate())}>Today</button><div className="segments">{(['Month','Week','Day'] as View[]).map(v=><button key={v} className={v===view?'chosen':''} onClick={()=>setView(v)}>{v}</button>)}</div></div>{view!=='Day'?<><div className="weekdays">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-grid" style={{gridTemplateRows:`repeat(${view==='Month'?weekCount:1},minmax(min-content,auto))`}}>{(view==='Month'?Array.from({length:weekCount},(_,i)=>add(first,i*7)):[ws]).map(weekRow)}</div></>:<div className="day-view"><h3>{fmt(anchor,{dateStyle:'full'})}</h3>{visible.filter(a=>overlaps(a,anchor,anchor)).map(task)}{!visible.some(a=>overlaps(a,anchor,anchor))&&<p className="empty">No scheduled activities.</p>}</div>}<div className="legend">{([...categories,cfaLabel,...labs] as const).map(c=><button key={c} className={filter!=='All'&&filter!==c?'faded':''} onClick={()=>setFilter(filter===c?'All':c)}><i className="dot" style={{background:c===cfaLabel?cfaColor:c===labs[0]?colors['AI Projects']:c===labs[1]?'#aa793e':c===labs[2]?'#5965a0':colors[c]}}/>{c}</button>)}<button onClick={()=>setFilter('All')}>All categories</button></div></section><section className="panel week-panel"><h2>Week agenda</h2><p className="subtle">{fmt(planningDate(ws))} – {fmt(we)}</p>{weekList()}{!visible.some(a=>overlaps(a,ws,we))&&<p className="empty">No activities scheduled.</p>}</section></div>:page==='Project Roadmap'?<section className="panel roadmap"><div className="toolbar"><h2>Project timeline</h2><select aria-label="Category" value={filter} onChange={e=>setFilter(e.target.value as Category|'All')}><option>All</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div><div className="road-scroll"><div className="road-inner" style={roadmapGridStyle}><div className="road-row road-heading"><span>Activity</span><div className="road-track">{roadmapWeeks.map(({sunday,left})=><span key={sunday} style={{left:`${left}%`}} title={fmt(sunday,{dateStyle:'full'})}>{fmt(sunday)}</span>)}</div></div>{roadmapActivities.map(a=>{const l=Math.max(0,days(planningStart,a.start));const r=Math.min(roadmapDays,days(planningStart,a.end)+1);return <div className="road-row" key={a.id}><div><button className="road-title" onClick={()=>openActivity(a)}>{a.title}<small>{fmt(a.start)} – {fmt(a.end)}</small></button>{a.onCalendar===false && !barById.has(a.id) && <button className="activity-page-link" aria-label={'Add '+a.title+' to calendar'} onClick={()=>setActivities(old=>old.map(item=>item.id===a.id?{...item,onCalendar:true}:item))}>Add to calendar</button>}</div><div className="road-track"><button className={'road-bar '+(a.completed?'done':'')} style={{...tint(a.category),left:`${l/roadmapDays*100}%`,width:`${(r-l)/roadmapDays*100}%`}} onClick={()=>openActivity(a)} title={a.title}/></div></div>})}</div></div>{!roadmapActivities.length&&<p className="empty">No activities in this planning period.</p>}
 {removedFromRoadmap.length>0 && <details>
  <summary>Restore an activity</summary>
  <form className="toolbar" onSubmit={restoreRoadmapActivity}>
   <select name="activity" aria-label="Activity to restore" defaultValue="" required>
    <option value="" disabled>Select an activity</option>
    {removedFromRoadmap.map(a=><option key={a.id} value={a.id}>{a.title} · {fmt(a.start)} · {a.category}</option>)}
   </select>
   <button className="secondary" type="submit">Add to roadmap</button>
  </form>
 </details>}</section>:page==='NCAA Tournament'||page==='KJ Quant Lab'||page===labs[2]?<LabWorkspace key={page} lab={page} progress={tracking.progress} open={openDay} hideFinished={hideFinished} extra={retained.filter(a=>a.category==='AI Projects'&&!replaced(a)&&labName(a.project)===page)} edit={openActivity}/>:page==='School'?<School/>:page==='Wardrobe'?<WardrobePage/>:page==='AI Projects'?<><AIProjects activities={[...retained,...bars]} hideFinished={hideFinished} onEdit={openActivity}/><ProjectBacklog/></>:page==='Fitness'?<Fitness activities={inPlanningWindow(activities)} initialActivityId={linkedId}/>:page==='Diet'?<Diet/>:page==='AI Learning'?<Learning planCourse={<PlanCourse {...tracking} hideFinished={hideFinished}/>} hideFinished={hideFinished} initialActivityId={linkedId}/>:page==='Bass'?<Bass key={bassDate} progress={bassProgress} setProgress={setBassProgress} activities={activities} initialDate={bassDate} ready={loaded}/>:<section className="panel category-panel"><h2>Activities</h2>{workspaceTasks.map(a=><article key={a.id} className="activity-row" style={tint(a.category)}><input type="checkbox" checked={a.completed} onChange={()=>toggle(a.id)} aria-label={'Complete '+a.title}/><button id={'activity-'+a.id} onClick={()=>openActivity(a)}><strong className={a.completed?'done':''}>{a.title}</strong><span>{a.notes}</span></button><span className="activity-date">{fmt(a.start)} – {fmt(a.end)}</span></article>)}{!workspaceTasks.length&&<div className="empty"><p>{hideFinished?'No unfinished activities.':'No activities defined yet.'}</p><button className="secondary" onClick={create}>Add activity</button></div>}</section>}
 </main>{lesson?<PlanDialog title={taskLabel(lesson)} close={()=>setLesson(undefined)}>
   <div className="plan-detail">
    <p className="subtle">{fmt(lesson.start,{dateStyle:'full'})} · {timeLabel(lesson.minutes || 0)}</p>
    <h3>{lesson.title}</h3>
    {lesson.action?.kind==='study'?<>
     <StudyChecks day={lesson.action.day} {...tracking}/>
     <p>{lesson.action.day.practice}</p>
    </>:<p>This session opens at midnight Chicago time on {fmt(lesson.start,{month:'long',day:'numeric'})}.</p>}
   </div>
  </PlanDialog>:planSelection==='history'?<PlanDialog title="75-day plan and earlier entries" close={()=>setPlanSelection('')}><PlanHistory activities={inPlanningWindow(activities)}/></PlanDialog>
 :planDay?<PlanDialog title={planDay.title} close={()=>setPlanSelection('')}><DayDetail key={planDay.id} day={planDay} {...tracking} openLab={lab=>{setPlanSelection('');navigate(lab)}}/></PlanDialog>
 :planBar?<PlanDialog title={planBar.title} close={()=>setPlanSelection('')}><p>{planBar.notes}</p><DayList days={planDays(planBar)} progress={tracking.progress} open={openDay}/></PlanDialog>
 :checklistItem?<FullChecklistDialog activity={checklistItem} initialSection={section} agenda={dayByDate.has(checklistItem.start)?{day:dayByDate.get(checklistItem.start)!,...tracking,open:openDay}:undefined} onClose={()=>{setSection(undefined);setEditing(null)}}
   onCheck={(name,done)=>setActivities(old=>old.map(a=>a.id===checklistItem.id?setRowDone(a,name,done,dayByDate.has(a.start)):a))}/>:practiceItem?<div className="overlay" onClick={()=>setEditing(null)}>
  <section className="dialog" role="dialog" aria-modal="true" aria-label={practiceItem.title} onClick={e=>e.stopPropagation()}>
   <div className="toolbar"><h2>{practiceItem.title}</h2><button type="button" className="secondary" onClick={()=>setEditing(null)}>Close</button></div>
   <p>{fmt(practiceItem.start,{dateStyle:'full'})}</p><p>{practiceItem.notes}</p>
   <ActivityPageLink activity={practiceItem}/>
  </section></div>:editing&&<div className="overlay" onClick={()=>setEditing(null)}><form role="dialog" aria-modal="true" aria-label={editing.id?'Edit activity':'Add activity'} className="dialog" onSubmit={save} onClick={e=>e.stopPropagation()}><div className="toolbar"><h2>{editing.id?'Edit activity':'Add activity'}</h2><button type="button" className="secondary" onClick={()=>setEditing(null)}>Close</button></div><label>Title<input required value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label><label>Category<select value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value as Category})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>{editing.category==='AI Projects'&&<label>Project group<select value={editing.project||''} onChange={e=>setEditing({...editing,project:e.target.value})}><option value="">Unassigned</option>{projectGroups.map(g=><option key={g}>{g}</option>)}</select></label>}<div className="date-fields"><label>Start<input type="date" required min={planningStart} value={editing.start} onChange={e=>setEditing({...editing,start:e.target.value,end:e.target.value>editing.end?e.target.value:editing.end})}/></label><label>End<input type="date" required min={editing.start} value={editing.end} onChange={e=>setEditing({...editing,end:e.target.value})}/></label></div><label>Notes<textarea rows={4} value={editing.notes} onChange={e=>setEditing({...editing,notes:e.target.value})}/></label>{calendarItem&&<ActivityPageLink activity={calendarItem}/>}<div className="dialog-actions">{editing.id&&<button type="button" className="danger" onClick={()=>{if(window.confirm('Delete this activity?')){setActivities(old=>old.filter(a=>a.id!==editing.id));setEditing(null)}}}>Delete</button>}<button className="primary" type="submit">Save activity</button></div></form></div>}</div>
}
