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
    assert.equal(day.start, add('2027-01-01', i));
    assert(!names.includes('Work AI') && !('Work AI' in day.checklist));
    assert.deepEqual(Object.keys(toggleDay(day).checklist).sort(), names.sort());
    const sunday = i%7===2;
    assert.equal(names.length, sunday ? 8 : 9);
    assert.equal(names.includes('Strength/Cardio'),sunday);
    assert.equal(names.includes('Strength Workout'),!sunday);
    assert.equal(names.includes('Cardio Workout'),!sunday);
    assert.equal(day.checklist.Clean?.task, 'Chore ' + i);
    assert.equal(day.checklist['AI Learn']?.task, 'Lesson ' + i);
    assert.equal(day.checklist['3 Dog Walks']?.done, i === 0);
  }
  assert.match(aiLearnTasks['2026-12-28'], /Tokenization Deep Dive/);
  assert.match(aiLearnTasks['2027-03-12'], /Week 3 Days 3, 4, & 5/);
  assert.equal(loadFullChecklists([]).filter(a => a.workout).length, 166);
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
  assert.equal(row('2027-01-01')['AI Project'].task, '2026-12-13');
  assert.equal(row('2027-01-01')['AI Learn'].task, 'Learn 2026-12-26');
  assert.equal(row('2027-01-27')['AI Project'].task, '2027-01-08');
  assert(!row('2027-02-04')['AI Project']);
  assert.equal(row('2027-02-06')['AI Project'].task, '2027-01-09');
  assert.equal(row('2027-03-16')['AI Project'].task, '2027-02-25');
  assert.deepEqual(loadFullChecklists(updated), updated);
  assert.deepEqual(Object.keys(aiProjectTasks), [...Array.from({length: 36}, (_, i) => add('2026-12-29', i)), '2027-02-14']);
  assert.deepEqual(Object.values(aiProjectTasks).slice(-4,-1), ['RAG update', 'App Review', 'App Launch Day']);
});

test('full challenge follows weekdays including Florida and preserves all later phases', () => {
  const {seed} = require('../app/data.ts');
  const old = {id: '75hard-full:2026-12-13', start: '2026-12-13', end: '2026-12-13',
    workout: {phaseId: 'fitness-2', name: 'Push B'}, dailyScheduleVersion: 3,
    checklist: {Fitness: {done: true}, Clean: {done: true}}};
  const revised = loadFullChecklists([...seed, old]);
  const workouts = revised.filter(a => a.workout);
  const byDate = new Map(workouts.map(a => [a.start, a]));
  assert.equal(workouts.length, 166);
  assert.equal(byDate.size, 166);
  assert.equal(byDate.get('2027-01-01').checklist.Clean.done, true);
  assert(!byDate.has(old.start));
  assert.equal(byDate.get('2027-01-01').workout.name, 'Pull B');
  assert.equal(byDate.get('2027-01-04').checklist['Strength Workout'].done, true);
  assert.equal(byDate.get('2027-01-04').checklist['Cardio Workout'].done, true);
  const split=['Push A','Pull A','Legs A','Push B','Pull B','Legs B','Long Clean'];
  for (let i=0;i<75;i++) {
    const date=add('2027-01-01', i);
    const w=byDate.get(date).workout;
    assert.equal(w.name, split[(new Date(date).getUTCDay()+6)%7]);
    assert.equal(w.cardio, i%7===2 ? undefined : 'Light Murph + Incline Walk');
  }
  assert(!byDate.has('2027-03-21'));
  assert.equal(byDate.get('2027-03-22').workout.name, 'Push A');
  assert.equal(byDate.get('2027-04-19').workout.name, 'Chest');
  assert.equal(byDate.get('2027-05-17').workout.name, 'Chest');
  assert.equal(byDate.get('2027-06-20').workout.name, 'Long Clean');
  assert(!byDate.has('2027-06-28'));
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
  assert.deepEqual(Object.keys(cleanTasks).map(date=>add(date,4)), moved.map(a => a.start));
  assert.equal(moved.length, 75);
  for (const [i, day] of moved.entries()) {
    assert.equal(day.start, add('2027-01-01', i));
    assert.deepEqual(day.checklist.Clean, old[i].checklist.Clean);
    assert.deepEqual(day.checklist.Diet, old[i + 13].checklist.Diet);
  }
  assert.equal(cleanTasks[add(moved[0].start,-4)], 'Christmas Party');
  assert.equal(cleanTasks[add(moved[74].start,-4)], 'Bills');
  assert.deepEqual(loadFullChecklists(moved), moved);
});

