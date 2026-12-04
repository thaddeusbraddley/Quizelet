// Runs before first paint: applies the saved theme and text size so the page does not flash.
(function () {
  try {
    var v = JSON.parse(localStorage.getItem('qh.look') || 'null');
    if (v) {
      if (v.t) document.documentElement.setAttribute('data-theme', v.t);
      if (v.f) document.documentElement.style.fontSize = v.f + '%';
      if (v.s) document.documentElement.classList.add('scan');
      if (v.bg) { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', v.bg); }
    }
  } catch (e) { /* storage blocked: defaults */ }
})();
