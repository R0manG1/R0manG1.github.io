/* Roman - developer portfolio. Vanilla JS, no external requests. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Role typing effect */
  var roleEl = document.getElementById('role-text');
  var roles = roleEl && roleEl.dataset.roles ? roleEl.dataset.roles.split('|') : [];
  if (roleEl && roles.length > 1 && !reduceMotion) {
    var ri = 0, ci = roles[0].length, deleting = true;
    var step = function () {
      var word = roles[ri];
      if (deleting) {
        ci--;
        if (ci <= 0) { deleting = false; ri = (ri + 1) % roles.length; }
      } else {
        ci++;
        if (ci >= roles[ri].length) { deleting = true; roleEl.textContent = roles[ri]; return setTimeout(step, 2200); }
      }
      roleEl.textContent = roles[ri].slice(0, Math.max(ci, 0)) || ' ';
      setTimeout(step, deleting ? 35 : 65);
    };
    setTimeout(step, 2600);
  }

  /* Project counters and filters */
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project'));
  var counts = { all: cards.length };
  cards.forEach(function (c) {
    c.dataset.cat.split(' ').forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
  });
  document.querySelectorAll('[data-count-filter]').forEach(function (el) {
    el.textContent = counts[el.dataset.countFilter] || 0;
  });

  var filters = document.querySelectorAll('.filter');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      filters.forEach(function (b) { b.classList.toggle('active', b === btn); });
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.cat.split(' ').indexOf(f) !== -1;
        c.classList.toggle('hidden', !show);
        c.classList.toggle('featured-off', f !== 'all');
      });
      var featured = document.querySelector('.project.featured');
      if (featured) featured.style.gridColumn = f === 'all' ? '' : 'auto';
    });
  });

  /* Metric counters */
  var metricVals = {
    projects: cards.length,
    live: cards.filter(function (c) { return c.dataset.live === '1'; }).length
  };
  function runCounter(el) {
    var target = metricVals[el.dataset.count] || 0;
    if (reduceMotion || el.dataset.done) { el.textContent = target; return; }
    el.dataset.done = '1';
    var start = null;
    var anim = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1100, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('visible');
        e.target.querySelectorAll('[data-count]').forEach(runCounter);
        io.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
    document.querySelectorAll('[data-count]').forEach(runCounter);
  }

  /* Active nav link */
  var links = document.querySelectorAll('.nav-links a');
  var sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', function () {
    var y = window.scrollY + 140;
    sections.forEach(function (s) {
      if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) {
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + s.id); });
      }
    });
  }, { passive: true });

  /* Portrait tilt (fine pointer only) */
  var frame = document.querySelector('.portrait-frame');
  if (frame && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var wrap = frame.parentNode;
    wrap.addEventListener('mousemove', function (e) {
      var r = wrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg)';
    });
    wrap.addEventListener('mouseleave', function () { frame.style.transform = ''; });
  }

})();
