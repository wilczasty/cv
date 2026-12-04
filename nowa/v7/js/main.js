(function () {
  var root = document.documentElement;
  var lang = root.classList.contains('l-pl') ? 'pl' : 'en';
  var T = {
    pl: { now: 'Czytasz', none: 'Najedź na umiejętność, a podświetlę, gdzie jej używałem.', nowhere: 'poza pracą zawodową', skill: 'Umiejętność', now2: 'obecnie' },
    en: { now: 'Reading', none: 'Hover a skill and I will highlight where I used it.', nowhere: 'outside of work', skill: 'Skill', now2: 'now' }
  };
  var NAMES = { adtran: 'Adtran, 2023 – ', intel: 'Intel, 2018 – 2023', pg: 'Politechnika Gdańska, 2014 – 2019', wsb: 'WSB Gdańsk, 2019 – 2021' };
  function name(k) { return k === 'adtran' ? NAMES.adtran + T[lang].now2 : NAMES[k]; }

  /* ----- język ----- */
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
    labelRefs();
    showContext();
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ----- przypisy nie odrywają się od słowa ani od kropki za nimi ----- */
  document.querySelectorAll('a.ref').forEach(function (a) {
    var prev = a.previousSibling;
    if (prev && prev.nodeType === 1 && prev.classList.contains('ref')) return; // nie pierwszy w grupie
    if (a.parentNode.classList && a.parentNode.classList.contains('nw')) return;
    var group = [a], n = a.nextSibling;
    while (n && n.nodeType === 1 && n.classList.contains('ref')) { group.push(n); n = n.nextSibling; }
    var wrap = document.createElement('span');
    wrap.className = 'nw';
    a.parentNode.insertBefore(wrap, a);
    // słowo przed
    if (prev && prev.nodeType === 3) {
      var m = prev.data.match(/(\S+)$/);
      if (m) { prev.data = prev.data.slice(0, -m[1].length); wrap.appendChild(document.createTextNode(m[1])); }
    } else if (prev && prev.nodeType === 1) {
      wrap.appendChild(prev);
    }
    group.forEach(function (g) { wrap.appendChild(g); });
    // znak interpunkcyjny po
    if (n && n.nodeType === 3) {
      var p = n.data.match(/^[.,:;)]/);
      if (p) { n.data = n.data.slice(1); wrap.appendChild(document.createTextNode(p[0])); }
    }
  });

  /* ----- przypisy: czytelna etykieta dla czytników ekranu ----- */
  function skillName(id) {
    var h = document.querySelector('#' + id + ' h3');
    if (!h) return '';
    var c = h.cloneNode(true);
    c.querySelectorAll(lang === 'pl' ? '.en' : '.pl').forEach(function (n) { n.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  function labelRefs() {
    document.querySelectorAll('a.ref').forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var t = T[lang].skill + ' ' + a.textContent + ': ' + skillName(id);
      a.setAttribute('aria-label', t);
      a.title = t;
    });
  }

  /* ----- linijka lat po lewej ----- */
  var bars = document.querySelectorAll('.bar');
  var ctx = document.getElementById('ctx');
  var reading = [];      // klucze z aktualnie czytanej strony
  var hovered = null;    // wiersz umiejętności pod kursorem

  function light(keys) {
    bars.forEach(function (b) { b.classList.toggle('on', keys.indexOf(b.dataset.k) !== -1); });
  }
  function showContext() {
    if (!ctx) return;
    if (hovered) {
      var keys = hovered.dataset.jobs ? hovered.dataset.jobs.split(' ') : [];
      light(keys);
      ctx.innerHTML = '<b>' + hovered.querySelector('.no').textContent + ' ' + skillName(hovered.id) + '</b><br>' +
        (keys.length ? keys.map(function (k) { return k === 'adtran' ? 'Adtran' : 'Intel'; }).join(', ') : T[lang].nowhere);
      return;
    }
    light(reading);
    if (reading.length) {
      ctx.innerHTML = T[lang].now + ':<br><b>' + reading.map(name).join('<br>') + '</b>';
    } else {
      ctx.textContent = T[lang].none;
    }
  }

  document.querySelectorAll('.row').forEach(function (r) {
    r.addEventListener('mouseenter', function () { hovered = r; showContext(); });
    r.addEventListener('mouseleave', function () { hovered = null; showContext(); });
    r.addEventListener('focusin', function () { hovered = r; showContext(); });
    r.addEventListener('focusout', function () { hovered = null; showContext(); });
  });

  /* ----- co jest czytane: zakładki po prawej + linijka po lewej ----- */
  var tabs = document.querySelectorAll('[data-tab]');
  var spreads = Array.prototype.slice.call(document.querySelectorAll('.spread'));
  var ctxEls = Array.prototype.slice.call(document.querySelectorAll('[data-ctx]'));
  var ticking = false;

  function onScroll() {
    ticking = false;
    var mid = window.innerHeight * 0.42;
    var cur = spreads[0];
    spreads.forEach(function (s) { if (s.getBoundingClientRect().top <= mid) cur = s; });
    if ((window.innerHeight + window.scrollY) >= document.body.scrollHeight - 4) cur = spreads[spreads.length - 1];
    tabs.forEach(function (t) { t.setAttribute('aria-current', t.dataset.tab === cur.dataset.spread ? 'true' : 'false'); });

    // klucze: elementy data-ctx przecinające linię odczytu (edukacja jest wewnątrz strony 2)
    var keys = [];
    ctxEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < mid + 120 && r.bottom > mid - 120 && el.dataset.ctx) {
        el.dataset.ctx.split(' ').forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
      }
    });
    if (keys.join() !== reading.join()) { reading = keys; showContext(); }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ----- pieczątki odbijane raz, gdy strony 5-6 wejdą w widok ----- */
  var sk = document.querySelector('[data-spread="uprawnienia"]');
  var stamps = sk.querySelectorAll('.row .stamp');
  stamps.forEach(function (s, i) { s.style.setProperty('--d', (i * 0.07) + 's'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { sk.classList.add('pressed'); io.disconnect(); } });
    }, { threshold: 0.12 });
    io.observe(sk);
  } else { sk.classList.add('pressed'); }
  window.addEventListener('beforeprint', function () { sk.classList.add('pressed'); });

  /* ----- przypis -> ołówkowe kółko wokół numeru umiejętności ----- */
  function circle(id) {
    var row = document.getElementById(id);
    if (!row) return;
    sk.classList.add('pressed');
    document.querySelectorAll('.pencil').forEach(function (p) { p.remove(); });
    var no = row.querySelector('.no');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'pencil');
    svg.setAttribute('viewBox', '0 0 52 34');
    svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M30 4C18 2 5 7 4 16c-1 9 12 14 24 13 11-1 20-6 20-14C48 8 38 3 26 5');
    svg.appendChild(p);
    no.appendChild(svg);
    row.classList.add('lit');
    setTimeout(function () { row.classList.remove('lit'); }, 2200);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.ref');
    if (a) circle(a.getAttribute('href').slice(1));
  });
  if (/^#u\d\d$/.test(location.hash)) circle(location.hash.slice(1));

  /* ----- drukuj ----- */
  document.querySelectorAll('.print-btn').forEach(function (b) {
    b.addEventListener('click', function () { sk.classList.add('pressed'); window.print(); });
  });

  setLang(lang);
  onScroll();
})();
