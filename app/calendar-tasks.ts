import {labName, scheduledItems, workKey, type PlanDay, type Progress} from './ai75';
import {seed, inPlanningWindow, currentActivities, type Activity} from './data';
import {cardio, combined, longClean, strength, combinedMinutes, sessionMinutes} from './workout-plan';

type WorkoutSection = typeof strength | typeof cardio | typeof combined;
type CalendarAction =
  | {kind: 'workout'; host: Activity; section: WorkoutSection}
  | {kind: 'project' | 'study'; day: PlanDay; keys: string[]}
  | {kind: 'cfa'; session: string; keys: string[]};

export type CalendarTask = Activity & {
  action?: CalendarAction;
  dailyChecklist?: true;
  compact?: string;
  minutes?: number;
};
export const cfaLabel = 'CFA Level II';
export const cfaColor = '#147364';

type CfaSlot = {sessionId:string; date:string; title:string; minutes:number};
// Only calendar metadata crosses the server boundary. Practice material stays in the study room.
const cfaSchedule: CfaSlot[] = JSON.parse(process.env.NEXT_PUBLIC_CFA_CALENDAR || '[]');

export function chicagoDate(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(now);
}

function lessonTitle(d: PlanDay) {
  const topics = d.lessons.map(l => l.title + (l.parts > 1 ? ' ' + l.part + '/' + l.parts : ''));
  if (d.quizzes.length) topics.push((d.quizzes.length > 1 ? 'Quizzes — ' : 'Quiz — ') + d.quizzes.join(' + '));
  return topics.join(' + ') || d.practice || d.lessonFocus;
}

function studyAndProjects(progress: Progress): CalendarTask[] {
  const result: CalendarTask[] = [];
  for (const day of scheduledItems) {
    const base = {start:day.date, end:day.date, onRoadmap:false};
    if (day.minutes.study > 0) {
      const title = lessonTitle(day);
      result.push({...base, id:'study:'+day.id, category:'AI Learning', title,
        compact:'AI · '+(day.lessons[0]?.title || (day.quizzes.length ? 'Quiz' : day.lessonFocus)),
        minutes:day.minutes.study, notes:day.practice,
        completed:day.checklistKeys.every(key=>progress[key]===true),
        action:{kind:'study',day,keys:day.checklistKeys}});
    }
    if (day.work) {
      const key = workKey(day);
      result.push({...base, id:day.id, category:'AI Projects', project:labName(day.project),
        title:day.title, notes:day.work, minutes:day.minutes.project || undefined,
        completed:progress[key]===true, action:{kind:'project',day,keys:[key]}});
    }
  }
  const opened = new Set<string>();
  for (const slot of cfaSchedule) {
    // Preserve every original session key and track continuations independently.
    const id = 'cfa:'+slot.sessionId+(opened.has(slot.sessionId)?':'+slot.date:'');
    opened.add(slot.sessionId);
    result.push({id, category:'AI Learning', project:cfaLabel, title:slot.title,
      compact:'CFA · '+slot.title, start:slot.date, end:slot.date, minutes:slot.minutes,
      notes:'', onRoadmap:false, completed:progress[id]===true,
      action:{kind:'cfa',session:slot.sessionId,keys:[id]}});
  }
  return result;
}

function workouts(host: Activity): CalendarTask[] {
  const workout = host.workout!;
  function row(section: WorkoutSection, name: string, compact: string, minutes: number): CalendarTask {
    return {
      id:host.id+':'+section, start:host.start, end:host.end, category:'Fitness',
      title:section+' · '+name, compact, minutes, notes:host.notes, onRoadmap:false,
      completed:host.checklist?.[section]?.done ?? host.completed,
      action:{kind:'workout',host,section},
    };
  }
  if (workout.name === longClean) return [row(combined,longClean,longClean,combinedMinutes)];
  const finish = workout.cardio || cardio;
  return [
    row(strength,workout.name,'Strength · '+workout.name,sessionMinutes),
    row(cardio,finish,'Cardio · '+finish,sessionMinutes),
  ];
}

// Earlier installs can still have unedited multi-week roadmap bars in storage.
// An explicit calendar choice, a custom activity or an edited entry takes precedence.
const roadmapDefaults = new Map(seed.map(item=>[item.id,item]));
function isDefaultBar(a: Activity) {
  const original = roadmapDefaults.get(a.id);
  return a.onCalendar === undefined && original && a.title === original.title &&
    a.notes === original.notes && a.start === original.start && a.end === original.end;
}

// Project the existing records into the calendar only. Never persist the projected
// rows over the workout hosts, manually added activities or the project roadmap.
export function calendarTasks(retained: Activity[], progress: Progress): CalendarTask[] {
  const rows: CalendarTask[] = [];
  const phases = new Set(retained.map(a=>a.workout?.phaseId));
  for (const a of currentActivities(retained)) {
    if (a.onCalendar === false) continue;
    if (a.workout && a.checklist) {
      // Keep the original day ID and checklist so the calendar and workout
      // shortcuts open the same saved record. Later phases only have workouts.
      if (a.id.startsWith('75hard-full:')) rows.push({...a, dailyChecklist:true});
      rows.push(...workouts(a));
    }
    else if (!phases.has(a.id) && !isDefaultBar(a)) rows.push(a);
  }
  const order = (row: CalendarTask) => row.dailyChecklist ? 0 : row.action ? 1 : 2;
  return inPlanningWindow([...rows, ...studyAndProjects(progress)]).sort((a,b)=>
    a.start.localeCompare(b.start) || order(a) - order(b)
  );
}
