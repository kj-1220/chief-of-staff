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
const {plan, scheduledItems, dayKeys, workKey, calendarDays, roadmapBars, planDays, retainedSchedule, keysFor, finished} = require('../app/ai75.ts');
const {add} = require('../app/data.ts');

test('each day has one agenda with the scheduled workload and lesson identity', () => {
  const days = plan.days;
  assert.equal(days.length, 75);
  assert.deepEqual(days.map(d => d.date), days.map((_, i) => add('2027-01-01', i)));
  assert.equal(new Set(days.flatMap(d=>d.lessons.map(l=>l.lesson))).size,149);
  assert.equal(days.flatMap(d=>d.quizzes).length,22);
  assert.equal(scheduledItems.filter(d=>d.type==='build').length,65);
  assert.equal(days.filter(d=>d.type==='review').length,10);
  assert.equal(scheduledItems.reduce((n,d)=>n+d.minutes.planned,0),15480);
  assert.deepEqual(days.filter(d=>d.minutes.optional).map(d=>[d.date,d.minutes.optional]),[['2027-03-11',120]]);
  assert.deepEqual(days.filter(d=>!d.project).map(d=>d.date),[]);
  for(const [i,d] of days.entries()){
    assert.equal(d.checklistKeys.length,plan.course.groups[i].topics.length);
    assert.equal(d.minutes.planned,d.minutes.study+d.minutes.project);
    for(const lesson of d.lessons) assert(d.checklistKeys.includes('lesson-'+lesson.lesson+'-part-'+lesson.part));
  }
});
test('both workspaces and both roadmaps use the same daily records', () => {
  const dates = calendarDays({});
  const bars = roadmapBars({});
  assert.equal(bars.length,18);
  assert.equal(dates.filter(d=>d.project==='KJ Quant Lab').length,31);
  assert.equal(dates.filter(d=>d.project==='NCAA Tournament').length,38);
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
    assert.deepEqual(bars.map(b=>b.id),scheduledItems.filter(item=>item.date===d.date && item.project).map(item=>item.activityId));
  }
});

test('one daily project throughout the challenge with the complete Florida and NCAA blocks', () => {
  const {dayById,dayByDate} = require('../app/ai75.ts');
  const first = dayById.get('ai75-d01');
  const skill = dayById.get('ai75-ds-team');
  assert.equal(first.date,'2027-01-01');
  assert.deepEqual(first.lessons.map(l=>l.lesson),[1,143]);
  assert.match(first.title,/SportsDataverse/);
  assert.equal(first.minutes.planned,235);
  assert.equal(workKey(first),'ai75-d02:v3:work');
  assert.equal(workKey(skill),'ai75-d01:v3:work');
  assert.equal(skill.date,'2027-02-21');
  assert.equal(new Set(scheduledItems.map(workKey)).size,75);
  const days=plan.days;
  assert.equal(scheduledItems.length,75);
  for (const [i,d] of days.entries()) {
    assert.equal(d.project, i<34||i>=71?'NCAA Tournament':i>=51&&i<57?'Data Science Team Skill':'Fund Operations');
    assert.deepEqual(dayKeys(d),[...d.checklistKeys,workKey(d)]);
    assert.equal(dayByDate.get(d.date),d);
  }
  assert.equal(days.filter(d=>d.title.startsWith('Data Science Team Skill')).length,6);
  assert.match(days[50].title,/liquidity risk/);
  assert.match(days[57].title,/COO briefing/);
  assert.match(days[70].title,/deliver the operating review/);
  assert.match(days[72].title,/Selection Sunday/);
  assert(!days.some(d=>d.title.startsWith('Quant research')));
  assert.equal(calendarDays({[workKey(skill)]:true})[51].completed,false);
  const rows = calendarDays(Object.fromEntries(dayKeys(skill).map(k=>[k,true])));
  assert.deepEqual(rows.filter(a=>a.completed).map(a=>a.start),['2027-02-21']);
  assert.equal(plan.studyOnlyMinutes,0);
  for(const week of plan.weeks) {
    const items = scheduledItems.filter(d=>d.week===week.week);
    assert.equal(items.reduce((s,d)=>s+d.minutes.planned,0),week.minutes.planned);
  }
});
