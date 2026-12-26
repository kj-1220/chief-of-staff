'use client'
import {useState,useEffect} from 'react'
import {plan, type Progress} from './ai75'
import type {Exercise} from './api/interview/foundations'
import {fmt} from './data'
import topics from './learnastra-topics.json'
import styles from './interview.module.css'

type Tracking = {progress:Progress; change:(values:Progress)=>void}
const key = (day:number)=>'foundations-v1-'+day+'-'
const days = plan.days
const chapter = (lesson:number)=>plan.days.flatMap(d=>d.lessons).find(l=>l.lesson===lesson)!
const source = (lesson:number)=>'https://anuprai.com/interview/ai-system-design/chapters/'+topics[String(lesson) as keyof typeof topics]

export function ReviewList(props:Tracking) {
  const flagged = days.filter(d=>props.progress[key(d.day)+'review'])
  if(!flagged.length) return null
  return <section className={styles.queue}><strong>Revisit · {flagged.length}</strong>
    {flagged.map(d=><Interview key={d.day} day={d.day} {...props} review/>)}
  </section>
}

export function Interview({day,progress,change,review=false,expanded=false}:Tracking & {day:number; review?:boolean; expanded?:boolean}) {
  const [item,setItem] = useState<Exercise>()
  const [message,setMessage] = useState('')
  const [loading,setLoading] = useState(false)
  useEffect(()=>{if(expanded)void toggle()},[expanded])
  const date=fmt(days[day-1].date)
  const id=key(day)
  const draft=String(progress[id+'draft']||'')
  const shown=!!progress[id+'shown']
  const flagged=!!progress[id+'review']
  const prior=String(progress[id+'prior']||'')
  async function toggle(){
    if(item){setItem(undefined);return}
    setLoading(true)
    try{
      const result=await fetch('/api/interview',{cache:'no-store'})
      if(!result.ok) throw new Error()
      const data:{items:(Exercise & {day:number})[]}=await result.json()
      const current=data.items.find(x=>x.day===day)
      setItem(current)
      setMessage(current?'':'Unlocks '+date+' at midnight in Chicago.')
    } catch {setMessage('Could not load practice. Please try again.')}
    finally {setLoading(false)}
  }
  return <div className={styles.box}>
    <button type="button" className="secondary" disabled={loading} aria-expanded={!!item} onClick={toggle}>
      {review?'Day '+day+' · '+date:'Interview practice'} {item?'−':'+'}
    </button>
    <small role="status">{loading?'Loading…':message || (flagged?'Flagged for review':shown?'Reviewed':draft?'Draft saved':'Free response')}</small>
    {item && <div className={styles.body}>
      <small>Original exercise · <a target="_blank" rel="noreferrer" href={source(item.lesson)}>LearnAstra reading · {chapter(item.lesson).title} ↗</a></small>
      <p><strong>{item.prompt}</strong></p>
      <textarea aria-label="Your response" rows={5} value={draft} readOnly={shown}
        placeholder="Explain your reasoning here, or answer aloud."
        onChange={e=>change({[id+'draft']:e.target.value})}/>
      {!shown ? <div className={styles.actions}>
        <button type="button" disabled={!draft.trim()} onClick={()=>change({[id+'shown']:true})}>Reveal reference answer</button>
        {!draft.trim() && <button type="button" className="secondary" onClick={()=>change({[id+'shown']:true})}>I answered aloud</button>}
      </div> : <>
        <div className={styles.answer}>
          <strong>Reference answer</strong><p>{item.answer}</p>
          <strong>Check your reasoning</strong>
          {item.criteria.map((criterion,i)=><label key={criterion}>
            <input type="checkbox" checked={!!progress[id+i]} onChange={e=>change({[id+i]:e.target.checked})}/>{criterion}
          </label>)}
          <small>{item.criteria.filter((_,i)=>progress[id+i]).length} of {item.criteria.length} points covered · Self-assessment</small>
        </div>
        <p><strong>Follow-up</strong> {item.followUp}</p>
        <textarea aria-label="Follow-up response" rows={2} placeholder="Respond to the follow-up" value={String(progress[id+'extra']||'')} onChange={e=>change({[id+'extra']:e.target.value})}/>
        {prior && <details><summary>Earlier responses</summary><div style={{whiteSpace:'pre-wrap'}}>{prior}</div></details>}
        <div className={styles.actions}>
          <button type="button" onClick={()=>change({[id+'review']:!flagged})}>{flagged?'Remove review flag':'Flag for review'}</button>
          <button type="button" className="secondary" onClick={()=>change({
            [id+'prior']:[prior,draft.trim()||'Answered aloud',progress[id+'extra']].filter(Boolean).join('\n\n'),
            [id+'draft']:'',[id+'shown']:false,[id+'extra']:'',
            ...Object.fromEntries(item.criteria.map((_,i)=>[id+i,false]))
          })}>Try again</button>
        </div>
      </>}
    </div>}
  </div>
}
