(function () {
  var root = document.documentElement;
  var lang = 'en';
  var current = null;

  /* ----- Język ----- */
  function setLang(l) {
    lang = l;
    root.classList.remove('l-pl', 'l-en');
    root.classList.add('l-' + l);
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.setLang === l ? 'true' : 'false');
    });
    document.title = 'Adrian Rutkowski, DevOps / Software Engineer' + (l === 'pl' ? ' | CV' : ' | Resume');
    if (current) activate(current);
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });

  var now = new Date();
  document.getElementById('year').textContent = now.getFullYear();

  /* ----- Prawy bok: oś lat 2014 – bieżący rok ----- */
  var Y0 = 2014, Y1 = Math.max(2026, now.getFullYear());
  var nowFrac = now.getFullYear() + now.getMonth() / 12;
  var axis = document.getElementById('axis');
  function pos(y) { return ((Y1 + 1 - y) / (Y1 + 1 - Y0)) * 100; } // góra = najnowszy rok
  function val(v) { return v === 'now' ? nowFrac : parseFloat(v); }

  var ticks = {};
  for (var y = Y0; y <= Y1; y++) {
    var t = document.createElement('div');
    t.className = 'tick';
    t.style.top = pos(y) + '%';
    t.innerHTML = '<span>' + y + '</span>';
    axis.insertBefore(t, axis.firstChild);
    ticks[y] = t;
  }
  var lanes = axis.querySelectorAll('.lane');
  lanes.forEach(function (li, i) {
    var a = val(li.dataset.from), b = val(li.dataset.to);
    li.style.left = (i * 38) + 'px';
    li.style.top = pos(b) + '%';
    li.style.height = (pos(a) - pos(b)) + '%';
  });

  var bigYear = document.getElementById('big-year');
  var bigLabel = document.getElementById('big-label');

  function activate(el) {
    current = el;
    var on = (el.dataset.lanes || '').split(' ');
    lanes.forEach(function (li) { li.classList.toggle('on', on.indexOf(li.dataset.lane) !== -1); });
    var from = el.dataset.from ? parseInt(el.dataset.from, 10) : null;
    var to = el.dataset.to === 'now' ? Y1 : (el.dataset.to ? parseInt(el.dataset.to, 10) : null);
    Object.keys(ticks).forEach(function (k) {
      k = +k;
      ticks[k].classList.toggle('on', from !== null && k >= from && k <= to);
    });
    bigYear.textContent = from !== null ? from : ' ';
    bigYear.classList.toggle('empty', from === null);
    bigLabel.textContent = (el.dataset['label' + (lang === 'pl' ? 'Pl' : 'En')] || '').replace(/ – /g, '\u00a0–\u00a0');
  }

  var spies = Array.prototype.slice.call(document.querySelectorAll('[data-spy]'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) activate(e.target); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spies.forEach(function (s) { io.observe(s); });
  }

  /* ----- Ruch: wypełnienie kolumny z imieniem i parallax numerów ----- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktop = window.matchMedia('(min-width: 900px)');
  var fill = document.querySelector('.fill');
  var nums = document.querySelectorAll('.sec-head .no');
  var ticking = false;

  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    if (max > 0 && p > 0.995 && spies.length && current !== spies[spies.length - 1]) activate(spies[spies.length - 1]);

    if (reduce.matches || !desktop.matches) {
      nums.forEach(function (n) { n.style.transform = ''; });
      return;
    }
    nums.forEach(function (n) {
      var r = n.parentNode.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var d = Math.max(-40, Math.min(40, -(r.top + r.height / 2 - vh / 2) * 0.18)); // numer płynie w innym tempie niż tekst
      n.style.transform = 'translate3d(0,' + d.toFixed(1) + 'px,0)';
    });
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  reduce.addEventListener('change', request);
  frame();

  setLang(root.classList.contains('l-pl') ? 'pl' : 'en');
  if (!current && spies[0]) activate(spies[0]);
})();
