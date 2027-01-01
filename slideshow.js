// Previous / next slideshow (works for any .pj-slideshow on the page)
document.querySelectorAll('.pj-slideshow').forEach(function (show) {
  var slides = show.querySelectorAll('.pj-slide');
  var count = show.querySelector('.pj-count');
  var current = 0;

  function go(step) {
    if (slides[current].tagName === 'VIDEO') slides[current].pause();
    slides[current].hidden = true;
    current = (current + step + slides.length) % slides.length;   // loops around
    slides[current].hidden = false;
    if (slides[current].tagName === 'VIDEO') slides[current].play();   // resume on return
    count.textContent = (current + 1) + ' / ' + slides.length;
  }

  show.querySelectorAll('.pj-arrow').forEach(function (button) {
    button.addEventListener('click', function () {
      go(Number(button.dataset.step));
    });
  });
});