'use client';
import {plannerStorage} from './planner-storage';
import {useEffect,useState} from 'react';
import {fmt} from './data';
import {dietPhases,totals} from './diet-data';
const tabs=['Breakfast','Lunch','Dinner','Snacks','Grocery List'];
const groups=['Protein & dairy','Produce','Grains & pantry','Seasonings'];
const key='chief-of-staff-diet-groceries-v1';
const format=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:0});
export default function Diet(){
 const [p,setP]=useState(0),[m,setM]=useState(0),[checked,setChecked]=useState<Record<string,boolean>>({}),[ready,setReady]=useState(false),[error,setError]=useState(''),[copyStatus,setCopyStatus]=useState('');
 useEffect(()=>{try{const raw=plannerStorage().getItem(key);if(raw){const data=JSON.parse(raw);if(data&&typeof data==='object'&&!Array.isArray(data))setChecked(data)}}catch{setError('Unable to read saved grocery checklist.')}setReady(true)},[]);
 useEffect(()=>{if(ready&&!error)try{plannerStorage().setItem(key,JSON.stringify(checked))}catch{setError('Unable to save grocery checklist.')}},[checked,ready,error]);
 const phase=dietPhases[p],meal=phase.meals[m],daily=totals(phase.meals.flatMap(x=>x.foods));
 // Keep the original grocery key so renaming Tuna preserves its checkmark.
 const itemKey=(name:string)=>`${phase.id}:${phase.id==='fitness-2' && name==='Tuna'?'Canned tuna':name}`;
 const count=phase.groceries.filter(r=>checked[itemKey(r[1])]).length;
 async function copy(){try{await navigator.clipboard.writeText(groups.map(g=>g+'\n'+phase.groceries.filter(r=>r[0]===g).map(r=>r[1]+': '+r[2]).join('\n')).join('\n\n'));setCopyStatus('List copied.')}catch{setCopyStatus('Clipboard unavailable; select and copy the list manually.')}}
 return <section className="panel fitness-panel diet-panel">
 <div className="phase-tabs" role="group" aria-label="Diet phases">{dietPhases.map((x,i)=><button key={x.id} className={'phase-tab '+(p===i?'selected-phase':'')} aria-pressed={p===i} onClick={()=>{setP(i);setM(0);setCopyStatus('')}}><strong>{x.name}</strong><small>{fmt(x.start)} – {fmt(x.end)}</small></button>)}</div>
 <div className="fitness-day-tabs" role="group" aria-label="Meals and groceries">{tabs.map((t,i)=><button key={t} className={m===i?'selected-day':''} aria-pressed={m===i} onClick={()=>{setM(i);setCopyStatus('')}}>{t}</button>)}</div>
 <div className="fitness-content diet-content"><h2 className="workout-title">{tabs[m]}</h2>
 {error&&<p role="alert" className="fitness-error">{error}</p>}
 {meal?<><div className="fitness-table-scroll"><table className="fitness-table diet-table"><colgroup><col style={{width:'36%'}}/><col style={{width:'16%'}}/>{[0,1,2,3].map(i=><col key={i} style={{width:'12%'}}/>)}</colgroup><thead><tr>{['Food','Serving','Calories','Protein','Carbs','Fat'].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{meal.foods.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{typeof v==='number'?format(v)+(j>2?' g':''):v}</td>)}</tr>)}</tbody><tfoot><tr><th scope="row" colSpan={2}>Meal total</th>{totals(meal.foods).map((v,i)=><td key={i}>{format(v)}{i>0?' g':''}</td>)}</tr></tfoot></table></div>
 {meal.recipe&&<section className="diet-recipe"><h2>Recipe</h2><div className="recipe-box"><h3>{meal.foods[0][0]}</h3><p className="subtle">{meal.recipe.servings===1?'1 serving':'7 servings · Weekly meal preparation'}</p><h4>Ingredients</h4><ul>{meal.recipe.ingredients.map((s,i)=><li key={i}>{s}</li>)}</ul><h4>Preparation</h4><ol>{meal.recipe.steps.map((s,i)=><li key={i}>{s}</li>)}</ol></div></section>}</>:<><div className="diet-grocery-toolbar"><p className="subtle">7-day supply · 1 person</p><button className="secondary" onClick={copy}>Copy list</button></div>{groups.map(g=><section key={g} className="diet-grocery-group"><h3>{g}</h3>{phase.groceries.filter(r=>r[0]===g).map(r=><label key={r[1]} className="diet-grocery-row"><input type="checkbox" disabled={!ready} checked={!!checked[itemKey(r[1])]} onChange={e=>setChecked(old=>({...old,[itemKey(r[1])]:e.target.checked}))}/><span className={checked[itemKey(r[1])]?'done':''}>{r[1]}</span><span>{r[2]}</span></label>)}</section>)}<div className="diet-grocery-toolbar"><p className="subtle">{count} of {phase.groceries.length} purchased</p><button className="secondary" disabled={!ready} onClick={()=>setChecked(old=>Object.fromEntries(Object.entries(old).filter(([k])=>!k.startsWith(phase.id+':'))))}>Reset checklist</button></div>{copyStatus&&<p role="status" className="subtle">{copyStatus}</p>}</>}
 <div className="diet-daily"><strong>Daily total</strong>{daily.map((v,i)=><div key={i}><small>{['Calories','Protein','Carbs','Fat'][i]}</small><strong>{format(v)}{i>0?' g':''}</strong></div>)}</div>
 <p className="diet-note">Estimated nutrition; exact values depend on brands and portions. {phase.id==='fitness-2'?'Raw turkey weight, medium potatoes, unsweetened almond milk; no added cooking oil. Consider lower-mercury alternatives to tuna.': '1% milk, three eggs total, unsweetened almond milk; seven servings per lunch and dinner batch. '+(phase.id==='fitness-3'?'Brown rice and TVP included.':phase.id==='fitness-6'?'Optional Greek yogurt included.':'')}</p>
 </div></section>
}
