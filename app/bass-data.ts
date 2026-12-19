import {periods} from './bass-curriculum';
import studyData from './bass-study-data.json';
import type {BassProgress} from './bass-progress';
import rawSessions from '../bass-practice-module/data/daily_sessions.json';
import rawBlocks from '../bass-practice-module/data/training_blocks.json';
import exercises from '../bass-practice-module/data/exercises.json';
import songs from '../bass-practice-module/data/repertoire.json';
import assessments from '../bass-practice-module/data/assessments.json';
import rhythms from '../bass-practice-module/data/rhythm_patterns.json';
import type {Activity} from './data';
export type SeedTask={id:string;category:string;minutes:number;exercise_id?:string;song_id?:string;instructions?:string};
export type SeedSession={id:string;date:string;block_id:string;day_in_block:number;technique:string;stage:string;minutes:number;tasks:SeedTask[];focus:string;assessment?:string|null;low_intensity:boolean};
export type Block={id:string;title:string;start_date:string;end_date:string;exercise_ids?:string[];song_ids:string[];week_1?:string;week_2?:string;advancement:string};
export const sessions:SeedSession[]=rawSessions; export const blocks:Block[]=rawBlocks;
export {exercises,songs,assessments,rhythms};
export const bassKey='bass-practice:2027:';
const previousBassKey='bass-practice:local:';
export const bassSeed:Activity[]=studyData.blocks.flatMap(block=>block.dates.map(date=>({
  id:bassKey+date,title:'Bass practice',category:'Bass' as const,start:date,end:date,
  notes:block.title+' · Guided practice · 60 minutes',completed:false,dailyScheduleVersion:2,onCalendar:false,onRoadmap:false,
})));

// The earlier plan included seven review days after the ten blocks.
const previousDayIndex=new Map(sessions.map((session,i)=>[session.date,i]));
export function currentBassId(id:string){
  if(!id.startsWith(previousBassKey))return id;
  const i=previousDayIndex.get(id.slice(previousBassKey.length));
  return i===undefined?id:bassSeed[i]?.id;
}
export function mergeBass(activities:Activity[]){
  const ids=new Set(activities.map(a=>a.id));
  const result:Activity[]=[];
  for(const a of activities){
    const id=currentBassId(a.id);
    if(id===a.id){
      result.push(id.startsWith(bassKey) && !a.dailyScheduleVersion
        ? {...a, dailyScheduleVersion:2, onCalendar:false} : a);
      continue;
    }
    if(!id||ids.has(id))continue;
    const i=previousDayIndex.get(a.id.slice(previousBassKey.length))!;
    const scheduled=bassSeed[i],original=sessions[i];
    const originalNotes=blocks.find(b=>b.id===original.block_id)?.title+' · '+original.focus+' · 60 minutes';
    const revisedNotes=periods.find(b=>original.date>=b.start&&original.date<=b.end)?.title+' · Guided practice · 60 minutes';
    const notes=a.notes===originalNotes||a.notes===revisedNotes?scheduled.notes:a.notes;
    result.push({...a,...scheduled,title:a.title,notes});
    ids.add(id);
  }
  return [...result,...bassSeed.filter(a=>!ids.has(a.id))];
}

export function rescheduleBassProgress(previous:BassProgress):BassProgress{
  const logs:BassProgress['sessions']={};
  for(const [oldDate,log] of Object.entries(previous.sessions)){
    const index=previousDayIndex.get(oldDate);
    if(index===undefined){logs[oldDate]=log;continue}
    const date=bassSeed[index]?.start;
    if(!date)continue;
    const tasks=log.tasks && Object.fromEntries(Object.entries(log.tasks).map(([id,value])=>[
      id.startsWith(oldDate+'-')?date+id.slice(oldDate.length):id,value.done?{...value,done:false}:value,
    ]));
    logs[date]={...log,status:'planned',...(tasks && {tasks})};
  }
  return {...previous,sessions:logs};
}
export const pitches=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const strings=[{name:'G',midi:43},{name:'D',midi:38},{name:'A',midi:33},{name:'E',midi:28}];
export function pitch(midi:number){return pitches[((midi%12)+12)%12]}
export function frequency(midi:number){return 440*2**((midi-69)/12)}
export function clickAllowed(step:number,sub:number,mode:string){const beat=Math.floor(step/sub)%4, offset=step%sub,bar=Math.floor(step/(4*sub));return mode==='all'||(offset===0&&(mode==='2/4'?(beat===1||beat===3):mode==='1/3'?(beat===0||beat===2):mode==='once/bar'?beat===0:mode==='4 on/off'?Math.floor(bar/4)%2===0:false))}
export function localDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
