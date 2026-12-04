(function () {
  var root = document.documentElement;

  /* ----- Język ----- */
  function setLang(l) {
    root.classList.remove('l-pl', 'l-en');
    root.classList.add('l-' + l);
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.setLang === l ? 'true' : 'false');
    });
    document.title = l === 'pl'
      ? 'Adrian Rutkowski · DevOps / Software Engineer — CV'
      : 'Adrian Rutkowski · DevOps / Software Engineer — Resume';
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  setLang(root.classList.contains('l-pl') ? 'pl' : 'en');

  /* ----- Poziom = lata doświadczenia (od 04.2018), XP = postęp do następnego ----- */
  var start = new Date(2018, 3, 1), now = new Date();
  var years = (now - start) / (365.25 * 24 * 3600 * 1000);
  var lv = Math.floor(years);
  document.getElementById('lv').textContent = lv;
  document.getElementById('lv-next').textContent = lv + 1;
  document.getElementById('xp').style.setProperty('--p', Math.round((years - lv) * 100));
  document.getElementById('year').textContent = now.getFullYear();

  /* ----- Gwiazdki w tle ----- */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  ['a', 'b'].forEach(function (k) {
    var s = [], el = document.createElement('div');
    for (var i = 0; i < 28; i++) {
      s.push(Math.round(rnd() * 100) + 'vw ' + Math.round(rnd() * 100) + 'vh 0 ' + (rnd() < .3 ? '#f4c542' : '#94b0c2'));
    }
    el.className = 'stars ' + k;
    el.style.boxShadow = s.join(',');
    document.body.prepend(el);
  });

  /* ----- Kolejność wypełniania pasków ----- */
  document.querySelectorAll('.skills').forEach(function (ul) {
    ul.querySelectorAll('.skill').forEach(function (li, i) { li.style.setProperty('--i', i); });
  });

  /* ----- Wjazd paneli przy przewijaniu ----- */
  var panels = document.querySelectorAll('.panel');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    panels.forEach(function (p) { io.observe(p); });
  } else {
    panels.forEach(function (p) { p.classList.add('in'); });
  }
  requestAnimationFrame(function () { document.querySelector('.hero').classList.add('ready'); });

  /* ----- Easter egg: klik w postać = skok i +1 XP ----- */
  var box = document.querySelector('.avatar-box');
  box.addEventListener('click', function () {
    box.classList.remove('jump'); void box.offsetWidth; box.classList.add('jump');
    var p = document.createElement('span');
    p.className = 'plus'; p.textContent = '+1 XP';
    box.appendChild(p);
    setTimeout(function () { p.remove(); }, 1000);
  });

  /* ----- Druk: rozwiń wszystkie questy ----- */
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details').forEach(function (d) { d.open = true; });
  });
})();
