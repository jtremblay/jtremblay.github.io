(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var button = document.querySelector(".menu-button");
  var nav = document.getElementById("site-nav");

  // Phone menu
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
  }
  function isOpen() { return nav.classList.contains("is-open"); }

  button.addEventListener("click", function () { setMenu(!isOpen()); });
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) { setMenu(false); button.focus(); }
  });
  document.addEventListener("click", function (event) {
    if (isOpen() && !header.contains(event.target)) setMenu(false);
  });

  // Header line, and the menu entry of the section being read
  var sections = Array.prototype.slice.call(document.querySelectorAll("main > .section[id]"));
  var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
  var queued = false;

  function onScroll() {
    queued = false;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (!sections.length) return;
    var line = window.innerHeight * 0.4;
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    var current = null;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= line) current = section;
    });
    if (atEnd && window.scrollY > 0) current = sections[sections.length - 1];
    links.forEach(function (link) {
      if (current && link.hash === "#" + current.id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  function queueScroll() {
    if (!queued) { queued = true; requestAnimationFrame(onScroll); }
  }
  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", queueScroll);
  onScroll();

  // Rotating specialty (hidden by the stylesheet when reduced motion is requested)
  var words = Array.prototype.slice.call(document.querySelectorAll(".role-words b"));
  var index = 0;
  if (words.length > 1) {
    setInterval(function () {
      if (document.hidden) return;
      words[index].classList.remove("is-current");
      index = (index + 1) % words.length;
      words[index].classList.add("is-current");
    }, 2800);
  }
})();
