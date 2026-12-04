(function () {
  var root = document.documentElement;
  var page = document.getElementById('page');
  var route = document.getElementById('route');
  var svg = document.getElementById('map-svg');
  var NS = 'http://www.w3.org/2000/svg';
  var LINES = ['ci', 'infra', 'py', 'sec'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var printing = false;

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
    build();
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ----- Geometria mapy ----- */
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(n);
    return n;
  }
  // Łamana z zaokrąglonymi narożnikami (odcinki pionowe i pod 45°).
  function roundedPath(pts, r) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length - 1; i++) {
      var p = pts[i - 1], c = pts[i], n = pts[i + 1];
      var l1 = Math.hypot(p[0] - c[0], p[1] - c[1]), l2 = Math.hypot(n[0] - c[0], n[1] - c[1]);
      var re = Math.min(r, l1 / 2, l2 / 2);
      if (!l1 || !l2) continue;
      var a = [c[0] + (p[0] - c[0]) / l1 * re, c[1] + (p[1] - c[1]) / l1 * re];
      var b = [c[0] + (n[0] - c[0]) / l2 * re, c[1] + (n[1] - c[1]) / l2 * re];
      d += ' L' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' Q' + c[0] + ' ' + c[1] + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
    }
    var z = pts[pts.length - 1];
    return d + ' L' + z[0] + ' ' + z[1];
  }

  var stops = Array.prototype.slice.call(document.querySelectorAll('.stop'));
  var tracks = [];   // {path, len, samples:[[len,y]]}
  var marks = [];    // {node, y}
  var stopYs = [];

  function headY(stop, top) {
    var h = stop.querySelector('h3, h4');
    var r = h.getBoundingClientRect();
    var lh = parseFloat(getComputedStyle(h).lineHeight) || r.height;
    return Math.round(r.top - top + Math.min(lh, r.height) / 2);
  }

  function build() {
    if (!route.offsetParent) return;
    var rr = route.getBoundingClientRect();
    var W = svg.getBoundingClientRect().width;
    var H = route.offsetHeight;
    var small = W < 120;
    var lw = small ? 6 : 10;
    var eduX = small ? 9 : 18;
    var cx = W / 2 + (small ? 6 : 10);
    var pillSp = small ? 9 : 15, spreadSp = small ? 15 : 38;
    var pill = function (i) { return cx + (i - 1.5) * pillSp; };
    var spread = function (i) { return cx + (i - 1.5) * spreadSp; };
    var a = small ? 12 : 19;

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    tracks = []; marks = [];
    stopYs = stops.map(function (s) { return headY(s, rr.top); });

    var hubs = [], edu = [], duties = [];
    stops.forEach(function (s, i) {
      if (s.classList.contains('hub')) hubs.push(stopYs[i]);
      else if (s.classList.contains('station')) edu.push(stopYs[i]);
      else duties.push({ y: stopYs[i], line: s.dataset.line });
    });
    var endY = H - 26;

    var paths = [];
    paths.push({ cls: 'ln-edu', w: lw - 2, pts: [[eduX, edu[0]], [eduX, edu[edu.length - 1]]] });
    LINES.forEach(function (ln, i) {
      var p = pill(i), s = spread(i), ad = Math.abs(s - p), h1 = hubs[0], h2 = hubs[1];
      paths.push({ cls: 'ln-' + ln, w: lw, pts: [
        [p, h1], [p, h1 + a], [s, h1 + a + ad], [s, h2 - a - ad], [p, h2 - a],
        [p, h2 + a], [s, h2 + a + ad], [s, endY]
      ] });
    });

    var gGhost = el('g', {}), gLines = el('g', {}), gSt = el('g', {});
    paths.forEach(function (p) {
      var d = roundedPath(p.pts, small ? 6 : 13);
      el('path', { d: d, class: 'trk ghost', 'stroke-width': p.w }, gGhost);
      var path = el('path', { d: d, class: 'trk ln ' + p.cls, 'stroke-width': p.w }, gLines);
      var len = path.getTotalLength(), samples = [];
      for (var l = 0; l <= len; l += 4) samples.push([l, path.getPointAtLength(l).y]);
      samples.push([len, path.getPointAtLength(len).y]);
      path.style.strokeDasharray = len + ' ' + len;
      path.style.strokeDashoffset = len;
      tracks.push({ path: path, len: len, samples: samples });
    });

    var sw = small ? 3 : 4;
    edu.forEach(function (y) {
      marks.push({ y: y, node: el('circle', { cx: eduX, cy: y, r: small ? 6.5 : 10, 'stroke-width': sw, class: 'st st-edu' }, gSt) });
    });
    hubs.forEach(function (y) {
      var x0 = pill(0) - (small ? 8 : 13), x1 = pill(3) + (small ? 8 : 13), hh = small ? 16 : 26;
      marks.push({ y: y, node: el('rect', { x: x0, y: y - hh / 2, width: x1 - x0, height: hh, rx: hh / 2, 'stroke-width': sw + .5, class: 'st st-ci st-infra st-py st-sec' }, gSt) });
    });
    duties.forEach(function (d) {
      var i = LINES.indexOf(d.line);
      marks.push({ y: d.y, node: el('circle', { cx: spread(i), cy: d.y, r: small ? 5.5 : 8, 'stroke-width': sw, class: 'st st-' + d.line }, gSt) });
    });
    update();
  }

  /* ----- Rysowanie przy przewijaniu ----- */
  function drawnAt(t, Y) {
    var s = t.samples;
    if (Y <= s[0][1]) return 0;
    if (Y >= s[s.length - 1][1]) return t.len;
    var lo = 0, hi = s.length - 1;
    while (lo < hi) { var m = (lo + hi) >> 1; if (s[m][1] < Y) lo = m + 1; else hi = m; }
    return s[lo][0];
  }

  var boards = document.querySelectorAll('.bd');
  var activeIdx = -1;

  function update() {
    var rr = route.getBoundingClientRect();
    var atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    var Y = window.innerHeight * 0.62 - rr.top;
    if (atEnd || reduce.matches || printing) Y = Infinity;
    tracks.forEach(function (t) { t.path.style.strokeDashoffset = t.len - drawnAt(t, Y); });
    marks.forEach(function (m) { m.node.classList.toggle('lit', m.y <= Y + 1); });

    var readY = window.innerHeight * 0.62 - rr.top;
    if (atEnd) readY = Infinity;
    var idx = 0;
    for (var i = 0; i < stopYs.length; i++) if (stopYs[i] <= readY) idx = i;
    if (idx !== activeIdx) setActive(idx);
  }

  function setActive(idx) {
    if (stops[activeIdx]) stops[activeIdx].classList.remove('here');
    activeIdx = idx;
    var s = stops[idx];
    s.classList.add('here');
    boards.forEach(function (b) { b.hidden = b.dataset.for !== s.dataset.board; });
    var tech = (s.dataset.tech || '').split(' ').filter(Boolean);
    var vis = document.querySelector('.bd[data-for="' + s.dataset.board + '"] .tools');
    document.querySelectorAll('.tools').forEach(function (ul) {
      ul.classList.toggle('focus', ul === vis && tech.length > 0);
      ul.querySelectorAll('li').forEach(function (li) { li.classList.toggle('hit', tech.indexOf(li.dataset.t) !== -1); });
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 120); });
  window.addEventListener('beforeprint', function () { printing = true; build(); });
  window.addEventListener('afterprint', function () { printing = false; build(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  window.addEventListener('load', build);

  /* ----- Legenda: wyróżnianie linii ----- */
  var locked = null;
  var lineBtns = document.querySelectorAll('.lines button');
  function hl(line) {
    if (line) page.setAttribute('data-hl', line); else page.removeAttribute('data-hl');
  }
  lineBtns.forEach(function (b) {
    var ln = b.dataset.line;
    b.addEventListener('mouseenter', function () { hl(ln); });
    b.addEventListener('focus', function () { hl(ln); });
    b.addEventListener('mouseleave', function () { hl(locked); });
    b.addEventListener('blur', function () { hl(locked); });
    b.addEventListener('click', function () {
      locked = locked === ln ? null : ln;
      lineBtns.forEach(function (o) { o.setAttribute('aria-pressed', o.dataset.line === locked ? 'true' : 'false'); });
      hl(locked || ln);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && locked) { locked = null; lineBtns.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); }); hl(null); }
  });

  setLang(root.classList.contains('l-pl') ? 'pl' : 'en');
})();
