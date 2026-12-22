/* ---------- Footer clocks: Los Angeles and Shanghai ---------- */
const clockEls = document.querySelectorAll('.clock-time');

function tickClocks() {
  const now = new Date();
  clockEls.forEach(el => {
    el.textContent = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: el.dataset.tz
    }).format(now);
  });
}

tickClocks();
setInterval(tickClocks, 1000);