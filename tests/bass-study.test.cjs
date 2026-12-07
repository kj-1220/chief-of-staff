const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  ts = require('typescript'),
  Module = require('node:module');
const root = path.join(__dirname, '..'),
  f = path.join(root, 'app/bass-study.ts'),
  m = new Module(f, module);
m.filename = f;
m.paths = module.paths;
m._compile(
  ts.transpileModule(fs.readFileSync(f, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText,
  f,
);
const {
  study,
  tracks,
  studyPeriods,
  studyDates,
  studyTaskId,
  completedMap,
  completeStudy,
  studyTempo,
  tempoMap,
} = m.exports;
const date = '2026-12-07',
  fresh = () => ({ sessions: {}, songs: {}, attempts: [], tempos: {} });
test('approved study data and embedded renderer contain identical curriculum', () => {
  const html = fs.readFileSync(
    path.join(root, 'public/bass-v3/index.html'),
    'utf8',
  );
  const start = html.indexOf('const data=') + 11,
    end = html.indexOf(';const $=', start);
  assert.deepEqual(JSON.parse(html.slice(start, end)), study);
  assert.equal(studyPeriods.length, 11);
  assert.equal(studyDates.size, 147);
  assert.equal(
    Object.values(study.tracks).reduce((a, b) => a + b),
    60,
  );
  assert.deepEqual(Object.keys(study.tracks), tracks);
  for (const b of study.blocks) {
    assert(b.fretboard.guide);
    assert(b.theory.guide);
    for (const t of tracks.slice(1, 4)) {
      assert(b.technique[t].guide);
      assert.equal(b.technique[t].original.bars.length, 8);
    }
  }
});
test('all five subjects complete the calendar session; undo works; prior task notes remain', () => {
  let p = fresh();
  p.sessions[date] = {
    status: 'in_progress',
    tasks: { 'v2:B01:1': { notes: 'keep', seconds: 65, done: true } },
  };
  for (const t of tracks) p = completeStudy(p, date, t, true);
  assert.equal(p.sessions[date].status, 'completed');
  assert.equal(p.sessions[date].tasks['v2:B01:1'].notes, 'keep');
  assert.equal(p.sessions[date].tasks['v2:B01:1'].seconds, 65);
  assert.equal(Object.values(completedMap(p)).filter(Boolean).length, 5);
  p = completeStudy(p, date, 'Pick', false);
  assert.equal(p.sessions[date].status, 'in_progress');
  assert.equal(completedMap(p)[date + '|Pick'], false);
  assert.equal(completedMap(p)[date + '|Slap'], true);
  assert.deepEqual(
    completedMap(JSON.parse(JSON.stringify(p))),
    completedMap(p),
  );
});
test('calendar completion and reopening are reflected in approved workspace', () => {
  let p = fresh();
  p.sessions[date] = {
    status: 'completed',
    tasks: { legacy: { notes: 'keep' } },
  };
  assert.equal(Object.values(completedMap(p)).filter(Boolean).length, 5);
  p = completeStudy(p, date, 'Theory', false);
  assert.equal(p.sessions[date].status, 'in_progress');
  assert.equal(completedMap(p)[date + '|Theory'], false);
  p.sessions[date].status = 'planned';
  assert.equal(Object.values(completedMap(p)).filter(Boolean).length, 0);
  p = completeStudy(p, date, 'Pick', true);
  assert.equal(Object.values(completedMap(p)).filter(Boolean).length, 1);
});
test('BPM persists by block and technique, without modifying legacy tempos', () => {
  let p = fresh();
  p.tempos.legacy = 95;
  p = studyTempo(p, date, 'Pick', 105);
  assert.equal(tempoMap(p)['2026-12-08|Pick'], 105);
  assert.equal(tempoMap(p)[date + '|Slap'], undefined);
  assert.equal(tempoMap(p)['2026-12-21|Pick'], undefined);
  assert.equal(p.tempos.legacy, 95);
  assert.equal(p.tempos[studyTaskId(date, 'Pick')], 105);
  assert.equal(studyTempo(p, date, 'Pick', NaN), p);
  assert.equal(completeStudy(p, '2027-06-01', 'Pick', true), p);
});
