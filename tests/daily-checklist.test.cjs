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
  const moved = all.filter(a => a.checklist && a.id.startsWith('75hard-full:'));
  assert.equal(moved.length, 75);
  assert.deepEqual(loadFullChecklists(all), all);
  for (let i = 0; i < moved.length; i++) {
    const day = moved[i];
    const names = sectionsFor(day).map(s => s.name);
    assert.equal(day.start, add('2026-12-27', i));
    assert(!names.includes('Work AI') && !('Work AI' in day.checklist));
    assert.deepEqual(Object.keys(toggleDay(day).checklist).sort(), names.sort());
    assert.equal(names.length, 9);
    assert(names.includes('Strength Workout') && names.includes('Cardio Workout'));
    assert.equal(day.checklist.Clean?.task, 'Chore ' + i);
    assert.equal(day.checklist['AI Learn']?.task, 'Lesson ' + i);
    assert.equal(day.checklist['3 Dog Walks']?.done, i === 0);
  }
  assert.match(aiLearnTasks['2026-12-27'], /Tokenization Deep Dive/);
  assert.match(aiLearnTasks['2027-03-11'], /Week 3 Days 3, 4, & 5/);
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
  assert.equal(row('2026-12-27')['AI Project'].task, '2026-12-13');
  assert.equal(row('2026-12-27')['AI Learn'].task, 'Learn 2026-12-26');
  assert.equal(row('2027-01-22')['AI Project'].task, '2027-01-08');
  assert(!row('2027-01-30')['AI Project']);
  assert.equal(row('2027-02-01')['AI Project'].task, '2027-01-09');
  assert.equal(row('2027-03-11')['AI Project'].task, '2027-02-25');
  assert.deepEqual(loadFullChecklists(updated), updated);
  assert.deepEqual(Object.keys(aiProjectTasks), [...Array.from({length: 36}, (_, i) => add('2026-12-28', i)), '2027-02-13']);
  assert.deepEqual(Object.values(aiProjectTasks).slice(-4,-1), ['RAG update', 'App Review', 'App Launch Day']);
});

test('revised fitness phases use the A rotation, Florida titles and one workout per date', () => {
  const {seed} = require('../app/data.ts');
  const old = {id: '75hard-full:2026-12-13', start: '2026-12-13', end: '2026-12-13',
    workout: {phaseId: 'fitness-2', name: 'Push B'}, dailyScheduleVersion: 3,
    checklist: {Fitness: {done: true}, Clean: {done: true}}};
  const revised = loadFullChecklists([...seed, old]);
  const workouts = revised.filter(a => a.workout);
  const byDate = new Map(workouts.map(a => [a.start, a]));
  assert.equal(workouts.length, 165);
  assert.equal(byDate.size, 165);
  assert.equal(byDate.get('2026-12-27').checklist.Clean.done, true);
  assert(!byDate.has(old.start));
  assert.equal(byDate.get('2026-12-27').workout.name, 'Push A');
  assert.equal(byDate.get('2026-12-30').checklist['Strength Workout'].done, true);
  assert.equal(byDate.get('2026-12-30').checklist['Cardio Workout'].done, true);
  for (let i = 0; i < 7; i++) {
    const w = byDate.get(add('2027-02-22', i)).workout;
    assert.equal(w.name, ['Florida Push','Florida Pull','Florida Legs'][i % 3]);
    assert.equal(w.cardio, 'Light Murph + Incline Walk');
  }
  assert.equal(byDate.get('2027-03-01').workout.name, 'Pull B');
  assert.equal(byDate.get('2027-03-21').workout.name, 'Push A');
  assert.equal(byDate.get('2027-04-25').workout.name, 'Chest');
  assert.equal(byDate.get('2027-05-30').workout.name, 'Chest');
  assert.equal(byDate.get('2027-06-28').workout.name, 'Yoga');
  assert.deepEqual(loadFullChecklists(revised), revised);
});

test('the existing planner preserves cleaning progress through both date changes', () => {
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
    assert.equal(day.start, add('2026-12-27', i));
    assert.deepEqual(day.checklist.Clean, old[i].checklist.Clean);
    assert.deepEqual(day.checklist.Diet, old[i + 13].checklist.Diet);
  }
  assert.equal(cleanTasks[moved[0].start], 'Christmas Party');
  assert.equal(cleanTasks[moved[74].start], 'Bills');
  assert.deepEqual(loadFullChecklists(moved), moved);
});

test('all 165 dates have two 45-minute sessions and correct Light Murph targets', () => {
  const {trainingDay, cardioFor} = require('../app/workout-plan.ts');
  const {seed} = require('../app/data.ts');
  const dates = new Map(loadFullChecklists(seed).filter(a => a.workout).map(a => [a.start,a]));
  const ranges = [
    ['2026-12-27',25,10], ['2027-01-21',25,20], ['2027-02-15',25,30],
    ['2027-03-21',30,40], ['2027-04-25',30,50], ['2027-05-30',30,60]
  ];
  assert.equal(dates.size, 165);
  for (const [start, length, n] of ranges) for (let i=0; i<length; i++) {
    const date = add(start,i);
    const a = dates.get(date);
    assert.ok(a,date);
    const {plan,exercises} = trainingDay(a);
    const full = n <= 30;
    assert.equal(plan.title, 'Light Murph + ' + (full ? 'Incline Walk' : 'Yoga'));
    assert.deepEqual(plan.steps, [
      'Run 1 mile', n+' pull-ups', (n*2)+' push-ups', (n*3)+' air squats', 'Run 1 mile',
      (full ? 'Incline walk' : 'Yoga')+' for the time remaining until 45:00'
    ]);
    assert.equal(a.workout.cardio,plan.title);
    assert.ok(!exercises.some(e=>/^(pull|chin)[ -]?ups?$/i.test(e.exercise)));
    const rows=sectionsFor(a,true);
    assert.deepEqual(rows.filter(s=>s.name.endsWith(' Workout')).map(s=>[s.name,s.minutes]),
      [['Strength Workout',45],['Cardio Workout',45]]);
    assert.equal(rows.reduce((n,s)=>n+s.minutes,0), full ? 900 : 90);
    assert.ok(!rows.some(r=>r.name==='Fitness'));
  }
  assert.throws(()=>cardioFor('fitness-2',76),RangeError);
  assert.throws(()=>cardioFor('fitness-3',0),RangeError);
});

