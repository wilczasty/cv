(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 900px)');

  /* ----- Język ----- */
  function setLang(l) {
    root.classList.remove('l-pl', 'l-en');
    root.classList.add('l-' + l);
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.setLang === l ? 'true' : 'false');
    });
    document.title = 'Adrian Rutkowski, DevOps / Software Engineer' + (l === 'pl' ? ' | CV' : ' | Resume');
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  setLang(root.classList.contains('l-pl') ? 'pl' : 'en');
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ----- Linia wody przy lewej krawędzi: postęp przewijania ----- */
  var water = document.getElementById('water');
  var ticking = false;
  function level() {
    ticking = false;
    var max = Math.max(1, root.scrollHeight - innerHeight);
    water.style.setProperty('--p', Math.min(100, scrollY / max * 100).toFixed(1) + '%');
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(level); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  level();

  /* ----- Znaki zanurzenia: zaznaczona bieżąca sekcja ----- */
  var links = {};
  document.querySelectorAll('[data-nav]').forEach(function (a) { links[a.dataset.nav] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) {
          var on = k === e.target.id;
          links[k].classList.toggle('on', on);
          if (on) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('[data-spy]').forEach(function (s) { spy.observe(s); });
  }

  /* ----- Doświadczenie: kontener na haku zmienia się z czytaną pracą ----- */
  var slot = {};
  document.querySelectorAll('.cargo-slot [data-for]').forEach(function (c) { slot[c.dataset.for] = c; });
  if ('IntersectionObserver' in window) {
    var jobsIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(slot).forEach(function (k) { slot[k].classList.toggle('on', k === e.target.dataset.cargo); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-cargo]').forEach(function (j) { jobsIo.observe(j); });
  }

  /* ----- Nabrzeże: suwnica odkłada kontenery w stos (raz) -----
     Kolejność: dolny rząd, potem wyżej. Każdy kontener: wózek wraca po ładunek na lewy skraj,
     jedzie nad miejsce docelowe, opuszcza kontener. Bez animacji: stos od razu gotowy. */
  var scene = document.getElementById('scene');
  var trolley = document.getElementById('trolley');
  var boxes = Array.prototype.slice.call(scene.querySelectorAll('.box'));
  var order = boxes.slice().sort(function (a, b) {
    var ra = +a.style.gridRowStart || 0, rb = +b.style.gridRowStart || 0;
    if (ra !== rb) return rb - ra;
    return (+a.style.gridColumnStart || 0) - (+b.style.gridColumnStart || 0);
  });
  var STEP = 620;        // ms na jeden kontener
  var HANG = 100;        // y górnej krawędzi wiszącego kontenera (od góry sceny)
  var TROLLEY_Y = 96;   // dolna krawędź wózka

  function rel(el) {
    var r = el.getBoundingClientRect(), s = scene.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function setRig(x, ropeTo, sw) {
    trolley.style.setProperty('--tx', x.toFixed(1) + 'px');
    trolley.style.setProperty('--rope', Math.max(8, ropeTo - TROLLEY_Y - 8).toFixed(1) + 'px');
    trolley.style.setProperty('--sw', sw.toFixed(1) + 'px');
  }
  function finish() {
    scene.classList.remove('armed');
    boxes.forEach(function (b) { b.classList.add('on'); b.classList.remove('moving'); b.style.transform = ''; });
    var last = order[order.length - 1]; var r = rel(last);
    setRig(r.x + r.w / 2, HANG, r.w);
  }
  function run() {
    var pos = order.map(rel);
    var pick = 64 + 40;   // miejsce podjęcia: lewy skraj, przy nodze suwnicy
    var prevX = pick, t0 = null;
    function frame(now) {
      if (t0 === null) t0 = now;
      var t = (now - t0) / STEP, i = Math.floor(t), f = t - i;
      if (i >= order.length) { finish(); return; }
      var b = order[i], p = pos[i], cx = p.x + p.w / 2;
      var px = Math.max(pick, p.w / 2 + 64);
      for (var k = 0; k < i; k++) { order[k].classList.add('on'); order[k].classList.remove('moving'); order[k].style.transform = ''; }
      var x, y;
      if (f < .14) {                // wózek wraca po ładunek
        var a = ease(f / .14);
        setRig(lerp(prevX, px, a), HANG, p.w);
        b.classList.remove('on');
        return requestAnimationFrame(frame);
      }
      b.classList.add('on', 'moving');
      if (f < .56) { x = lerp(px, cx, ease((f - .14) / .42)); y = HANG; }
      else if (f < .86) { x = cx; y = lerp(HANG, p.y, ease((f - .56) / .30)); }
      else { x = cx; y = p.y; }
      b.style.transform = 'translate(' + (x - cx).toFixed(1) + 'px,' + (y - p.y).toFixed(1) + 'px)';
      var ropeEnd = f < .86 ? y : lerp(p.y, HANG, ease((f - .86) / .14));
      setRig(x, ropeEnd, p.w);
      if (f >= .86) b.classList.remove('moving');
      prevX = cx;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (wide.matches && !reduced.matches && 'IntersectionObserver' in window && 'requestAnimationFrame' in window) {
    scene.classList.add('armed');
    setRig(104, HANG, 120);
    var started = false;
    var io = new IntersectionObserver(function (entries) {
      if (started || !entries[0].isIntersecting) return;
      started = true; io.disconnect();
      run();
    }, { threshold: 0.35 });
    io.observe(scene);
    // gdy ktoś zmieni szerokość okna w trakcie: od razu gotowy stos
    wide.addEventListener && wide.addEventListener('change', function () { started = true; io.disconnect(); finish(); });
  } else if (wide.matches) {
    requestAnimationFrame(finish);
  }
  addEventListener('resize', function () { if (!scene.classList.contains('armed') && wide.matches) finish(); });

  /* ----- Umiejętność pod kursorem: podświetlenie logotypów na nabrzeżu i w kontenerach pracy ----- */
  var areas = document.querySelectorAll('.stack, .cbox');
  function mark(tech) {
    var set = tech ? tech.split(' ') : null;
    areas.forEach(function (a) { a.classList.toggle('focus', !!set); });
    document.querySelectorAll('.plates li[data-t]').forEach(function (li) {
      li.classList.toggle('hit', !!set && set.indexOf(li.dataset.t) !== -1);
    });
    boxes.forEach(function (b) { b.classList.toggle('has-hit', !!set && !!b.querySelector('.hit')); });
  }
  document.querySelectorAll('.sk li[data-tech]').forEach(function (li) {
    li.tabIndex = 0;
    li.addEventListener('mouseenter', function () { mark(li.dataset.tech); });
    li.addEventListener('mouseleave', function () { mark(null); });
    li.addEventListener('focus', function () { mark(li.dataset.tech); });
    li.addEventListener('blur', function () { mark(null); });
  });
})();
