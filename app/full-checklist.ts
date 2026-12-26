import {strength, cardio, sessionMinutes, trainingDay} from './workout-plan';
import {add, days, originalFitnessPhases, fitnessPhases, version5Phases, type Activity} from './data';
import {cleanTasks} from './full-checklist-clean';
import {applyFitnessSchedule} from './fitness-schedule';
import {aiProjectTasks} from './full-checklist-ai-project';
import {aiLearnTasks} from './full-checklist-ai-learn';

const agendaRows = [
  {name: 'AI Project', minutes: 120, fixed: false, moved: true},
  {name: 'AI Learn', minutes: 120, fixed: false, moved: true},
] as const;
const routineRows = [
  {name: 'Clean', minutes: 90, fixed: false, moved: false},
  {name: '3 Dog Walks', minutes: 120, fixed: true, moved: true},
  {name: 'Diet', minutes: 60, fixed: true, moved: true},
  {name: 'Buffer', minutes: 60, fixed: true, moved: true},
  {name: 'Sleep', minutes: 480, fixed: true, moved: true},
] as const;

const sessions = [
  {name: strength, minutes: sessionMinutes, fixed: false, moved: false},
  {name: cardio, minutes: sessionMinutes, fixed: false, moved: false},
] as const;
const legacySections = [...agendaRows, {name:'Fitness', moved:false}, ...routineRows] as const;
const sections = [...agendaRows, ...sessions, ...routineRows] as const;
export type Section = typeof sections[number]['name'];
type Row = {task?: string; done?: boolean};
export type FullChecklist = Partial<Record<Section | 'Fitness', Row>>;

export function duration(minutes: number) {
  return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
}

function included(activity: Activity, separateAgenda: boolean) {
  // The older migrations below still use the previous calendar for their lookups.
  const date = activity.dailyScheduleVersion === 6 ? activity.start : add(activity.start, 1);
  return (section: typeof legacySections[number] | typeof sessions[number]) => {
    if (separateAgenda && (section.name === 'AI Project' || section.name === 'AI Learn')) return false;
    if (section.moved) return !!aiLearnTasks[date];
    if (section.name === 'Clean' && (activity.dailyScheduleVersion ?? 0) >= 5) return !!cleanTasks[date];
    return activity.id.startsWith('75hard-full:');
  };
}

export function sectionsFor(activity: Activity, separateAgenda = false): Array<typeof sections[number]> {
  if (activity.workout && !activity.id.startsWith('75hard-full:') && trainingDay(activity)) {
    return [...sessions];
  }
  return sections.filter(included(activity, separateAgenda));
}

export function isComplete(activity: Activity, checklist: FullChecklist, separateAgenda = false) {
  return sectionsFor(activity, separateAgenda).every(({name}) =>
    checklist[name]?.done ?? ((name === strength || name === cardio) && checklist.Fitness?.done));
}

// Move each existing full-challenge row once. Retain the entire record, including
// independent strength/cardio checks and any notes saved in this browser.
function moveFullChallenge(a: Activity): Activity {
  const phase = fitnessPhases[0];
  if (a.id === phase.id) return {...a, start: phase.start, end: phase.end};
  if (a.dailyScheduleVersion !== 5 || !a.id.startsWith('75hard-full:') ||
      a.start < version5Phases[0].start || a.start > version5Phases[0].end) return a;
  const start = add(a.start, 1);
  return {...a, id: '75hard-full:' + start, start, end: start, dailyScheduleVersion: 6};
}

export function loadFullChecklists(activities: Activity[]): Activity[] {
  return loadLegacyChecklists(activities).map(moveFullChallenge).map(a => {
    const training = trainingDay(a);
    if (!training || !a.workout) return a;
    // A single check used to cover both workouts. Never overwrite a split check.
    const {Fitness: old, ...checklist} = a.checklist ?? {};
    const done = old?.done ?? a.completed;
    checklist[strength] ??= {done};
    checklist[cardio] ??= {done};
    const notes = (!a.notes || a.notes === training.previous ||
      a.notes === training.previous + '\nCardio · ' + a.workout.cardio) ? training.notes : a.notes;
    const updated = {...a, notes, checklist, dailyScheduleVersion: a.dailyScheduleVersion === 6 ? 6 as const : 5 as const,
      workout: {...a.workout, cardio: training.plan.title}};
    return {...updated, completed: isComplete(updated, checklist)};
  });
}

