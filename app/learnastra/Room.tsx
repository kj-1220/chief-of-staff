'use client'
import {useEffect,useState} from 'react'
import {plan} from '../ai75'
import {useAi75} from '../use-ai75'
import {StudyChecks} from '../ai75-workspace'
import {Interview,ReviewList} from '../interview-practice'
import {fmt} from '../data'
import s from './room.module.css'

const tabs=['Readings','Flashcards','Interview practice','Revisit']
export default function Room({cards}:{cards:string[][]}){
  const tracking=useAi75()
  const {progress,change,problem}=tracking
  const [index,pick]=useState(cards.length-1)
  const [mode,setMode]=useState(0)
  const [back,flip]=useState(false)
  function select(i:number){pick(i);flip(false)}
  useEffect(()=>{
    const q=new URLSearchParams(location.search)
    const d=Number(q.get('day'))
    if(Number.isInteger(d)&&d>=1&&d<=cards.length)select(d-1)
    setMode(({flashcards:1,practice:2,review:3} as Record<string,number>)[q.get('tab')||'']||0)
  },[cards.length])
  const days=plan.days.slice(0,cards.length)
  const day=days[index]
  const flagged=days.filter(d=>progress['la-card-'+d.day]==='again')
  const rating='la-card-'+(index+1)
  return <main className={s.room}>
    <header><a href="/">← Chief of Staff</a><a href="/cfa">CFA Level II →</a></header>
    <h1>LearnAstra</h1>
    <p>AI System Design · {days.length} of 75 days available</p>
    {problem && <p role="alert">{problem}</p>}
    {!day?<p>Opens {fmt(plan.calendar.start,{month:"long",day:"numeric"})} at midnight Chicago time.</p>:<>
      <select aria-label="Study day" value={index} onChange={e=>select(Number(e.target.value))}>
        {days.map((d,i)=><option key={d.id} value={i}>{fmt(d.date)} · Day {d.day} · {d.lessons[0]?.title||d.quizzes[0]||'Review'}</option>)}
      </select>
      <nav>{tabs.map((t,i)=><button key={t} aria-pressed={mode===i} onClick={()=>{setMode(i);flip(false)}}>{t}</button>)}</nav>
      <section className={s.panel}>
        {mode===0&&<>
          <h2>Day {day.day} · {fmt(day.date)}</h2>
          <StudyChecks day={day} {...tracking} room/>
          <nav><button onClick={()=>setMode(1)}>Study flashcards</button><button onClick={()=>setMode(2)}>Answer today’s question</button></nav>
        </>}
        {mode===1&&<>
          <small>Original review card · Day {day.day} {progress[rating]==='known'?' · Known':progress[rating]==='again'?' · Review again':''}</small>
          <button className={s.card} onClick={()=>flip(!back)}>
            <strong>{cards[index][0]}</strong><span>{back?cards[index][1]:'Tap to reveal'}</span>
          </button>
          <nav>{cards.length>1&&<><button onClick={()=>select((index+cards.length-1)%cards.length)}>Previous</button><button onClick={()=>select((index+1)%cards.length)}>Next</button></>}
          {back&&<><button onClick={()=>{change({[rating]:'again'});flip(false)}}>Again</button><button onClick={()=>{change({[rating]:'known'});flip(false)}}>Got it</button></>}</nav>
        </>}
        {mode===2&&<Interview key={index} day={day.day} {...tracking} expanded/>}
        {mode===3&&<>
          <h2>Flagged flashcards · {flagged.length}</h2>
          <nav>{flagged.map(d=><button key={d.id} onClick={()=>{select(d.day-1);setMode(1)}}>{cards[d.day-1][0]}</button>)}</nav>
          <ReviewList {...tracking}/>
          <p>Choose Again on a flashcard or Flag for review after an interview answer to bring it here.</p>
        </>}
      </section>
      <p>Progress saves in this browser. New days open at midnight Chicago time. <a href={'/?activity='+day.id}>Full day plan ↗</a></p>
    </>}
  </main>
}
