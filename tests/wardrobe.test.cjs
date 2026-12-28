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


test('Office has 61 assessed outfits and 32 distinct photographed products, with color references only for socks', () => {
  const {officeInventory, officeStyleGuide} = require('../app/wardrobe/wardrobe-data.json');
  const ids = Object.values(officeInventory).flat();
  assert.equal(ids.length, 32);
  assert.equal(new Set(ids).size, 32);
  assert.equal(outfits.office.length,61);
  assert.equal(outfits.office.filter(row=>row.tier==='Recommended').length,45);
  assert.equal(outfits.office.filter(row=>row.tier==='Conditional').length,16);
  assert.equal(ids.filter(id=>items[id].photoStatus==='verified').length,28);
  assert.equal(ids.filter(id=>items[id].photoStatus==='color-reference').length,4);
  for (const id of ids) {
    const item=items[id];
    assert.ok(item.localPhoto && item.originalPhotoUrl && item.photoSourceUrl, id);
    assert.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'../public',item.localPhoto)), id);
    if (item.photoStatus==='color-reference') assert.ok(officeInventory.Socks.includes(id));
  }
  for (const row of outfits.office) {
    assert.ok(officeInventory.Shirts.includes(row.top));
    assert.ok(officeInventory.Trousers.includes(row.bottom));
    assert.ok(officeInventory.Footwear.includes(row.shoes));
    assert.ok(officeInventory.Socks.includes(row.socks));
    assert.ok(!row.belt || officeInventory.Belts.includes(row.belt));
    assert.ok(!row.layer || officeInventory['Sweaters and jackets'].includes(row.layer));
    assert.equal(Boolean(row.condition),row.tier==='Conditional');
  }
  assert.equal(officeInventory.Trousers[0],'PT-07');
  assert.equal(items['SL-02'].photoStatus,'verified');
  assert.equal(items['OF-F01'].name,'Leather Wingtip Brogue Oxford');
  assert.equal(ids.reduce((n,id)=>n+Math.round((items[id].price||0)*100)*(items[id].quantity||1),0),199451);
  assert.ok(officeStyleGuide.shirtMatrix && officeStyleGuide.shoeMatrix);
});
