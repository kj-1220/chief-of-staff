const test = require('node:test');
const assert = require('node:assert/strict');
const {items, outfits} = require('../app/wardrobe/wardrobe-data.json');

test('each outfit is a complete, unique combination and each linked alternate is another catalog entry', () => {
  for (const rows of Object.values(outfits)) {
    const ids = new Set(rows.map(row => row.id));
    assert.equal(ids.size, rows.length);
    const combinations = new Set();
    for (const row of rows) {
      const pieces = [row.top, row.bottom, row.shoes, row.layer, row.tights];
      for (const id of pieces.slice(0, 3)) assert.ok(id, row.id);
      for (const id of pieces.filter(Boolean)) assert.ok(items[id], id);
      const key = JSON.stringify(pieces);
      assert.ok(!combinations.has(key), row.id + ' repeats another outfit');
      combinations.add(key);
      if (row.alternativeId) {
        assert.ok(ids.has(row.alternativeId), row.id);
        assert.notEqual(row.id, row.alternativeId);
      }
    }
  }
});

test('every Gym outfit includes training shorts, including those worn with tights', () => {
  assert.ok(outfits.gym.length > 0);
  for (const outfit of outfits.gym) {
    assert.match(outfit.bottom, /^GY-S/, outfit.id + ' needs a pair of gym shorts');
  }
});

test('Gym and spring sport-short outfits use the selected size 10 Savage 1', () => {
  const sportLooks = outfits['spring-summer'].filter(row => row.bottom.startsWith('ES-'));
  const shoe = items['FW-08'];
  assert.equal(shoe.brand, 'Born Primitive');
  assert.equal(shoe.name, 'Men’s Savage 1');
  assert.equal(shoe.color, 'Storm Grey/Black');
  assert.equal(shoe.size, '10');
  for (const row of [...outfits.gym, ...sportLooks]) assert.equal(row.shoes, shoe.id, row.id);
});

test('every spring jacket outfit can also be found with Layers set to None', () => {
  const rows = outfits['spring-summer'];
  for (const outfit of rows.filter(row => row.layer)) {
    assert.ok(rows.some(row => !row.layer && row.top === outfit.top &&
      row.bottom === outfit.bottom && row.shoes === outfit.shoes), outfit.id);
  }
});
