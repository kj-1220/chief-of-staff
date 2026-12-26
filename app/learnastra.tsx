'use client';
import {useEffect, useState} from 'react';
import {fmt} from './data';

import topics from './learnastra-topics.json';

const samples: Record<number, number> = {36:19,38:4,107:4};
const root='https://anuprai.com/interview/ai-system-design/';
const sectionSlug = (name:string) => name==='Platform & Product Designs' ? 'platform-designs' : name.toLowerCase().replaceAll(' ','-');
const chicago = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Chicago', year:'numeric', month:'2-digit', day:'2-digit'});

export function LearnAstra({lesson, date, title}:{lesson?:number; date:string; title:string}) {
  const [available, setAvailable] = useState(false);
  const [section, setSection] = useState('');
  useEffect(()=>{
    const refresh = () => setAvailable(chicago.format(new Date()) >= date);
    refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return ()=>{window.clearInterval(timer); window.removeEventListener('focus', refresh)};
  },[date]);
  if(!available) return <small>LearnAstra resources unlock {fmt(date)} (Chicago time)</small>;
  const slug = lesson ? topics[String(lesson) as keyof typeof topics] : '';
  const sample = lesson ? samples[lesson] : undefined;
  const chapter = root+'chapters/'+slug;
  const sourceUrl = lesson ? chapter+'#study-terms' : root+'sections/'+sectionSlug(title)
  return <div style={{margin:'4px 0 12px'}}>
    {lesson && <a href={chapter} target="_blank" rel="noreferrer">Read {title} ↗</a>} {sample ? <>
      <button type="button" className="secondary" aria-expanded={!!section}
        onClick={()=>setSection(section?'':'terms')}>{sample} terms & flashcards</button>
      {section && <iframe title={'LearnAstra · '+title} src={sourceUrl} referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms"
        style={{width:'100%',height:'72dvh',border:'1px solid #abb8c4',borderRadius:10,display:'block'}}/>}
    </> : <small><a href={sourceUrl} target="_blank" rel="noreferrer">
      {lesson?'LearnAstra terms & flashcards':'LearnAstra section review'} ↗</a></small>}
  </div>;
}
