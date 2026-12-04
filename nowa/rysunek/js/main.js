(function () {
  var root = document.documentElement;
  var lang = root.classList.contains('l-pl') ? 'pl' : 'en';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var wide = window.matchMedia('(min-width: 1200px) and (min-height: 700px)');

  /* ===== Język ===== */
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
    drawTimeline();
    apply(true);
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ===== Widok A: oś czasu (SVG rysowane w rzeczywistej szerokości) ===== */
  var T0 = 2014, T1 = 2027;
  var d = new Date();
  var NOW = Math.min(T1, d.getFullYear() + (d.getMonth() + 0.5) / 12);
  var SEG = [
    { part: 2, row: 0, a: 2018 + 3 / 12, b: 2023 + 8 / 12, href: '#intel',
      name: { pl: 'Intel', en: 'Intel' }, sname: 'Intel',
      dim: { pl: '04.2018 – 08.2023', en: '04.2018 – 08.2023' }, sdim: '2018–23' },
    { part: 1, row: 0, a: 2023 + 8 / 12, b: NOW, href: '#adtran',
      name: { pl: 'Adtran', en: 'Adtran' }, sname: 'Adtran',
      dim: { pl: '09.2023 – obecnie', en: '09.2023 – now' }, sdim: '2023–' },
    { part: 4, row: 1, a: 2014, b: 2019, href: '#edukacja',
      name: { pl: 'Politechnika Gdańska', en: 'Gdańsk University of Technology' }, sname: 'PG',
      dim: { pl: '2014 – 2019', en: '2014 – 2019' }, sdim: '2014–19' },
    { part: 4, row: 1, a: 2019, b: 2021, href: '#edukacja',
      name: { pl: 'WSB Gdańsk', en: 'WSB University' }, sname: 'WSB',
      dim: { pl: '2019 – 2021', en: '2019 – 2021' }, sdim: '2019–21' }
  ];
  var tlBox = document.getElementById('tl');
  var tlLinks = [];

  function el(name, attrs, parent, text) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function drawTimeline() {
    var w = Math.round(tlBox.clientWidth);
    if (!w) return;
    var narrow = w < 520;
    var pad = 6, H = 214;
    var x = function (t) { return pad + (t - T0) / (T1 - T0) * (w - 2 * pad); };
    tlBox.innerHTML = '';
    var svg = el('svg', { width: w, height: H, viewBox: '0 0 ' + w + ' ' + H, 'aria-hidden': 'true', focusable: 'false' }, tlBox);

    var defs = el('defs', {}, svg);
    var p1 = el('pattern', { id: 'h-work', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 5, stroke: '#1c1c1a', 'stroke-width': 1 }, p1);
    var p2 = el('pattern', { id: 'h-edu', width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(-45)' }, defs);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 7, stroke: '#1c1c1a', 'stroke-width': 1 }, p2);
    ['s', 'e'].forEach(function (k) {
      var m = el('marker', { id: 'ar-' + k, viewBox: '0 0 10 6', refX: k === 's' ? 0 : 10, refY: 3, markerWidth: 10, markerHeight: 6, markerUnits: 'userSpaceOnUse', orient: 'auto' }, defs);
      el('path', { d: k === 's' ? 'M0 3 10 0.6v4.8z' : 'M10 3 0 0.6v4.8z', fill: '#1c1c1a' }, m);
    });

    var AX = 186;
    // Wymiar całkowity nad wszystkim
    var xs = x(T0), xe = x(NOW);
    el('line', { x1: xs, y1: 6, x2: xs, y2: AX, 'class': 'thin' }, svg);
    el('line', { x1: xe, y1: 6, x2: xe, y2: AX, 'class': 'thin' }, svg);
    el('line', { x1: xs, y1: 14, x2: xe, y2: 14, 'class': 'ink', 'marker-start': 'url(#ar-s)', 'marker-end': 'url(#ar-e)' }, svg);
    var tot = el('text', { x: (xs + xe) / 2, y: 18, 'text-anchor': 'middle', 'class': 't-dim' }, svg, '2014 – ' + Math.floor(NOW));
    var tb = tot.getBBox();
    svg.insertBefore(el('rect', { x: tb.x - 5, y: 8, width: tb.width + 10, height: 12, fill: '#f8f7f3' }), tot);

    // Oś czasu (linia osiowa) i podziałka
    el('line', { x1: 0, y1: AX, x2: w, y2: AX, 'class': 'axis' }, svg);
    var step = (w - 2 * pad) / (T1 - T0) < 40 ? 2 : 1;
    for (var t = T0; t <= T1; t++) {
      var tx = x(t);
      el('line', { x1: tx, y1: AX - 4, x2: tx, y2: AX + 4, 'class': 'ink' }, svg);
      if ((t - T0) % step === 0) {
        el('text', { x: tx, y: AX + 18, 'text-anchor': t === T0 ? 'start' : (t === T1 ? 'end' : 'middle'), 'class': 't-year' }, svg, narrow ? "'" + String(t).slice(2) : t);
      }
    }

    tlLinks = [];
    var rows = [{ bar: 60, dim: 48, lab: 96 }, { bar: 130, dim: 118, lab: 166 }];
    SEG.forEach(function (s, i) {
      var r = rows[s.row];
      var xa = x(s.a), xb = x(s.b);
      var a = el('a', { href: s.href, 'data-part': s.part, 'aria-label': s.name[lang] }, svg);
      a.setAttribute('tabindex', '0');
      // linie pomocnicze od pręta do linii wymiarowej
      el('line', { x1: xa, y1: r.dim - 6, x2: xa, y2: r.bar, 'class': 'thin' }, a);
      el('line', { x1: xb, y1: r.dim - 6, x2: xb, y2: r.bar, 'class': 'thin' }, a);
      el('line', { x1: xa, y1: r.dim, x2: xb, y2: r.dim, 'class': 'ink', 'marker-start': 'url(#ar-s)', 'marker-end': 'url(#ar-e)' }, a);
      var dt = el('text', { x: (xa + xb) / 2, y: r.dim - 4, 'text-anchor': 'middle', 'class': 't-dim' }, a, s.dim[lang]);
      if (dt.getComputedTextLength() > xb - xa - 4) dt.textContent = s.sdim;
      el('rect', { x: xa, y: r.bar, width: Math.max(2, xb - xa), height: 16, fill: 'url(#' + (s.row ? 'h-edu' : 'h-work') + ')', 'class': 'bar' }, a);
      // Odnośnik w kółku + nazwa
      var g = el('g', { 'class': 'tl-bal' }, a);
      el('circle', { cx: xa + 9, cy: r.lab - 4, r: 8.5 }, g);
      el('text', { x: xa + 9, y: r.lab - 0.5 }, g, s.part);
      var nt = el('text', { x: xa + 22, y: r.lab, 'class': 't-name' }, a, s.name[lang]);
      var next = SEG[i + 1] && SEG[i + 1].row === s.row ? x(SEG[i + 1].a) : w;
      if (xa + 22 + nt.getComputedTextLength() > next - 6) nt.textContent = s.sname;
      // tekst przy prawej krawędzi: przesuń w lewo
      var over = xa + 22 + nt.getComputedTextLength() - w;
      if (over > 0) { nt.setAttribute('x', xa + 22 - over); g.setAttribute('transform', 'translate(' + (-over) + ' 0)'); }
      a._bal = g.querySelector('circle');
      a.addEventListener('mouseenter', function () { setHover(s.part); });
      a.addEventListener('mouseleave', function () { setHover(null); });
      a.addEventListener('focus', function () { setHover(s.part); });
      a.addEventListener('blur', function () { setHover(null); });
      tlLinks.push(a);
    });
  }

  /* ===== Części, lista części, linia odniesienia ===== */
  var parts = {};
  document.querySelectorAll('.part').forEach(function (p) { parts[p.dataset.part] = p; });
  var rowsBom = {};
  document.querySelectorAll('.bom tr[data-part]').forEach(function (tr) {
    rowsBom[tr.dataset.part] = tr;
    tr.addEventListener('mouseenter', function () { setHover(tr.dataset.part); });
    tr.addEventListener('mouseleave', function () { setHover(null); });
    tr.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('focus', function () { setHover(tr.dataset.part); });
      a.addEventListener('blur', function () { setHover(null); });
    });
  });
  Object.keys(parts).forEach(function (k) {
    var b = parts[k].querySelector('.balloon');
    b.addEventListener('mouseenter', function () { setHover(k); });
    b.addEventListener('mouseleave', function () { setHover(null); });
  });

  var bom = document.querySelector('.bom');
  var leader = document.getElementById('leader');
  var path = document.getElementById('leader-path');
  var dot = document.getElementById('leader-dot');
  var zones = {
    col: [document.querySelectorAll('.zones-top span'), document.querySelectorAll('.zones-bottom span')],
    row: [document.querySelectorAll('.zones-left span'), document.querySelectorAll('.zones-right span')]
  };
  var mat = document.querySelector('.mat');
  var matItems = mat.querySelectorAll('[data-t]');
  var ctx = document.getElementById('mat-ctx');
  var ctxDefault = ctx.innerHTML;

  var scrollPart = null, hoverPart = null, techOverride = null, shown = null;

  function setHover(p) { hoverPart = p ? String(p) : null; apply(); }

  function spy() {
    var line = window.innerHeight * 0.42, found = null;
    Object.keys(parts).forEach(function (k) {
      if (parts[k].getBoundingClientRect().top <= line) found = k;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) found = '5';
    return found;
  }

  function visible(r, m) {
    return r.width > 0 && r.top >= m && r.bottom <= window.innerHeight - m;
  }

  function setMaterials(tech, label) {
    if (!tech) {
      mat.classList.remove('focus');
      matItems.forEach(function (i) { i.classList.remove('hit'); });
      ctx.innerHTML = ctxDefault;
      return;
    }
    var set = tech.split(' ');
    mat.classList.add('focus');
    matItems.forEach(function (i) { i.classList.toggle('hit', set.indexOf(i.dataset.t) !== -1); });
    ctx.innerHTML = (lang === 'pl' ? 'Użyte w: ' : 'Used in: ') + '<b></b>';
    ctx.querySelector('b').textContent = label;
  }

  function apply(force) {
    var p = hoverPart || scrollPart;
    Object.keys(parts).forEach(function (k) { parts[k].classList.toggle('on', k === p); });
    Object.keys(rowsBom).forEach(function (k) { rowsBom[k].classList.toggle('on', k === (p || '1')); });
    tlLinks.forEach(function (a) { a.classList.toggle('on', a.dataset.part === (p || '1')); });

    // materiały
    if (techOverride) setMaterials(techOverride.tech, techOverride.label);
    else if (p && parts[p].dataset.tech) {
      var h = parts[p].querySelector('h2').cloneNode(true);
      var role = h.querySelector('.role'); if (role) role.remove();
      setMaterials(parts[p].dataset.tech, h.textContent.trim());
    } else setMaterials(null);

    drawLeader(p || '1', force);
  }

  function drawLeader(p, force) {
    zones.col.concat(zones.row).forEach(function (list) { list.forEach(function (s) { s.classList.remove('on'); }); });
    if (!wide.matches) { path.setAttribute('d', ''); return; }
    var m = parseFloat(getComputedStyle(root).getPropertyValue('--m')) || 34;
    var target = null;
    var b = parts[p].querySelector('.balloon'), tl = null;
    for (var i = 0; i < tlLinks.length; i++) {
      if (tlLinks[i].dataset.part === p && visible(tlLinks[i]._bal.getBoundingClientRect(), m)) { tl = tlLinks[i]._bal; break; }
    }
    var sv = visible(b.getBoundingClientRect(), m) ? b : null;
    target = sv || tl;
    if (!target) { path.setAttribute('d', ''); dot.setAttribute('cx', -10); shown = null; return; }
    var tr = rowsBom[p].getBoundingClientRect(), tb = bom.getBoundingClientRect();
    var br = target.getBoundingClientRect();
    var x1 = tb.right, y1 = tr.top + tr.height / 2, x2 = x1 + 16;
    var cx = br.left + br.width / 2, cy = br.top + br.height / 2, r = br.width / 2 + 1;
    var dx = cx - x2, dy = cy - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ex = cx - dx / len * r, ey = cy - dy / len * r;
    path.setAttribute('d', 'M' + x1 + ' ' + y1 + 'H' + x2 + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1));
    dot.setAttribute('cx', x1); dot.setAttribute('cy', y1);

    var key = p + (target === b ? 's' : 't');
    if (key !== shown || force) {
      shown = key;
      leader.classList.add('draw');
      void path.getBoundingClientRect();
      leader.classList.remove('draw');
    }
    // strefa arkusza, w której leży odnośnik
    var W = window.innerWidth, Hh = window.innerHeight;
    var col = Math.max(0, Math.min(7, Math.floor((cx - m) / ((W - 2 * m) / 8))));
    var row = Math.max(0, Math.min(7, Math.floor((cy - m) / ((Hh - 2 * m) / 8))));
    zones.col.forEach(function (l) { l[col].classList.add('on'); });
    zones.row.forEach(function (l) { l[row].classList.add('on'); });
  }

  // Umiejętności: najechanie na pozycję wyróżnia materiały
  document.querySelectorAll('.sk li[data-tech]').forEach(function (li) {
    li.addEventListener('mouseenter', function () { techOverride = { tech: li.dataset.tech, label: li.textContent }; apply(); });
    li.addEventListener('mouseleave', function () { techOverride = null; apply(); });
  });

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var s = spy();
      if (s !== scrollPart) { scrollPart = s; apply(); }
      else drawLeader(hoverPart || scrollPart || '1');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  var tbEl = document.querySelector('.titleblock');
  function onResize() {
    root.style.setProperty('--tbh', tbEl.offsetHeight + 'px');
    drawTimeline();
    apply(true);
  }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(onResize, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);

  scrollPart = spy();
  setLang(lang);
  onResize();
})();
