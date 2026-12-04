(function () {
  var root = document.documentElement;
  var lang = 'en';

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
    if (current) highlight(current);
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ----- Indeks narzędzi: wyróżnianie narzędzi z czytanego fragmentu ----- */
  var rail = document.querySelector('.rail');
  var ctx = document.getElementById('rail-ctx');
  var ctxDefault = ctx.innerHTML;
  var items = rail.querySelectorAll('li[data-t]');
  var wide = window.matchMedia('(min-width: 1200px)');
  var current = null;

  function setRail(tech, label) {
    if (!tech || !wide.matches) {
      rail.classList.remove('focus');
      items.forEach(function (li) { li.classList.remove('hit'); });
      ctx.innerHTML = ctxDefault;
      return;
    }
    var set = tech.split(' ');
    rail.classList.add('focus');
    items.forEach(function (li) { li.classList.toggle('hit', set.indexOf(li.dataset.t) !== -1); });
    ctx.innerHTML = (lang === 'pl' ? 'Wyróżnione: ' : 'Highlighted: ') + '<b></b>';
    ctx.querySelector('b').textContent = label;
  }
  function highlight(el) {
    setRail(el.dataset.tech, el.dataset['label' + (lang === 'pl' ? 'Pl' : 'En')] || '');
  }

  /* ----- Spis treści i indeks śledzą przewijanie ----- */
  var links = {};
  document.querySelectorAll('[data-nav]').forEach(function (a) { links[a.dataset.nav] = a; });
  function activate(el) {
    current = el;
    Object.keys(links).forEach(function (k) { links[k].classList.toggle('on', k === el.dataset.ch); });
    highlight(el);
  }
  var spies = document.querySelectorAll('[data-spy]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) activate(e.target); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    spies.forEach(function (s) { io.observe(s); });
  }
  wide.addEventListener('change', function () { if (current) highlight(current); });

  /* ----- Najechanie na umiejętność pokazuje powiązane narzędzia ----- */
  document.querySelectorAll('.sk li[data-tech]').forEach(function (li) {
    li.addEventListener('mouseenter', function () { setRail(li.dataset.tech, li.textContent); });
    li.addEventListener('mouseleave', function () { if (current) highlight(current); });
  });

  setLang(root.classList.contains('l-pl') ? 'pl' : 'en');
})();
