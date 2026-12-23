(function () {
  var toggle = document.querySelector(".menu-toggle");
  if (toggle && /(?:^|[?&])menu=1(?:&|$)/.test(location.search)) {
    document.body.classList.add("menu-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Cerrar menú");
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        document.body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menú");
      }
    });
  }

  var catNav = document.querySelector(".cat-nav");
  var blocks = document.querySelectorAll(".cat-block");
  var catLinks = catNav ? catNav.querySelectorAll("a[href^='#']") : [];

  function showCat(id, updateHash) {
    var found = false;
    blocks.forEach(function (b) {
      var on = b.id === id;
      if (on) found = true;
      b.hidden = !on;
      b.classList.toggle("is-active", on);
    });
    if (!found) return false;
    catLinks.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id;
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    if (updateHash && history.replaceState) {
      history.replaceState(null, "", "#" + id);
    }
    if (typeof hide === "function") hide();
    return true;
  }

  if (catNav && blocks.length) {
    catNav.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a || !catNav.contains(a)) return;
      var href = a.getAttribute("href") || "";
      if (href.charAt(0) === "#") {
        e.preventDefault();
        showCat(href.slice(1), true);
      }
    });
    var initial = (location.hash || "#retratos").replace("#", "");
    if (!showCat(initial, false)) showCat("retratos", false);
    window.addEventListener("hashchange", function () {
      var id = (location.hash || "#retratos").replace("#", "");
      if (!showCat(id, false)) showCat("retratos", false);
    });
  }

  function galleryLinks() {
    var scope = document.querySelector(".cat-block.is-active") || document;
    return Array.prototype.slice.call(scope.querySelectorAll(".gallery a, .plate a"));
  }

  var lb = document.querySelector(".lightbox");
  if (!lb) return;
  var img = lb.querySelector("img");
  var index = 0;
  var lastFocus = null;
  var links = [];

  function show(i) {
    links = galleryLinks();
    if (!links.length) return;
    index = (i + links.length) % links.length;
    img.src = links[index].getAttribute("href");
    var thumb = links[index].querySelector("img");
    img.alt = (thumb && thumb.alt) || "";
    lb.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lastFocus = document.activeElement;
    var closeBtn = lb.querySelector(".lb-close");
    if (closeBtn) closeBtn.focus();
  }
  function hide() {
    if (!lb || !lb.classList.contains("is-open")) return;
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
    img.removeAttribute("src");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest(".gallery a, .plate a");
    if (!a) return;
    var list = galleryLinks();
    var i = list.indexOf(a);
    if (i < 0) return;
    e.preventDefault();
    show(i);
  });
  var closeBtn = lb.querySelector(".lb-close");
  var prevBtn = lb.querySelector(".lb-prev");
  var nextBtn = lb.querySelector(".lb-next");
  if (closeBtn) closeBtn.addEventListener("click", hide);
  if (prevBtn) prevBtn.addEventListener("click", function () { show(index - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) hide(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") hide();
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
})();
