const packed = process.env.PLANNER_PUBLICATION_GZIP;
const publication = packed && process.env.NEXT_PUBLIC_LOCAL_PLANNER !== '1'
  ? require('node:zlib').gunzipSync(Buffer.from(packed, 'base64')).toString('utf8')
  : '';

// Never send upcoming CFA cases, cards, answer keys or problem links to the calendar.
const slots = require('./app/cfa/plan.json').flatMap(({sessionId, title, parts}) =>
  parts.map(({date, minutes}, i) => ({
    sessionId, date, minutes,
    title: parts.length === 1 ? title : title + ' · ' + (i+1) + '/' + parts.length,
  })));

/** @type {import('next').NextConfig} */
module.exports = {
  env: { NEXT_PUBLIC_PLANNER_PUBLICATION: publication, NEXT_PUBLIC_CFA_CALENDAR: JSON.stringify(slots) },
  outputFileTracingRoot: __dirname,
  distDir: process.env.NEXT_PUBLIC_LOCAL_PLANNER === '1' ? '.next-local' : '.next',
}
