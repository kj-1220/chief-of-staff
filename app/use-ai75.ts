'use client';
import {useEffect, useState} from 'react';
import {plannerStorage} from './planner-storage';
import {plan, progressKey, type Progress} from './ai75';

function readProgress(): Progress {
  const storage=plannerStorage();
  const saved: Progress=JSON.parse(storage.getItem(progressKey) || '{}');
  if (!saved || typeof saved!=='object' || Array.isArray(saved)) throw new Error('Invalid plan progress');
  const learning=JSON.parse(storage.getItem('chief-of-staff-learning-v1') || '{}');
  const result:Progress={};
  for (const d of plan.days) for (const key of d.checklistKeys) {
    if (learning?.[key]===true || learning?.[plan.course.id+':'+key]===true) result[key]=true;
  }
  return {...result,...saved};
}
export function useAi75() {
  const [progress,setProgress]=useState<Progress>({});
  const [problem,setProblem]=useState('');
  useEffect(()=>{
    function refresh() {
      try {setProgress(readProgress());setProblem('')}
      catch {setProblem('The 75-day plan progress could not be read.')}
    }
    function watch(e:StorageEvent) {if(e.key===progressKey || e.key==='chief-of-staff-learning-v1') refresh()}
    refresh();
    window.addEventListener('storage',watch);
    return ()=>window.removeEventListener('storage',watch);
  },[]);
  function change(values:Progress) {
    try {
      const updated={...readProgress(),...values};
      plannerStorage().setItem(progressKey,JSON.stringify(updated));
      setProgress(updated);setProblem('');
    } catch {setProblem('Could not save the 75-day plan change.')}
  }
  return {progress,change,problem};
}
