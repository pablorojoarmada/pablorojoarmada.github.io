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
  var book = document.querySelector(".pb-book");
  var catLinks = catNav ? catNav.querySelectorAll("a[href^='#']") : [];
  var items = book ? Array.prototype.slice.call(book.querySelectorAll(".pb-item")) : [];
  var FILTERS = ["todas", "retratos", "eventos", "paisajes"];

  function layoutBook(filter) {
    // Devuelve las fotos al orden original y las agrupa en láminas sueltas o dípticos.
    items.forEach(function (it) { book.appendChild(it); });
    Array.prototype.slice.call(book.querySelectorAll(".pb-row")).forEach(function (r) { book.removeChild(r); });
    var visible = [];
    items.forEach(function (it) {
      var on = filter === "todas" || it.getAttribute("data-cat") === filter;
      it.hidden = !on;
      if (on) visible.push(it);
    });
    var i = 0;
    while (i < visible.length) {
      var it = visible[i];
      var next = visible[i + 1];
      var pair = it.getAttribute("data-" + filter) === "par" && next && next.getAttribute("data-" + filter) === "par";
      var row = document.createElement("div");
      row.className = "pb-row " + (pair ? "pb-par" : "pb-solo");
      book.appendChild(row);
      row.appendChild(it);
      if (pair) {
        row.appendChild(next);
        i += 2;
      } else {
        var ar = parseFloat(it.style.getPropertyValue("--ar")) || 1;
        row.classList.add(ar >= 1 ? "is-wide" : "is-vert");
        i += 1;
      }
    }
    book.setAttribute("data-filter", filter);
  }

  function showCat(id, updateHash) {
    if (!book || FILTERS.indexOf(id) < 0) return false;
    layoutBook(id);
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

  if (book) {
    if (catNav) {
      catNav.addEventListener("click", function (e) {
        var a = e.target.closest("a");
        if (!a || !catNav.contains(a)) return;
        var href = a.getAttribute("href") || "";
        if (href.charAt(0) === "#") {
          e.preventDefault();
          showCat(href.slice(1), true);
        }
      });
      var initial = (location.hash || "#todas").replace("#", "");
      if (!showCat(initial, false)) showCat("todas", false);
      window.addEventListener("hashchange", function () {
        var id = (location.hash || "#todas").replace("#", "");
        if (!showCat(id, false)) showCat("todas", false);
      });
    } else {
      layoutBook("todas");
    }
  }

  function galleryLinks() {
    if (book) {
      return Array.prototype.slice.call(book.querySelectorAll(".pb-item:not([hidden]) a"));
    }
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
    var a = e.target.closest(".gallery a, .plate a, .pb-item a");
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
