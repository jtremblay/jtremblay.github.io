// Opening screen: a field of dots rolling like a slow swell, drawn in perspective.
(function () {
  "use strict";

  var canvas = document.getElementById("dots");
  var context = canvas && canvas.getContext("2d");
  if (!context) return;

  var ROWS = 40, COLOR_BANDS = 24;
  var stillness = window.matchMedia("(prefers-reduced-motion: reduce)");
  var width = 0, height = 0, visible = true, frame = 0;

  // Teal on the left to blue on the right
  var colors = [];
  for (var i = 0; i < COLOR_BANDS; i++) {
    colors.push("hsl(" + Math.round(176 + 40 * i / (COLOR_BANDS - 1)) + " 85% 45%)");
  }

  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(time) {
    var t = time / 1000;
    var horizon = height * 0.5;
    var gap = Math.max(30, width / 38);                // between dots in the nearest row
    context.clearRect(0, 0, width, height);
    for (var row = 0; row < ROWS; row++) {
      var depth = 0.9 + (ROWS - 1 - row) * 0.17;       // far rows first
      var scale = 1 / depth;
      var size = Math.max(1, 5.5 * scale);
      var reach = Math.ceil(width / 2 / (gap * scale)); // enough dots to meet both edges
      context.globalAlpha = Math.min(1, 1.25 * scale);
      for (var column = -reach; column <= reach; column++) {
        var x = width / 2 + column * gap * scale;
        var swell = Math.sin(column * 0.24 + t * 0.7) + Math.sin(row * 0.33 + t * 0.5);
        var y = horizon + (height * 0.48 + swell * 34) * scale;
        context.fillStyle = colors[Math.max(0, Math.min(COLOR_BANDS - 1, Math.floor(x / width * COLOR_BANDS)))];
        if (size < 2) {
          context.fillRect(x, y, size, size);
        } else {
          context.beginPath();
          context.arc(x, y, size / 2, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }

  function loop(time) {
    frame = 0;
    draw(time);
    schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden && !stillness.matches) frame = requestAnimationFrame(loop);
  }
  function refresh() { resize(); draw(performance.now()); schedule(); }

  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    schedule();
  }).observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  if (stillness.addEventListener) stillness.addEventListener("change", schedule);
  refresh();
})();
