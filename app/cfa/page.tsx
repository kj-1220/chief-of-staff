import plan from './plan.json';
import Practice from './Practice';
import './study.css';

export const dynamic = 'force-dynamic';

export default function CfaPage() {
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  // Never serialize a future lesson, question URL or key into the initial page.
  const open = plan.filter((day) => day.date <= today);
  return <Practice days={open} nextDate={plan[open.length]?.date} />;
}
