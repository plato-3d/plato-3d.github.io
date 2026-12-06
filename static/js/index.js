// PLATO-3D project page: small behaviours, no dependencies.
document.addEventListener('DOMContentLoaded', function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Looping clips play only while they are on screen; with reduced motion they wait for the viewer.
  var loops = Array.prototype.slice.call(document.querySelectorAll('video[data-autoplay]'));
  loops.forEach(function (v) { if (reduceMotion) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; } });
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); } else { e.target.pause(); }
      });
    }, { threshold: 0.35 });
    loops.forEach(function (v) { io.observe(v); });
  }

  // Rollout gallery: a native sideways scroller with Previous / Next buttons and arrow keys.
  var track = document.querySelector('.gallery-track');
  if (track) {
    var items = Array.prototype.slice.call(track.querySelectorAll('.gallery-item'));
    var prev = document.querySelector('.gallery-prev'), next = document.querySelector('.gallery-next'), count = document.querySelector('.gallery-count');
    var current = 0;
    var show = function (i) {
      current = Math.max(0, Math.min(items.length - 1, i));
      track.scrollTo({ left: items[current].offsetLeft - track.offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    var sync = function () {
      var best = 0, bestDist = Infinity, mid = track.scrollLeft + track.clientWidth / 2;
      items.forEach(function (it, i) {
        var d = Math.abs(it.offsetLeft - track.offsetLeft + it.clientWidth / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      current = best;
      count.textContent = (current + 1) + ' / ' + items.length;
      prev.disabled = current === 0;
      next.disabled = current === items.length - 1;
      items.forEach(function (it, i) { if (i !== current) { var v = it.querySelector('video'); if (v && !v.paused) v.pause(); } });
    };
    prev.addEventListener('click', function () { show(current - 1); });
    next.addEventListener('click', function () { show(current + 1); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(sync); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    });
    sync();
  }

  // Copy the BibTeX entry.
  var copy = document.querySelector('.copy-btn');
  if (copy) {
    copy.addEventListener('click', function () {
      var text = document.querySelector('.bibtex code').textContent;
      var done = function (ok) { copy.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(function () { copy.textContent = 'Copy'; }, 1800); };
      try { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); } catch (err) { done(false); }
    });
  }
});
