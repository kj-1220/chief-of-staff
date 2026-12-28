const test = require('node:test');
const assert = require('node:assert/strict');
const days = require('../app/cfa/plan.json');

test('CFA study dates and content match the 46-session plan', () => {
  assert.equal(days.length, 46);
  assert.equal(
    days.reduce((sum, d) => sum + d.minutes, 0),
    5880,
  );
  days.forEach((day, i) => {
    assert.equal(
      day.sessionId,
      new Date(Date.UTC(2026, 11, 26 + i)).toISOString().slice(0, 10),
    );
    assert.equal(day.date,day.parts[0].date);
    assert.equal(day.minutes,day.parts.reduce((s,x)=>s+x.minutes,0));
    if (i>=24) assert.equal(day.date, i>=42?['2027-02-07','2027-02-08','2027-02-09','2027-02-09'][i-42]:
      new Date(Date.UTC(2026,11,28+i)).toISOString().slice(0,10));
    assert.equal(day.cards.length, i < 42 ? 1 : 0);
    assert.equal(
      day.sets.length,
      i < 42 ? 1 : i === 42 ? 3 : i === 43 ? 11 : 0,
    );
    for (const set of day.sets) {
      assert.match(set.url, /^https:\/\/analystdojo\.com\/level-2\//);
      assert.match(set.key, i < 42 ? /^[ABC]{6}$/ : /^[ABC]{4}$/);
    }
  });
});
test('CFA: recover the ten hours in the first 20 days and keep the assessment date',()=>{
  assert.equal(days[0].date,'2027-01-01');
  const slots=days.flatMap(d=>d.parts);
  for(let i=0;i<20;i++) {
    const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    assert.equal(slots.filter(p=>p.date===date).reduce((n,p)=>n+p.minutes,0),days[4+i].minutes+30);
  }
  assert.equal(days[43].date,'2027-02-08');
  assert.equal(days[45].date,'2027-02-09');
});
test('No case reuse and the assessment covers 4/4/3 cases', () => {
  const cases = days.flatMap((d) => d.sets);
  assert.equal(new Set(cases.map((s) => s.url.split('#')[0])).size, 56);
  const exam = days[43].sets;
  assert.deepEqual(
    exam.map((s) => s.url.split('/')[4]),
    [
      ...Array(4).fill('financial-statement-analysis'),
      ...Array(4).fill('equity'),
      ...Array(3).fill('fixed-income'),
    ],
  );
});
