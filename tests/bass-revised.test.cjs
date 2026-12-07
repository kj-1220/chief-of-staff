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
const { bassSeed, mergeBass } = load('bass-data');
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
    assert.equal(bassSeed[i].start, date);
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
test('revised calendar import is repeatable and preserves edited notes', () => {
  const seed = { ...bassSeed[0], notes: 'personal note', completed: true };
  const oldSession = {
    ...bassSeed[1],
    notes: 'Recovering control · Establish clean working tempos and learn principal pattern. · 60 minutes',
    completed: true,
  };
  const v2Session = {
    ...bassSeed[2],
    notes: periods[0].title + ' · Guided practice · 60 minutes',
    completed: true,
  };
  const a = mergeBass([seed, oldSession, v2Session]);
  assert.equal(a.length, 147);
  assert.deepEqual(a[0], seed);
  assert.deepEqual(mergeBass(a), a);
  assert.deepEqual(a[1], { ...oldSession, notes: bassSeed[1].notes });
  assert.deepEqual(a[2], { ...v2Session, notes: bassSeed[2].notes });
});
