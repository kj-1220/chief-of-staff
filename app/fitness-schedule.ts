import {add, days, fitnessPhases, originalFitnessPhases, type Activity} from './data';
import {programs} from './fitness-data';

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
    const phase = fitnessPhases.find(p => p.id === a.id);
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

  fitnessPhases.forEach((phase, index) => {
    const count = days(phase.start, phase.end) + 1;
    const cycle = cycles[index];
    for (let day = 0; day < count; day++) {
      const start = add(phase.start, day);
      const inFlorida = index === 0 && start >= '2027-02-21' && start <= '2027-02-27';
      const name = inFlorida
        ? ['Florida Push', 'Florida Pull', 'Florida Legs'][days('2027-02-21', start) % 3]
        : cycle[day % cycle.length];
      const workout = programs[phase.id].find(w => w.name === name)!;
      const cardio = workout.activity && [workout.activity, workout.duration && workout.duration + ' min'].filter(Boolean).join(' ');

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
