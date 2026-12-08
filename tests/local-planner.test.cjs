const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {apply} = require('../scripts/local-planner.cjs');
test('a second tab preserves existing projects and checklist edits on disk', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const file = path.join(dir, 'planner.json');
  const activities = 'chief-of-staff-activities-v1';
  const checklist = 'chief-of-staff-learning-v1';
  function write(key, before, value) {
    apply(file, [{key, before: before === null ? null : JSON.stringify(before), value: JSON.stringify(value)}]);
  }
  const project = {id:'p', title:'Draft', completed:false};
  write(activities, null, [project]);
  write(activities, [project], [{...project, completed:true}]);
  write(activities, [project], [{...project, title:'Final'}]);
  write(checklist, null, {a:true});
  write(checklist, {}, {b:true});
  const saved = JSON.parse(fs.readFileSync(file));
  assert.deepEqual(saved[activities], [{...project, title:'Final', completed:true}]);
  assert.deepEqual(saved[checklist], {a:true,b:true});
  fs.writeFileSync(file, 'damaged');
  assert.throws(() => write(checklist, null, {}));
  assert.equal(fs.readFileSync(file, 'utf8'), 'damaged');
});
