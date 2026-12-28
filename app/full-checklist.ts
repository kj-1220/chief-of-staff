import {strength, cardio, combined, combinedMinutes, longClean, fullWorkoutName,
  sessionMinutes, trainingDay, cardioFor, splitNotes} from './workout-plan';
import {add, days, originalFitnessPhases, fitnessPhases, type Activity} from './data';
import {cleanTasks} from './full-checklist-clean';
import {applyFitnessSchedule, scheduleWeeklyPhases} from './fitness-schedule';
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
const sunday = {name: combined, minutes: combinedMinutes, fixed: false, moved: false} as const;
const legacySections = [...agendaRows, {name:'Fitness', moved:false}, ...routineRows] as const;
const sections = [...agendaRows, ...sessions, sunday, ...routineRows] as const;
export type Section = typeof sections[number]['name'];
type Row = {task?: string; done?: boolean};
export type FullChecklist = Partial<Record<Section | 'Fitness', Row>>;

export function duration(minutes: number) {
  return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
}

function included(activity: Activity, separateAgenda: boolean) {
  // The older migrations below still use the previous calendar for their lookups.
  const date = add(activity.start, shiftDays(activity.dailyScheduleVersion));
  return (section: typeof legacySections[number] | typeof sections[number]) => {
    if (section.name === combined) return activity.workout?.name === longClean;
    if ((section.name === strength || section.name === cardio) && activity.workout?.name === longClean) return false;
    if (separateAgenda && (section.name === 'AI Project' || section.name === 'AI Learn')) return false;
    if (activity.dailyScheduleVersion === 9 && activity.id.startsWith('75hard-full:')) return true;
    if (section.moved) return !!aiLearnTasks[date];
    if (section.name === 'Clean' && (activity.dailyScheduleVersion ?? 0) >= 5) return !!cleanTasks[date];
    return activity.id.startsWith('75hard-full:');
  };
}

export function sectionsFor(activity: Activity, separateAgenda = false): Array<typeof sections[number]> {
  if (activity.workout && !activity.id.startsWith('75hard-full:') && trainingDay(activity)) {
    return activity.workout.name === longClean ? [sunday] : [...sessions];
  }
  return sections.filter(included(activity, separateAgenda));
}

export function isComplete(activity: Activity, checklist: FullChecklist, separateAgenda = false) {
  return sectionsFor(activity, separateAgenda).every(({name}) =>
    checklist[name]?.done ?? ((name === strength || name === cardio) && checklist.Fitness?.done));
}

// The legacy checklist hosts were created on Dec 26 (v5) or Dec 27 (v6).
// Rebase them by challenge day, including all the overlapping calendar dates.
function shiftDays(version: Activity['dailyScheduleVersion']) {
  return version === 9 || version === 7 ? 0 : version === 6 ? 1 : 2;
}

function moveFullChallenge(a: Activity): Activity {
  const phase = fitnessPhases[0];
  if (a.id === 'fitness-4') return {...a, start:'2027-02-21', end:'2027-02-26'};
  if (a.id === phase.id) return {...a, start: phase.start, end: phase.end};
  if (!a.id.startsWith('75hard-full:') ||
      (a.dailyScheduleVersion !== 5 && a.dailyScheduleVersion !== 6 && a.dailyScheduleVersion !== 7)) return a;
  const start = add(a.start, shiftDays(a.dailyScheduleVersion) + days('2026-12-28',phase.start));
  if (start < phase.start || start > phase.end) return a;
  const moved: Activity = {...a, id: '75hard-full:' + start, start, end: start, dailyScheduleVersion: 9};
  const day = days(phase.start, start) + 1;
  const name = fullWorkoutName(day);
  if (a.workout) {
    const original = 'Day ' + day + ' of 75 · ' + a.workout.name;
    // Regenerate only the app's own previous descriptions. Keep personal notes.
    if (a.notes === original || a.notes === original + '\nCardio · ' + a.workout.cardio ||
        a.notes === original + '\n' + combined + ' · 1:30 · ' + longClean ||
        a.notes === splitNotes(original, cardioFor(phase.id, day), a.workout.name)) {
      moved.notes = '';
    }
  }
  if (a.checklist?.[combined] && name !== longClean) {
    const checklist = {...a.checklist};
    checklist[strength] ??= {...checklist[combined]};
    checklist[cardio] ??= {...checklist[combined]};
    delete checklist[combined];
    moved.checklist = checklist;
  }
  moved.workout = {phaseId: phase.id, name};
  return moved;
}

export function loadFullChecklists(activities: Activity[]): Activity[] {
  return scheduleWeeklyPhases(loadLegacyChecklists(activities)).map(moveFullChallenge).map(a => {
    const training = trainingDay(a);
    if (!training || !a.workout) return a;
    const {Fitness: old, ...checklist} = a.checklist ?? {};
    const done = old?.done ?? a.completed;
    if (training.name === longClean) {
      // A partial pair should never check off an entire 90-minute session.
      const complete = (checklist[strength]?.done ?? done) && (checklist[cardio]?.done ?? done);
      checklist[combined] ??= {done: complete};
      delete checklist[strength];
      delete checklist[cardio];
    } else {
      checklist[strength] ??= {done};
      checklist[cardio] ??= {done};
    }
    const notes = (!a.notes || a.notes === training.previous ||
      a.notes === training.previous + '\nCardio · ' + a.workout.cardio) ? training.notes : a.notes;
    const workout = training.plan ? {...a.workout, cardio: training.plan.title}
      : {phaseId: a.workout.phaseId, name: longClean};
    const updated: Activity = {...a, notes, checklist, workout,
      dailyScheduleVersion: a.id.startsWith('75hard-phase-') ? 8 : a.dailyScheduleVersion === 9 ? 9 : 5};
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
    if (cleanTasks[add(a.start, 2)] && clean) checklist.Clean = clean;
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
        if (activity.start <= '2027-01-09' || !aiProjectTasks[add(target, 2)]) projectRows.set(target, project);
      }
      if (!activity.dailyScheduleVersion && activity.checklist) {
        previous.set(add(activity.start, 13), activity.checklist);
      }
    } else if (activity.id.startsWith('daily-checklist:')) {
      hosts.set(activity.start, activity);
    }
  }

  const result = [...activities];
  for (const date of Object.keys(aiLearnTasks).map(d => add(d, -2))) {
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
