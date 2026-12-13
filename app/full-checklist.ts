import {days, fitnessPhases, type Activity} from './data';

export const sections = [
  {name: 'Work AI', minutes: 300, fixed: false},
  {name: 'AI Project', minutes: 120, fixed: false},
  {name: 'AI Learn', minutes: 120, fixed: false},
  {name: 'Fitness', minutes: 90, fixed: false},
  {name: 'Clean', minutes: 90, fixed: false},
  {name: '3 Dog Walks', minutes: 120, fixed: true},
  {name: 'Diet', minutes: 60, fixed: true},
  {name: 'Buffer', minutes: 60, fixed: true},
  {name: 'Sleep', minutes: 480, fixed: true},
] as const;

export type Section = typeof sections[number]['name'];
type Row = {task?: string; done?: boolean};
export type FullChecklist = Partial<Record<Section, Row>>;

export function duration(minutes: number) {
  return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
}

// Reuse each scheduled workout's ID and preserve its individual completion.
export function loadFullChecklists(activities: Activity[]): Activity[] {
  const phase = fitnessPhases[0];
  return activities.map(a => {
    if (a.checklist) {
      const completed = sections.every(s => a.checklist?.[s.name]?.done);
      return completed === a.completed ? a : {...a, completed};
    }
    if (!a.id.startsWith('75hard-full:') || a.workout?.phaseId !== phase.id ||
        a.start < phase.start || a.start > phase.end) return a;
    return {...a, title: '75Hard Full · Day ' + (days(phase.start, a.start) + 1),
      checklist: a.completed ? {Fitness: {done: true}} : {}, completed: false};
  });
}

export function setRowDone(a: Activity, name: Section, done: boolean): Activity {
  const checklist = {...a.checklist, [name]: {...a.checklist?.[name], done}};
  return {...a, checklist, completed: sections.every(s => checklist[s.name]?.done)};
}

export function toggleDay(a: Activity): Activity {
  const completed = !a.completed;
  const checklist = {...a.checklist};
  for (const {name} of sections) checklist[name] = {...checklist[name], done: completed};
  return {...a, checklist, completed};
}
