const test = require('node:test')
const assert = require('node:assert/strict')
const {days} = require('../app/ai75-plan.json')
const topics = require('../app/learnastra-topics.json')
const exercises = require('../app/api/interview/advanced.json')

test('Days 15–75 each have a distinct, complete free-response exercise', () => {
  const expected = days.slice(14).map(d => d.day)
  assert.equal(expected.length, 61)
  assert.deepEqual(Object.keys(exercises).map(Number), expected)
  for (const field of ['prompt','answer','followUp']) {
    const texts = Object.values(exercises).map(x=>x[field].trim())
    assert.ok(texts.every(Boolean))
    assert.equal(new Set(texts).size, expected.length)
  }
  for (const x of Object.values(exercises)) {
    assert.equal(x.criteria.length, 3)
    assert.equal(new Set(x.criteria).size, 3)
    assert.ok(x.criteria.every(c=>c.trim()))
    assert.ok(x.followUp.endsWith('?'))
  }
})

test('Each source is scheduled today or previously covered in a section under review', () => {
  for (const d of days.slice(14)) {
    const {lesson} = exercises[d.day]
    assert.ok(topics[lesson], 'Missing chapter on day '+d.day)
    const assigned = d.lessons.some(l=>l.lesson===lesson)
    const review = days.slice(0,d.day-1).some(prior=>
      prior.lessons.some(l=>l.lesson===lesson && d.quizzes.includes(l.section)))
    assert.ok(assigned || review, 'Incorrect reading on day '+d.day)
  }
})

test('Every study date has a native flashcard and all assigned chapters have reading links', () => {
  const cards = require('../app/learnastra/cards.json')
  assert.equal(cards.length, days.length)
  assert.equal(new Set(cards.map(c=>c[0])).size,days.length)
  for (const d of days) {
    const pair = cards[d.day-1]
    assert.equal(pair.length,2)
    assert.ok(pair.every(value=>value.trim().length>0))
    for (const lesson of d.lessons) assert.ok(topics[lesson.lesson])
  }
})
