'use client';
import {useEffect, useState} from 'react';
import {fmt} from './data';

import topics from './learnastra-topics.json';

const samples: Record<number, [number, number]> = {36:[5,19],38:[3,4],107:[4,4]};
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
  if(!available) return <small>LearnAstra practice unlocks {fmt(date)} (Chicago time)</small>;
  const slug = lesson ? topics[String(lesson) as keyof typeof topics] : 'section-'+sectionSlug(title);
  const sample = lesson ? samples[lesson] : undefined;
  const chapter = root+'chapters/'+slug;
  const options:Record<string,string> = {'Subscriber quiz':root+'quiz?topic='+slug+'&count=all&feedback=each'};
  if(sample) options[sample[0]+' questions']=chapter+'#sample-quiz';
  if(lesson) options[sample ? sample[1]+' terms & flashcards' : 'Terms & flashcards']=chapter+'#study-terms';
  const url=options[section];
  const subscriber = !sample || section==='Subscriber quiz';
  return <div style={{margin:'4px 0 12px', minWidth:0}}>
    <div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>
      <small>LearnAstra</small>
      {Object.keys(options).map(id=>
        <button type="button" key={id} className="secondary" aria-expanded={section===id}
          onClick={()=>setSection(section===id?'':id)}>{id}</button>)}
      {section && <button type="button" className="secondary" onClick={()=>setSection('')}>Close practice</button>}
    </div>
    {section && <>
      <p><small>Scores stay in LearnAstra. {subscriber && 'If the lesson is blocked or asks you to sign in, use the separate tab.'} <a href={url} target="_blank" rel="noreferrer">Open separately</a></small></p>
      <iframe key={url} title={'LearnAstra · '+title} src={url} referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms"
        style={{width:'100%',height:'72dvh',border:'1px solid #abb8c4',borderRadius:10,display:'block'}}/>
    </>}
  </div>;
}
