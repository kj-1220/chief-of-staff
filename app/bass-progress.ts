import type {Attempt} from './bass-tools';
export const previousProgressKey='chief-of-staff-bass-progress-v1';
export const progressKey='chief-of-staff-bass-progress-v2';
export type DrillLog={baseline?:number|null;cleanTakes?:number|null;result?:string};
export type TaskLog={drills?:Record<string,DrillLog>;done?:boolean;seconds?:number;notes?:string;result?:string;technique?:string;subdivision?:string;baseline?:number;working?:number;cleanTakes?:number;accepted?:number};
export type SessionLog={status?:'planned'|'in_progress'|'completed'|'skipped';notes?:string;recording?:string;tasks?:Record<string,TaskLog>;metrics?:Record<string,number|null>};
export type SongLog={mastery?:number;recording?:string;tuning?:string;bpm?:number|null;sections?:string;history?:string};
export type BassProgress={sessions:Record<string,SessionLog>;songs:Record<string,SongLog>;attempts:Attempt[];timer?:{date:string;task:string;started:number}|null;tempos?:Record<string,number>;transcription?:string;transcriptionLink?:string;transcriptionTimestamp?:string};
export const epoch=()=>typeof performance!=='undefined'?performance.timeOrigin+performance.now():Date.now();
export const emptyProgress=():BassProgress=>({sessions:{},songs:{},attempts:[],timer:null,tempos:{}});
export function setSessionCompletion(p:BassProgress,date:string,completed:boolean):BassProgress{const next=p.timer?.date===date?stopTimer(p):p;const prior=next.sessions[date]||{};return {...next,sessions:{...next.sessions,[date]:{...prior,status:completed?'completed':'planned'}}}}
export function seconds(p:BassProgress,d:string,t:string,now:number){return (p.sessions[d]?.tasks?.[t]?.seconds||0)+(p.timer?.date===d&&p.timer.task===t?Math.max(0,(now-p.timer.started)/1000):0)}
export function sessionSeconds(p:BassProgress,date:string,now:number){
  const taskIds=new Set(Object.keys(p.sessions[date]?.tasks || {}));
  if(p.timer?.date===date) taskIds.add(p.timer.task);
  return Array.from(taskIds).reduce((total,id)=>total+seconds(p,date,id,now),0);
}
export function clock(n:number){return `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`}
export function stopTimer(p:BassProgress, now=epoch()):BassProgress{const timer=p.timer;if(!timer)return p;const s=p.sessions[timer.date]||{},t=s.tasks?.[timer.task]||{};return {...p,timer:null,sessions:{...p.sessions,[timer.date]:{...s,tasks:{...s.tasks,[timer.task]:{...t,seconds:Math.round((t.seconds||0)+Math.max(0,(now-timer.started)/1000))}}}}}}

export function toggleTaskTimer(p:BassProgress,date:string,task:string,now=epoch()):BassProgress{const same=p.timer?.date===date&&p.timer.task===task;const next=stopTimer(p,now);if(same)return next;return {...next,timer:{date,task,started:now},sessions:{...next.sessions,[date]:{...next.sessions[date],status:'in_progress'}}}}
export function changeSessionStatus(p:BassProgress,date:string,value:SessionLog['status'],now=epoch()):BassProgress{const next=p.timer?.date===date?stopTimer(p,now):p;return {...next,sessions:{...next.sessions,[date]:{...next.sessions[date],status:value}}}}
