/* ============================================================
   Abdelrhman Salim (0x_s1lem) — Portfolio
   JS: 3D viper parallax + mood switcher, scroll progress,
       dossier tabs, spotlight cards, crimson particle canvas
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------------------------------------------------------
     1) Scroll progress hairline, sticky nav & viper scroll depth
  --------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var progressBar = document.getElementById('scroll-progress');
  var viperHero = document.getElementById('hero');
  var viperLayer = document.getElementById('viper-layer');
  var scrollYTarget = 0;

  function onScroll() {
    var y = window.scrollY || 0;
    scrollYTarget = y;
    if (nav) nav.classList.toggle('scrolled', y > 28);
    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------
     2) Smooth 3D mouse-tracking parallax on the Obsidian Viper
  --------------------------------------------------------- */
  var vx = 0, vy = 0, tx = 0, ty = 0;
  if (viperHero && viperLayer && !reduced) {
    if (finePointer) {
      viperHero.addEventListener('mousemove', function (e) {
        var r = viperHero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      }, { passive: true });
      viperHero.addEventListener('mouseleave', function () {
        tx = 0;
        ty = 0;
      });
    }

    function animateViper() {
      vx += (tx - vx) * 0.065;
      vy += (ty - vy) * 0.065;
      var shiftY = Math.min(90, scrollYTarget * 0.16);
      viperLayer.style.transform =
        'translate3d(' + (-vx * 18).toFixed(2) + 'px, ' + (-vy * 12 + shiftY).toFixed(2) + 'px, 0) ' +
        'rotateX(' + (-vy * 3.8).toFixed(2) + 'deg) rotateY(' + (vx * 5.2).toFixed(2) + 'deg) scale(1.03)';
      requestAnimationFrame(animateViper);
    }
    requestAnimationFrame(animateViper);
  }

  /* ---------------------------------------------------------
     3) Hero lighting mood switcher (Crimson / Emerald / Obsidian)
  --------------------------------------------------------- */
  var moodDots = Array.prototype.slice.call(document.querySelectorAll('.mood-dot'));
  var moodLabel = document.getElementById('mood-label');
  moodDots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var mood = dot.getAttribute('data-mood');
      var label = dot.getAttribute('data-label');
      document.body.setAttribute('data-mood', mood);
      if (moodLabel && label) moodLabel.textContent = label;
      moodDots.forEach(function (d) { d.classList.toggle('active', d === dot); });
    });
  });

  /* ---------------------------------------------------------
     4) Mobile menu toggle
  --------------------------------------------------------- */
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobile-menu');

  function closeMenu() {
    if (!burger || !mobileMenu) return;
    burger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('click', function (e) {
      if (!mobileMenu.contains(e.target) && !burger.contains(e.target)) closeMenu();
    });
  }

  /* ---------------------------------------------------------
     5) Terminal dossier tabs
  --------------------------------------------------------- */
  var stageTabs = Array.prototype.slice.call(document.querySelectorAll('.stage-tab'));
  var stagePanels = Array.prototype.slice.call(document.querySelectorAll('.stage-panel'));
  stageTabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-tab');
      stageTabs.forEach(function (t, j) {
        t.classList.toggle('active', i === j);
        t.setAttribute('aria-selected', i === j ? 'true' : 'false');
      });
      stagePanels.forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-panel') === key);
      });
    });
  });

  /* ---------------------------------------------------------
     6) Cursor spotlight glow & subtle 3D tilt on cards
  --------------------------------------------------------- */
  if (finePointer && !reduced) {
    var heroStage = document.getElementById('hero-stage');
    if (heroStage) {
      heroStage.addEventListener('mousemove', function (e) {
        var r = heroStage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        heroStage.style.transform =
          'rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg)';
      });
      heroStage.addEventListener('mouseleave', function () {
        heroStage.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    }

    document.querySelectorAll('.spotlight').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = e.clientX - r.left;
        var py = e.clientY - r.top;
        el.style.setProperty('--mx', px.toFixed(1) + 'px');
        el.style.setProperty('--my', py.toFixed(1) + 'px');
        if (el.getAttribute('data-tilt') === 'subtle') {
          var nx = px / r.width - 0.5;
          var ny = py / r.height - 0.5;
          el.style.transform =
            'translateY(-4px) perspective(900px) rotateX(' +
            (-ny * 3).toFixed(2) + 'deg) rotateY(' + (nx * 3.6).toFixed(2) + 'deg)';
        }
      });
      el.addEventListener('mouseleave', function () {
        if (el.getAttribute('data-tilt') === 'subtle') el.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------
     7) Kinetic blur-to-sharp scroll reveal
  --------------------------------------------------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { revObs.observe(el); });
  }

  /* ---------------------------------------------------------
     8) Active nav link highlight
  --------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-links a, .mobile-menu a')
  );
  var sections = ['research', 'about', 'projects', 'stack', 'practice', 'contact']
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (l) {
            l.classList.toggle('active', l.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ---------------------------------------------------------
     9) Ambient crimson ember constellation canvas
  --------------------------------------------------------- */
  var canvas = document.getElementById('scene');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, nodes = [], raf = null;
    var LINK = 120, MOUSE = 155;
    var mouse = { x: -9999, y: -9999 };

    function rand(a, b) { return a + Math.random() * (b - a); }
    function makeNodes() {
      var count = Math.min(60, Math.max(20, Math.round((W * H) / 28000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: rand(-0.2, 0.2),
          vy: rand(-0.18, 0.14),
          r: rand(0.9, 1.9),
          bright: Math.random() < 0.26
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeNodes();
      draw();
    }

    function step() {
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        var dx = mouse.x - n.x, dy = mouse.y - n.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < MOUSE * MOUSE && d2 > 1) {
          var d = Math.sqrt(d2);
          n.x += (dx / d) * 0.22;
          n.y += (dy / d) * 0.22;
        }
        if (n.x < -20) n.x = W + 20;
        else if (n.x > W + 20) n.x = -20;
        if (n.y < -20) n.y = H + 20;
        else if (n.y > H + 20) n.y = -20;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            var alpha = (1 - Math.sqrt(d2) / LINK) * 0.14;
            ctx.strokeStyle = 'rgba(255, 43, 58, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (var k = 0; k < nodes.length; k++) {
        var p = nodes[k];
        ctx.fillStyle = p.bright
          ? 'rgba(255, 74, 88, 0.78)'
          : 'rgba(251, 246, 242, 0.42)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() { step(); draw(); raf = requestAnimationFrame(loop); }
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener('mouseout', function () { mouse.x = -9999; mouse.y = -9999; });
    if (reduced) draw(); else loop();
  }
})();
