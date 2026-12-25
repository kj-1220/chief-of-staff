import {days, fitnessPhases, type Activity} from './data';
import {programs} from './fitness-data';

export const sessionMinutes = 45;
export const strength = 'Strength Workout';
export const cardio = 'Cardio Workout';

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

// The day number belongs to the phase, never to the repeating workout cycle.
export const cardioPlans: Record<string, ReturnType<typeof murph>[]> = {
  'fitness-2': [murph(1, 25, 10, 'Incline Walk'), murph(26, 50, 20, 'Incline Walk'),
                murph(51, 75, 30, 'Incline Walk')],
  'fitness-3': [murph(1, 30, 40, 'Yoga')],
  'fitness-5': [murph(1, 30, 50, 'Yoga')],
  'fitness-6': [murph(1, 30, 60, 'Yoga')],
};

export function cardioFor(phaseId: string, day: number) {
  const plan = cardioPlans[phaseId]?.find(p => day >= p.first && day <= p.last);
  if (!plan) throw new RangeError('Unknown training day: ' + phaseId + '/' + day);
  return plan;
}

export function trainingDay(a: Activity) {
  if (!a.workout) return;
  const {phaseId, name} = a.workout;
  const phase = fitnessPhases.find(p => p.id === phaseId);
  if (!phase || a.start < phase.start || a.start > phase.end) return;
  const day = days(phase.start, a.start) + 1;
  const plan = cardioFor(phaseId, day);
  const exercises = programs[phaseId].find(w => w.name === name)?.exercises ?? [];
  const previous = 'Day ' + day + ' of ' + (days(phase.start, phase.end) + 1) + ' · ' + name;
  const notes = previous + '\n' + strength + ' · 45:00 · ' + name + '\n' +
    cardio + ' · 45:00 · ' + plan.title + '\n' + plan.steps.join(' → ');
  return {phase, day, name, exercises, plan, previous, notes};
}
