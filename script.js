/* ============================================================
   Abdelrhman Salim (0x_s1lem) — Portfolio
   JS: scroll progress, kinetic reveals, 3D stage tilt,
       spotlight glow cards, ambient constellation canvas
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------------------------------------------------------
     1) Scroll progress hairline & sticky navbar
  --------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var progressBar = document.getElementById('scroll-progress');

  function onScroll() {
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('scrolled', y > 24);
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
     2) Mobile menu toggle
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
      if (!mobileMenu.contains(e.target) && !burger.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* ---------------------------------------------------------
     3) Hero interactive dossier stage (tabs + subtle auto-cycle)
  --------------------------------------------------------- */
  var stageTabs = Array.prototype.slice.call(document.querySelectorAll('.stage-tab'));
  var stagePanels = Array.prototype.slice.call(document.querySelectorAll('.stage-panel'));
  var stageLabel = document.getElementById('stage-label');
  var stageSub = document.getElementById('stage-sub');
  var metaMap = {
    overview: ['0x_s1lem', 'Interactive dossier'],
    advisories: ['GHSA Research', '2 published & fixed'],
    projects: ['VirusAI', 'Offensive-security workspace']
  };
  var activeIdx = 0;
  var stageTimer = null;

  function setStageTab(idx) {
    if (!stageTabs.length) return;
    activeIdx = idx % stageTabs.length;
    var key = stageTabs[activeIdx].getAttribute('data-tab');
    stageTabs.forEach(function (t, i) {
      var active = i === activeIdx;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    stagePanels.forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-panel') === key);
    });
    if (stageLabel && stageSub && metaMap[key]) {
      stageLabel.textContent = metaMap[key][0];
      stageSub.textContent = metaMap[key][1];
    }
  }

  if (stageTabs.length) {
    stageTabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        if (stageTimer) {
          clearInterval(stageTimer);
          stageTimer = null;
        }
        setStageTab(i);
      });
    });

    if (!reduced) {
      stageTimer = setInterval(function () {
        setStageTab(activeIdx + 1);
      }, 5200);
    }
  }

  /* ---------------------------------------------------------
     4) Cursor spotlight glow & subtle 3D perspective tilt
  --------------------------------------------------------- */
  if (finePointer && !reduced) {
    var heroStage = document.getElementById('hero-stage');
    if (heroStage) {
      heroStage.addEventListener('mousemove', function (e) {
        var r = heroStage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        heroStage.style.transform =
          'rotateX(' + (-y * 5.5).toFixed(2) + 'deg) rotateY(' + (x * 6.5).toFixed(2) + 'deg)';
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
            (-ny * 3.2).toFixed(2) +
            'deg) rotateY(' +
            (nx * 3.8).toFixed(2) +
            'deg)';
        }
      });
      el.addEventListener('mouseleave', function () {
        if (el.getAttribute('data-tilt') === 'subtle') {
          el.style.transform = '';
        }
      });
    });
  }

  /* ---------------------------------------------------------
     5) Kinetic blur-to-sharp scroll reveal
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
     6) Active nav link highlight
  --------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-links a, .mobile-menu a')
  );
  var sectionIds = ['research', 'about', 'projects', 'stack', 'practice', 'contact'];
  var sections = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);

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
     7) Ambient constellation particle canvas
  --------------------------------------------------------- */
  var canvas = document.getElementById('scene');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var nodes = [];
    var raf = null;
    var LINK = 125;
    var MOUSE = 160;
    var mouse = { x: -9999, y: -9999 };

    function rand(a, b) { return a + Math.random() * (b - a); }

    function makeNodes() {
      var count = Math.min(68, Math.max(22, Math.round((W * H) / 26000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: rand(-0.22, 0.22),
          vy: rand(-0.18, 0.18),
          r: rand(0.9, 1.9),
          amber: Math.random() < 0.2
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

        var dx = mouse.x - n.x;
        var dy = mouse.y - n.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < MOUSE * MOUSE && d2 > 1) {
          var d = Math.sqrt(d2);
          n.x += (dx / d) * 0.25;
          n.y += (dy / d) * 0.25;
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
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            var d = Math.sqrt(d2);
            var alpha = (1 - d / LINK) * 0.14;
            ctx.strokeStyle = 'rgba(52, 211, 153, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        var mdx = a.x - mouse.x;
        var mdy = a.y - mouse.y;
        var md2 = mdx * mdx + mdy * mdy;
        if (md2 < MOUSE * MOUSE) {
          var md = Math.sqrt(md2);
          var ma = (1 - md / MOUSE) * 0.28;
          ctx.strokeStyle = 'rgba(242, 140, 40, ' + ma.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      for (var k = 0; k < nodes.length; k++) {
        var p = nodes[k];
        ctx.fillStyle = p.amber
          ? 'rgba(242, 140, 40, 0.72)'
          : 'rgba(167, 243, 208, 0.55)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      step();
      draw();
      raf = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener('mouseout', function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      } else if (!document.hidden && !reduced && raf === null) {
        loop();
      }
    });

    if (reduced) draw();
    else loop();
  }
})();
