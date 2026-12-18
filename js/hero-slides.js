(function () {
  var box = document.querySelector(".hero-slides");
  if (!box) return;
  var slides = box.querySelectorAll(".hero-slide");
  var cur = box.querySelector(".hero-count-cur");
  if (slides.length < 2) return;
  var i = 0;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  function next() {
    if (document.hidden) return;
    slides[i].classList.remove("is-active");
    i = (i + 1) % slides.length;
    slides[i].classList.add("is-active");
    if (cur) cur.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
  }
  setInterval(next, 6000);
})();
