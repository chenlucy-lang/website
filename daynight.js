// Sun from 4am to 6pm, moon from 6pm to 4am, based on each clock's own time zone
(function () {
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';

  function update() {
    document.querySelectorAll('.clock').forEach(function (clock) {
      var time = clock.querySelector('.clock-time');
      var icon = clock.querySelector('.sun');
      if (!time || !icon) return;

      var hour = Number(new Intl.DateTimeFormat('en-US', {
        timeZone: time.dataset.tz,
        hour: 'numeric',
        hourCycle: 'h23'
      }).format(new Date()));

      var name = hour >= 18 || hour < 4 ? 'moon' : 'sun';
      if (icon.dataset.icon === name) return;   // already showing the right one

      icon.innerHTML = name === 'moon' ? MOON : SUN;
      icon.dataset.icon = name;
    });
  }

  update();
  setInterval(update, 1000);
})();