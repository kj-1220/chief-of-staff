import {periods} from './bass-curriculum';
import studyData from './bass-study-data.json';
const studyPeriods=[...studyData.blocks,studyData.finalWeek];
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
export const bassKey='bass-practice:local:';
const legacySeed:Activity[]=sessions.map(s=>({id:bassKey+s.date,title:'Bass practice',category:'Bass',start:s.date,end:s.date,notes:`${blocks.find(b=>b.id===s.block_id)?.title} · ${s.focus} · 60 minutes`,completed:false}));
const v2Seed:Activity[]=legacySeed.map(a=>({...a,notes:`${periods.find(b=>a.start>=b.start&&a.start<=b.end)?.title} · Guided practice · 60 minutes`}));
export const bassSeed:Activity[]=legacySeed.map(a=>({...a,notes:`${studyPeriods.find(b=>a.start>=b.start&&a.start<=b.end)?.title} · Guided practice · 60 minutes`}));
export function mergeBass(activities:Activity[]){const ids=new Set(activities.map(a=>a.id));return [...activities.map(a=>{const old=legacySeed.find(x=>x.id===a.id),next=bassSeed.find(x=>x.id===a.id);return old&&next&&(a.notes===old.notes||a.notes===v2Seed.find(x=>x.id===a.id)?.notes)?{...a,notes:next.notes}:a}),...bassSeed.filter(a=>!ids.has(a.id))]}
export const pitches=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const strings=[{name:'G',midi:43},{name:'D',midi:38},{name:'A',midi:33},{name:'E',midi:28}];
export function pitch(midi:number){return pitches[((midi%12)+12)%12]}
export function frequency(midi:number){return 440*2**((midi-69)/12)}
export function clickAllowed(step:number,sub:number,mode:string){const beat=Math.floor(step/sub)%4, offset=step%sub,bar=Math.floor(step/(4*sub));return mode==='all'||(offset===0&&(mode==='2/4'?(beat===1||beat===3):mode==='1/3'?(beat===0||beat===2):mode==='once/bar'?beat===0:mode==='4 on/off'?Math.floor(bar/4)%2===0:false))}
export function localDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
