const packed = process.env.PLANNER_PUBLICATION_GZIP;
const publication = packed && process.env.NEXT_PUBLIC_LOCAL_PLANNER !== '1'
  ? require('node:zlib').gunzipSync(Buffer.from(packed, 'base64')).toString('utf8')
  : '';

/** @type {import('next').NextConfig} */
module.exports = {
  env: { NEXT_PUBLIC_PLANNER_PUBLICATION: publication },
  outputFileTracingRoot: __dirname,
  distDir: process.env.NEXT_PUBLIC_LOCAL_PLANNER === '1' ? '.next-local' : '.next',
}
