const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (module, file) => {
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, esModuleInterop: true},
  });
  module._compile(source.outputText, file);
};
const {plan, calendarDays, roadmapBars, planDays, retainedSchedule, keysFor, finished} = require('../app/ai75.ts');
const {add} = require('../app/data.ts');

test('each day has one agenda with the scheduled workload and lesson identity', () => {
  const days = plan.days;
  assert.equal(days.length, 75);
  assert.deepEqual(days.map(d => d.date), days.map((_, i) => add('2026-12-27', i)));
  assert.equal(new Set(days.flatMap(d=>d.lessons.map(l=>l.lesson))).size,149);
  assert.equal(days.flatMap(d=>d.quizzes).length,22);
  assert.equal(days.filter(d=>d.type==='build').length,60);
  assert.equal(days.filter(d=>d.type==='review').length,10);
  assert.equal(days.reduce((n,d)=>n+d.minutes.planned,0),14880);
  assert.deepEqual(days.filter(d=>d.minutes.optional).map(d=>[d.date,d.minutes.optional]),[['2027-03-10',120]]);
  assert.deepEqual(days.filter(d=>!d.project).map(d=>d.date),Array.from({length:5},(_,i)=>add('2027-02-23',i)));
  for(const [i,d] of days.entries()){
    assert.equal(d.checklistKeys.length,plan.course.groups[i].topics.length);
    assert.equal(d.minutes.planned,d.minutes.study+d.minutes.project);
    for(const lesson of d.lessons) assert(d.checklistKeys.includes('lesson-'+lesson.lesson+'-part-'+lesson.part));
  }
});
test('both workspaces and both roadmaps use the same daily records', () => {
  const dates = calendarDays({});
  const bars = roadmapBars({});
  assert.equal(bars.length,16);
  assert.equal(dates.filter(d=>d.project==='KJ Quant Lab').length,35);
  assert.equal(dates.filter(d=>d.project==='NCAA Tournament').length,35);
  assert.equal(dates.filter(d=>d.title.includes('Tournament RAG')).length,17);
  assert.equal(bars.filter(b=>b.title.includes('Tournament RAG')).length,5);
  assert.deepEqual(plan.calendar.activities.flatMap(b=>planDays(b).map(d=>d.id)),dates.filter(d=>d.project).map(d=>d.id));
  const day=plan.days[18];
  assert(!finished(day,{[day.date]:true}));
  const checks=Object.fromEntries(keysFor(day).map(k=>[k,true]));
  assert(calendarDays(checks)[18].completed);
  assert(!roadmapBars(checks)[5].completed);
});
test('overlapping entries keep their original history and unrelated entries survive', () => {
  const a={id:'ai-rag',start:'2026-12-21',end:'2027-01-24',notes:'Saved note',completed:true};
  const unrelated={...a,id:'ai-legal-intelligence'};
  const week={...a,id:'ai75-w09b',start:'2027-02-24',end:'2027-02-26'};
  const source=[a,unrelated,week];
  assert.deepEqual(retainedSchedule(source),[{...a,end:'2026-12-25'},unrelated]);
  assert.equal(source[0].end,'2027-01-24');
  assert.equal(source[2].notes,'Saved note');
});

test('each day matches its course label, milestone and 75Hard checklist', () => {
  const {loadFullChecklists} = require('../app/full-checklist.ts');
  const {seed,fmt} = require('../app/data.ts');
  const workouts = loadFullChecklists(seed).filter(a=>a.id.startsWith('75hard-full:'));
  assert.deepEqual(plan.days.map(d=>d.date),workouts.map(a=>a.start));
  for (const [i,d] of plan.days.entries()) {
    assert.equal(plan.course.groups[i].date,fmt(d.date));
    const bars = plan.calendar.activities.filter(b=>b.start<=d.date && d.date<=b.end);
    assert.deepEqual(bars.map(b=>b.id),d.project?[d.activityId]:[]);
  }
});
