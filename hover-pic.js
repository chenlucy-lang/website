/* ---------- Hover photos that follow the cursor (anything with class "place" that holds a .place-pic) ---------- */

(function () {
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

    // Keyboard focus: no cursor, so show the photo just below the words
    place.addEventListener('focus', () => {
      const r = place.getBoundingClientRect();
      moveTo(r.left + r.width / 2 - pic.offsetWidth / 2 - OFFSET, r.bottom, true);
    });
  });
})();