test('each day has 90 workout minutes, with 24 combined Sundays and unchanged Murph targets', () => {
  const {trainingDay, cardioFor} = require('../app/workout-plan.ts');
  const {seed} = require('../app/data.ts');
  const dates = new Map(loadFullChecklists(seed).filter(a => a.workout).map(a => [a.start,a]));
  const ranges = [
    ['2027-01-01',25,10], ['2027-01-26',25,20], ['2027-02-20',25,30],
    ['2027-03-22',28,40], ['2027-04-19',28,50], ['2027-05-17',35,60]
  ];
  assert.equal(dates.size, 166);
  let sundays=0;
  for (const [start, length, n] of ranges) for (let i=0; i<length; i++) {
    const date = add(start,i);
    const a = dates.get(date);
    assert.ok(a,date);
    const {plan,exercises} = trainingDay(a);
    const full = n <= 30;
    if (new Date(date).getUTCDay() === 0) {
      sundays++;
      assert.deepEqual(exercises,[]);
      assert.equal(plan,undefined);
      assert.match(a.notes,/Strength\/Cardio · 1:30 · Long Clean/);
      assert.doesNotMatch(a.notes,/Murph|45:00/);
      const rows=sectionsFor(a,true);
      assert.deepEqual(rows.filter(r=>/Strength|Cardio/.test(r.name)).map(s=>[s.name,s.minutes]),[['Strength/Cardio',90]]);
      assert.equal(rows.reduce((n,s)=>n+s.minutes,0),full ? 900 : 90);
      continue;
    }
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
  assert.equal(sundays,24);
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
  assert.equal(migrated.length,166);
  const changed=migrated.map(a=>{
    assert.equal(a.notes,'My note');
    if(a.workout.name==='Long Clean'){
      assert.equal(a.checklist['Strength/Cardio'].done,true);
      const partial=setRowDone(a,'Strength/Cardio',false,true);
      assert.equal(partial.completed,false);
      if (a.workout.phaseId==='fitness-2') assert.equal(partial.checklist.Diet.done,true);
      assert(isComplete(partial,toggleDay(partial,true).checklist,true));
      return partial;
    }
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
    const start = add(a.start, -6);
    return {...a,id:'75hard-full:'+start,start,end:start,dailyScheduleVersion:5,
      notes:'note '+start, checklist:{Clean:{done:true}, 'Strength Workout':{done:true}, 'Cardio Workout':{done:false}}};
  });
  const moved = loadFullChecklists(old);
  const full = moved.filter(a => a.id.startsWith('75hard-full:'));
  assert.equal(full.length, 75);
  assert.equal(new Set(moved.map(a=>a.id)).size,moved.length);
  for(const [i,a] of full.entries()){
    assert.equal(a.start,add('2027-01-01', i));
    assert.equal(a.id,'75hard-full:'+a.start);
    assert.equal(a.notes,'note '+add('2026-12-26',i));
    assert.equal(a.checklist.Clean.done,true);
    if (i%7===2) {
      assert.equal(a.checklist['Strength/Cardio'].done,false);
      assert(!('Cardio Workout' in a.checklist));
      continue;
    }
    assert.equal(a.checklist['Strength Workout'].done,true);
    assert.equal(a.checklist['Cardio Workout'].done,false);
  }
  const after = a => a.start > '2027-03-16';
  assert.deepEqual(moved.filter(after),old.filter(after));
  assert.deepEqual(loadFullChecklists(moved),moved);
  assert.deepEqual(fitnessPhases.map(p=>[p.start,p.end]),[
    ['2027-01-01','2027-03-16'],['2027-03-22','2027-04-18'],
    ['2027-04-19','2027-05-16'],['2027-05-17','2027-06-20']]);
});

test('both calendar errands are added once without replacing edits or completions', () => {
  const {withErrands} = require('../app/data.ts');
  const rows = withErrands([]);
  assert.deepEqual(rows.map(a=>[a.title,a.start,a.end,a.onCalendar]),[
    ['Ship laptop','2026-12-28','2026-12-28',true],['Mail John Hancock','2027-01-04','2027-01-04',true]]);
  const changed = [{...rows[0],completed:true,notes:'saved'}, {...rows[1],id:'my-own-id'}];
  assert.deepEqual(withErrands(changed),changed);
});

test('Dec 27 saved data rebases once without duplicate dates, stale notes or split Sunday checks', () => {
  const {cardioFor,splitNotes} = require('../app/workout-plan.ts');
  const before = Array.from({length:75},(_,i)=>{
    const start=add('2026-12-27',i);
    const name=['Push A','Pull A','Legs A','Push B','Pull B','Legs B'][i%6];
    const plan=cardioFor('fitness-2',i+1);
    return {id:'75hard-full:'+start,start,end:start,dailyScheduleVersion:6,completed:false,
      workout:{phaseId:'fitness-2',name,cardio:plan.title},
      notes:i===7?'Keep my note':splitNotes('Day '+(i+1)+' of 75 · '+name,plan,name),
      checklist:{Diet:{done:i===2},'Strength Workout':{done:true},'Cardio Workout':{done:i===2}}};
  });
  const after=loadFullChecklists(before);
  assert.deepEqual(after.map(a=>a.start),before.map(a=>add(a.start,5)));
  assert.equal(after[2].checklist['Strength/Cardio'].done,true);
  assert.equal(after[2].checklist.Diet.done,true);
  assert.equal(after[9].checklist['Strength/Cardio'].done,false);
  assert.equal(after[7].notes,'Keep my note');
  assert.match(after[8].notes,/Day 9 of 75 · Legs B/);
  assert.deepEqual(loadFullChecklists(JSON.parse(JSON.stringify(after))),after);
});

test('13 complete Monday to Sunday weeks use the original rotations and a single Sunday check', () => {
  const {seed, fitnessPhases} = require('../app/data.ts');
  const {dietPhases} = require('../app/diet-data.ts');
  const {workoutWeek, cardioFor} = require('../app/workout-plan.ts');
  const {setRowDone} = require('../app/full-checklist.ts');
  const rows = loadFullChecklists(seed);
  const rotations = [
    ['Push A','Pull A','Yoga','Push B','Pull B','Yoga','Long Clean'],
    ['Chest','Back','Legs','Shoulders','Vanity Pump','Yoga','Long Clean'],
    ['Chest','Back','Legs','Shoulders','Arms','Yoga','Long Clean'],
  ];
  const phases = rows.filter(a=>a.id.startsWith('75hard-phase-'));
  assert.deepEqual(phases.map(a=>a.start),Array.from({length:91},(_,i)=>add('2027-03-22',i)));
  assert.equal(phases.flatMap(a=>sectionsFor(a)).length,169);
  for (const [i,p] of fitnessPhases.slice(1).entries()) {
    const dates = phases.filter(a=>a.workout.phaseId===p.id);
    assert.equal(dates.length,[28,28,35][i]);
    assert.equal(dates[0].start,p.start);
    assert.equal(dates.at(-1).end,p.end);
    assert.deepEqual(workoutWeek(p.id).map(w=>w.name),rotations[i]);
    assert.deepEqual([dietPhases[i+1].start,dietPhases[i+1].end],[p.start,p.end]);
    assert.throws(()=>cardioFor(p.id,dates.length+1),RangeError);
    dates.forEach((a,n)=>{
      const name=rotations[i][n%7];
      assert.equal(a.workout.name,name);
      assert.equal(a.title,p.title+' · '+name);
      assert(a.notes.startsWith('Day '+(n+1)+' of '+dates.length+' · '+name+'\n'));
      assert.equal(a.completed,false);
      if (n%7===6) {
        assert.deepEqual(Object.keys(a.checklist),['Strength/Cardio']);
        assert.equal(sectionsFor(a).length,1);
        const done=setRowDone(a,'Strength/Cardio',true);
        assert(done.completed);
        assert(!toggleDay(done).completed);
      } else {
        assert.deepEqual(Object.keys(a.checklist),['Strength Workout','Cardio Workout']);
        assert.equal(a.workout.cardio,'Light Murph + Yoga');
      }
    });
  }
});

test('old phase checklists transfer by workout number once, including overlapping dates',()=>{
  const {seed,version5Phases}=require('../app/data.ts');
  const {workoutWeek,cardioFor,splitNotes}=require('../app/workout-plan.ts');
  const original=loadFullChecklists(seed).filter(a=>!a.id.startsWith('75hard-phase-'));
  for (const [i,phase] of version5Phases.slice(1).entries()) {
    const bar=original.find(a=>a.id===phase.id);
    Object.assign(bar,{start:phase.start,end:phase.end});
    for (let j=0;j<30;j++) {
      const start=add(phase.start,j);
      const name=workoutWeek(phase.id)[j%6].name;
      const plan=cardioFor(phase.id,1);
      original.push({id:'75hard-phase-'+(i+1)+':'+start, start,end:start,
        title:phase.title+' · '+name, category:'Fitness', completed:false, dailyScheduleVersion:5,
        notes:j===6||j===29?'saved '+i+' '+j:splitNotes('Day '+(j+1)+' of 30 · '+name,plan,name),
        workout:{phaseId:phase.id,name,cardio:plan.title},
        checklist:{'Strength Workout':{done:j===6},'Cardio Workout':{done:j===7}}});
    }
  }
  const moved=loadFullChecklists(original);
  assert.equal(new Set(moved.map(a=>a.id)).size,moved.length);
  assert.deepEqual(loadFullChecklists(JSON.parse(JSON.stringify(moved))),moved);
  for(let i=0;i<3;i++){
    const phase=moved.filter(a=>a.id.startsWith('75hard-phase-'+(i+1)+':'));
    assert.equal(phase[7].notes,'saved '+i+' 6');
    assert(phase[7].checklist['Strength Workout'].done);
    assert(!phase[7].checklist['Cardio Workout'].done);
    assert(phase[8].checklist['Cardio Workout'].done);
    assert(!phase[6].completed);
    if(i===2) assert.equal(phase[33].notes,'saved 2 29');
    else assert.equal(phase[0].retiredWorkouts[0].notes,'saved '+i+' 29');
  }
});

test('Dec 28 checklist progress and personal notes move once, with calendar-based Sundays',()=>{
  const {seed}=require('../app/data.ts');
  const {cleanTaskFor}=require('../app/full-checklist-clean.ts');
  const prior=loadFullChecklists(seed).map(a=>{
    if(!a.id.startsWith('75hard-full:'))return a;
    const start=add(a.start,-4);
    const name=['Push A','Pull A','Legs A','Push B','Pull B','Legs B','Long Clean'][(new Date(start).getUTCDay()+6)%7];
    return {...a,id:'75hard-full:'+start,start,end:start,dailyScheduleVersion:7,
      workout:{phaseId:'fitness-2',name},notes:'Saved '+start,checklist:{Diet:{done:true},
        ...(name==='Long Clean'?{'Strength/Cardio':{done:true}}:{'Strength Workout':{done:true},'Cardio Workout':{done:true}})}};
  });
  const migrated=loadFullChecklists(prior);
  assert.deepEqual(loadFullChecklists(JSON.parse(JSON.stringify(migrated))),migrated);
  const moved=migrated.filter(a=>a.id.startsWith('75hard-full:'));
  assert.equal(moved.length,75);
  for (const [i,a] of moved.entries()){
    assert.equal(a.start,add('2027-01-01',i));
    assert.equal(a.notes,'Saved '+add(a.start,-4));
    assert(a.checklist.Diet.done);
    assert(a.checklist[i%7===2?'Strength/Cardio':'Strength Workout'].done);
    assert.equal(cleanTaskFor(a.start)==='Florida',i>=51&&i<=56);
  }
});
