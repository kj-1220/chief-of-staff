import plan from './ai75-plan.json';
import {add, type Activity} from './data';

export {plan};
export type PlanDay = typeof plan.days[number] & {progressId?: string};
// Keep one study day per date. A separately scheduled build has its own
// calendar entry, but still contributes to the checklist for that date.
export const scheduledItems: PlanDay[] = [...plan.days]
  .sort((a,b) => a.date.localeCompare(b.date));
export const buildsOn = (date: string): PlanDay[] =>
  scheduledItems.filter(b => b.date === date && b.minutes.study === 0);
export type PlanBar = typeof plan.calendar.activities[number];
export const labs = ['NCAA Tournament', 'KJ Quant Lab', 'Data Science Team Skill'] as const;
export type Lab = typeof labs[number];
export function labName(project: string | null | undefined): Lab | undefined {
  if (project === 'Fund Operations' || project === labs[1]) return labs[1];
  if (project === labs[2]) return labs[2];
  if (project === labs[0]) return labs[0];
}
export const dayById = new Map(scheduledItems.map(d => [d.id, d]));
// Existing links to the standalone skill open the beginning of its Florida block.
dayById.set('ai75-ds-team', plan.days.find(d=>d.project===labs[2])!);
export const dayByDate = new Map(plan.days.map(d => [d.date, d]));
export const barById = new Map(plan.calendar.activities.map(b => [b.id, b]));
export const planDays = (bar: PlanBar) => scheduledItems.filter(d => d.activityId === bar.id);
export const progressKey = 'chief-of-staff-ai75-progress-v3';
export type Progress = Record<string, boolean | string>;
export const workKey = (d: PlanDay) => (d.progressId ?? d.id) + ':v3:work';
export const noteKey = (d: PlanDay) => (d.progressId === 'ai75-d01' ? 'ai75-ds-team' : d.progressId ?? d.id) + ':v3:note';
export const decisionKey = (d: PlanDay) => (d.progressId ?? d.id) + ':v3:decision';
export const keysFor = (d: PlanDay) => d.work ? [...d.checklistKeys, workKey(d)] : d.checklistKeys;
export const dayKeys = (d: PlanDay) => [...keysFor(d), ...buildsOn(d.date).map(workKey)];
export const finished = (d: PlanDay, p: Progress) => keysFor(d).every(key => p[key] === true);
export function timeLabel(minutes: number) {
  return [Math.floor(minutes / 60) && Math.floor(minutes / 60) + 'h', minutes % 60 && minutes % 60 + 'm'].filter(Boolean).join(' ') || '0m';
}
export function calendarDays(p: Progress): Activity[] {
  return scheduledItems.map(d => ({id:d.id, title:d.title, start:d.date, end:d.date, category:d.project?'AI Projects':'AI Learning',
    notes:d.work || d.practice, completed:finished(d,p), project:labName(d.project), onRoadmap:false}));
}
export function roadmapBars(p: Progress): Activity[] {
  return plan.calendar.activities.map(b => ({...b, category:'AI Projects', project:labName(b.project),
    onCalendar:false, completed:planDays(b).every(d=>p[workKey(d)]===true)}));
}
const olderProjects = new Set(['ai-model-updates','ai-app-build','ai-matchup','ai-simulator','ai-rag','ai-smart-model']);
export function replaced(a: Activity) {
  return olderProjects.has(a.id) || /^ai75-w\d+/i.test(a.id) || dayById.has(a.id) || barById.has(a.id) || a.id === plan.course.id;
}
// Keep persisted records intact. Clip earlier schedules only where this revision covers them.
export function retainedSchedule(rows: Activity[]): Activity[] {
  return rows.flatMap(a => {
    if (!replaced(a)) return [a];
    // Dec 26 also belonged to the superseded plan. Keep its earlier projects hidden.
    const start = '2026-12-26';
    const {finish} = plan.calendar;
    if (a.end < start || a.start > finish) return [a];
    const outside: Activity[] = [];
    if (a.start < start) outside.push({...a,end:add(start,-1)});
    if (a.end > finish) outside.push({...a,start:add(finish,1)});
    return outside;
  });
}
