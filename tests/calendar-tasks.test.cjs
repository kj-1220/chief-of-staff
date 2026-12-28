const {test} = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');

require.extensions['.ts'] = (mod, file) => {
  const {outputText} = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop:true},
  });
  mod._compile(outputText, file);
};
process.env.NEXT_PUBLIC_CFA_CALENDAR = require('../next.config.js').env.NEXT_PUBLIC_CFA_CALENDAR;
const {calendarTasks, chicagoDate} = require('../app/calendar-tasks.ts');
const {loadFullChecklists, setRowDone} = require('../app/full-checklist.ts');
const {withErrands, seed, planningDate, inPlanningWindow} = require('../app/data.ts');
const {retainedSchedule} = require('../app/ai75.ts');
const base = retainedSchedule(loadFullChecklists(withErrands(seed)));
const slots = rows => calendarTasks(rows,{}).filter(t=>!t.dailyChecklist);
const schedule = slots(base);
const at = date => schedule.filter(t=>t.start === date);

test('Every 75Hard day opens its original checklist ahead of the individual tasks',()=>{
  for (const rows of [base, retainedSchedule(loadFullChecklists(base))]) {
    const entries=calendarTasks(rows,{});
    const days=entries.filter(t=>t.dailyChecklist);
    assert.equal(days.length,75);
    assert.equal(new Set(entries.map(t=>t.id)).size,entries.length);
    days.forEach((day,i)=>{
      const date=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
      assert.equal(day.id,'75hard-full:'+date);
      assert.equal(day.title,'75Hard Full · Day '+(i+1));
      assert.equal(day.start,date);
      assert.equal(entries.find(t=>t.start===date),day);
      assert.equal(day.checklist,rows.find(t=>t.id===day.id).checklist);
      assert.ok(entries.some(t=>t.start===date && t.action?.kind==='workout'));
    });
  }
});

test('Calendar keeps sessions distinct, including double bookings and Sundays',()=>{
  assert.equal(schedule.length,522);
  assert.equal(new Set(schedule.map(t=>t.id)).size,522);
  for(const [kind,count] of Object.entries({project:75,study:75,workout:308,cfa:63})){
    assert.equal(schedule.filter(t=>t.action?.kind===kind).length,count);
  }
  assert.ok(schedule.every(t=>t.start>='2027-01-01'));
  assert.equal(at('2026-12-29').length,0);
  assert.equal(at('2027-01-01').length,5);
  assert.equal(new Set(schedule.filter(t=>t.action?.kind==='cfa').map(t=>t.action.session)).size,46);
  assert.equal(at('2027-02-07').filter(t=>t.action?.kind==='cfa').length,2);
  assert.equal(at('2027-02-09').filter(t=>t.action?.kind==='cfa').length,2);
  assert.equal(at('2027-02-14').filter(t=>t.action?.kind==='project').length,1);
  const sundays=schedule.filter(t=>t.action?.section==='Strength/Cardio');
  assert.equal(sundays.length,24);
  assert.ok(sundays.every(s=>s.minutes===90 && at(s.start).filter(t=>t.action?.kind==='workout').length===1));
  assert.equal(at('2027-06-20')[0].minutes,90);
  assert.equal(slots(retainedSchedule(loadFullChecklists(base))).length,522);
});
test('Checking one task never completes the other tasks on that date',()=>{
  const tasks=at('2027-01-02');
  for(const target of tasks){
    const action=target.action;
    let rows=base, progress={};
    if(action.kind==='workout') {
      rows=base.map(a=>a.id===action.host.id?setRowDone(a,action.section,true,true):a);
    } else {
      progress=Object.fromEntries(action.keys.map(k=>[k,true]));
    }
    const done=calendarTasks(rows,progress).filter(t=>t.start===target.start && t.completed);
    assert.deepEqual(done.map(t=>t.id),[target.id]);
  }
});
test('Plan begins on January 1 for both new and returning users',()=>{
  const old={id:'errand-ship-laptop',category:'Work Projects',title:'Old errand',
    start:'2026-12-28',end:'2026-12-28',completed:false,notes:''};
  const spanning={...old,id:'crossing',end:'2027-01-03'};
  const rows=[old,spanning,...base];
  const tasks=calendarTasks(rows,{});
  assert.ok(!tasks.some(t=>t.id===old.id));
  assert.ok(tasks.every(t=>t.start>='2027-01-01'));
  assert.deepEqual(tasks.find(t=>t.id==='crossing'),{...spanning,start:'2027-01-01'});
  assert.equal(inPlanningWindow(rows).some(t=>t.start<'2027-01-01'),false);
  assert.equal(spanning.start,'2026-12-28');
  assert.equal(planningDate('2026-12-30'),'2027-01-01');
  assert.equal(planningDate('2027-01-02'),'2027-01-02');
  assert.equal(tasks.filter(t=>t.id==='errand-mail-john-hancock').length,1);
});
test('Calendar projection preserves local records and hides excluded activities',()=>{
  const custom={id:'local',category:'Work Projects',title:'Personal item',start:'2027-01-10',end:'2027-01-12',notes:'existing note',completed:true};
  const rows=[...base,custom,{...custom,id:'hidden',onCalendar:false}];
  const original=JSON.stringify(rows);
  const shown=calendarTasks(rows,{});
  assert.deepEqual(shown.find(t=>t.id==='local'),custom);
  assert.ok(!shown.some(t=>t.id==='hidden'));
  assert.equal(JSON.stringify(rows),original);
});
test('Only schedule metadata reaches the planner and midnight follows Chicago time',()=>{
  const meta=JSON.parse(process.env.NEXT_PUBLIC_CFA_CALENDAR);
  assert.ok(meta.every(t=>Object.keys(t).sort().join(',')==='date,minutes,sessionId,title'));
  assert.equal(chicagoDate(new Date('2026-12-28T05:59:59Z')),'2026-12-27');
  assert.equal(chicagoDate(new Date('2026-12-28T06:00:00Z')),'2026-12-28');
  assert.equal(chicagoDate(new Date('2027-06-10T05:00:00Z')),'2027-06-10');
});
