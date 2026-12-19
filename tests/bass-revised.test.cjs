const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  ts = require('typescript'),
  Module = require('node:module');
const root = path.join(__dirname, '..'),
  cache = {};
function load(name) {
  if (cache[name]) return cache[name];
  const f = path.join(root, 'app', name + '.ts'),
    m = new Module(f, module);
  m.filename = f;
  m.paths = module.paths;
  m.require = (id) =>
    id.startsWith('./') && !id.endsWith('.json')
      ? load(id.slice(2))
      : Module.prototype.require.call(m, id);
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    }).outputText,
    f,
  );
  return (cache[name] = m.exports);
}
const {
  revised,
  routines,
  periods,
  segments,
  minutes,
  routineIndex,
  revisedTaskIds,
  tabText,
} = load('bass-curriculum');
const { bassSeed, mergeBass, rescheduleBassProgress } = load('bass-data');
const { emptyProgress, toggleTaskTimer, stopTimer, sessionSeconds } =
  load('bass-progress');
test('revised blocks cover all 147 practice dates and keep all three techniques daily', () => {
  assert.equal(periods.length, 11);
  assert.equal(
    minutes.reduce((a, b) => a + b),
    60,
  );
  let d = new Date('2026-12-07T12:00:00Z');
  for (let i = 0; i < 147; i++) {
    const date = d.toISOString().slice(0, 10);
    assert(routineIndex(date) >= 0);
    assert.equal(
      periods.filter((p) => date >= p.start && date <= p.end).length,
      1,
    );
    d.setUTCDate(d.getUTCDate() + 1);
  }
  assert.equal(routineIndex('2027-05-03'), -1);
  for (const b of routines) {
    assert.deepEqual(
      b.tracks.map((t) => t.track),
      ['Fingerstyle', 'Pick', 'Slap'],
    );
    assert.equal(
      b.warmup.minutes +
        b.tracks.reduce((a, t) => a + t.minutes, 0) +
        b.musicianship.minutes +
        b.application.minutes +
        b.breaks_minutes,
      60,
    );
    assert.equal(new Set(revisedTaskIds(b.id)).size, segments.length);
  }
  assert.equal(
    revised.assessment.routine.reduce((a, r) => a + r.minutes, 0),
    60,
  );
});
test('all 80 audio references exist, and all 70 tablatures contain the prescribed subdivisions', () => {
  const paths = new Set();
  let count = 0;
  for (const b of routines) {
    paths.add(b.musicianship.ear_audio);
    for (const p of [...b.tracks.flatMap((t) => t.patterns), b.application]) {
      count++;
      paths.add(p.audio);
      assert(tabText(p).includes('G |'));
      for (const bar of p.bars)
        assert.equal(bar.events.length, 4 * bar.subdivision);
    }
  }
  assert.equal(count, 70);
  assert.equal(paths.size, 80);
  for (const p of paths) {
    const file = path.join(root, 'public/bass-v2', p);
    assert(fs.existsSync(file), p);
    assert.equal(fs.readFileSync(file).subarray(0, 4).toString(), 'RIFF');
  }
});
test('new task timers are included in elapsed time without overwriting legacy tasks', () => {
  const date = '2026-12-07',
    id = revisedTaskIds('B01')[1];
  let p = emptyProgress();
  p.sessions[date] = { tasks: { legacy: { seconds: 10, notes: 'preserve' } } };
  p = toggleTaskTimer(p, date, id, 1000);
  assert.equal(sessionSeconds(p, date, 31000), 40);
  p = stopTimer(p, 31000);
  assert.equal(p.sessions[date].tasks[id].seconds, 30);
  assert.equal(p.sessions[date].tasks.legacy.notes, 'preserve');
});
test('reschedule moves overlapping dates by lesson, removes review, and preserves personal edits', () => {
  const old = (date,notes)=>({...bassSeed[0], id:'bass-practice:local:'+date, start:date,end:date,notes,completed:true,onCalendar:false});
  const other = {id:'personal-bass-activity',category:'Bass'};
  const rows = mergeBass([
    old('2026-12-07','personal note'),old('2026-12-08',periods[0].title+' · Guided practice · 60 minutes'),
    old('2027-02-28','later lesson'),old('2027-05-02','review'),other,
  ]);
  assert.equal(rows.length,141);
  assert.equal(rows[0].start,'2027-02-28');
  assert.equal(rows[0].notes,'personal note');
  assert.equal(rows[0].completed,false);
  assert.equal(rows[1].notes,bassSeed[1].notes);
  assert.equal(rows[2].start,'2027-05-22');
  assert.equal(rows[2].notes,'later lesson');
  assert(rows.includes(other));
  assert(rows.filter(a=>a!==other).every(a=>a.onCalendar===false&&!a.onRoadmap));
  assert.deepEqual(mergeBass(rows),rows);
  assert.deepEqual(mergeBass([...rows,old('2026-12-07','stale tab')]),rows);
});
test('session progress moves with the lesson through overlapping calendar dates',()=>{
  const previous=emptyProgress();
  previous.sessions={
    '2026-12-07':{status:'completed',tasks:{'2026-12-07-warmup':{seconds:80,done:true}}},
    '2027-02-28':{notes:'later lesson'},'2027-04-28':{notes:'review'},
  };
  const migrated=rescheduleBassProgress(previous);
  assert.equal(migrated.sessions['2027-02-28'].status,'planned');
  assert.equal(migrated.sessions['2027-02-28'].tasks['2027-02-28-warmup'].done,false);
  assert.equal(migrated.sessions['2027-02-28'].tasks['2027-02-28-warmup'].seconds,80);
  assert.equal(migrated.sessions['2027-05-22'].notes,'later lesson');
  assert.equal(Object.keys(migrated.sessions).length,2);
  assert.equal(previous.sessions['2027-04-28'].notes,'review');
});
