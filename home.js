/* ---------- Hover photos that follow the cursor ("Shanghai" and "Los Angeles") ---------- */

const OFFSET = 22;   // how far the photo sits from the cursor, in px
const EASE   = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.18;
// EASE is how quickly the photo catches up to the cursor: smaller = lazier trail, 1 = stuck to the cursor

document.querySelectorAll('.place').forEach(place => {
  const pic = place.querySelector('.place-pic');
  if (!pic) return;

  let x = 0, y = 0;     // where the photo is right now
  let tx = 0, ty = 0;   // where it's heading
  let running = false;

  // Keeps the photo on screen by flipping it to the other side of the cursor near an edge
  function target(px, py) {
    const w = pic.offsetWidth;
    const h = pic.offsetHeight;
    let nx = px + OFFSET;
    let ny = py + OFFSET;
    if (nx + w > window.innerWidth - 12)  nx = px - OFFSET - w;
    if (ny + h > window.innerHeight - 12) ny = py - OFFSET - h;
    return [nx, ny];
  }

  function draw() {
    pic.style.transform = `translate(${x}px, ${y}px)`;
  }

  function tick() {
    x += (tx - x) * EASE;
    y += (ty - y) * EASE;
    draw();
    if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  function moveTo(px, py, snap) {
    [tx, ty] = target(px, py);
    if (snap) {            // on entry, appear at the cursor instead of flying in from the corner
      x = tx;
      y = ty;
      draw();
    }
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  place.addEventListener('mouseenter', e => moveTo(e.clientX, e.clientY, true));
  place.addEventListener('mousemove',  e => moveTo(e.clientX, e.clientY, false));

  // Keyboard focus: no cursor, so show the photo just below the word
  place.addEventListener('focus', () => {
    const r = place.getBoundingClientRect();
    moveTo(r.left + r.width / 2 - pic.offsetWidth / 2 - OFFSET, r.bottom, true);
  });
});

/* ---------- "currently:" line that swipes up through its lines ---------- */

const ROTATE_MS = 3200;  // time between swipes (3.2 seconds)
const SWIPE_MS  = 400;   // how long each swipe takes (keep this under ROTATE_MS)

const rotItems = [...document.querySelectorAll('.rot-item')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (rotItems.length > 1 && !reduceMotion) {
  document.documentElement.style.setProperty('--swipe-ms', SWIPE_MS + 'ms');

  // Screen readers only get the line that's showing
  const syncAria = () => rotItems.forEach(el => el.setAttribute('aria-hidden', el.classList.contains('is-active') ? 'false' : 'true'));
  syncAria();

  let current = 0;

  setInterval(() => {
    const leaving  = rotItems[current];
    current = (current + 1) % rotItems.length;
    const entering = rotItems[current];

    leaving.classList.remove('is-active');
    leaving.classList.add('is-leaving');   // slides up and out
    entering.classList.add('is-active');   // slides up from below into view
    syncAria();

    // Once it's out of sight, park it back below without animating, ready for its next turn
    setTimeout(() => {
      leaving.style.transition = 'none';
      leaving.classList.remove('is-leaving');
      void leaving.offsetHeight;           // flush so the jump back isn't animated
      leaving.style.transition = '';
    }, SWIPE_MS + 30);
  }, ROTATE_MS);
}