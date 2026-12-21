(function () {
  var box = document.querySelector(".hero-slides");
  if (!box) return;
  var slides = box.querySelectorAll(".hero-slide");
  if (slides.length < 2) return;
  var i = 0;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  function next() {
    if (document.hidden) return;
    slides[i].classList.remove("is-active");
    i = (i + 1) % slides.length;
    slides[i].classList.add("is-active");
  }
  setInterval(next, 4500);
})();
