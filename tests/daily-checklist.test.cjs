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
const {add} = require('../app/data.ts');
const {aiLearnTasks} = require('../app/full-checklist-ai-learn.ts');
const {loadFullChecklists, sectionsFor, toggleDay} = require('../app/full-checklist.ts');

test('moving 75 daily checklists preserves individual task progress across overlapping dates', () => {
  const old = Array.from({length: 75}, (_, i) => {
    const date = add('2026-12-13', i);
    return {id: '75hard-full:' + date, start: date, end: date, category: 'Fitness',
      workout: {phaseId: 'fitness-2'}, checklist: {'Work AI': {done: true}, 'AI Learn': {task: 'Lesson ' + i},
        '3 Dog Walks': {done: i === 0}, Clean: {task: 'Chore ' + i}}, completed: false};
  });
  const all = loadFullChecklists(old);
  const moved = all.filter(a => a.checklist);
  assert.equal(moved.length, 75);
  assert.deepEqual(loadFullChecklists(all), all);
  for (let i = 0; i < moved.length; i++) {
    const day = moved[i];
    const names = sectionsFor(day).map(s => s.name);
    assert.equal(day.start, add('2026-12-26', i));
    assert(!names.includes('Work AI') && !('Work AI' in day.checklist));
    assert.deepEqual(Object.keys(toggleDay(day).checklist).sort(), names.sort());
    assert.equal(names.length, 8);
    assert.equal(day.checklist.Clean?.task, 'Chore ' + i);
    assert.equal(day.checklist['AI Learn']?.task, 'Lesson ' + i);
    assert.equal(day.checklist['3 Dog Walks']?.done, i === 0);
  }
  assert.match(aiLearnTasks['2026-12-26'], /Tokenization Deep Dive/);
  assert.match(aiLearnTasks['2027-03-10'], /Week 3 Days 3, 4, & 5/);
  assert.equal(loadFullChecklists([]).filter(a => a.workout).length, 165);
});

test('AI Project progress follows the revised tasks on a version 2 planner', () => {
  const {aiProjectTasks} = require('../app/full-checklist-ai-project.ts');
  const old = Array.from({length: 75}, (_, i) => {
    const start = add('2026-12-13', i);
    return {id: '75hard-full:' + start, start, end: start, dailyScheduleVersion: 2,
      workout: {phaseId: 'fitness-2'}, completed: false, checklist: {
        'AI Project': {done: true, task: start}, 'AI Learn': {task: 'Learn ' + start},
      }};
  });
  const updated = loadFullChecklists(old);
  const row = date => updated.find(a => a.start === date && a.checklist).checklist;
  assert(!updated.some(a => a.checklist && a.start === '2026-12-25'));
  assert.equal(row('2026-12-26')['AI Project'].task, '2026-12-13');
  assert.equal(row('2026-12-26')['AI Learn'].task, 'Learn 2026-12-26');
  assert.equal(row('2027-01-21')['AI Project'].task, '2027-01-08');
  assert(!row('2027-01-29')['AI Project']);
  assert.equal(row('2027-01-31')['AI Project'].task, '2027-01-09');
  assert.equal(row('2027-03-10')['AI Project'].task, '2027-02-25');
  assert.deepEqual(loadFullChecklists(updated), updated);
  assert.deepEqual(Object.keys(aiProjectTasks), Array.from({length: 37}, (_, i) => add('2026-12-26', i)));
  assert.deepEqual(Object.values(aiProjectTasks).slice(-3), ['RAG update', 'App Review', 'App Launch Day']);
});

test('revised fitness phases use the A rotation, Florida beach runs and one workout per date', () => {
  const {seed} = require('../app/data.ts');
  const old = {id: '75hard-full:2026-12-13', start: '2026-12-13', end: '2026-12-13',
    workout: {phaseId: 'fitness-2', name: 'Push B'}, dailyScheduleVersion: 3,
    checklist: {Fitness: {done: true}, Clean: {done: true}}};
  const revised = loadFullChecklists([...seed, old]);
  const workouts = revised.filter(a => a.workout);
  const byDate = new Map(workouts.map(a => [a.start, a]));
  assert.equal(workouts.length, 165);
  assert.equal(byDate.size, 165);
  assert.equal(byDate.get('2026-12-26').checklist.Clean.done, true);
  assert(!byDate.has(old.start));
  assert.equal(byDate.get('2026-12-26').workout.name, 'Push A');
  assert.equal(byDate.get('2026-12-29').checklist.Fitness.done, true);
  for (let i = 0; i < 7; i++) {
    const w = byDate.get(add('2027-02-21', i)).workout;
    assert.equal(w.name, ['Florida Push','Florida Pull','Florida Legs'][i % 3]);
    assert.equal(w.cardio, 'Beach Run');
  }
  assert.equal(byDate.get('2027-02-28').workout.name, 'Pull B');
  assert.equal(byDate.get('2027-03-21').workout.name, 'Push A');
  assert.equal(byDate.get('2027-04-25').workout.name, 'Chest');
  assert.equal(byDate.get('2027-05-30').workout.name, 'Chest');
  assert.equal(byDate.get('2027-06-28').workout.name, 'Yoga');
  assert.deepEqual(loadFullChecklists(revised), revised);
});

test('the existing fitness planner moves only Clean by 13 days, including its last checkmark', () => {
  const {cleanTasks} = require('../app/full-checklist-clean.ts');
  const old = Array.from({length: 88}, (_, i) => {
    const start = add('2026-12-13', i);
    const checklist = i < 75 ? {Clean: {task: 'item ' + i, done: i % 2 === 0}} : {};
    if (i >= 13) checklist.Diet = {done: i % 3 === 0};
    return {id: (i < 13 ? 'daily-checklist:' : '75hard-full:') + start, start,
      title: i < 13 ? 'Daily checklist' : '75Hard Full', checklist, dailyScheduleVersion: 4};
  });
  const moved = loadFullChecklists(old);
  assert.deepEqual(Object.keys(cleanTasks), moved.map(a => a.start));
  assert.equal(moved.length, 75);
  for (const [i, day] of moved.entries()) {
    assert.equal(day.start, add('2026-12-26', i));
    assert.deepEqual(day.checklist.Clean, old[i].checklist.Clean);
    assert.deepEqual(day.checklist.Diet, old[i + 13].checklist.Diet);
  }
  assert.equal(cleanTasks[moved[0].start], 'Christmas Party');
  assert.equal(cleanTasks[moved[74].start], 'Bills');
  assert.deepEqual(loadFullChecklists(moved), moved);
});
