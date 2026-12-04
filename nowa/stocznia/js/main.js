(function () {
  var root = document.documentElement;
  var lang = 'en';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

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
    writeManifest();
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ----- Lewy bok: linia wody rośnie z postępem czytania -----
     Liczba 2 = sekcja 01, 4 = 02 ... 10 = 05. Gdy początek sekcji dochodzi do góry ekranu,
     woda sięga dolnej krawędzi jej liczby. Między sekcjami poziom liczony liniowo. */
  var water = document.getElementById('water');
  var navSections = ['o-mnie', 'praca', 'umiejetnosci', 'edukacja', 'poza-praca'].map(function (id) {
    return document.getElementById(id);
  });
  var LV = [0.10, 0.28, 0.46, 0.64, 0.82];
  var markEls = document.querySelectorAll('.marks li');
  function waterLevel() {
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    var y = scrollY;
    var pts = [[0, 0.05]];
    navSections.forEach(function (s, i) {
      var top = Math.min(max, s.getBoundingClientRect().top + y - innerHeight * 0.3);
      if (top > pts[pts.length - 1][0]) pts.push([top, LV[i]]);
    });
    if (max > pts[pts.length - 1][0]) pts.push([max, 0.9]);
    var lvl = pts[pts.length - 1][1];
    for (var i = 1; i < pts.length; i++) {
      if (y <= pts[i][0]) {
        var a = pts[i - 1], b = pts[i];
        lvl = a[1] + (b[1] - a[1]) * ((y - a[0]) / (b[0] - a[0]));
        break;
      }
    }
    water.style.setProperty('--w', (lvl * 100).toFixed(2) + '%');
    markEls.forEach(function (li, i) { li.classList.toggle('sub', LV[i] + 0.015 < lvl); });
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; waterLevel(); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  waterLevel();

  /* ----- Prawy bok: żuraw podnosi kontener z narzędziami czytanej sekcji ----- */
  var rig = document.getElementById('rig');
  var box = document.getElementById('box');
  var manifest = document.getElementById('manifest');
  var src = {};
  document.querySelectorAll('#cargo-src [data-cargo-id]').forEach(function (d) { src[d.dataset.cargoId] = d; });
  var MAN = {
    adtran: { pl: ['Adtran, Gdynia', '09.2023 – obecnie'], en: ['Adtran, Gdynia', '09.2023 – now'] },
    intel:  { pl: ['Intel, Gdańsk', '04.2018 – 08.2023'], en: ['Intel, Gdańsk', '04.2018 – 08.2023'] },
    skills: { pl: ['Umiejętności', 'Najedź na umiejętność, by wskazać narzędzia.'], en: ['Skills', 'Hover a skill to mark its tools.'] },
    '':     { pl: ['Hak wolny', 'Przy sekcjach pracy i umiejętności żuraw podaje kontener z narzędziami.'], en: ['Hook free', 'At the work and skills sections the crane brings a container of tools.'] }
  };
  var cargo = null, seq = 0;

  function writeManifest() {
    var m = MAN[cargo || ''][lang];
    manifest.textContent = m[0];
    var s = document.createElement('small'); s.textContent = m[1];
    manifest.appendChild(s);
  }
  function fill(id) {
    box.className = 'box';
    box.innerHTML = '';
    if (id && src[id]) {
      box.className = 'box ' + src[id].className;
      box.innerHTML = src[id].innerHTML;
    }
    rig.toggleAttribute('data-empty', !id);
  }
  function load(id) {
    if (id === cargo) return;
    var wasDown = rig.dataset.state === 'down';
    cargo = id; seq++;
    var my = seq;
    writeManifest();
    if (reduced.matches) {
      fill(id);
      rig.dataset.state = id ? 'down' : 'up';
      return;
    }
    rig.dataset.state = 'up';
    setTimeout(function () {
      if (my !== seq) return;
      fill(id);
      if (id) requestAnimationFrame(function () { if (my === seq) rig.dataset.state = 'down'; });
    }, wasDown ? 820 : 0);
  }

  var spies = document.querySelectorAll('[data-spy]');
  var links = {};
  document.querySelectorAll('[data-nav]').forEach(function (a) { links[a.dataset.nav] = a; });
  function activate(el) {
    Object.keys(links).forEach(function (k) {
      var on = k === el.dataset.ch;
      links[k].classList.toggle('on', on);
      if (on) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current');
    });
    load(el.dataset.cargo || '');
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) activate(e.target); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    spies.forEach(function (s) { io.observe(s); });
  }

  /* Najechanie na umiejętność: w kontenerze zostają wyraźne tylko jej narzędzia. */
  function mark(tech) {
    var set = tech ? tech.split(' ') : null;
    box.classList.toggle('focus', !!set);
    box.querySelectorAll('li[data-t]').forEach(function (li) {
      li.classList.toggle('hit', !!set && set.indexOf(li.dataset.t) !== -1);
    });
  }
  document.querySelectorAll('.sk li[data-tech]').forEach(function (li) {
    li.addEventListener('mouseenter', function () { if (cargo === 'skills') mark(li.dataset.tech); });
    li.addEventListener('mouseleave', function () { mark(null); });
  });

  cargo = undefined;
  fill('');
  setLang(root.classList.contains('l-pl') ? 'pl' : 'en');
  load('');
})();
