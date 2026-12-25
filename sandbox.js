/* ---------- Sandbox gallery viewer ---------- */

(function () {
  const box     = document.getElementById('lightbox');
  if (!box) return;

  const stage   = box.querySelector('.lb-stage');
  const img     = box.querySelector('.lb-img');
  const video   = box.querySelector('.lb-video');
  const capEl   = box.querySelector('.lb-caption');
  const countEl = box.querySelector('.lb-count');
  const closeBtn = box.querySelector('.lb-close');
  const prevBtn  = box.querySelector('.lb-prev');
  const nextBtn  = box.querySelector('.lb-next');

  const VIDEO_FILE = /\.(mov|mp4|m4v|webm)$/i;

  let slides = [];
  let index = 0;
  let title = '';
  let opener = null;

  video.muted = true;   // browsers only autoplay muted videos
  video.loop = true;

  // Shows slide number i (wraps around at both ends)
  function show(i) {
    index = (i + slides.length) % slides.length;
    const src = slides[index];

    if (VIDEO_FILE.test(src)) {
      img.hidden = true;
      img.removeAttribute('src');
      video.hidden = false;
      video.src = src;
      video.play().catch(() => {});
    } else {
      video.pause();
      video.hidden = true;
      video.removeAttribute('src');
      video.load();
      img.hidden = false;
      img.src = src;
      img.alt = title + ' (' + (index + 1) + ' of ' + slides.length + ')';
    }

    const several = slides.length > 1;
    prevBtn.hidden = !several;
    nextBtn.hidden = !several;
    countEl.hidden = !several;
    countEl.textContent = (index + 1) + ' / ' + slides.length;
  }

  function open(tile) {
    opener = tile;
    slides = (tile.dataset.slides || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!slides.length) return;

    title = tile.dataset.title || '';
    capEl.textContent = tile.dataset.caption || '';
    capEl.hidden = !tile.dataset.caption;

    box.hidden = false;
    document.body.classList.add('lb-lock');   // stops the page scrolling behind the viewer
    show(0);
    closeBtn.focus();
  }

  function close() {
    video.pause();
    video.removeAttribute('src');
    video.load();
    img.removeAttribute('src');
    box.hidden = true;
    document.body.classList.remove('lb-lock');
    if (opener) opener.focus();
  }

  // Open: any tile marked data-gallery
  document.querySelectorAll('[data-gallery]').forEach(tile => {
    tile.addEventListener('click', () => open(tile));
  });

  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));
  closeBtn.addEventListener('click', close);

  // Click the empty space around the picture to close
  box.addEventListener('click', e => {
    if (e.target === box || e.target === stage) close();
  });

  // Keyboard: arrows to move, Esc to close, Tab stays inside the viewer
  document.addEventListener('keydown', e => {
    if (box.hidden) return;

    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);

    if (e.key === 'Tab') {
      const focusable = [...box.querySelectorAll('button')].filter(b => !b.hidden);
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Touch screens: swipe left or right
  let touchX = null;
  box.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (touchX === null || slides.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });
})();