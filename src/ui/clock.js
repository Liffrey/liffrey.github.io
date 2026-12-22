import { formatHour, localHour } from '../lib/time.js';

// The room's clock: shows the hour and lets the visitor drag through the day. Now = follow real time again.
export function initClock(onChange, initial = null) {
  const clock = document.getElementById('clock');
  const [output, range, now] = ['output', 'input', 'button'].map(tag => clock.querySelector(tag));
  let hour = initial;

  const show = () => {
    const h = hour ?? localHour(), text = formatHour(h);
    output.textContent = text;
    range.value = h;
    range.setAttribute('aria-valuetext', text); // read "18:30", not "18.5"
    now.hidden = hour === null;
  };

  clock.hidden = false;
  show();
  setInterval(() => { if (hour === null) show(); }, 30000);
  range.addEventListener('input', () => { hour = Number(range.value); show(); onChange(hour); });
  now.addEventListener('click', () => { hour = null; range.focus(); show(); onChange(null); });
}
