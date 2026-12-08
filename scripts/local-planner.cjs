const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {isDeepStrictEqual: equal} = require('node:util');

const activitiesKey = 'chief-of-staff-activities-v1';
const isObject = value => value && typeof value === 'object' && !Array.isArray(value);

// Apply only the fields this tab changed. A stale tab keeps newer fields on disk.
function merge(before, value, current) {
  if (equal(before, value)) return current;
  if (isObject(value) && isObject(current) && (isObject(before) || before === undefined)) {
    const result = {...current};
    for (const key of new Set([...Object.keys(before || {}), ...Object.keys(value)])) {
      if (!Object.hasOwn(value, key)) delete result[key];
      else Object.defineProperty(result, key, {
        value: merge(before?.[key], value[key], current[key]),
        enumerable: true, configurable: true, writable: true,
      });
    }
    return result;
  }
  return value;
}

function mergeActivities(before, value, current) {
  const old = new Map(before.map(a => [a.id, a]));
  const edits = new Map(value.map(a => [a.id, a]));
  const existing = new Set(current.map(a => a.id));
  return [
    ...current.filter(a => !old.has(a.id) || edits.has(a.id)).map(a =>
      edits.has(a.id) ? merge(old.get(a.id), edits.get(a.id), a) : a),
    ...value.filter(a => !existing.has(a.id) && !old.has(a.id)),
  ];
}

function read(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!isObject(data)) throw new Error('Invalid planner file');
    return data;
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

function apply(file, batch) {
  if (!Array.isArray(batch) || !batch.length) throw new Error('Invalid changes');
  const data = read(file);
  for (const {key, before, value} of batch) {
    if (typeof key !== 'string' || !key.startsWith('chief-of-staff-') ||
        typeof value !== 'string' || !(before === null || typeof before === 'string')) {
      throw new Error('Invalid change');
    }
    const base = before === null ? undefined : JSON.parse(before);
    const next = JSON.parse(value);
    data[key] = key === activitiesKey && Array.isArray(data[key])
      ? mergeActivities(base || [], next, data[key]) : merge(base, next, data[key]);
  }
  fs.mkdirSync(path.dirname(file), {recursive: true, mode: 0o700});
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', {mode: 0o600, flush: true});
  fs.renameSync(tmp, file);
}

async function serve() {
  process.env.NEXT_PUBLIC_LOCAL_PLANNER = '1';
  const port = Number(process.env.LOCAL_PLANNER_PORT || 4317);
  const host = '127.0.0.1';
  const origin = 'http://' + host + ':' + port;
  const folder = process.env.LOCAL_PLANNER_DIR || path.join(os.homedir(), 'Library/Application Support/Chief of Staff');
  const file = path.join(folder, 'planner.json');
  const next = require('next')({dev: false, hostname: host, port, dir: path.resolve(__dirname, '..')});
  await next.prepare();
  const handle = next.getRequestHandler();
  const server = http.createServer(async (req, res) => {
    if (req.headers.host !== host + ':' + port) { res.writeHead(403).end(); return; }
    if (req.url !== '/api/local-planner') { await handle(req, res); return; }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    try {
      if (req.method === 'GET') {
        const values = Object.entries(read(file)).map(([key, value]) => [key, JSON.stringify(value)]);
        res.end(JSON.stringify(Object.fromEntries(values)));
      } else if (req.method === 'PATCH' && req.headers.origin === origin &&
          req.headers['content-type'] === 'application/json') {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 16 * 1024 * 1024) { res.writeHead(413).end(); return; }
          chunks.push(chunk);
        }
        apply(file, JSON.parse(Buffer.concat(chunks).toString('utf8')));
        res.writeHead(204).end();
      } else res.writeHead(403).end();
    } catch (error) {
      console.error('Local planner file operation failed:', error.message);
      res.writeHead(500).end();
    }
  });
  server.listen(port, host, () => console.log('Local planner at ' + origin));
}
if (require.main === module) serve().catch(error => {console.error(error); process.exit(1)});
module.exports = {apply};
