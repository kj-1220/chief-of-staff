import {add, days, version5Phases, fitnessPhases, originalFitnessPhases, type Activity} from './data';
import {cardioFor, longClean, splitNotes, workoutWeek} from './workout-plan';

const prefixes = ['75hard-full:', '75hard-phase-1:', '75hard-phase-2:', '75hard-phase-3:'];
const cycles = [
  ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B'],
  ['Push A', 'Pull A', 'Yoga', 'Push B', 'Pull B', 'Yoga'],
  ['Chest', 'Back', 'Legs', 'Shoulders', 'Vanity Pump', 'Yoga'],
  ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Yoga'],
];

export function applyFitnessSchedule(activities: Activity[]): Activity[] {
  const byId = new Map(activities.map(a => [a.id, a]));
  const daily = new Map<string, Activity>();
  const result: Activity[] = [];
  for (const a of activities) {
    const phase = version5Phases.find(p => p.id === a.id);
    if (phase) {
      result.push({...a, start: phase.start, end: phase.end});
    } else if (a.checklist && (a.id.startsWith(prefixes[0]) || a.id.startsWith('daily-checklist:'))) {
      // The other checklist sections stay on their existing calendar dates.
      const {Fitness: oldFitness, ...checklist} = a.checklist;
      const {workout: oldWorkout, ...host} = a;
      daily.set(a.start, {...host, id: 'daily-checklist:' + a.start, title: 'Daily checklist',
        notes: '', dailyScheduleVersion: 4, checklist});
    } else if (!prefixes.some(prefix => a.id.startsWith(prefix) && a.workout)) {
      result.push(a);
    }
  }

  version5Phases.forEach((phase, index) => {
    const count = days(phase.start, phase.end) + 1;
    const cycle = cycles[index];
    for (let day = 0; day < count; day++) {
      const start = add(phase.start, day);
      const inFlorida = index === 0 && start >= '2027-02-21' && start <= '2027-02-27';
      const name = inFlorida
        ? ['Florida Push', 'Florida Pull', 'Florida Legs'][days('2027-02-21', start) % 3]
        : cycle[day % cycle.length];
      // This pass reconstructs the old six-day cycles for progress migration.
      // The later phases used the same cardio prescription throughout.
      const cardio = cardioFor(phase.id, index === 0 ? day + 1 : 1).title;

      // Match the original A/B workout within its six-day cycle before carrying progress forward.
      const oldDay = index < 2 && name !== 'Yoga' ? day + (day % 6 < 3 ? 3 : -3) : day;
      const prior = byId.get(prefixes[index] + add(originalFitnessPhases[index].start, oldDay));
      const matched = prior?.workout?.name === name ? prior : undefined;
      const host = index === 0 ? daily.get(start) : undefined;
      const heading = phase.title + ' · ' + (index === 0 ? 'Day ' + (day + 1) : name);
      const notes = 'Day ' + (day + 1) + ' of ' + count + ' · ' + name + (cardio ? '\nCardio · ' + cardio : '');
      const activity: Activity = {...matched, ...host, id: prefixes[index] + start, start, end: start,
        title: heading, notes, category: 'Fitness', onCalendar: host?.onCalendar ?? matched?.onCalendar ?? true,
        onRoadmap: host?.onRoadmap ?? matched?.onRoadmap ?? false,
        workout: {phaseId: phase.id, name, cardio}, completed: matched?.completed ?? false};
      if (index === 0) {
        const checklist = {...host?.checklist};
        if (matched?.checklist?.Fitness) checklist.Fitness = matched.checklist.Fitness;
        activity.checklist = checklist;
        activity.dailyScheduleVersion = 4;
        daily.set(start, activity);
      } else {
        result.push(activity);
      }
    }
  });
  return result.concat(Array.from(daily.values()));
}

// Move the old six-day rotations by workout number, never by overlapping date.
// A new Sunday starts unchecked. The first 75 days have their own migration.
export function scheduleWeeklyPhases(activities: Activity[]): Activity[] {
  let rows = activities;
  for (let index = 1; index < fitnessPhases.length; index++) {
    const phase = fitnessPhases[index];
    const prefix = prefixes[index];
    const belongs = (a: Activity) => a.id.startsWith(prefix) && a.workout?.phaseId === phase.id;
    const prior = rows.filter(belongs);
    if (!prior.length && !rows.some(a => a.id === phase.id)) continue;
    const weekly = prior.some(a => a.dailyScheduleVersion === 8 || a.workout?.name === longClean);
    const byId = new Map(prior.map(a => [a.id, a]));
    const count = days(phase.start, phase.end) + 1;
    const week = workoutWeek(phase.id);
    const oldStart = version5Phases[index].start;
    const plan = cardioFor(phase.id, 1);
    const customNotes = (a: Activity, day: number) => {
      const name = a.workout!.name;
      const heading = 'Day ' + day + ' of 30 · ' + name;
      return !a.notes || a.notes === heading || a.notes === heading + '\nCardio · ' + a.workout!.cardio ||
        a.notes === splitNotes(heading, plan, name) ? '' : a.notes;
    };
    const scheduled: Activity[] = [];
    for (let n = 0; n < count; n++) {
      const start = add(phase.start, n);
      const id = prefix + start;
      const name = week[n % 7].name;
      const oldIndex = n - Math.floor(n / 7);
      const old = weekly ? byId.get(id) : name === longClean ? undefined : byId.get(prefix + add(oldStart, oldIndex));
      const previous = old?.workout?.name === name ? old : undefined;
      const title = phase.title + ' · ' + name;
      scheduled.push({
        ...previous, id, start, end: start, category: 'Fitness',
        title: previous?.title || title,
        notes: previous ? (weekly ? previous.notes : customNotes(previous, oldIndex + 1)) : '',
        completed: previous?.completed ?? false,
        onCalendar: previous?.onCalendar ?? true, onRoadmap: previous?.onRoadmap ?? false,
        workout: {phaseId: phase.id, name}, dailyScheduleVersion: 8,
      });
    }
    // Keep any personal edits from the removed fifth cycle off the calendar.
    if (!weekly && count === 28) {
      const retired = prior.filter(a => {
        const day = days(oldStart, a.start) + 1;
        return day > 24 && (a.completed || customNotes(a, day) ||
          a.title !== phase.title + ' · ' + a.workout!.name ||
          Object.values(a.checklist ?? {}).some(row => row?.done || row?.task));
      });
      if (retired.length) scheduled[0].retiredWorkouts = retired;
    }
    rows = rows.filter(a => !belongs(a)).map(a => a.id === phase.id
      ? {...a, start: phase.start, end: phase.end} : a);
    rows.push(...scheduled);
  }
  return rows;
}
