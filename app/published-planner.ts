import {seed} from './data';
import {mergeBass} from './bass-data';
import {emptyProgress} from './bass-progress';

type Json = string | number | boolean | null | Json[] | {[key: string]: Json};
type Snapshot = Record<string, Json>;
const activitiesKey = 'chief-of-staff-activities-v1';
const marker = 'chief-of-staff-last-publication';
const object = (x: Json | undefined): x is Record<string, Json> =>
  !!x && typeof x === 'object' && !Array.isArray(x);

// Overlay fields changed in the publication onto edits already in this browser.
function overlay(before: Json | undefined, next: Json, current: Json | undefined): Json {
  if (JSON.stringify(before) === JSON.stringify(next)) return current ?? next;
  if (object(next) && object(current)) {
    const prior = object(before) ? before : {};
    const result = {...current};
    for (const key of Object.keys(prior)) if (!(key in next)) delete result[key];
    for (const [key, value] of Object.entries(next))
      result[key] = overlay(prior[key], value, current[key]);
    return result;
  }
  return next;
}

export function loadPublication(storage: Storage, encoded: string) {
  if (!encoded || storage.getItem(marker) === encoded) return;
  const snapshot: Snapshot = JSON.parse(encoded);
  const previous: Snapshot = JSON.parse(storage.getItem(marker) || '{}');
  previous[activitiesKey] ??= mergeBass(seed) as Json[];
  previous['chief-of-staff-bass-progress-v1'] ??= emptyProgress() as Json;

  for (const [key, value] of Object.entries(snapshot)) {
    const raw = storage.getItem(key);
    if (raw === null) { storage.setItem(key, JSON.stringify(value)); continue; }
    const current: Json = JSON.parse(raw);
    let result: Json;
    if (key === activitiesKey && Array.isArray(value) && Array.isArray(current)) {
      const rows = (v: Json) => Array.isArray(v) ? v.filter(object) : [];
      const previousById = new Map(rows(previous[key]).map(row => [row.id, row]));
      const currentById = new Map(rows(current).map(row => [row.id, row]));
      const publishedIds = new Set(rows(value).map(row => row.id));
      result = rows(value).map(row => overlay(previousById.get(row.id), row, currentById.get(row.id)));
      result.push(...rows(current).filter(row => !publishedIds.has(row.id) && !previousById.has(row.id)));
    } else result = overlay(previous[key], value, current);
    storage.setItem(key, JSON.stringify(result));
  }
  storage.setItem(marker, encoded);
}
