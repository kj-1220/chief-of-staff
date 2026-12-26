import {plan} from '../ai75'
import cards from './cards.json'
import Room from './Room'
export const dynamic='force-dynamic'
export default function LearnAstraPage(){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
  return <Room cards={cards.slice(0,plan.days.filter(d=>d.date<=today).length)}/>
}