test('the six strength substitutions have fresh weight keys, with unchanged surrounding exercises', () => {
  const {programs} = require('../app/fitness-data.ts');
  for (const [phase,workout,slot,name,sets,reps] of [
    ['fitness-3','Pull A',7,'Single-Arm Lat Pulldown','2','10-12'],
    ['fitness-3','Pull B',7,'Reverse-Grip Lat Pulldown','2','10-12'],
    ['fitness-5','Back',2,'Single-Arm Lat Pulldown','3','10-12'],
    ['fitness-5','Vanity Pump',9,'Seated Cable Row','3','10-12'],
    ['fitness-6','Back',0,'Straight Arm Cable Pulldown','4','10-12'],
    ['fitness-6','Arms',0,'Neutral Grip Lat Pulldown','4','8-12']
  ]) {
    const rows=programs[phase].find(w=>w.name===workout).exercises;
    const e=rows[slot];
    assert.deepEqual([e.exercise,e.sets,e.reps,e.rest],[name,sets,reps,'90']);
    assert.notEqual(e.id, 'exercise-'+(slot+1));
    rows.forEach((r,i)=>{if(i!==slot)assert.equal(r.id,'exercise-'+(i+1))});
  }
});

test('old combined checks persist, new checks are independent, and personal notes survive', () => {
  const {setRowDone,isComplete} = require('../app/full-checklist.ts');
  const old = loadFullChecklists([]).filter(a=>a.workout).map(a=>{
    const full=a.workout.phaseId==='fitness-2';
    const legacy={...a,notes:'My note',completed:!full,workout:{...a.workout,cardio:'HIIT 20 min'}};
    if(full) legacy.checklist={Fitness:{done:true},Diet:{done:true}};
    else {delete legacy.checklist;delete legacy.dailyScheduleVersion}
    return legacy;
  });
  const migrated=loadFullChecklists(old);
  assert.equal(migrated.length,165);
  const changed=migrated.map(a=>{
    assert.equal(a.notes,'My note');
    assert.equal(a.checklist['Strength Workout'].done,true);
    assert.equal(a.checklist['Cardio Workout'].done,true);
    assert.ok(!('Fitness' in a.checklist));
    const partial=setRowDone(a,'Cardio Workout',false,true);
    assert.equal(partial.completed,false);
    assert.equal(partial.checklist['Strength Workout'].done,true);
    if (a.workout.phaseId==='fitness-2') assert.equal(partial.checklist.Diet.done,true);
    else assert.equal(setRowDone(partial,'Cardio Workout',true).completed,true);
    const complete=toggleDay(partial,true);
    assert.ok(isComplete(complete,complete.checklist,true));
    return partial;
  });
  assert.deepEqual(loadFullChecklists(JSON.parse(JSON.stringify(changed))),changed);
});

test('the saved Dec 26 plan shifts once and keeps the same progress and later phases', () => {
  const {seed, fitnessPhases} = require('../app/data.ts');
  const current = loadFullChecklists(seed);
  const old = current.map(a => {
    if (a.id === 'fitness-2') return {...a,start:'2026-12-26',end:'2027-03-10'};
    if (!a.id.startsWith('75hard-full:')) return a;
    const start = add(a.start, -1);
    return {...a,id:'75hard-full:'+start,start,end:start,dailyScheduleVersion:5,
      notes:'note '+start, checklist:{...a.checklist, Clean:{done:true}, 'Strength Workout':{done:true}}};
  });
  const moved = loadFullChecklists(old);
  const full = moved.filter(a => a.id.startsWith('75hard-full:'));
  assert.equal(full.length, 75);
  assert.equal(new Set(moved.map(a=>a.id)).size,moved.length);
  for(const [i,a] of full.entries()){
    assert.equal(a.start,add('2026-12-27',i));
    assert.equal(a.id,'75hard-full:'+a.start);
    assert.equal(a.notes,'note '+add('2026-12-26',i));
    assert.equal(a.checklist.Clean.done,true);
    assert.equal(a.checklist['Strength Workout'].done,true);
    assert.equal(a.checklist['Cardio Workout'].done,false);
  }
  const after = a => a.start > '2027-03-11';
  assert.deepEqual(moved.filter(after),old.filter(after));
  assert.deepEqual(loadFullChecklists(moved),moved);
  assert.deepEqual(fitnessPhases.map(p=>[p.start,p.end]),[
    ['2026-12-27','2027-03-11'],['2027-03-21','2027-04-19'],
    ['2027-04-25','2027-05-24'],['2027-05-30','2027-06-28']]);
});

test('both calendar errands are added once without replacing edits or completions', () => {
  const {withErrands} = require('../app/data.ts');
  const rows = withErrands([]);
  assert.deepEqual(rows.map(a=>[a.title,a.start,a.end,a.onCalendar]),[
    ['Ship laptop','2026-12-28','2026-12-28',true],['Mail John Hancock','2027-01-04','2027-01-04',true]]);
  const changed = [{...rows[0],completed:true,notes:'saved'}, {...rows[1],id:'my-own-id'}];
  assert.deepEqual(withErrands(changed),changed);
});
