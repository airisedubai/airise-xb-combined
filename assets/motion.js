/* Airise Consulting — motion layer. Vanilla, no build step. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".header");
  var hero = document.querySelector(".hero");
  var light = document.querySelector("#why");
  var pin = document.querySelector("[data-pin]");
  var track = pin ? pin.querySelector(".pin-track") : null;
  var cards = track ? track.querySelectorAll(".scard") : [];
  var pinCount = pin ? pin.querySelector(".pin-count") : null;
  var pinBar = pin ? pin.querySelector(".pin-bar i") : null;
  var progress = document.querySelector(".progress i");
  var vid = document.querySelector(".hero-video");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (vid) {
    if (reduce) { vid.removeAttribute("loop"); }
    else { var pp = vid.play(); if (pp && pp.catch) pp.catch(function () {}); }
    vid.addEventListener("loadeddata", function () { document.querySelector(".hero").classList.add("has-video"); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !reduce) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
          else if (!vid.paused) { vid.pause(); }
        });
      }, { threshold: 0.02 }).observe(vid);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { vid.pause(); }
      else if (!reduce && vid.getBoundingClientRect().top < window.innerHeight) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }
  var lines = Array.prototype.slice.call(document.querySelectorAll(".hero .line"));
  var railLinks = Array.prototype.slice.call(document.querySelectorAll(".rail a"));
  var sections = railLinks.map(function (a) {
    return document.querySelector(a.getAttribute("href"));
  });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.6 });
    window.__lenis = lenis;
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute("href");
    if (id.length < 2) return;
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -76 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  /* ---------- reveals ---------- */
  var risers = Array.prototype.slice.call(document.querySelectorAll(".rise"));
  if ("IntersectionObserver" in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.dataset.delay) el.style.setProperty("--d", el.dataset.delay + "ms");
        el.classList.add("in");
        ro.unobserve(el);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    risers.forEach(function (el) { ro.observe(el); });
  } else {
    risers.forEach(function (el) { el.classList.add("in"); });
  }

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      if (hero) hero.classList.add("in");
    });
  });

  /* ---------- counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  function runCounter(el) {
    var to = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || "";
    var dec = parseInt(el.dataset.dec || "0", 10);
    if (reduce) { el.textContent = to.toFixed(dec) + suffix; return; }
    var t0 = null, dur = 1150;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = to.toFixed(dec) + suffix;
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        runCounter(en.target);
        co.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- pinned horizontal section ---------- */
  var travel = 0;
  function measurePin() {
    if (!pin || !track) return;
    if (window.innerWidth < 900) {
      pin.style.height = "";
      track.style.transform = "";
      travel = 0;
      return;
    }
    var wrap = track.parentElement;
    var padRight = parseFloat(getComputedStyle(wrap).paddingRight) || 0;
    var left = track.getBoundingClientRect().left;
    travel = Math.max(0, Math.ceil(left + track.scrollWidth - (window.innerWidth - padRight)));
    pin.style.height = travel > 0 ? (Math.ceil(window.innerHeight + travel)) + "px" : "";
  }
  function pinFrame() {
    if (!pin || !track || window.innerWidth < 900 || travel <= 0) return;
    var r = pin.getBoundingClientRect();
    var span = pin.offsetHeight - window.innerHeight;
    var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    track.style.transform = "translate3d(" + (-p * travel).toFixed(2) + "px,0,0)";
    if (pinBar) pinBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (pinCount) {
      var n = cards.length;
      var idx = Math.min(n, Math.round(p * (n - 1)) + 1);
      pinCount.textContent = String(idx).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    }
  }

  /* ---------- header state, progress, rail ---------- */
  var lightTop = 0, lightBottom = 0;
  function measureLight() {
    if (!light) return;
    lightTop = light.offsetTop;
    lightBottom = lightTop + light.offsetHeight;
  }
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 24);

    if (header && light) {
      header.classList.toggle("on-light", y + 80 >= lightTop && y + 80 < lightBottom);
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ")";
    }
    if (railLinks.length) {
      var active = 0;
      sections.forEach(function (s, i) {
        if (s && s.getBoundingClientRect().top <= window.innerHeight * 0.45) active = i;
      });
      railLinks.forEach(function (a, i) { a.classList.toggle("on", i === active); });
    }
    pinFrame();
    stackFrame();
    if (hero) {
      var hp = Math.min(1, y / Math.max(1, hero.offsetHeight));
      var amp = window.innerWidth < 900 ? 0.55 : 1;
      for (var li = 0; li < lines.length; li++) {
        var dir = li % 2 ? 1 : -1;
        lines[li].style.transform = "translate3d(" + (dir * hp * amp * (14 + li * 8)).toFixed(1) + "px,0,0)";
      }
    }
  }
  function stackFrame() {
    if (!cards.length) return;
    if (window.innerWidth >= 900) {
      for (var k = 0; k < cards.length; k++) { cards[k].style.transform = ""; cards[k].style.opacity = ""; }
      return;
    }
    for (var i = 0; i < cards.length - 1; i++) {
      var cur = cards[i].getBoundingClientRect();
      var nxt = cards[i + 1].getBoundingClientRect();
      var span = Math.max(140, cur.height * 0.6);
      var p = Math.min(1, Math.max(0, (88 + span - nxt.top) / span));
      cards[i].style.transform = p > 0 ? "scale(" + (1 - 0.06 * p).toFixed(3) + ") translateY(" + (-8 * p).toFixed(1) + "px)" : "";
      cards[i].style.opacity = p > 0 ? (1 - 0.22 * p).toFixed(2) : "";
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measureLight(); measurePin(); onScroll(); });
  window.addEventListener("load", function () { measureLight(); measurePin(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measureLight(); measurePin(); onScroll(); });
  measureLight();
  measurePin();
  frame();

  /* ---------- hero dot field (transparent) ---------- */
  var cv = document.getElementById("field");
  if (cv && cv.getContext) {
    var ctx = cv.getContext("2d");
    var dots = [], W = 0, H = 0, dpr = 1, visible = true;

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(46, Math.min(130, Math.round((W * H) / 11000)));
      dots = [];
      for (var i = 0; i < n; i++) {
        dots.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 0.7 + Math.random() * 1.5,
          vx: (Math.random() - 0.5) * 0.30,
          vy: (Math.random() - 0.5) * 0.24,
          a: 0.16 + Math.random() * 0.42,
          brass: Math.random() < 0.16
        });
      }
    }

    function paint(move) {
      ctx.clearRect(0, 0, W, H);
      var i, j, d, dx, dy, sq, reach = 150 * 150;
      if (move) {
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          d.x += d.vx; d.y += d.vy;
          if (d.x < -4) d.x = W + 4; if (d.x > W + 4) d.x = -4;
          if (d.y < -4) d.y = H + 4; if (d.y > H + 4) d.y = -4;
        }
      }
      ctx.lineWidth = 0.6;
      for (i = 0; i < dots.length; i++) {
        for (j = i + 1; j < dots.length; j++) {
          dx = dots[i].x - dots[j].x; dy = dots[i].y - dots[j].y;
          sq = dx * dx + dy * dy;
          if (sq > reach) continue;
          ctx.strokeStyle = "rgba(156,178,165," + ((1 - sq / reach) * 0.16).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(dots[i].x, dots[i].y); ctx.lineTo(dots[j].x, dots[j].y); ctx.stroke();
        }
      }
      for (i = 0; i < dots.length; i++) {
        d = dots[i];
        ctx.beginPath();
        ctx.fillStyle = d.brass ? "rgba(231,205,138," + (d.a + 0.14).toFixed(3) + ")" : "rgba(243,239,229," + d.a.toFixed(3) + ")";
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    paint(false);

    if (!reduce) {
      var loop = function () {
        if (visible && !document.hidden) paint(true);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    document.addEventListener("visibilitychange", function () { visible = !document.hidden; });
    window.addEventListener("resize", function () { resize(); paint(false); });
  }

})();