function loadLegacyChecklists(activities: Activity[]): Activity[] {
  const hosts = activities.some(a => (a.dailyScheduleVersion ?? 0) >= 4 && a.checklist)
    ? activities : applyFitnessSchedule(loadPreviousChecklists(activities));
  const previous = new Map<string, FullChecklist>();
  for (const a of hosts) {
    if (a.dailyScheduleVersion === 4 && a.checklist) previous.set(a.start, a.checklist);
  }
  if (!previous.size) return hosts;

  return hosts.flatMap((a): Activity[] => {
    if (a.dailyScheduleVersion !== 4 || !a.checklist) return [a];
    const checklist = {...a.checklist};
    delete checklist.Clean;
    const clean = previous.get(add(a.start, -13))?.Clean;
    if (cleanTasks[add(a.start, 1)] && clean) checklist.Clean = clean;
    const updated: Activity = {...a, checklist, dailyScheduleVersion: 5};
    // The first thirteen generated checklists contained only cleaning.
    if (a.id === 'daily-checklist:' + a.start && !sectionsFor(updated).length &&
        !Object.keys(checklist).length && !a.notes && a.title === 'Daily checklist') return [];
    return [{...updated, completed: isComplete(updated, checklist)}];
  });
}

function loadPreviousChecklists(activities: Activity[]): Activity[] {
  const phase = originalFitnessPhases[0];
  const hosts = new Map<string, Activity>();
  const previous = new Map<string, FullChecklist>();
  const projectRows = new Map<string, Row>();
  for (const activity of activities) {
    if (activity.id.startsWith('75hard-full:') && activity.workout?.phaseId === phase.id &&
        activity.start >= phase.start && activity.start <= phase.end) {
      hosts.set(activity.start, activity);
      const project = activity.checklist?.['AI Project'];
      if (activity.dailyScheduleVersion !== 3 && project) {
        // Launch moved beyond the added RAG and GNN work. An old empty slot
        // should never mark one of the newly assigned tasks complete.
        const launch = activity.start === '2027-01-09';
        const target = launch ? '2027-01-31' : add(activity.start, 13);
        if (activity.start <= '2027-01-09' || !aiProjectTasks[add(target, 1)]) projectRows.set(target, project);
      }
      if (!activity.dailyScheduleVersion && activity.checklist) {
        previous.set(add(activity.start, 13), activity.checklist);
      }
    } else if (activity.id.startsWith('daily-checklist:')) {
      hosts.set(activity.start, activity);
    }
  }

  const result = [...activities];
  for (const date of Object.keys(aiLearnTasks).map(d => add(d, -1))) {
    if (hosts.has(date)) continue;
    const activity: Activity = {id: 'daily-checklist:' + date, title: 'Daily checklist',
      category: 'AI Learning', start: date, end: date, notes: '', completed: false, onRoadmap: false};
    hosts.set(date, activity);
    result.push(activity);
  }

  return result.map(activity => {
    if (hosts.get(activity.start) !== activity) return activity;
    if (activity.dailyScheduleVersion === 3 && activity.checklist) {
      const completed = isComplete(activity, activity.checklist);
      return completed === activity.completed ? activity : {...activity, completed};
    }
    // Read all legacy rows before writing any overlapping destination dates.
    const checklist: FullChecklist = {};
    for (const section of legacySections.filter(included(activity, false))) {
      const source = section.moved && !activity.dailyScheduleVersion
        ? previous.get(activity.start) : activity.checklist;
      const row = section.name === 'AI Project' ? projectRows.get(activity.start) : source?.[section.name];
      if (row) checklist[section.name] = row;
      else if (section.name === 'Fitness' && !activity.checklist && activity.completed) {
        checklist.Fitness = {done: true};
      }
    }
    const title = !activity.checklist && activity.workout
      ? '75Hard Full · Day ' + (days(phase.start, activity.start) + 1) : activity.title;
    return {...activity, title, checklist, dailyScheduleVersion: 3, completed: isComplete(activity, checklist)};
  });
}

export function setRowDone(a: Activity, name: Section, done: boolean, separateAgenda = false): Activity {
  const checklist = {...a.checklist, [name]: {...a.checklist?.[name], done}};
  return {...a, checklist, completed: isComplete(a, checklist, separateAgenda)};
}

export function toggleDay(a: Activity, separateAgenda = false): Activity {
  const completed = !a.completed;
  const checklist = {...a.checklist};
  for (const {name} of sectionsFor(a, separateAgenda)) checklist[name] = {...checklist[name], done: completed};
  return {...a, checklist, completed};
}
