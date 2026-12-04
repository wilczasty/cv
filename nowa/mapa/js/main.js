(function () {
  var root = document.documentElement;
  var lang = 'en';

  /* ===================== Język ===================== */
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
    render();
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ===================== Geometria mapy =====================
     Te same stałe co w skrypcie, który wygenerował zatoka.svg:
     rzut równokątny, x = (lon - 18.32) * cos(54.575°) * K, y = (54.85 - lat) * K, K = 1000 / 0.55. */
  var LON0 = 18.32, LAT1 = 54.85, K = 1000 / 0.55, C = Math.cos(54.575 * Math.PI / 180);
  var W = 748.26, H = 1000;
  var M_PER_UNIT = 0.55 / 1000 * 111320;
  function toU(lon, lat) { return [(lon - LON0) * C * K, (LAT1 - lat) * K]; }
  function lonOf(x) { return LON0 + x / (C * K); }
  function latOf(y) { return LAT1 - y / K; }

  // Punkty trasy (przybliżone do dzielnicy) w kolejności chronologicznej.
  var WP = [
    { lon: 18.612, lat: 54.371, a: 'start', dx: 14, dy: 18,
      n: { pl: 'Politechnika Gdańska', en: 'Gdańsk Tech' }, s: { pl: 'Wrzeszcz, 2014 – 2019', en: 'Wrzeszcz, 2014 – 2019' } },
    { lon: 18.478, lat: 54.424, a: 'end', dx: -12, dy: -24,
      n: { pl: 'Intel', en: 'Intel' }, s: { pl: 'Osowa, 2018 – 2023', en: 'Osowa, 2018 – 2023' } },
    { lon: 18.577, lat: 54.400, a: 'start', dx: 15, dy: 3,
      n: { pl: 'WSB Gdańsk', en: 'WSB University' }, s: { pl: 'Oliwa, 2019 – 2021', en: 'Oliwa, 2019 – 2021' } },
    { lon: 18.535, lat: 54.519, a: 'start', dx: 14, dy: -4,
      n: { pl: 'Adtran', en: 'Adtran' }, s: { pl: 'Gdynia, od 2023', en: 'Gdynia, since 2023' } }
  ];
  WP.forEach(function (w) { w.u = toU(w.lon, w.lat); });

  var WATERS = [
    { lon: 18.80, lat: 54.49, small: [18.70, 54.455], size: 23, t: { pl: 'Zatoka Gdańska', en: 'Gulf of Gdańsk' } },
    { lon: 18.555, lat: 54.665, size: 17, t: { pl: 'Zatoka Pucka', en: 'Bay of Puck' } },
    { lon: 18.60, lat: 54.818, size: 19, t: { pl: 'Morze Bałtyckie', en: 'Baltic Sea' } }
  ];
  var TOWNS = [
    { lon: 18.653, lat: 54.348, t: 'GDAŃSK', a: 'start', dx: 7, dy: 15, dot: true },
    { lon: 18.475, lat: 54.505, t: 'GDYNIA', a: 'middle', dx: 0, dy: 0 },
    { lon: 18.408, lat: 54.723, t: 'PUCK', a: 'end', dx: -7, dy: 4, dot: true },
    { lon: 18.800, lat: 54.607, t: 'HEL', a: 'end', dx: -8, dy: 4, dot: true },
    { lon: 18.705, lat: 54.672, t: { pl: 'PÓŁWYSEP HELSKI', en: 'HEL PENINSULA' }, a: 'middle', dx: 0, dy: -12, rot: 38.5, small: true }
  ];

  /* ===================== Widoki ===================== */
  function boxOfGeo(lon0, lat0, lon1, lat1) {
    var a = toU(lon0, lat1), b = toU(lon1, lat0);
    return [a[0], a[1], b[0], b[1]];
  }
  function boxForWp(i) {
    var pts = [WP[i].u];
    if (i > 0) pts.push(WP[i - 1].u);
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    var pad = 55, minH = 190;
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    var w = Math.max(x1 - x0 + pad * 2, 0), h = Math.max(y1 - y0 + pad * 2, minH);
    return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
  }
  var BOX_ALL = boxOfGeo(18.34, 54.31, 19.02, 54.845);
  var BOX_MOBILE = boxOfGeo(18.38, 54.30, 18.83, 54.62);

  /* ===================== Stan i elementy ===================== */
  var chart = document.getElementById('chart');
  var base = document.getElementById('base');
  var over = document.getElementById('over');
  var isos = {};
  base.querySelectorAll('.iso').forEach(function (u) { isos[u.getAttribute('class').split(' ')[1]] = u; });
  var shore = base.querySelector('.shore');
  var desk = window.matchMedia('(min-width: 1024px)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  var L = { cw: 0, ch: 0, m: 30, mw: 0, mh: 0, a: 1 };
  var state = null;            // { cx, cy, h, p }
  var target = { key: 'all', p: 3 };
  var anim = null;

  function layout() {
    L.cw = chart.clientWidth; L.ch = chart.clientHeight;
    L.m = L.cw < 500 ? 26 : 32;
    L.mw = Math.max(10, L.cw - 2 * L.m); L.mh = Math.max(10, L.ch - 2 * L.m);
    L.a = L.mw / L.mh;
    base.style.left = L.m + 'px'; base.style.top = L.m + 'px';
    base.style.width = L.mw + 'px'; base.style.height = L.mh + 'px';
  }

  function fit(box) {
    var a = L.a;
    var h = Math.max(box[3] - box[1], (box[2] - box[0]) / a);
    h = Math.min(h, H, W / a);
    var w = h * a;
    var cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
    cx = Math.min(Math.max(cx, w / 2), W - w / 2);
    cy = Math.min(Math.max(cy, h / 2), H - h / 2);
    return { cx: cx, cy: cy, h: h };
  }
  function targetState() {
    var box = !desk.matches ? BOX_MOBILE : (target.key === 'all' ? BOX_ALL : boxForWp(+target.key));
    var v = fit(box); v.p = desk.matches ? target.p : 3;
    return v;
  }

  function go(key, p) {
    if (target.key === key && target.p === p && state) return;
    target = { key: key, p: p };
    var to = targetState();
    if (!state || still.matches || !desk.matches) { state = to; anim = null; render(); return; }
    var from = { cx: state.cx, cy: state.cy, h: state.h, p: state.p };
    var t0 = performance.now(), dur = 1100;
    var mine = anim = {};
    function step(now) {
      if (anim !== mine) return;
      var t = Math.min(1, (now - t0) / dur);
      var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      // przybliżenie interpolujemy logarytmicznie, żeby zoom był równy
      state = {
        cx: from.cx + (to.cx - from.cx) * e,
        cy: from.cy + (to.cy - from.cy) * e,
        h: Math.exp(Math.log(from.h) + (Math.log(to.h) - Math.log(from.h)) * e),
        p: from.p + (to.p - from.p) * e
      };
      render();
      if (t < 1) requestAnimationFrame(step); else anim = null;
    }
    requestAnimationFrame(step);
  }

  /* ===================== Rysowanie ===================== */
  function f1(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function T(o) { return typeof o === 'string' ? o : o[lang]; }
  function dm(v, hemi) {
    var d = Math.floor(v + 1e-9), mm = Math.round((v - d) * 60 * 2) / 2;
    if (mm >= 60) { d += 1; mm -= 60; }
    var s = d + '°' + (mm % 1 ? Math.floor(mm) + '′30″' : mm + '′');
    return hemi ? s + hemi : s;
  }
  function pick(list, need) { for (var i = 0; i < list.length; i++) if (list[i] >= need) return list[i]; return list[list.length - 1]; }

  function render() {
    if (!state || !L.mw) return;
    var h = state.h, w = h * L.a;
    var vx = state.cx - w / 2, vy = state.cy - h / 2;
    var s = L.mh / h;                       // px na jednostkę mapy
    var m = L.m, mw = L.mw, mh = L.mh;
    base.setAttribute('viewBox', [vx, vy, w, h].map(f1).join(' '));

    // izobaty: obrys brzegu o rosnącej szerokości (linia = różnica dwóch szerokości)
    var lw = 0.9 / s, D = { 1: 9, 2: 22, 3: 44 };
    [1, 2, 3].forEach(function (k) {
      isos['iso' + k + 'o'].setAttribute('stroke-width', 2 * D[k] + lw);
      isos['iso' + k + 'i'].setAttribute('stroke-width', 2 * D[k] - lw);
    });
    isos.iso3o.setAttribute('stroke-dasharray', (4 / s) + ' ' + (3 / s));
    shore.setAttribute('stroke-width', 1.1 / s);

    function P(u) { return [m + (u[0] - vx) * s, m + (u[1] - vy) * s]; }
    function inMap(p, pad) { return p[0] > m - pad && p[0] < m + mw + pad && p[1] > m - pad && p[1] < m + mh + pad; }
    var o = [];
    o.push('<defs><clipPath id="mc"><rect x="' + m + '" y="' + m + '" width="' + mw + '" height="' + mh + '"/></clipPath></defs>');

    // --- siatka i ramka z podziałką ---
    var lonA = lonOf(vx), lonB = lonOf(vx + w), latA = latOf(vy), latB = latOf(vy + h);
    var pxMinLat = mh / ((latA - latB) * 60), pxMinLon = mw / ((lonB - lonA) * 60);
    var steps = [0.5, 1, 2, 5, 10, 15, 30];
    var bLat = pick(steps, 7 / pxMinLat), bLon = pick(steps, 7 / pxMinLon);
    var gLat = pick(steps.slice(1), 64 / pxMinLat), gLon = pick(steps.slice(1), 78 / pxMinLon);
    var g = [], band = [], ticks = [];
    var bw = 7;
    // południki
    for (var mi = Math.floor(lonA * 60 / bLon) * bLon; mi <= lonB * 60 + bLon; mi += bLon) {
      var x0 = m + (toU(mi / 60, 54.5)[0] - vx) * s, x1 = m + (toU((mi + bLon) / 60, 54.5)[0] - vx) * s;
      var ax = Math.max(x0, m), bx = Math.min(x1, m + mw);
      if (bx > ax && Math.round(mi / bLon) % 2 === 0) {
        band.push('<rect class="o-band-b" x="' + f1(ax) + '" y="' + (m - bw) + '" width="' + f1(bx - ax) + '" height="' + bw + '"/>');
        band.push('<rect class="o-band-b" x="' + f1(ax) + '" y="' + (m + mh) + '" width="' + f1(bx - ax) + '" height="' + bw + '"/>');
      }
    }
    for (var gi = Math.ceil(lonA * 60 / gLon) * gLon; gi <= lonB * 60; gi += gLon) {
      var gx = m + (toU(gi / 60, 54.5)[0] - vx) * s;
      if (gx < m + 14 || gx > m + mw - 14) continue;
      g.push('M' + f1(gx) + ' ' + m + 'V' + (m + mh));
      ticks.push('<text class="o-tick" text-anchor="middle" x="' + f1(gx) + '" y="' + (m - bw - 5) + '">' + dm(gi / 60) + 'E</text>');
      ticks.push('<text class="o-tick" text-anchor="middle" x="' + f1(gx) + '" y="' + (m + mh + bw + 13) + '">' + dm(gi / 60) + 'E</text>');
    }
    // równoleżniki
    for (var mj = Math.floor(latB * 60 / bLat) * bLat; mj <= latA * 60 + bLat; mj += bLat) {
      var y0 = m + (toU(18.5, mj / 60)[1] - vy) * s, y1 = m + (toU(18.5, (mj + bLat) / 60)[1] - vy) * s;
      var ay = Math.max(y1, m), by = Math.min(y0, m + mh);
      if (by > ay && Math.round(mj / bLat) % 2 === 0) {
        band.push('<rect class="o-band-b" x="' + (m - bw) + '" y="' + f1(ay) + '" width="' + bw + '" height="' + f1(by - ay) + '"/>');
        band.push('<rect class="o-band-b" x="' + (m + mw) + '" y="' + f1(ay) + '" width="' + bw + '" height="' + f1(by - ay) + '"/>');
      }
    }
    for (var gj = Math.ceil(latB * 60 / gLat) * gLat; gj <= latA * 60; gj += gLat) {
      var gy = m + (toU(18.5, gj / 60)[1] - vy) * s;
      if (gy < m + 24 || gy > m + mh - 24) continue;
      g.push('M' + m + ' ' + f1(gy) + 'H' + (m + mw));
      var lx = m - bw - 5, rx = m + mw + bw + 5;
      ticks.push('<text class="o-tick" text-anchor="middle" transform="translate(' + lx + ' ' + f1(gy) + ') rotate(-90)">' + dm(gj / 60) + 'N</text>');
      ticks.push('<text class="o-tick" text-anchor="middle" transform="translate(' + rx + ' ' + f1(gy) + ') rotate(90)">' + dm(gj / 60) + 'N</text>');
    }

    o.push('<g clip-path="url(#mc)">');
    o.push('<path class="o-grat" d="' + g.join('') + '"/>');

    // --- nazwy wód i miejscowości ---
    WATERS.forEach(function (wt) {
      var p = P(toU(wt.small && L.cw < 500 ? wt.small[0] : wt.lon, wt.small && L.cw < 500 ? wt.small[1] : wt.lat)); if (!inMap(p, 80)) return;
      o.push('<text class="o-water o-halo-sea" text-anchor="middle" x="' + f1(p[0]) + '" y="' + f1(p[1]) + '" font-size="' + (L.cw < 500 ? wt.size * .8 : wt.size) + '">' + esc(T(wt.t)) + '</text>');
    });
    TOWNS.forEach(function (tw) {
      var p = P(toU(tw.lon, tw.lat)); if (!inMap(p, 60)) return;
      if (tw.dot) o.push('<circle class="o-town" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="2.6"/>');
      var tr = tw.rot ? ' transform="rotate(' + tw.rot + ' ' + f1(p[0]) + ' ' + f1(p[1]) + ')"' : '';
      o.push('<text class="o-landname o-halo"' + tr + (tw.small ? ' font-size="10"' : '') + ' text-anchor="' + tw.a + '" x="' + f1(p[0] + tw.dx) + '" y="' + f1(p[1] + tw.dy) + '">' + esc(T(tw.t)) + '</text>');
    });

    // --- trasa ---
    var pr = Math.max(0, Math.min(3, state.p));
    var pts = WP.map(function (wp) { return P(wp.u); });
    var R = 10, route = '', head = '';
    for (var k = 0; k < 3; k++) {
      var f = Math.max(0, Math.min(1, pr - k));
      if (f <= 0) break;
      var A = pts[k], B = pts[k + 1];
      var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
      var ux = dx / len, uy = dy / len;
      var sx = A[0] + ux * (R + 2), sy = A[1] + uy * (R + 2);
      var full = len - 2 * (R + 2);
      if (full <= 0) continue;
      var ex = sx + ux * full * f, ey = sy + uy * full * f;
      route += 'M' + f1(sx) + ' ' + f1(sy) + 'L' + f1(ex) + ' ' + f1(ey);
      if (f < 0.985) {
        head = '<path class="o-head" d="M' + f1(ex + ux * 6) + ' ' + f1(ey + uy * 6) + 'L' + f1(ex - ux * 5 - uy * 4.5) + ' ' + f1(ey - uy * 5 + ux * 4.5) + 'L' + f1(ex - ux * 5 + uy * 4.5) + ' ' + f1(ey - uy * 5 - ux * 4.5) + 'Z"/>';
      }
    }
    if (route) o.push('<path class="o-route" d="' + route + '"/>' + head);

    var cur = target.key === 'all' ? -1 : +target.key;
    WP.forEach(function (wp, i) {
      var p = pts[i]; if (!inMap(p, 200)) return;
      var on = i <= pr + 0.02;
      if (i === cur && desk.matches) o.push('<circle class="o-pt-ring" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (R + 5) + '"/>');
      o.push('<circle class="' + (on ? 'o-pt' : 'o-pt-off') + '" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + R + '"/>');
      o.push('<text text-anchor="middle" x="' + f1(p[0]) + '" y="' + f1(p[1] + 4.4) + '" font-size="13" font-weight="700" fill="' + (on ? '#fff' : '#a3176c') + '">' + (i + 1) + '</text>');
      if (!on) return;
      var lx = p[0] + wp.dx, ly = p[1] + wp.dy, an = wp.a;
      var est = Math.max(wp.n[lang].length * 7.6, wp.s[lang].length * 6.2) * (L.cw < 500 ? 0.87 : 1);
      if (an === 'end' && lx - est < m + 6) { an = 'start'; lx = p[0] + Math.abs(wp.dx); }
      else if (an === 'start' && lx + est > m + mw - 6) { an = 'end'; lx = p[0] - Math.abs(wp.dx); }
      o.push('<text class="o-lbl o-halo" text-anchor="' + an + '" x="' + f1(lx) + '" y="' + f1(ly) + '">' + esc(wp.n[lang]) + '</text>');
      o.push('<text class="o-lbl2 o-halo" text-anchor="' + an + '" x="' + f1(lx) + '" y="' + f1(ly + 15) + '">' + esc(wp.s[lang]) + '</text>');
    });

    // --- róża kompasowa ---
    var small = L.cw < 500;
    var Rr = small ? 26 : 54, rcx = small ? m + Rr + 16 : m + mw - Rr - 26, rcy = m + Rr + (small ? 22 : 34);
    var rose = '<g transform="translate(' + f1(rcx) + ' ' + f1(rcy) + ')">';
    rose += '<circle class="o-rose-ring" r="' + Rr + '"/><circle class="o-rose-ring" r="' + (Rr - 6) + '"/>';
    var tk = '';
    for (var deg = 0; deg < 360; deg += 5) {
      var rad = deg * Math.PI / 180, l0 = Rr - (deg % 30 === 0 ? 6 : deg % 10 === 0 ? 4 : 2.2);
      tk += 'M' + f1(Math.sin(rad) * l0) + ' ' + f1(-Math.cos(rad) * l0) + 'L' + f1(Math.sin(rad) * Rr) + ' ' + f1(-Math.cos(rad) * Rr);
    }
    rose += '<path class="o-rose-ring" d="' + tk + '"/>';
    function petal(angle, len, wid) {
      var a = angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      function r(x, y) { return f1(x * ca - y * sa) + ' ' + f1(x * sa + y * ca); }
      // ostrze w górę (y ujemne), obrócone o angle
      return '<path class="o-rose-d" d="M' + r(0, 0) + 'L' + r(0, -len) + 'L' + r(wid, -wid) + 'Z"/>' +
             '<path class="o-rose-l" d="M' + r(0, 0) + 'L' + r(0, -len) + 'L' + r(-wid, -wid) + 'Z"/>';
    }
    [45, 135, 225, 315].forEach(function (an) { rose += petal(an, (Rr - 8) * 0.62, Rr * 0.11); });
    [0, 90, 180, 270].forEach(function (an) { rose += petal(an, Rr - 8, Rr * 0.15); });
    rose += '<circle r="2" fill="#fbf9f3" stroke="#4d4a42" stroke-width=".8"/>';
    rose += '<text text-anchor="middle" y="' + (-Rr - 5) + '" font-size="' + (small ? 12 : 15) + '" font-weight="600" fill="#23221e">N</text>';
    rose += '</g>';
    o.push(rose);

    // --- skala (km i mile morskie) ---
    var upp = 1 / s, target_px = small ? 80 : 120;
    var km = pick([0.5, 1, 2, 5, 10, 20], target_px * upp * M_PER_UNIT / 1000 * 0.75);
    var nm = pick([0.25, 0.5, 1, 2, 5, 10], target_px * upp * M_PER_UNIT / 1852 * 0.75);
    var sx0 = m + 16, sy0 = m + mh - 40;
    function bar(y, value, unitM, label) {
      var px = value * unitM / M_PER_UNIT * s, seg = px / 4, out = '';
      for (var q = 0; q < 4; q++) out += '<rect class="' + (q % 2 ? 'o-scale-w' : 'o-scale-b') + '" x="' + f1(sx0 + q * seg) + '" y="' + y + '" width="' + f1(seg) + '" height="4"/>';
      out += '<rect fill="none" stroke="#23221e" stroke-width=".8" x="' + sx0 + '" y="' + y + '" width="' + f1(px) + '" height="4"/>';
      out += '<text class="o-small o-halo-sea" x="' + f1(sx0 + px + 6) + '" y="' + (y + 5) + '">' + String(value).replace('.', lang === 'pl' ? ',' : '.') + ' ' + label + '</text>';
      return out;
    }
    o.push('<rect x="' + (sx0 - 8) + '" y="' + (sy0 - 10) + '" width="' + (target_px + 74) + '" height="38" fill="#fbf9f3" fill-opacity=".82"/>');
    o.push(bar(sy0, km, 1000, 'km'));
    o.push(bar(sy0 + 14, nm, 1852, lang === 'pl' ? 'Mm' : 'NM'));
    o.push('<text class="o-small o-halo-sea" text-anchor="end" x="' + (m + mw - 8) + '" y="' + (m + mh - 8) + '">© OpenStreetMap contributors</text>');
    o.push('</g>');

    // ramka: linia wewnętrzna, pasek podziałki, linia zewnętrzna
    o.push('<rect class="o-frame" x="' + (m - bw) + '" y="' + (m - bw) + '" width="' + (mw + 2 * bw) + '" height="' + (mh + 2 * bw) + '" fill="#fff"/>');
    o.push(band.join(''));
    o.push('<rect class="o-frame" x="' + m + '" y="' + m + '" width="' + mw + '" height="' + mh + '"/>');
    o.push('<rect class="o-frame" x="' + (m - bw) + '" y="' + (m - bw) + '" width="' + (mw + 2 * bw) + '" height="' + (mh + 2 * bw) + '"/>');
    o.push(ticks.join(''));
    over.innerHTML = o.join('');
  }

  /* ===================== Przewijanie: sekcja -> widok mapy ===================== */
  var spies = [].slice.call(document.querySelectorAll('[data-spy]'));
  var links = {};
  document.querySelectorAll('[data-nav]').forEach(function (a) { links[a.dataset.nav] = a; });
  var active = null;
  function spy() {
    var line = window.innerHeight * 0.42, el = spies[0];
    spies.forEach(function (sct) { if (sct.getBoundingClientRect().top < line) el = sct; });
    if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 4) el = spies[spies.length - 1];
    if (el === active) return;
    active = el;
    Object.keys(links).forEach(function (k) {
      links[k].classList.toggle('on', k === el.dataset.spy);
      if (k === el.dataset.spy) links[k].setAttribute('aria-current', 'location'); else links[k].removeAttribute('aria-current');
    });
    spies.forEach(function (sct) { sct.classList.toggle('on', sct === el); });
    var v = el.dataset.view;
    if (v === 'all') go('all', 3); else go(v, +v);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; spy(); });
  }, { passive: true });

  function relayout() {
    layout();
    state = targetState(); anim = null;
    render();
  }
  window.addEventListener('resize', relayout);
  desk.addEventListener('change', relayout);

  layout();
  setLang(root.classList.contains('l-pl') ? 'pl' : 'en');
  spy();
  if (!state) relayout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
})();
