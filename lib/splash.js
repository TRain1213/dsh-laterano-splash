/* ============================================================================
 * dsh-masses-startup — Splash Runtime (Zero Dependencies)
 * Decoupled 16s organic choreography + lively birds + swaying orbit wheel
 * + Auto Theme (follow DSH) + BGM (00:01 -> 00:17 pause) + Graceful Exit
 * ========================================================================== */
;(function () {
  'use strict'
  if (window.__DSH_MASSES_SKIP__ === true) return

  var ROUTE_BASE = window.__DSH_MASSES_ROUTE__ || '/dsh-masses-startup'
  var BGM_URL = window.__DSH_MASSES_BGM_URL__ || (ROUTE_BASE + '/asset/bgm.mp3')

  var DEFAULTS = {
    enabled: true,
    mode: 'session',
    theme: 'auto',
    blueprintGrid: false,
    exitStyle: 'wipe',
    showLoader: true,
    allowSkip: true,
    music: true,
    musicVolume: 0.72
  }

  /* ── Theme Detection (Follow DSH Software Theme) ─────────────────────── */
  function parseRgbLuminance(str) {
    if (!str || typeof str !== 'string') return null
    var m = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?/)
    if (!m) return null
    if (m[4] !== undefined && Number(m[4]) === 0) return null
    var r = Number(m[1]) / 255
    var g = Number(m[2]) / 255
    var b = Number(m[3]) / 255
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }

  function detectHostTheme() {
    try {
      var html = document.documentElement
      var body = document.body
      var attrs = [
        html && html.getAttribute('data-theme'),
        html && html.getAttribute('data-color-mode'),
        html && html.getAttribute('data-color-scheme'),
        body && body.getAttribute('data-theme'),
        body && body.getAttribute('data-color-mode')
      ]
      for (var i = 0; i < attrs.length; i++) {
        var a = String(attrs[i] || '').toLowerCase()
        if (a.indexOf('dark') !== -1) return 'dark'
        if (a.indexOf('light') !== -1) return 'light'
      }
      if (html && html.classList) {
        if (html.classList.contains('dark') || html.classList.contains('theme-dark')) return 'dark'
        if (html.classList.contains('light') || html.classList.contains('theme-light')) return 'light'
      }
      if (body && body.classList) {
        if (body.classList.contains('dark') || body.classList.contains('theme-dark')) return 'dark'
        if (body.classList.contains('light') || body.classList.contains('theme-light')) return 'light'
      }
      /* Inspect DSH's own CSS variable or body background luminance */
      if (window.getComputedStyle && html) {
        var cs = window.getComputedStyle(html)
        var dswBg = cs.getPropertyValue('--dsw-alias-bg-layer-1') || cs.getPropertyValue('--dsw-alias-bg-base')
        var lum = parseRgbLuminance(dswBg)
        if (lum === null && body) {
          lum = parseRgbLuminance(window.getComputedStyle(body).backgroundColor)
        }
        if (lum !== null) return lum < 0.45 ? 'dark' : 'light'
      }
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark'
      }
    } catch (e) { /* fallback light */ }
    return 'light'
  }

  function resolveTheme(pref) {
    if (pref === 'dark' || pref === 'light') return pref
    return detectHostTheme()
  }

  /* ── SketchEngine (Procedural Hand-Drawn Primitives) ─────────────────── */
  var TAU = Math.PI * 2
  function f(n) { return n.toFixed(1) }

  function rng(seed) {
    var a = seed >>> 0
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0
      var t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  function curve(pts, closed) {
    var n = pts.length
    function at(i) { return closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))] }
    var d = ''
    for (var i = 0; i < (closed ? n : n - 1); i++) {
      var p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2)
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
           f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' +
           f(p2[0]) + ' ' + f(p2[1])
    }
    return d
  }

  function path(pts, closed) {
    return 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]) + curve(pts, closed) + (closed ? 'Z' : '')
  }

  function wobble(r) {
    var a = r() * TAU, b = r() * TAU, k = 1 + Math.floor(r() * 2), m = 3 + Math.floor(r() * 3)
    return function (t) { return Math.sin(t * k + a) * 0.65 + Math.sin(t * m + b) * 0.35 }
  }

  function arcPts(cx, cy, rad, a0, a1, r, amp, sy) {
    amp = amp == null ? 1.6 : amp
    sy = sy == null ? 1 : sy
    var w = wobble(r)
    var n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * rad / 26))
    var out = []
    for (var i = 0; i <= n; i++) {
      var a = a0 + (a1 - a0) * (i / n)
      var rr = rad + w(a) * amp
      out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * sy])
    }
    return out
  }

  function ring(cx, cy, rad, r, amp, sy) {
    var a0 = r() * TAU
    return path(arcPts(cx, cy, rad, a0, a0 + TAU + 0.1 + r() * 0.28, r, amp, sy))
  }

  function arc(cx, cy, rad, a0, a1, r, amp, sy) {
    return path(arcPts(cx, cy, rad, a0, a1, r, amp == null ? 1.2 : amp, sy))
  }

  function rule(x1, y1, x2, y2, r, over, bow) {
    over = over == null ? 10 : over
    bow = bow == null ? 2.2 : bow
    var dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1
    var ux = dx / l, uy = dy / l
    var o1 = over * (0.3 + r()), o2 = over * (0.3 + r()), b = (r() - 0.5) * 2 * bow
    return 'M' + f(x1 - ux * o1) + ' ' + f(y1 - uy * o1) +
           'Q' + f((x1 + x2) / 2 - uy * b) + ' ' + f((y1 + y2) / 2 + ux * b) +
           ' ' + f(x2 + ux * o2) + ' ' + f(y2 + uy * o2)
  }

  function brush(pts, w, bias) {
    bias = bias == null ? 0.5 : bias
    var n = pts.length, L = [], Rt = []
    for (var i = 0; i < n; i++) {
      var p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]
      var nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1
      nx /= l; ny /= l
      var t = i / (n - 1)
      var k = Math.pow(Math.sin(Math.PI * Math.pow(t, bias * 2)), 0.75)
      var hw = w * Math.max(0.03, k) / 2
      L.push([p[0] + nx * hw, p[1] + ny * hw])
      Rt.push([p[0] - nx * hw, p[1] - ny * hw])
    }
    Rt.reverse()
    return 'M' + f(L[0][0]) + ' ' + f(L[0][1]) + curve(L) + 'L' + f(Rt[0][0]) + ' ' + f(Rt[0][1]) + curve(Rt) + 'Z'
  }

  function sweepPts(x1, y1, x2, y2, amp, n) {
    n = n || 14
    var nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1, out = []
    for (var i = 0; i <= n; i++) {
      var t = i / n, s = Math.sin(t * Math.PI * 1.6) * amp
      out.push([x1 + (x2 - x1) * t + (nx / l) * s, y1 + (y2 - y1) * t + (ny / l) * s])
    }
    return out
  }

  function blade(cx, cy, len, w, ang, r) {
    var ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, s = (r() - 0.3) * 0.5
    var a = [cx - ux * len / 2, cy - uy * len / 2]
    var b = [cx + ux * len / 2, cy + uy * len / 2]
    return 'M' + f(a[0]) + ' ' + f(a[1]) +
      'Q' + f(cx + ux * len * s + nx * w) + ' ' + f(cy + uy * len * s + ny * w) + ' ' + f(b[0]) + ' ' + f(b[1]) +
      'Q' + f(cx + ux * len * s * 0.6 - nx * w * 0.2) + ' ' + f(cy + uy * len * s * 0.6 - ny * w * 0.2) + ' ' + f(a[0]) + ' ' + f(a[1]) + 'Z'
  }

  function ticks(cx, cy, rad, n, r) {
    var d = ''
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU
      var len = i % 8 === 0 ? 15 : (i % 2 === 0 ? 8 : 4)
      var r0 = rad - 2, r1 = rad + len + (r() - 0.5) * 2
      d += 'M' + f(cx + Math.cos(a) * r0) + ' ' + f(cy + Math.sin(a) * r0) +
           'L' + f(cx + Math.cos(a) * r1) + ' ' + f(cy + Math.sin(a) * r1)
    }
    return d
  }

  function brokenAxis(x1, y1, x2, y2, r, segs) {
    segs = segs || 5
    var d = ''
    for (var i = 0; i < segs; i++) {
      var t0 = i / segs + r() * 0.04, t1 = (i + 0.72) / segs
      d += 'M' + f(x1 + (x2 - x1) * t0) + ' ' + f(y1 + (y2 - y1) * t0) +
           'L' + f(x1 + (x2 - x1) * t1) + ' ' + f(y1 + (y2 - y1) * t1)
    }
    return d
  }

  function hexPts(cx, cy, s, r) {
    var out = []
    for (var k = 0; k < 6; k++) {
      var a = (k / 6) * TAU - Math.PI / 2
      out.push([cx + Math.cos(a) * s + (r() - 0.5) * 1.1, cy + Math.sin(a) * s + (r() - 0.5) * 1.1])
    }
    return out
  }
  function poly(pts) { return 'M' + pts.map(function (p) { return f(p[0]) + ' ' + f(p[1]) }).join('L') + 'Z' }
  function sparkle(x, y, s) {
    return 'M' + f(x) + ' ' + f(y - s) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x + s * 0.7) + ' ' + f(y) +
           'Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y + s) +
           'Q' + f(x) + ' ' + f(y) + ' ' + f(x - s * 0.7) + ' ' + f(y) +
           'Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y - s) + 'Z'
  }

  /* ── PlateComposer (Lively Birds + Swaying Orbit Wheel + Full 16s Arc) ─ */
  var BIRD = 'M8 28 C20 18 35 16 48 24 C56 12 72 6 92 8 C78 16 70 24 64 30 C76 28 86 30 94 36 C78 38 64 38 52 35 C42 42 28 45 14 42 C24 37 26 32 8 28 Z'

  function buildPlateHtml() {
    var r = rng(61)
    var C = [520, 470]
    var legend = "LATERANO · 1099 · THE MASSES' TRAVELS · FAITH · ORDER · FREEDOM · SIDESTORY 06 · "

    // 38 tapered sunburst rays with radial shimmer wave
    var rays = ''
    for (var i = 0; i < 38; i++) {
      var a = (i / 38) * TAU + r() * 0.07
      var a0 = 262 + r() * 24, l = 320 + r() * 185, w = 2 + r() * 4.8
      var p = [
        [C[0] + Math.cos(a) * a0, C[1] + Math.sin(a) * a0],
        [C[0] + Math.cos(a + 0.004) * (a0 + l) / 2 + (r() - 0.5) * 3, C[1] + Math.sin(a + 0.004) * (a0 + l) / 2],
        [C[0] + Math.cos(a) * l, C[1] + Math.sin(a) * l]
      ]
      var op = f(0.22 + r() * 0.46)
      var delay = (1.5 + (i / 38) * 2.4).toFixed(2)
      rays += '<path class="ch-scale dms-ray-shimmer" style="--delay:' + delay + 's;--dur:0.95s;--from-s:0.86;--to-op:' + op + ';--ri:' + i + ';fill:var(--dms-ink)" d="' + brush(p, w, 0.25) + '"/>'
    }

    // Y-ruler
    var yRuler = '<path class="ch-draw" pathLength="1" style="--delay:0.4s;--dur:1.5s;--to-op:.65;fill:none;stroke:var(--dms-ink);stroke-width:1" d="' + rule(44, 230, 44, 750, r, 6, 1.4) + '"/>'
    for (var yi = 0; yi < 6; yi++) {
      var yy = 260 + yi * 92
      yRuler += '<g class="ch-fade" style="--delay:' + (0.7 + yi * 0.16).toFixed(2) + 's;--dur:0.6s;--to-op:.65">' +
        '<path d="M36 ' + yy + 'H52" style="stroke:var(--dms-ink);stroke-width:1"/>' +
        '<text x="58" y="' + (yy + 3) + '" style="font:600 10px var(--dms-mono);fill:var(--dms-ink)">Y' + (yi + 1) + '</text></g>'
    }

    var crops = '<g class="ch-fade" style="--delay:0.25s;--dur:1.1s;--to-op:.55;fill:none;stroke:var(--dms-ink);stroke-width:1.2">' +
      '<path d="M18 46V18H46M954 18H982V46M18 954V982H46M954 982H982V954"/>' +
      '<circle cx="96" cy="174" r="9"/><path d="M80 174h32M96 158v32"/>' +
      '<circle cx="924" cy="878" r="9"/><path d="M908 878h32M924 862v32"/></g>'

    // Lower-left Constellation network (6.5s -> 8.6s)
    var cPts = [[152, 668, '01'], [216, 636, '02'], [286, 682, ''], [244, 742, '03'], [178, 764, ''], [318, 758, '04']]
    var cEdges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 3], [2, 5], [3, 5]]
    var constellation = '<g>'
    cEdges.forEach(function (e, idx) {
      constellation += '<path class="ch-draw" pathLength="1" style="--delay:' + (6.6 + idx * 0.14).toFixed(2) + 's;--dur:0.85s;--to-op:.48;fill:none;stroke:var(--dms-ink);stroke-width:.95" d="' + rule(cPts[e[0]][0], cPts[e[0]][1], cPts[e[1]][0], cPts[e[1]][1], r, 4, 1.4) + '"/>'
    })
    cPts.forEach(function (pt, idx) {
      constellation += '<g class="ch-scale" style="--delay:' + (6.85 + idx * 0.15).toFixed(2) + 's;--dur:0.65s;--from-s:0.3">' +
        '<circle class="dms-node-twinkle" style="--ni:' + idx + ';fill:var(--dms-paper);stroke:' + (pt[2] ? 'var(--dms-cobalt)' : 'var(--dms-ink)') + ';stroke-width:1.4" cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + (pt[2] ? 4.5 : 3) + '"/>' +
        (pt[2] ? '<text x="' + (pt[0] + 8) + '" y="' + (pt[1] - 6) + '" style="font:600 9.5px var(--dms-mono);fill:var(--dms-cobalt);opacity:.85">N.' + pt[2] + '</text>' : '') +
        '</g>'
    })
    constellation += '</g>'

    // Hex cluster 01..06
    var hexOffsets = [[0, -52], [45, -26], [45, 26], [0, 52], [-45, 26], [-45, -26]]
    var hexCluster = '<g transform="translate(838 700)">' +
      '<g class="ch-scale" style="--delay:7.0s;--dur:0.85s;--from-s:0.7">' +
      '<path d="' + poly(hexPts(0, 0, 26, r)) + '" style="fill:var(--dms-cobalt);stroke:var(--dms-ink);stroke-width:1.1"/>' +
      '<circle r="11" style="fill:none;stroke:var(--dms-paper);stroke-width:1.4"/>' +
      '<path d="M0-16V16M-16 0H16" style="stroke:var(--dms-paper);stroke-width:1.1"/></g>'
    hexOffsets.forEach(function (o, idx) {
      hexCluster += '<g class="ch-scale dms-hex-cell" style="--delay:' + (7.25 + idx * 0.2).toFixed(2) + 's;--dur:0.75s;--from-s:0.76;--hi:' + idx + '">' +
        '<path d="' + poly(hexPts(o[0], o[1], 26, r)) + '" style="fill:var(--dms-paper);fill-opacity:.88;stroke:var(--dms-cobalt);stroke-width:1.1"/>' +
        '<text x="' + o[0] + '" y="' + (o[1] + 4) + '" text-anchor="middle" style="font:700 11px var(--dms-mono);fill:var(--dms-ink)">0' + (idx + 1) + '</text></g>'
    })
    hexCluster += '</g>'

    // Flight trajectory arcs + LIVELY SOARING & FLAPPING BIRDS (10 birds!)
    var flightTrails =
      '<path class="ch-draw" pathLength="1" style="--delay:5.6s;--dur:1.9s;--to-op:.34;fill:none;stroke:var(--dms-cobalt);stroke-width:1;stroke-dasharray:4 6" d="M525 288 Q705 220 945 78"/>' +
      '<path class="ch-draw" pathLength="1" style="--delay:6.0s;--dur:1.9s;--to-op:.24;fill:none;stroke:var(--dms-ink);stroke-width:.8;stroke-dasharray:2 7" d="M565 314 Q745 248 968 128"/>'

    var birds = ''
    for (var bi = 0; bi < 10; bi++) {
      var bx = 565 + bi * 38 + r() * 24
      var by = 258 - bi * 19 + r() * 34
      var bs = 0.34 + r() * 0.36
      var enterDelay = (5.8 + bi * 0.32).toFixed(2)
      var soarDur = (7.8 + r() * 3.8).toFixed(2)
      var soarDelay = (-(bi * 0.95)).toFixed(2)
      var flapDur = (1.05 + r() * 0.55).toFixed(2)
      var flapDelay = (-(r() * 1.2)).toFixed(2)
      birds += '<g class="ch-fade" style="--delay:' + enterDelay + 's;--dur:1.0s;--to-op:1">' +
        '<g class="dms-bird-soar" style="--soar-dur:' + soarDur + 's;--soar-delay:' + soarDelay + 's">' +
        '<g transform="translate(' + f(bx) + ' ' + f(by) + ') scale(' + f(bs * (bi % 4 === 0 ? -1 : 1)) + ' ' + f(bs) + ')">' +
        '<path class="dms-bird-flap" style="--flap-dur:' + flapDur + 's;--flap-delay:' + flapDelay + 's;fill:var(--dms-ink)" d="' + BIRD + '"/>' +
        '</g></g></g>'
    }

    // Editorial collage stickers
    var bars = ''
    for (var bx2 = 86; bx2 < 148;) {
      var bw = 1 + Math.floor(r() * 3)
      if (r() > 0.3) bars += '<rect x="' + bx2 + '" y="52" width="' + bw + '" height="14"/>'
      bx2 += bw + 1 + Math.floor(r() * 2)
    }
    var stickers =
      '<g class="ch-rise" style="--delay:8.4s;--dur:1.05s;--dy:16px;--to-op:.96"><g class="dms-sticker-float" style="--si:0" transform="translate(116 798) rotate(-3)">' +
      '<rect x="6" y="7" width="160" height="74" style="fill:var(--dms-cobalt);opacity:.16"/>' +
      '<rect width="160" height="74" style="fill:var(--dms-paper);stroke:var(--dms-cobalt);stroke-width:1.2"/>' +
      '<text x="10" y="21" style="font:900 13px var(--dms-sans);letter-spacing:.6px;fill:var(--dms-vivid)">LATERANO · 06</text>' +
      '<path d="M10 27H150" style="stroke:var(--dms-vivid);stroke-width:1"/>' +
      '<text x="10" y="40" style="font:8px var(--dms-mono);letter-spacing:.6px;fill:var(--dms-ink);opacity:.72">DSH HARNESS // ARCHIVE</text>' +
      '<text x="10" y="52" style="font:8px var(--dms-mono);letter-spacing:.6px;fill:var(--dms-ink);opacity:.72">SEQ 1099 · SYNC ACTIVE</text>' +
      '<g style="fill:var(--dms-ink);opacity:.8">' + bars + '</g></g></g>' +
      '<g class="ch-rise" style="--delay:9.1s;--dur:1.05s;--dy:-12px;--to-op:.92"><g class="dms-sticker-float" style="--si:1" transform="translate(806 392) rotate(2.5)">' +
      '<rect x="5" y="6" width="112" height="72" style="fill:var(--dms-cobalt);opacity:.15"/>' +
      '<rect width="112" height="72" style="fill:var(--dms-paper);stroke:var(--dms-cobalt);stroke-width:1.1"/>' +
      '<path d="M0 16H112" style="stroke:var(--dms-cobalt);stroke-width:.9"/>' +
      '<rect x="5" y="5" width="6" height="6" style="fill:var(--dms-vivid)"/>' +
      '<text x="16" y="12" style="font:700 7.5px var(--dms-mono);letter-spacing:1px;fill:var(--dms-cobalt)">FIG.06</text>' +
      '<path d="M98 4l7 7M105 4l-7 7" style="stroke:var(--dms-cobalt);stroke-width:.9"/>' +
      '<rect x="10" y="25" width="76" height="4" style="fill:var(--dms-ink);opacity:.55"/>' +
      '<rect x="10" y="36" width="54" height="4" style="fill:var(--dms-cobalt);opacity:.38"/>' +
      '<rect x="10" y="47" width="66" height="4" style="fill:var(--dms-cobalt);opacity:.32"/>' +
      '<path d="' + sparkle(94, 56, 7) + '" style="fill:var(--dms-cobalt)"/></g></g>'

    var blockSpecs = [
      { x: 330, y: 612, w: 54, h: 12, fill: 'var(--dms-crimson)', op: .9, d: 8.1 },
      { x: 448, y: 458, w: 22, h: 22, fill: 'var(--dms-crimson)', op: .85, d: 8.35 },
      { x: 708, y: 346, w: 58, h: 16, fill: 'var(--dms-cobalt)', op: 1, d: 8.6 },
      { x: 786, y: 294, w: 38, h: 11, fill: 'var(--dms-crimson)', op: .85, d: 8.85 },
      { x: 462, y: 392, w: 28, h: 32, fill: 'var(--dms-paper)', stroke: 'var(--dms-ink)', op: 1, d: 9.1 },
      { x: 392, y: 622, w: 44, h: 26, fill: 'var(--dms-paper)', stroke: 'var(--dms-ink)', op: 1, d: 9.4 },
      { x: 492, y: 660, w: 7, h: 24, fill: 'var(--dms-crimson)', op: 1, d: 9.7 }
    ]
    var blocks = blockSpecs.map(function (b) {
      return '<rect class="ch-rise" style="--delay:' + b.d + 's;--dur:0.85s;--dy:10px;--to-op:' + b.op + ';fill:' + b.fill + (b.stroke ? ';stroke:' + b.stroke + ';stroke-width:1' : '') + '" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '"/>'
    }).join('')

    var compassDegrees = ['000°', '090°', '180°', '270°'].map(function (txt, k) {
      var ang = k * (Math.PI / 2) - Math.PI / 2
      return '<text class="ch-fade" style="--delay:' + (10.3 + k * 0.25).toFixed(2) + 's;--dur:0.9s;--to-op:.62;font:600 11.5px var(--dms-mono);fill:var(--dms-ink)" x="' + f(C[0] + Math.cos(ang) * 452) + '" y="' + f(C[1] + Math.sin(ang) * 452 + 4) + '" text-anchor="middle">' + txt + '</text>'
    }).join('')

    var orbitNodes = ''
    for (var ok = 0; ok < 4; ok++) {
      var oa = (ok / 4) * TAU + 0.4
      orbitNodes += '<circle cx="' + f(C[0] + Math.cos(oa) * 382) + '" cy="' + f(C[1] + Math.sin(oa) * 382) + '" r="' + (ok % 2 ? 4.5 : 7) + '" style="fill:var(--dms-paper);stroke:var(--dms-cobalt);stroke-width:1.8"/>'
    }

    var farBlades = ''
    for (var fb = 0; fb < 4; fb++) {
      farBlades += '<path class="ch-fade" style="--delay:' + (0.7 + fb * 0.35).toFixed(2) + 's;--dur:1.6s;--to-op:' + f(0.05 + r() * 0.06) + ';fill:var(--dms-ink)" d="' + blade(120 + r() * 760, 140 + r() * 720, 200 + r() * 240, 16 + r() * 20, r() * TAU, r) + '"/>'
    }

    var coreOutline = ring(C[0], C[1], 238, r, 1.4)

    var sheets = [
      {
        cls: '',
        svg: '<text class="ch-fade" style="--delay:0.15s;--dur:2.0s;--to-op:.055;font:400 840px var(--dms-serif);fill:var(--dms-ink)" x="-760" y="850" transform="scale(-1 1)" text-anchor="middle">N</text>' +
             '<path class="ch-fade" style="--delay:0.5s;--dur:2.2s;--to-op:.10;fill:var(--dms-cobalt)" d="' + brush(sweepPts(40, 860, 960, 260, 70), 145, 0.42) + '"/>' + farBlades
      },
      {
        cls: '',
        svg: crops + yRuler +
             '<g style="fill:none;stroke:var(--dms-ink)">' +
             '<path class="ch-draw" pathLength="1" style="--delay:0.55s;--dur:2.3s;--to-op:1;stroke-width:1.4" d="' + ring(C[0], C[1], 300, r, 2) + '"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:0.9s;--dur:2.2s;--to-op:.42;stroke-width:.6" d="' + ring(C[0], C[1], 303, r, 2.6) + '"/>' +
             '<path class="ch-fade" style="--delay:1.4s;--dur:1.4s;--to-op:.75;stroke-width:.85;stroke-dasharray:2 6" d="' + ring(C[0], C[1], 268, r, 1.4) + '"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:1.25s;--dur:2.0s;--to-op:.68;stroke-width:.9" d="' + ticks(C[0], C[1], 300, 96, r) + '"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:0.8s;--dur:1.9s;--to-op:.35;stroke-width:.65" d="' + brokenAxis(C[0], 70, C[0], 910, r, 5) + brokenAxis(80, C[1], 955, C[1], r, 5) + '"/>' +
             '</g>' + rays
      },
      {
        /* Outer English Letter Wheel: slow rotation + gentle rhythmic sway */
        cls: 'dms-spin-cw',
        svg: '<defs><path id="dms-orbit-ring" d="M520 70a400 400 0 1 1 0 800a400 400 0 1 1 0-800"/></defs>' +
             '<g class="dms-orbit-sway"><g class="ch-fade" style="--delay:2.0s;--dur:1.8s;--to-op:1">' +
             '<text style="font:600 14.5px var(--dms-mono);letter-spacing:6px;fill:var(--dms-ink);opacity:.84">' +
             '<textPath href="#dms-orbit-ring">' + legend + legend + '</textPath></text>' +
             '<path d="' + ring(C[0], C[1], 382, r, 1.2) + '" style="fill:none;stroke:var(--dms-ink);stroke-width:1.5;stroke-dasharray:.5 11;stroke-linecap:round;opacity:.75"/>' +
             orbitNodes + '</g></g>'
      },
      {
        cls: 'dms-spin-ccw',
        svg: '<g class="dms-counter-sway">' +
             '<path class="ch-scale" style="--delay:2.5s;--dur:1.5s;--from-s:0.92;--to-op:.92;fill:var(--dms-cobalt)" d="' + brush(arcPts(C[0], C[1], 324, -2.55, -0.45, r, 1.4), 19, 0.45) + '"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:2.7s;--dur:1.6s;--to-op:.8;fill:none;stroke:var(--dms-cobalt);stroke-width:1.1" d="' + arc(C[0], C[1], 338, -2.45, 0.15, r, 1) + '"/></g>'
      },
      {
        cls: 'dms-breathe',
        svg: '<defs><pattern id="dms-dot" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.9" style="fill:var(--dms-paper)"/></pattern>' +
             '<linearGradient id="dms-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient>' +
             '<mask id="dms-mask"><rect width="1000" height="1000" fill="url(#dms-fade)"/></mask></defs>' +
             '<g class="ch-scale" style="--delay:3.1s;--dur:1.6s;--from-s:0.88">' +
             '<path d="' + ring(C[0], C[1], 234, r, 1.8) + '" style="fill:var(--dms-cobalt)"/>' +
             '<circle cx="' + C[0] + '" cy="' + C[1] + '" r="232" fill="url(#dms-dot)" mask="url(#dms-mask)" opacity=".42"/></g>' +
             '<path class="ch-draw" pathLength="1" style="--delay:3.3s;--dur:1.8s;--to-op:1;fill:none;stroke:var(--dms-ink);stroke-width:1.25" d="' + coreOutline + '"/>' +
             '<path class="ch-draw" pathLength="1" transform="translate(1.8 1.2)" style="--delay:3.5s;--dur:1.8s;--to-op:.28;fill:none;stroke:var(--dms-ink);stroke-width:1.25" d="' + coreOutline + '"/>' +
             '<g transform="translate(408 340) scale(1.4)" style="fill:none;stroke:var(--dms-paper);stroke-width:1.6">' +
             '<circle class="ch-draw" pathLength="1" style="--delay:3.9s;--dur:1.4s" cx="80" cy="68" r="45"/>' +
             '<circle class="ch-draw" pathLength="1" style="--delay:4.1s;--dur:1.3s" cx="80" cy="68" r="39"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:4.25s;--dur:1.5s" d="M80 5v148M18 115h124M35 141 80 63l45 78M12 68h136M27 31l106 106M133 31 27 137"/>' +
             '<path class="ch-scale" style="--delay:4.65s;--dur:0.9s;--from-s:0.6;fill:var(--dms-paper)" d="m4 92 31 7 24 22-30-4zm152 0-31 7-24 22 30-4z"/>' +
             '<circle class="ch-scale" style="--delay:4.5s;--dur:0.7s;--from-s:0.2;fill:var(--dms-paper)" cx="80" cy="68" r="5"/></g>' +
             '<path class="ch-scale" style="--delay:4.8s;--dur:1.1s;--from-s:0.85;--to-op:.62;fill:var(--dms-paper)" d="' + brush(sweepPts(330, 600, 720, 380, 16), 20, 0.45) + '"/>'
      },
      {
        cls: 'dms-spin-slow',
        svg: '<path class="ch-draw" pathLength="1" style="--delay:9.8s;--dur:2.4s;--to-op:.38;fill:none;stroke:var(--dms-cobalt);stroke-width:.95;stroke-dasharray:2 9" d="' + ring(C[0], C[1], 438, r, 1.3) + '"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:10.2s;--dur:2.0s;--to-op:.22;fill:none;stroke:var(--dms-ink);stroke-width:.6" d="' + rule(160, 110, 880, 830, r, 0, 2) + rule(880, 110, 160, 830, r, 0, 2) + '"/>' +
             compassDegrees
      },
      {
        cls: '',
        svg: '<circle class="dms-survey-pulse" cx="' + C[0] + '" cy="' + C[1] + '" r="310"/>' +
             '<circle class="dms-survey-pulse p2" cx="' + C[0] + '" cy="' + C[1] + '" r="310"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:4.9s;--dur:1.6s;fill:none;stroke:var(--dms-ink);stroke-width:2.6" d="' + ring(C[0], 196, 190, r, 1.6, 0.21) + '"/>' +
             '<path class="ch-draw" pathLength="1" style="--delay:5.2s;--dur:1.4s;--to-op:.6;fill:none;stroke:var(--dms-ink);stroke-width:.9" d="' + ring(C[0], 198, 150, r, 1.0, 0.19) + '"/>' +
             '<path class="ch-fade" style="--delay:5.5s;--dur:1.1s;fill:var(--dms-cobalt)" d="' + brush(arcPts(C[0], 196, 190, 0.2, 2.95, r, 1, 0.21), 11, 0.5) + '"/>' +
             '<text class="ch-fade" style="--delay:5.8s;--dur:1.2s;--to-op:.55;font:600 9.5px var(--dms-mono);letter-spacing:3.2px;fill:var(--dms-ink)" transform="translate(966 156) rotate(90)">FAITH · ORDER · FREEDOM · A JOURNEY TOWARDS THE LIGHT</text>' +
             constellation + hexCluster + flightTrails + birds + stickers + blocks +
             '<text class="ch-rise" style="--delay:8.8s;--dur:1.2s;--dy:16px;--to-op:.85;font:400 156px var(--dms-serif);fill:none;stroke:var(--dms-cobalt);stroke-width:1.4" x="410" y="936" text-anchor="middle">06</text>' +
             '<text class="ch-rise" style="--delay:9.05s;--dur:1.2s;--dy:16px;--to-op:.32;font:400 156px var(--dms-serif);fill:none;stroke:var(--dms-cobalt);stroke-width:.7" x="415" y="940" text-anchor="middle">06</text>'
      }
    ]

    return sheets.map(function (s) {
      return '<div class="dms-sheet ' + s.cls + '"><svg viewBox="0 0 1000 1000" aria-hidden="true">' + s.svg + '</svg></div>'
    }).join('')
  }

  /* ── Stop-Motion Exit Burst ──────────────────────────────────────────── */
  function runBurst(fxEl, kind, resolvedTheme) {
    var r = rng(Math.floor(Math.random() * 1e6))
    var parts = ['<i class="fx-veil"></i>']
    for (var fIdx = 0; fIdx < 3; fIdx++) {
      var items = [], pts = []
      for (var i = 0; i < 5; i++) {
        var x = 10 + r() * 80, y = 12 + r() * 76, rad = 2 + r() * 6
        pts.push([x, y])
        items.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rad.toFixed(1) + '" fill="none" stroke="var(--dms-ink)" stroke-opacity=".5" stroke-width=".18"/>')
      }
      for (var j = 1; j < pts.length; j++) {
        items.push('<line x1="' + pts[j - 1][0].toFixed(1) + '" y1="' + pts[j - 1][1].toFixed(1) + '" x2="' + pts[j][0].toFixed(1) + '" y2="' + pts[j][1].toFixed(1) + '" stroke="var(--dms-ink)" stroke-opacity=".38" stroke-width=".12"/>')
      }
      var ch = 'DSHNEXT06'[Math.floor(r() * 9)]
      items.push('<text x="' + (12 + r() * 72).toFixed(1) + '" y="' + (24 + r() * 60).toFixed(1) + '" font-size="' + (8 + r() * 9).toFixed(1) + '" font-family="Bodoni MT,Georgia,serif" fill="var(--dms-ink)" fill-opacity=".65">' + ch + '</text>')
      parts.push('<svg class="fx-frame" style="--f:' + fIdx + '" viewBox="0 0 100 100" preserveAspectRatio="none">' + items.join('') + '</svg>')
    }
    if (kind === 'mosaic') {
      var colors = ['var(--dms-ink)', 'var(--dms-cobalt)', 'var(--dms-crimson)', 'var(--dms-paper)']
      for (var m = 0; m < 12; m++) {
        var s = 1.6 + r() * 3.8
        parts.push('<i class="fx-block" style="left:' + (18 + r() * 70).toFixed(1) + '%;top:' + (6 + r() * 84).toFixed(1) + '%;width:' + s.toFixed(1) + 'vw;height:' + (s * (0.35 + r() * 0.65)).toFixed(1) + 'vw;background:' + colors[Math.floor(r() * 4)] + ';--f:' + Math.floor(r() * 3) + '"></i>')
      }
    }
    fxEl.setAttribute('data-dms-theme', resolvedTheme)
    fxEl.innerHTML = parts.join('')
    fxEl.className = 'fx-' + kind + ' run'
    clearTimeout(Number(fxEl.dataset.timer || 0))
    fxEl.dataset.timer = String(setTimeout(function () {
      fxEl.className = ''
      fxEl.innerHTML = ''
    }, 1150))
  }

  /* ── Active Controller Instance ──────────────────────────────────────── */
  var state = {
    raf: 0,
    nodeRaf: 0,
    fadeRaf: 0,
    timers: [],
    audio: null,
    observer: null,
    done: false,
    elapsed: 0
  }

  function cleanupRuntime() {
    state.timers.forEach(clearTimeout)
    state.timers = []
    cancelAnimationFrame(state.raf)
    cancelAnimationFrame(state.nodeRaf)
    cancelAnimationFrame(state.fadeRaf)
    if (state.observer) {
      try { state.observer.disconnect() } catch (e) {}
      state.observer = null
    }
    if (state.audio) {
      try { state.audio.pause(); state.audio.currentTime = 0 } catch (e) {}
    }
  }

  function fadeOutAudio(audio, ms) {
    cancelAnimationFrame(state.fadeRaf)
    if (!audio || audio.paused) return
    var startVol = audio.volume
    var start = performance.now()
    function step(now) {
      var p = Math.min(1, (now - start) / ms)
      audio.volume = Math.max(0, startVol * (1 - p))
      if (p < 1) state.fadeRaf = requestAnimationFrame(step)
      else { try { audio.pause(); audio.currentTime = 0 } catch (e) {} }
    }
    state.fadeRaf = requestAnimationFrame(step)
  }

  function startNodeField(canvas, rootEl) {
    var ctx = canvas.getContext('2d')
    if (!ctx) return
    var r = rng(19)
    var nodes = []
    for (var i = 0; i < 18; i++) {
      nodes.push({ x: 0.42 + r() * 0.52, y: 0.10 + r() * 0.78, rad: 3 + r() * (i % 5 === 0 ? 18 : 8), seed: r() * 10 })
    }
    var w = 0, h = 0, clock = 0, last = 0
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    function loop(now) {
      if (state.done && rootEl.classList.contains('dms-exited')) {
        window.removeEventListener('resize', resize)
        return
      }
      state.nodeRaf = requestAnimationFrame(loop)
      if (!w) return
      var dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      clock += dt
      ctx.clearRect(0, 0, w, h)
      var cs = window.getComputedStyle(rootEl)
      var inkRgb = (cs.getPropertyValue('--dms-ink-rgb') || '42,48,52').trim()
      var cobRgb = (cs.getPropertyValue('--dms-cobalt-rgb') || '58,91,194').trim()
      var hubX = (0.64 + Math.cos(clock * 0.48) * 0.12) * w
      var hubY = (0.48 + Math.sin(clock * 0.72) * 0.10) * h
      for (var k = 0; k < nodes.length; k++) {
        var n = nodes[k]
        var px = n.x * w + Math.sin(clock * 0.55 + n.seed) * 10
        var py = n.y * h + Math.cos(clock * 0.45 + n.seed) * 8
        var dist = Math.hypot(px - hubX, py - hubY)
        if (dist < 260) {
          ctx.strokeStyle = 'rgba(' + cobRgb + ',' + ((1 - dist / 260) * 0.28).toFixed(3) + ')'
          ctx.lineWidth = 0.9
          ctx.beginPath(); ctx.moveTo(hubX, hubY); ctx.lineTo(px, py); ctx.stroke()
        }
        ctx.strokeStyle = 'rgba(' + inkRgb + ',0.15)'
        ctx.lineWidth = 0.8
        ctx.beginPath(); ctx.arc(px, py, n.rad, 0, TAU); ctx.stroke()
        if (k % 4 === 0) {
          ctx.fillStyle = 'rgba(' + cobRgb + ',0.55)'
          ctx.beginPath(); ctx.arc(px, py, 2, 0, TAU); ctx.fill()
        }
      }
    }
    state.nodeRaf = requestAnimationFrame(loop)
  }

  function isHostAppMounted() {
    /* Detect when DSH web/desktop main app has rendered meaningful content */
    var candidates = ['#root', '#app', 'main']
    for (var i = 0; i < candidates.length; i++) {
      var el = document.querySelector(candidates[i])
      if (el && el.id !== 'dsh-masses-root' && el.children && el.children.length > 0 && el.innerText && el.innerText.trim().length > 10) {
        return true
      }
    }
    return false
  }

  function markShown(cfg) {
    try {
      if (cfg.mode === 'session' && window.sessionStorage) {
        sessionStorage.setItem('dsh-masses-startup:shown', '1')
      }
      if (cfg.mode === 'daily' && window.localStorage) {
        localStorage.setItem('dsh-masses-startup:day', new Date().toISOString().slice(0, 10))
      }
    } catch (e) {}
  }

  function launch(rawCfg, opts) {
    opts = opts || {}
    cleanupRuntime()
    state.done = false
    state.elapsed = 0
    window.__DSH_MASSES_RUNNING__ = true

    var cfg = Object.assign({}, DEFAULTS, rawCfg || {})
    var resolvedTheme = resolveTheme(cfg.theme)

    var root = document.getElementById('dsh-masses-root')
    if (!root) {
      root = document.createElement('div')
      root.id = 'dsh-masses-root'
      document.body.appendChild(root)
    }
    root.className = 'dms-root' + (cfg.blueprintGrid ? ' dms-blueprint' : '')
    root.setAttribute('data-dms-theme', resolvedTheme)

    var fx = document.getElementById('dsh-masses-fx')
    if (!fx) {
      fx = document.createElement('div')
      fx.id = 'dsh-masses-fx'
      fx.setAttribute('aria-hidden', 'true')
      document.body.appendChild(fx)
    }

    document.documentElement.classList.add('dms-lock')

    root.innerHTML =
      '<div class="dms-wash"></div>' +
      '<div class="dms-grain"></div>' +
      '<canvas class="dms-node-field" aria-hidden="true"></canvas>' +
      '<div class="dms-cross dms-cross-1">+</div>' +
      '<div class="dms-cross dms-cross-2">+</div>' +
      '<header class="dms-edge-tl"><span class="dms-tag">DSH NEXT</span><span>DEEPSEEK HARNESS / LATERANO ARCHIVE</span></header>' +
      '<div class="dms-edge-tr">' +
        '<span class="dms-live-dot"></span>' +
        '<span class="dms-telemetry">00.0s</span>' +
        (cfg.music ? '<button type="button" class="dms-pill dms-audio-btn" title="开关音乐">🔊 BGM</button>' : '') +
        (cfg.allowSkip ? '<button type="button" class="dms-pill dms-skip-btn" title="Esc 跳过">SKIP</button>' : '') +
      '</div>' +
      '<div class="dms-hero">' +
        '<div class="dms-eyebrow">ARKNIGHTS · 6TH ANNIVERSARY / DSH</div>' +
        '<h1 class="dms-title"><span class="t1">The</span><span class="t2">Masses\'</span><span class="t3">Travels</span></h1>' +
        '<div class="dms-sub"><span class="dms-rule"></span><span>众生行记</span><span class="dms-diamond">✦</span></div>' +
        '<p class="dms-quote">若祈祷无用，<br>那我们因何祈祷？</p>' +
      '</div>' +
      (cfg.showLoader
        ? '<div class="dms-loader"><div class="dms-loader-head"><span class="dms-load-label">STARTING DEEPSEEK HARNESS...</span><span class="dms-pct">00%</span></div>' +
          '<div class="dms-bar"><div class="dms-fill"></div></div>' +
          '<div class="dms-loader-sub">THE MASSES\' TRAVELS · INDEPENDENT BOOT PLATE</div></div>'
        : '') +
      '<div class="dms-plate-wrap" aria-hidden="true">' + buildPlateHtml() + '</div>' +
      '<div class="dms-br-mark"><strong>以众生之名</strong><span>01 — 06 · A JOURNEY TOWARDS THE LIGHT</span></div>'

    /* Auto-follow host theme dynamically while splash is visible */
    if (cfg.theme === 'auto' && typeof MutationObserver !== 'undefined') {
      state.observer = new MutationObserver(function () {
        if (state.done) return
        var nextTheme = detectHostTheme()
        if (nextTheme !== resolvedTheme) {
          resolvedTheme = nextTheme
          root.setAttribute('data-dms-theme', resolvedTheme)
        }
      })
      try {
        state.observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-color-mode', 'style'] })
        if (document.body) state.observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] })
      } catch (e) {}
    }

    startNodeField(root.querySelector('.dms-node-field'), root)

    /* Audio setup (00:01 -> 00:17.2 pre-trimmed clip) */
    var audioBtn = root.querySelector('.dms-audio-btn')
    var audioBlocked = false
    var audioEnabled = !!cfg.music
    if (audioEnabled) {
      if (!state.audio) state.audio = new Audio(BGM_URL)
      state.audio.src = BGM_URL
      state.audio.loop = false
      state.audio.currentTime = 0
      state.audio.volume = Math.min(1, Math.max(0, Number(cfg.musicVolume) || 0.72))
      var playP = state.audio.play()
      if (playP && typeof playP.then === 'function') {
        playP.then(function () {
          audioBlocked = false
          if (audioBtn) { audioBtn.textContent = '🔊 BGM'; audioBtn.classList.remove('dms-attn') }
        }).catch(function () {
          audioBlocked = true
          if (audioBtn) { audioBtn.textContent = '🔊 点此开启音乐'; audioBtn.classList.add('dms-attn') }
        })
      }
      if (audioBtn) {
        audioBtn.addEventListener('click', function () {
          if (audioBlocked) {
            audioEnabled = true
            state.audio.currentTime = Math.min(15.5, Math.max(0, state.elapsed))
            state.audio.volume = Math.min(1, Math.max(0, Number(cfg.musicVolume) || 0.72))
            state.audio.play().then(function () {
              audioBlocked = false
              audioBtn.textContent = '🔊 BGM'
              audioBtn.classList.remove('dms-attn')
            }).catch(function () {})
            return
          }
          audioEnabled = !audioEnabled
          if (!audioEnabled) {
            state.audio.pause()
            audioBtn.textContent = '🔇 MUTE'
          } else {
            state.audio.currentTime = Math.min(15.5, Math.max(0, state.elapsed))
            state.audio.play().catch(function () {})
            audioBtn.textContent = '🔊 BGM'
          }
        })
      }
    }

    var telemetryEl = root.querySelector('.dms-telemetry')
    var fillEl = root.querySelector('.dms-fill')
    var pctEl = root.querySelector('.dms-pct')
    var labelEl = root.querySelector('.dms-load-label')

    function finish() {
      if (state.done) return
      state.done = true
      cancelAnimationFrame(state.raf)
      if (state.observer) { try { state.observer.disconnect() } catch (e) {} state.observer = null }
      document.removeEventListener('keydown', onKey)
      if (!opts.preview) markShown(cfg)

      if (fillEl) fillEl.style.width = '100%'
      if (pctEl) pctEl.textContent = '100%'
      if (labelEl) labelEl.textContent = 'DSH NEXT READY'

      fadeOutAudio(state.audio, 900)
      root.classList.add('dms-finishing')

      state.timers.push(setTimeout(function () {
        runBurst(fx, cfg.exitStyle || 'wipe', resolvedTheme)
      }, 340))
      state.timers.push(setTimeout(function () {
        root.classList.add('dms-exited')
        document.documentElement.classList.remove('dms-lock')
        if (document.body) document.body.style.overflow = ''
        if (typeof opts.onComplete === 'function') opts.onComplete()
      }, 680))
      state.timers.push(setTimeout(function () {
        if (root && root.parentNode && !opts.keepNode) root.parentNode.removeChild(root)
        window.__DSH_MASSES_RUNNING__ = false
      }, 1650))
    }

    function onKey(e) {
      if (cfg.allowSkip && e.key === 'Escape') finish()
    }
    document.addEventListener('keydown', onKey)

    var skipBtn = root.querySelector('.dms-skip-btn')
    if (skipBtn) skipBtn.addEventListener('click', finish)

    /* Kick off continuous choreography */
    void root.offsetWidth
    requestAnimationFrame(function () { root.classList.add('dms-playing') })

    /* Enter perpetual pulse state at 7.5s */
    state.timers.push(setTimeout(function () {
      if (!state.done) root.classList.add('dms-perpetual')
    }, 7500))

    /* Independent telemetry & ready detection */
    var start = performance.now()
    var previewDur = typeof opts.durationSec === 'number' ? opts.durationSec : null
    var appReadyAt = null

    function tick(now) {
      if (state.done) return
      state.elapsed = (now - start) / 1000
      if (telemetryEl) telemetryEl.textContent = state.elapsed.toFixed(1).padStart(4, '0') + 's'

      if (previewDur !== null) {
        if (previewDur > 0) {
          var ratio = Math.min(1, state.elapsed / previewDur)
          var pct = Math.min(99, Math.round((1 - Math.pow(1 - ratio, 1.65)) * 100))
          if (fillEl) fillEl.style.width = pct + '%'
          if (pctEl) pctEl.textContent = String(pct).padStart(2, '0') + '%'
          if (state.elapsed >= previewDur) { finish(); return }
        } else {
          var loopPct = Math.min(94, Math.round((1 - Math.exp(-state.elapsed / 6.5)) * 96))
          if (fillEl) fillEl.style.width = loopPct + '%'
          if (pctEl) pctEl.textContent = String(loopPct).padStart(2, '0') + '%'
        }
      } else {
        /* Real DSH mode: smooth asymptotic bar; hand off gracefully once DSH is mounted */
        var realPct = Math.min(96, Math.round((1 - Math.exp(-state.elapsed / 4.2)) * 98))
        if (fillEl) fillEl.style.width = realPct + '%'
        if (pctEl) pctEl.textContent = String(realPct).padStart(2, '0') + '%'

        if (appReadyAt === null && state.elapsed >= 1.2 && isHostAppMounted()) {
          appReadyAt = state.elapsed
        }
        /* Wait at least until 9.5s (or immediately if DSH took longer than 9.5s to mount) */
        if (appReadyAt !== null && state.elapsed >= Math.max(9.5, appReadyAt + 0.35)) {
          finish(); return
        }
      }
      state.raf = requestAnimationFrame(tick)
    }
    state.raf = requestAnimationFrame(tick)

    return { finish: finish }
  }

  /* Public API for Settings Panel 「立即预览」 & external preview page */
  window.__DSH_MASSES_API__ = {
    replay: function (overrideCfg, opts) {
      var merged = Object.assign({}, window.__DSH_MASSES_CFG__ || DEFAULTS, overrideCfg || {})
      return launch(merged, Object.assign({ preview: true, durationSec: 11.0 }, opts || {}))
    },
    resolveTheme: resolveTheme,
    bgmUrl: BGM_URL
  }

  /* Auto-boot on initial page load unless preview page explicitly disables it */
  if (window.__DSH_MASSES_MANUAL__ !== true) {
    var initCfg = window.__DSH_MASSES_CFG__ || DEFAULTS
    if (initCfg.enabled !== false) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { launch(initCfg) })
      } else {
        launch(initCfg)
      }
    }
  }
})()
