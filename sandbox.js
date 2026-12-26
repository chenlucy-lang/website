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
  const soundBtn = box.querySelector('.lb-sound');
  const soundTxt = soundBtn.querySelector('.lb-sound-text');

  const VIDEO_FILE = /\.(mov|mp4|m4v|webm)$/i;

  let slides = [];
  let captions = [];      // one caption per slide (the same order as slides)
  let index = 0;
  let title = '';
  let opener = null;
  let hasSound = false;   // does this gallery's video have sound? (tile marked data-sound)
  let soundOn = false;    // is the sound switched on right now? Always starts off

  video.muted = true;     // browsers only autoplay muted videos
  video.loop = true;

  // Updates the sound button to match the current state
  function paintSound() {
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
    soundTxt.textContent = soundOn ? 'Sound on' : 'Sound off';
  }

  function setSound(on) {
    soundOn = on;
    video.muted = !on;
    paintSound();
  }

  // Shows slide number i (wraps around at both ends)
  function show(i) {
    index = (i + slides.length) % slides.length;
    const src = slides[index];
    const isVideo = VIDEO_FILE.test(src);

    if (isVideo) {
      img.hidden = true;
      img.removeAttribute('src');
      video.hidden = false;
      video.muted = !(hasSound && soundOn);   // muted unless you turned the sound on
      video.src = src;
      video.play().catch(() => {
        // If the browser refuses to play with sound, fall back to muted
        setSound(false);
        video.play().catch(() => {});
      });
    } else {
      video.pause();
      video.hidden = true;
      video.removeAttribute('src');
      video.load();
      img.hidden = false;
      img.src = src;
      img.alt = title + ' (' + (index + 1) + ' of ' + slides.length + ')';
    }

    // The sound button only appears on a video from a tile marked data-sound
    soundBtn.hidden = !(isVideo && hasSound);
    paintSound();

    // The caption for this slide
    const text = captions[index] || '';
    capEl.textContent = text;
    capEl.hidden = !text;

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
    hasSound = tile.hasAttribute('data-sound');
    soundOn = false;   // every gallery opens muted

    // data-captions: one caption per slide, separated by |.
    // Any slide without its own caption uses data-caption (the single shared caption).
    const shared = tile.dataset.caption || '';
    const own = (tile.dataset.captions || '').split('|').map(s => s.trim());
    captions = slides.map((_, i) => own[i] || shared);

    box.hidden = false;
    document.body.classList.add('lb-lock');   // stops the page scrolling behind the viewer
    show(0);
    closeBtn.focus();
  }

  function close() {
    video.pause();
    video.muted = true;
    video.removeAttribute('src');
    video.load();
    img.removeAttribute('src');
    soundOn = false;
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

  // Sound button: click to switch the audio on or off
  soundBtn.addEventListener('click', () => {
    setSound(!soundOn);
    video.play().catch(() => {});
  });

  // Click the empty space around the picture to close
  box.addEventListener('click', e => {
    if (e.target === box || e.target === stage) close();
  });

  // Keyboard: arrows to move, Esc to close, M for sound, Tab stays inside the viewer
  document.addEventListener('keydown', e => {
    if (box.hidden) return;

    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);

    if ((e.key === 'm' || e.key === 'M') && !soundBtn.hidden) {
      setSound(!soundOn);
      video.play().catch(() => {});
    }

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