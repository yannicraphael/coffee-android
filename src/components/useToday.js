// Mitternacht von heute als Zahl, die sich ändert, wenn ein neuer Tag beginnt: um Mitternacht und beim
// Zurückkommen in die App (z. B. morgens aus dem Hintergrund). Listen mit «Heute» rechnen damit neu (FM-27Q1-008).
import { useEffect, useState } from 'react';
import { dayStart } from '../data/days.js';

export function msToMidnight(now = Date.now()) {
  return dayStart(now, -1) - now;
}

export function useToday() {
  const [today, setToday] = useState(() => dayStart(Date.now()));
  useEffect(() => {
    let timer = null;
    const check = () => setToday(dayStart(Date.now()));
    const plan = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { check(); plan(); }, msToMidnight() + 1000);
    };
    const onVisible = () => { if (document.visibilityState === 'visible') { check(); plan(); } };
    plan();
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, []);
  return today;
}
