import type {FullChecklist} from './full-checklist';
import {courses} from './learning-data';
import {learnGenAI,legalModules} from './learning-supplements';
export const categories = ['Work Projects','AI Projects','AI Learning','Fitness','Diet','Bass'] as const;
export type Category = typeof categories[number];
export const colors: Record<Category,string> = {'Work Projects':'#668ac5','AI Projects':'#439da8','AI Learning':'#9178bf',Fitness:'#4b9c79',Diet:'#c99b4e',Bass:'#bd7995'};
export type Activity = {id:string; title:string; category:Category; start:string; end:string; notes:string; completed:boolean; onCalendar?:boolean; onRoadmap?:boolean; project?:string; dailyScheduleVersion?:2|3|4|5|6|7|8|9; retiredWorkouts?:Activity[]; checklist?:FullChecklist; workout?:{phaseId:string;name:string;cardio?:string}};
export const planningStart='2027-01-01', planningEnd='2027-05-02';
export const originalFitnessPhases = [
 {id:'fitness-2',title:'75Hard Full',start:'2026-12-13',end:'2027-02-25',notes:'6-day split'},
 {id:'fitness-3',title:'75 Hard Phase 1',start:'2027-03-08',end:'2027-04-06',notes:'4-day split'},
 {id:'fitness-5',title:'75 Hard Phase 2',start:'2027-04-12',end:'2027-05-11',notes:'5-day split'},
 {id:'fitness-6',title:'75 Hard Phase 3',start:'2027-05-17',end:'2027-06-15',notes:'5-day split'},
];
export const version5Phases = originalFitnessPhases.map(phase => ({
 ...phase, start: add(phase.start, 13), end: add(phase.end, 13),
}));
export const fitnessPhases = [
  {...originalFitnessPhases[0], start: '2027-01-01', end: '2027-03-16'},
  {...originalFitnessPhases[1], start: '2027-03-22', end: '2027-04-18'},
  {...originalFitnessPhases[2], start: '2027-04-19', end: '2027-05-16'},
  {...originalFitnessPhases[3], start: '2027-05-17', end: '2027-06-20'},
];
export const seed:Activity[] = [
 ...fitnessPhases.map(p=>[p.id,p.title,'Fitness',p.start,p.end,p.notes]),
 ['fitness-1','Cut and clean','Fitness','2026-12-07','2026-12-20','Training schedule not specified'],
 ['fitness-4','Florida','Fitness','2027-02-21','2027-02-26','Florida trip'],
 ...courses.map(c=>[c.id,c.name,'AI Learning',c.start,c.end,c.author]),
 ['learn-2','Codex optimization','AI Learning','2026-12-07','2026-12-31','Audit, clean up and optimize harness; proposed dates'],
 ['learn-3','Claude Code optimization','AI Learning','2026-12-07','2026-12-31','Audit, clean up and optimize harness; proposed dates'],
 ].map(([id,title,category,start,end,notes])=>({id,title,category:category as Category,start,end,notes,completed:false}));
const errands: Activity[] = [
  ['errand-mail-john-hancock', 'Mail John Hancock', '2027-01-04'],
].map(([id, title, start]) => ({
  id, title, start, end: start, category: 'Work Projects', notes: '', completed: false,
  onCalendar: true, onRoadmap: false,
}));

// Retired work items can still exist in saved activity lists. Match exact labels
// without shipping private task text in the public calendar.
const retiredWorkLabels = new Set([
  1302646217, 3998315975, 3186063963,
  2655152435, 2837503824, 3231478000, 2282977765,
]);
function labelId(s: string) {
  return Array.from(s.toLowerCase().trim()).reduce((n,c)=>Math.imul(n ^ c.charCodeAt(0),16777619) >>> 0,2166136261);
}
export function currentActivities(rows: Activity[]) {
  return rows.filter(a=>!(retiredWorkLabels.has(labelId(a.project || '')) ||
    (a.category === 'Work Projects' && retiredWorkLabels.has(labelId(a.title)))));
}

// Apply only to visible rows after checklist migration. Keep saved history intact.
export const planningDate = (value:string) => value < planningStart ? planningStart : value;
export function inPlanningWindow<T extends Activity>(rows:T[]):T[] {
  return rows.filter(row=>row.end >= planningStart)
    .map(row=>row.start < planningStart ? {...row, start:planningStart} : row);
}

export function withErrands(rows: Activity[]): Activity[] {
  const missing = errands.filter(task => !rows.some(row => row.id === task.id ||
    (row.title === task.title && row.start === task.start && row.end === task.end)));
  return [...rows, ...missing];
}
export const learningSupplementSeed:Activity[]=[{id:learnGenAI.id,title:learnGenAI.name,category:'AI Learning',start:learnGenAI.start,end:learnGenAI.end,notes:'15 curriculum components; parallel to LLM Track',completed:false},...legalModules.map((m):Activity=>({id:'legal-prep-'+m.id,title:'LegalQuants — '+m.title,category:'AI Learning',start:m.start,end:m.end,notes:`${m.hours} hours. ${m.method}`,completed:false}))];
seed.push(...learningSupplementSeed);
export const projectGroups=['NCAA Tournament','KJ Quant Lab','Data Science Team Skill','Legal AI'] as const;
export const aiProjectSeed:Activity[] = [
 ['ai-model-updates','Model updates','NCAA Tournament','2026-12-07','2026-12-20'],
 ['ai-app-build','App build','NCAA Tournament','2026-12-07','2026-12-20'],
 ['ai-matchup','Matchup Page','NCAA Tournament','2026-12-21','2027-01-24'],
 ['ai-simulator','Model Simulator','NCAA Tournament','2026-12-21','2027-01-24'],
 ['ai-rag','Tournament RAG','NCAA Tournament','2026-12-21','2027-01-24'],
 ['ai-legal-intelligence','AI Law Legal Intelligence','Legal AI','2027-01-25','2027-02-21'],
 ['ai-smart-model','Smart Model','NCAA Tournament','2027-02-22','2027-02-28'],
 ['ai-legal-placeholder-1','Legal AI Placeholder','Legal AI','2027-03-01','2027-04-04'],
 ['ai-legal-placeholder-2','Legal AI Placeholder','Legal AI','2027-04-05','2027-05-02'],
].map(([id,title,project,start,end])=>({id,title,project,category:'AI Projects',start,end,notes:'',completed:false}));
seed.push(...aiProjectSeed);
export function migrateFitnessDates(activities:Activity[]):Activity[]{
 return activities.map(activity=>{
  if(activity.category!=='Fitness')return activity;
  const phase=fitnessPhases.find(p=>p.id===activity.id);
  if(!phase)return activity;
  return {...activity,title:phase.title,start:phase.start,end:phase.end,completed:false};
 });
}
export function date(s:string){return new Date(s+'T12:00:00Z')}
export function iso(d:Date){return d.toISOString().slice(0,10)}
export function add(s:string,n:number){const d=date(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)}
export function days(a:string,b:string){return Math.round((date(b).getTime()-date(a).getTime())/86400000)}
export function weekStart(s:string){return add(s,-date(s).getUTCDay())}
export function overlaps(a:Activity,start:string,end:string){return a.start<=end&&a.end>=start}
export function fmt(s:string,opts:Intl.DateTimeFormatOptions={month:'short',day:'numeric'}){return date(s).toLocaleDateString('en-US',{...opts,timeZone:'UTC'})}
