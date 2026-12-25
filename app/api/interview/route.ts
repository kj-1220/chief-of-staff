import {plan} from '../../ai75'
import {foundations, type Exercise} from './foundations'
import advanced from './advanced.json'

const exercises: Record<number, Exercise> = {...foundations,...advanced}

export const dynamic = 'force-dynamic'
const clock = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'})

export function GET() {
  const today = clock.format(new Date())
  const items = plan.days.filter(d=>d.date<=today && exercises[d.day])
    .map(d=>({day:d.day, ...exercises[d.day]}))
  return Response.json({items}, {headers:{'Cache-Control':'private, no-store'}})
}
