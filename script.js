/* ============================================================
   Abdelrhman Salim — Portfolio
   JS: hero particle canvas, 3-step dock, theme toggle, scroll nav
   ============================================================ */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1) Dark / Light theme toggle
  --------------------------------------------------------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme-toggle');

  function currentTheme() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(mode) {
    root.dataset.theme = mode;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', mode === 'dark' ? '#07231B' : '#0F5C45');
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  /* ---------------------------------------------------------
     2) Navbar scroll state
  --------------------------------------------------------- */
  var navbar = document.getElementById('navbar');
  function updateNavbar() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  }
  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  /* ---------------------------------------------------------
     3) Hero 3-step interactive dock (Hunt / Reverse / Automate)
  --------------------------------------------------------- */
  var dockTabs = Array.prototype.slice.call(document.querySelectorAll('.dock-tab'));
  var dockFill = document.getElementById('dock-fill');
  var activeStep = 0;
  var dockTimer = null;

  function setDockStep(idx, scrollToTarget) {
    if (!dockTabs.length || !dockFill) return;
    activeStep = idx % dockTabs.length;
    dockTabs.forEach(function (tab, i) {
      var isActive = i === activeStep;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    dockFill.style.width = ((activeStep + 1) / dockTabs.length) * 100 + '%';

    if (scrollToTarget) {
      var sel = dockTabs[activeStep].getAttribute('data-target');
      var target = sel ? document.querySelector(sel) : null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  if (dockTabs.length) {
    dockTabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        if (dockTimer) {
          clearInterval(dockTimer);
          dockTimer = null;
        }
        var alreadyActive = idx === activeStep;
        setDockStep(idx, alreadyActive);
      });
    });

    dockTimer = setInterval(function () {
      setDockStep(activeStep + 1, false);
    }, 4500);
  }

  /* ---------------------------------------------------------
     4) Hero particle-network canvas (White & Tangerine on Emerald)
  --------------------------------------------------------- */
  var canvas = document.getElementById('bg-canvas');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = null;
  var W = 0, H = 0, dpr = 1;
  var nodes = [];
  var raf = null;
  var LINK = 115;
  var MOUSE = 150;
  var mouse = { x: -9999, y: -9999 };

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function makeNodes() {
    var count = Math.min(70, Math.max(24, Math.round((W * H) / 24000)));
    nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: rand(-0.24, 0.24),
        vy: rand(-0.2, 0.2),
        r: rand(1, 2.1),
        tangerine: Math.random() < 0.22
      });
    }
  }

  function resize() {
    if (!ctx || !canvas) return;
    var rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeNodes();
    draw();
  }

  function step() {
    var i, n, dx, dy, d;
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      dx = mouse.x - n.x;
      dy = mouse.y - n.y;
      d = dx * dx + dy * dy;
      if (d < MOUSE * MOUSE && d > 1) {
        d = Math.sqrt(d);
        n.x += (dx / d) * 0.3;
        n.y += (dy / d) * 0.3;
      }

      if (n.x < -20) n.x = W + 20;
      else if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20;
      else if (n.y > H + 20) n.y = -20;
    }
  }

  function draw() {
    if (!ctx) return;
    var i, j, a, b, dx, dy, d2, d, alpha;
    ctx.clearRect(0, 0, W, H);

    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j];
        dx = a.x - b.x;
        dy = a.y - b.y;
        d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          d = Math.sqrt(d2);
          alpha = (1 - d / LINK) * 0.16;
          ctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      dx = a.x - mouse.x;
      dy = a.y - mouse.y;
      d2 = dx * dx + dy * dy;
      if (d2 < MOUSE * MOUSE) {
        d = Math.sqrt(d2);
        alpha = (1 - d / MOUSE) * 0.32;
        ctx.strokeStyle = 'rgba(242, 140, 40, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }

    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      ctx.fillStyle = a.tangerine
        ? 'rgba(242, 140, 40, 0.85)'
        : 'rgba(255, 255, 255, 0.68)';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    step();
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (raf === null && !document.hidden && !reducedMotion) {
      raf = requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (raf !== null) {
      cancelAnimationFrame(raf);
      raf = null;
    }
  }

  if (canvas && canvas.getContext) {
    ctx = canvas.getContext('2d');
    resize();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }, { passive: true });
    window.addEventListener('mouseout', function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (reducedMotion) draw();
      else start();
    });

    if (reducedMotion) draw();
    else start();
  }

  /* ---------------------------------------------------------
     5) Mobile menu closes on link tap
  --------------------------------------------------------- */
  var navToggle = document.getElementById('nav-toggle');
  var mobileMenu = document.querySelector('.mobile-menu');
  if (navToggle) {
    navToggle.addEventListener('change', function () {
      if (mobileMenu) mobileMenu.classList.toggle('open', navToggle.checked);
    });
    document.querySelectorAll('.mobile-menu a').forEach(function (a) {
      a.addEventListener('click', function () {
        navToggle.checked = false;
        if (mobileMenu) mobileMenu.classList.remove('open');
      });
    });
  }

  /* ---------------------------------------------------------
     6) Highlight active section in nav while scrolling
  --------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-links a, .mobile-menu a')
  );
  var sections = ['home', 'about', 'skills', 'programs', 'reversing', 'ai', 'practice', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function markActive(id) {
    navLinks.forEach(function (l) {
      var isActive = l.getAttribute('href') === '#' + id;
      l.classList.toggle('active', isActive);
    });
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) markActive(entry.target.id);
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { observer.observe(s); });
  }
})();
