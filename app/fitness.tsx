'use client';
import {plannerStorage} from './planner-storage';
import {useEffect,useState} from 'react';
import {fitnessPhases,fmt,type Activity} from './data';
import {programs} from './fitness-data';
import {cardioPlans, sessionMinutes, strength, cardio, longClean, combined, combinedMinutes, weekdays} from './workout-plan';
import {duration} from './full-checklist';
type Weights=Record<string,string>;
const key='chief-of-staff-fitness-weights-v2';
export default function Fitness({activities,initialActivityId}:{activities:Activity[];initialActivityId?:string}){
 const phases=fitnessPhases.flatMap(({id})=>activities.filter(a=>a.id===id&&a.category==='Fitness'));
 const linkedWorkout=activities.find(a=>a.id===initialActivityId)?.workout;
 const [selected,setSelected]=useState(linkedWorkout?.phaseId || initialActivityId || fitnessPhases[0].id);
 const [day,setDay]=useState(()=>linkedWorkout?Math.max(0,programs[linkedWorkout.phaseId]?.findIndex(w=>w.name===linkedWorkout.name)??0):0);
 const [weights,setWeights]=useState<Weights>({});const [ready,setReady]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{try{const saved=plannerStorage().getItem(key);if(saved){setWeights(JSON.parse(saved))}else{ // Carry forward weights from the previous version when the phase, workout and exercise match.
 const previous=JSON.parse(plannerStorage().getItem('chief-of-staff-fitness-v1')||'{}');const migrated:Weights={};
 for(const [id,workouts] of Object.entries(programs))workouts.forEach((workout,i)=>workout.exercises.forEach(row=>{const prior=previous.routines?.[`${id}:${i+1}`]?.find((r:{exercise:string;weight:string})=>r.exercise.trim().toLowerCase()===row.exercise.toLowerCase());if(prior?.weight)migrated[`${id}:${i}:${row.id}`]=prior.weight}));setWeights(migrated);
 }}catch{setError('Unable to read saved fitness data.')}setReady(true)},[]);
 useEffect(()=>{if(ready&&!error)try{plannerStorage().setItem(key,JSON.stringify(weights))}catch{setError('Unable to save fitness data.')}},[weights,ready,error]);
 const phase=phases.find(p=>p.id===selected)??phases[0];
 if(!phase)return <section className="panel category-panel"><p className="empty">No workout phases defined.</p></section>;
 const workouts=programs[phase.id];const activeDay=Math.min(day,workouts.length-1);const workout=workouts[activeDay];
 // A template repeats across dates. Show all applicable targets, not a guessed day.
 const plans=cardioPlans[phase.id];
 return <section className="panel fitness-panel">
 <div className="phase-tabs" role="group" aria-label="Training phases">{phases.map(p=><button key={p.id} aria-pressed={phase.id===p.id} className={phase.id===p.id?'phase-tab selected-phase':'phase-tab'} onClick={()=>{setSelected(p.id);setDay(0)}}><strong>{p.title.replace(' — ',' · ')}</strong><small>{fmt(p.start)} – {fmt(p.end)}</small></button>)}</div>
 <div className="fitness-day-tabs" role="group" aria-label="Workouts">{workouts.map((w,i)=><button key={w.name} aria-pressed={activeDay===i} className={activeDay===i?'selected-day':''} onClick={()=>setDay(i)}>{phase.id==='fitness-2' && weekdays[i].slice(0,3)+' · '}{w.name}</button>)}</div>
 <div className="fitness-content"><h2 className="workout-title">{workout.name}</h2>
 {error&&<p role="alert" className="fitness-error">{error}</p>}
 {workout.name===longClean ? (
   <p className="fitness-cardio"><strong>{combined}</strong> · {duration(combinedMinutes)} · One session</p>
 ) : <>
 <p className="fitness-cardio"><strong>{strength}</strong> · {sessionMinutes}:00</p>
 {workout.exercises.length>0 && <div className="fitness-table-scroll"><table className="fitness-table"><colgroup><col className="exercise-col"/><col className="sets-col"/><col className="reps-col"/><col className="rest-col"/><col className="weights-col"/></colgroup><thead><tr>{['Exercise','Sets','Reps','Rest','Current weights'].map(label=><th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{workout.exercises.map(r=>{const weightKey=`${phase.id}:${activeDay}:${r.id}`;return <tr key={r.id}><td>{r.exercise}</td><td>{r.sets}</td><td>{r.reps}{r.exercise==='Single-Arm Lat Pulldown'?' per arm':''}</td><td>{r.rest} sec</td><td><input className="weight-input" aria-label={`Current weight for ${r.exercise}`} value={weights[weightKey]??r.weight} placeholder="—" disabled={!ready} onChange={e=>setWeights(old=>({...old,[weightKey]:e.target.value}))}/></td></tr>})}</tbody></table></div>}
 <section aria-label={cardio} style={{marginTop:22,borderTop:'1px solid #dde5e0',paddingTop:16}}>
   <h3 className="workout-title">{plans[0].title}</h3>
   <p className="fitness-cardio"><strong>{cardio}</strong> · {sessionMinutes}:00</p>
   <div className="fitness-table-scroll">
     <table className="fitness-table">
       <thead><tr>{['Days','Pull-ups','Push-ups','Air squats'].map(t=><th scope="col" key={t}>{t}</th>)}</tr></thead>
       <tbody>{plans.map(p=><tr key={p.first}><th scope="row">{p.first}–{p.last}</th>
         <td>{p.pullUps}</td><td>{p.pushUps}</td><td>{p.squats}</td></tr>)}</tbody>
     </table>
   </div>
   <p style={{lineHeight:1.6}}>Run 1 mile. Complete the pull-ups, push-ups and air squats in order.
     Run 1 mile again. Finish with {plans[0].finish==='Yoga'?'yoga':'an incline walk'} until 45:00.</p>
 </section>
 </>}
 </div></section>
}
