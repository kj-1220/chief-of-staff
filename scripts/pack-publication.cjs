const {readFileSync} = require('node:fs');
const {gzipSync} = require('node:zlib');
const {homedir} = require('node:os');
const {join} = require('node:path');
const path = process.argv[2] || join(homedir(), 'Library/Application Support/Chief of Staff/planner.json');
const data = JSON.parse(readFileSync(path, 'utf8'));
if (!Array.isArray(data['chief-of-staff-activities-v1'])) throw Error('Missing planner activities');
process.stdout.write(gzipSync(JSON.stringify(data)).toString('base64'));
