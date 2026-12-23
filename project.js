/* ---------- Project page: the section you're reading turns blue and bold in the side list ---------- */

const tocLinks = [...document.querySelectorAll('.pj-toc a')];
const sections = tocLinks
  .map(link => document.querySelector(link.hash))
  .filter(Boolean);

const TRIGGER = 0.35;   // a section becomes "current" once its top passes this point (35% down the screen)

let locked = false;     // pauses scroll tracking briefly after you click a name in the list
let lockTimer;
let ticking = false;

function setActive(id) {
  tocLinks.forEach(link => link.classList.toggle('active', link.hash === '#' + id));
}

// Works out which section you're in from where each one sits on screen
function update() {
  ticking = false;
  if (locked || !sections.length) return;

  const line = Math.max(window.innerHeight * TRIGGER, 140);
  let current = sections[0].id;

  // The last section whose top has passed the line is the one you're on
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= line) current = section.id;
  }

  // At the very bottom of the page, the last section always counts
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) current = sections[sections.length - 1].id;

  setActive(current);
}

function requestUpdate() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

// Clicking a name lights it up right away, instead of flickering through the sections in between
tocLinks.forEach(link => {
  link.addEventListener('click', () => {
    setActive(link.hash.slice(1));
    locked = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => {
      locked = false;
      update();
    }, 1000);
  });
});

window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);
window.addEventListener('load', update);

update();