import {date, days, fitnessPhases, type Activity} from './data';
import {programs} from './fitness-data';

export const sessionMinutes = 45;
export const strength = 'Strength Workout';
export const cardio = 'Cardio Workout';
export const combined = 'Strength/Cardio';
export const longClean = 'Long Clean';
export const combinedMinutes = 2 * sessionMinutes;
export const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Keep the original exercise template order for saved weight keys. In Phase 1
// Wednesday and Saturday share the same yoga template.
export function workoutWeek(phaseId: string) {
  const templates = programs[phaseId];
  if (phaseId === 'fitness-2') return templates;
  const weekdaysOnly = phaseId === 'fitness-3'
    ? [0, 1, 4, 2, 3, 4].map(index => templates[index])
    : templates;
  return [...weekdaysOnly, {name: longClean, exercises: []}];
}

export function fullWorkoutName(day: number) {
  const first = (date(fitnessPhases[0].start).getUTCDay() + 6) % 7;
  return workoutWeek('fitness-2')[(first + day - 1) % weekdays.length].name;
}

function murph(first: number, last: number, pullUps: number, finish: 'Incline Walk' | 'Yoga') {
  return {
    first, last, pullUps, pushUps: pullUps * 2, squats: pullUps * 3, finish,
    title: 'Light Murph + ' + finish,
    steps: [
      'Run 1 mile', pullUps + ' pull-ups', pullUps * 2 + ' push-ups',
      pullUps * 3 + ' air squats', 'Run 1 mile',
      (finish === 'Yoga' ? 'Yoga' : 'Incline walk') + ' for the time remaining until 45:00'
    ]
  };
}

function phaseCardio(index: number, pullUps: number) {
  const phase = fitnessPhases[index];
  return [murph(1, days(phase.start, phase.end) + 1, pullUps, 'Yoga')];
}

// The day number belongs to the phase, never to the repeating workout cycle.
export const cardioPlans: Record<string, ReturnType<typeof murph>[]> = {
  'fitness-2': [murph(1, 25, 10, 'Incline Walk'), murph(26, 50, 20, 'Incline Walk'),
                murph(51, 75, 30, 'Incline Walk')],
  'fitness-3': phaseCardio(1, 40),
  'fitness-5': phaseCardio(2, 50),
  'fitness-6': phaseCardio(3, 60),
};

export function cardioFor(phaseId: string, day: number) {
  const plan = cardioPlans[phaseId]?.find(p => day >= p.first && day <= p.last);
  if (!plan) throw new RangeError('Unknown training day: ' + phaseId + '/' + day);
  return plan;
}

export function splitNotes(previous: string, plan: ReturnType<typeof murph>, name: string) {
  return previous + '\n' + strength + ' · 45:00 · ' + name + '\n' +
    cardio + ' · 45:00 · ' + plan.title + '\n' + plan.steps.join(' → ');
}

export function trainingDay(a: Activity) {
  if (!a.workout) return;
  const {phaseId, name} = a.workout;
  const phase = fitnessPhases.find(p => p.id === phaseId);
  if (!phase || a.start < phase.start || a.start > phase.end) return;
  const day = days(phase.start, a.start) + 1;
  const exercises = programs[phaseId].find(w => w.name === name)?.exercises ?? [];
  const previous = 'Day ' + day + ' of ' + (days(phase.start, phase.end) + 1) + ' · ' + name;
  if (name === longClean) {
    return {phase, day, name, exercises, previous, plan: undefined,
      notes: previous + '\n' + combined + ' · 1:30 · ' + longClean};
  }
  const plan = cardioFor(phaseId, day);
  const notes = splitNotes(previous, plan, name);
  return {phase, day, name, exercises, plan, previous, notes};
}
