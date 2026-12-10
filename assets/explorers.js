/* Interactive explorers: Normal areas, CLT, confidence-interval capture, scatterplot & regression. */
(function () {
  var SM = window.SM, f = SM.fmt;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(r, s) { return r.querySelector(s); }
  function num(el, dflt) { var v = parseFloat(el.value); return isFinite(v) ? v : dflt; }
  function svgPt(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }

  /* ---------- 1. Normal areas ---------- */
  var normal = {
    title: 'Normal Curve Explorer', unit: 'Unit 3',
    blurb: 'Shade an area under a Normal curve and see the normalcdf or invNorm command that matches it.',
    html: function () {
      return '<div class="ex-ctl">' +
        '<div class="seg" data-g="mode"><button data-v="left" aria-pressed="true">Left of</button><button data-v="right" aria-pressed="false">Right of</button><button data-v="between" aria-pressed="false">Between</button><button data-v="inv" aria-pressed="false">Find a cutoff</button></div>' +
        '<label>μ <input type="number" id="nmu" value="100" step="any"></label><label>σ <input type="number" id="nsd" value="15" min="0.0001" step="any"></label>' +
        '<label id="nlo">lower <input type="number" id="na" value="85" step="any"></label><label id="nhi">upper <input type="number" id="nb" value="115" step="any"></label>' +
        '<label id="narea" hidden>area to the left <input type="number" id="nar" value="0.90" min="0.0001" max="0.9999" step="0.01"></label></div>' +
        '<input type="range" id="nslide" min="-4" max="4" step="0.01" value="1" aria-label="Move the cutoff">' +
        '<svg id="nsvg" viewBox="0 0 680 260" class="ex-svg" role="img" aria-label="Normal curve with shaded area"></svg>' +
        '<div class="ex-out" id="nout"></div>';
    },
    mount: function (r) {
      var mode = 'left';
      function draw() {
        var mu = num($(r, '#nmu'), 0), sd = Math.max(1e-6, num($(r, '#nsd'), 1));
        $(r, '#nlo').hidden = mode === 'right' && false;
        $(r, '#nlo').hidden = mode === 'left' || mode === 'inv';
        $(r, '#nhi').hidden = mode === 'right' || mode === 'inv';
        $(r, '#narea').hidden = mode !== 'inv';
        var a = num($(r, '#na'), mu - sd), b = num($(r, '#nb'), mu + sd), lo, hi, area, cmd;
        if (mode === 'inv') {
          var ar = Math.min(0.9999, Math.max(0.0001, num($(r, '#nar'), 0.9)));
          var x = SM.invNorm(ar, mu, sd); lo = -Infinity; hi = x; area = ar;
          cmd = '<code>invNorm(' + ar + ', ' + mu + ', ' + sd + ')</code> = <b>' + f(x, 2) + '</b><p>' + f(ar * 100, 1).replace('−', '-') + '% of values fall below ' + f(x, 2) + '. That makes ' + f(x, 2) + ' the ' + ordinal(Math.round(ar * 100)) + ' percentile. z = ' + f((x - mu) / sd, 2) + '.</p>';
        } else {
          if (mode === 'left') { lo = -Infinity; hi = b; }
          else if (mode === 'right') { lo = a; hi = Infinity; }
          else { lo = Math.min(a, b); hi = Math.max(a, b); }
          area = SM.normalcdf(lo, hi, mu, sd);
          var L = isFinite(lo) ? lo : '−1E99', H = isFinite(hi) ? hi : '1E99';
          var zs = (isFinite(lo) ? 'z = ' + f((lo - mu) / sd, 2) : '') + (isFinite(lo) && isFinite(hi) ? ' and ' : '') + (isFinite(hi) ? 'z = ' + f((hi - mu) / sd, 2) : '');
          cmd = '<code>normalcdf(' + L + ', ' + H + ', ' + mu + ', ' + sd + ')</code> = <b>' + f(area, 4) + '</b><p>About ' + f(area * 100, 1) + '% of values fall ' + (mode === 'left' ? 'below ' + hi : mode === 'right' ? 'above ' + lo : 'between ' + lo + ' and ' + hi) + '. (' + zs + ')</p>';
        }
        $(r, '#nout').innerHTML = cmd;
        var W = 680, H2 = 260, x0 = 30, x1 = 650, yb = 210, top = 20;
        var X = function (v) { return x0 + (v - (mu - 4 * sd)) / (8 * sd) * (x1 - x0); };
        var peak = 1 / (sd * Math.sqrt(2 * Math.PI));
        var Y = function (v) { var z = (v - mu) / sd; return yb - Math.exp(-z * z / 2) / (sd * Math.sqrt(2 * Math.PI)) / peak * (yb - top); };
        var path = '', shade = '', N = 240, sl = Math.max(lo, mu - 4 * sd), sh = Math.min(hi, mu + 4 * sd);
        for (var i = 0; i <= N; i++) { var v = mu - 4 * sd + 8 * sd * i / N; path += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(v).toFixed(1); }
        if (sh > sl) { shade = 'M' + X(sl).toFixed(1) + ' ' + yb; for (var j = 0; j <= N; j++) { var w = sl + (sh - sl) * j / N; shade += 'L' + X(w).toFixed(1) + ' ' + Y(w).toFixed(1); } shade += 'L' + X(sh).toFixed(1) + ' ' + yb + 'Z'; }
        var ticks = '';
        for (var k = -3; k <= 3; k++) { var tv = mu + k * sd; ticks += '<line x1="' + X(tv) + '" x2="' + X(tv) + '" y1="' + yb + '" y2="' + (yb + 5) + '" class="ax"/><text x="' + X(tv) + '" y="' + (yb + 20) + '" class="tk">' + +tv.toFixed(2) + '</text><text x="' + X(tv) + '" y="' + (yb + 36) + '" class="tz">z = ' + k + '</text>'; }
        var marks = '';
        [lo, hi].forEach(function (m) { if (isFinite(m) && m > mu - 4 * sd && m < mu + 4 * sd) marks += '<line x1="' + X(m) + '" x2="' + X(m) + '" y1="' + top + '" y2="' + yb + '" class="mk"/>'; });
        $(r, '#nsvg').innerHTML = '<path d="' + shade + '" class="sh"/><path d="' + path + '" class="cv"/><line x1="' + x0 + '" x2="' + x1 + '" y1="' + yb + '" y2="' + yb + '" class="ax"/>' + ticks + marks +
          '<text x="' + (W - 30) + '" y="34" class="big" text-anchor="end">' + f(area, 4) + '</text>';
        // keep slider in sync with the moving bound
        var mv = mode === 'right' ? a : mode === 'inv' ? hi : b;
        $(r, '#nslide').value = Math.max(-4, Math.min(4, (mv - mu) / sd));
      }
      function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
      r.addEventListener('input', function (e) {
        if (e.target.id === 'nslide') {
          var mu = num($(r, '#nmu'), 0), sd = num($(r, '#nsd'), 1), v = +(mu + sd * e.target.value).toFixed(2);
          if (mode === 'right') $(r, '#na').value = v; else if (mode === 'inv') $(r, '#nar').value = SM.pnorm(+e.target.value).toFixed(3); else $(r, '#nb').value = v;
        }
        draw();
      });
      r.addEventListener('click', function (e) {
        var b = e.target.closest('[data-g=mode] button'); if (!b) return;
        mode = b.dataset.v; r.querySelectorAll('[data-g=mode] button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw();
      });
      draw();
    }
  };

  /* ---------- 2. Central Limit Theorem ---------- */
  var POPS = {
    normal: { name: 'Normal', gen: function () { return SM.rnorm(50, 12); } },
    skew: { name: 'Skewed right', gen: function () { return 8 + -18 * Math.log(1 - Math.random()); } },
    unif: { name: 'Uniform', gen: function () { return Math.random() * 100; } },
    bimodal: { name: 'Two peaks', gen: function () { return Math.random() < 0.5 ? SM.rnorm(28, 7) : SM.rnorm(72, 7); } }
  };
  function hist(vals, bins, lo, hi) { var h = new Array(bins).fill(0), w = (hi - lo) / bins; vals.forEach(function (v) { var i = Math.floor((v - lo) / w); if (i < 0) i = 0; if (i >= bins) i = bins - 1; h[i]++; }); return h; }
  function bars(h, x0, x1, yb, ht, cls, maxOverride) { var m = maxOverride || Math.max.apply(null, h) || 1, w = (x1 - x0) / h.length, s = ''; h.forEach(function (c, i) { var bh = c / m * ht; if (c) s += '<rect x="' + (x0 + i * w + 0.5).toFixed(1) + '" y="' + (yb - bh).toFixed(1) + '" width="' + (w - 1).toFixed(1) + '" height="' + bh.toFixed(1) + '" class="' + cls + '"/>'; }); return s; }
  var clt = {
    title: 'Sampling Distribution (CLT) Simulator', unit: 'Unit 6',
    blurb: 'Take thousands of samples from any population and watch the distribution of x̄ turn Normal.',
    html: function () {
      return '<div class="ex-ctl"><div class="seg" data-g="pop">' + Object.keys(POPS).map(function (k, i) { return '<button data-v="' + k + '" aria-pressed="' + (i === 1) + '">' + POPS[k].name + '</button>'; }).join('') + '</div>' +
        '<label>Sample size n = <b id="cn">5</b> <input type="range" id="cnr" min="1" max="50" value="5"></label></div>' +
        '<div class="ex-ctl"><button class="btn" data-take="1">Take 1 sample</button><button class="btn" data-take="100">Take 100</button><button class="btn primary" data-take="1000">Take 1,000</button><button class="lnk" data-take="0">Reset</button></div>' +
        '<svg id="csvg" viewBox="0 0 680 420" class="ex-svg" role="img" aria-label="Population, one sample, and the distribution of sample means"></svg><div class="ex-out" id="cout"></div>';
    },
    mount: function (r) {
      var pop = 'skew', n = 5, means = [], last = [], P = {};
      function prep() { var big = []; for (var i = 0; i < 20000; i++) big.push(POPS[pop].gen()); P = { mu: SM.mean(big), sd: SM.sd(big), h: hist(big, 50, 0, 100) }; }
      function take(k) { for (var j = 0; j < k; j++) { var s = []; for (var i = 0; i < n; i++) s.push(POPS[pop].gen()); means.push(SM.mean(s)); last = s; } draw(); }
      function draw() {
        var x0 = 40, x1 = 650, X = function (v) { return x0 + Math.max(0, Math.min(100, v)) / 100 * (x1 - x0); }, s = '';
        s += '<text x="' + x0 + '" y="16" class="lbl">Population (μ = ' + f(P.mu, 1) + ', σ = ' + f(P.sd, 1) + ')</text>' + bars(P.h, x0, x1, 100, 76, 'bp');
        s += '<line x1="' + X(P.mu) + '" x2="' + X(P.mu) + '" y1="22" y2="100" class="mk"/>';
        s += '<text x="' + x0 + '" y="132" class="lbl">Latest sample (n = ' + n + ')' + (last.length ? ', x̄ = ' + f(SM.mean(last), 1) : '') + '</text><line x1="' + x0 + '" x2="' + x1 + '" y1="160" y2="160" class="ax"/>';
        last.forEach(function (v) { s += '<circle cx="' + X(v).toFixed(1) + '" cy="152" r="4" class="dot"/>'; });
        if (last.length) s += '<path d="M' + X(SM.mean(last)) + ' 168 l-6 10 h12z" class="tri"/>';
        var hm = hist(means, 100, 0, 100), mx = Math.max.apply(null, hm) || 1;
        s += '<text x="' + x0 + '" y="200" class="lbl">Distribution of x̄ (' + means.length.toLocaleString() + ' samples)</text>' + bars(hm, x0, x1, 390, 170, 'bm', mx);
        if (means.length > 30) { // Normal curve N(mu, sigma/sqrt n) scaled to the histogram
          var se = P.sd / Math.sqrt(n), path = '', bw = 1, peakCount = means.length * bw / (se * Math.sqrt(2 * Math.PI));
          for (var i = 0; i <= 300; i++) { var v = i / 3, y = means.length * bw * Math.exp(-Math.pow((v - P.mu) / se, 2) / 2) / (se * Math.sqrt(2 * Math.PI)); path += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + (390 - Math.min(y / mx * 170, 200)).toFixed(1); }
          s += '<path d="' + path + '" class="cv thin"/>';
        }
        s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="390" y2="390" class="ax"/>';
        for (var t = 0; t <= 100; t += 10) s += '<text x="' + X(t) + '" y="408" class="tk">' + t + '</text>';
        $(r, '#csvg').innerHTML = s;
        $(r, '#cout').innerHTML = means.length > 1 ? '<div class="ex-stats"><div><span>Mean of the x̄\'s</span><b>' + f(SM.mean(means), 2) + '</b><small>μ = ' + f(P.mu, 2) + '</small></div><div><span>SD of the x̄\'s</span><b>' + f(SM.sd(means), 2) + '</b><small>σ/√n = ' + f(P.sd / Math.sqrt(n), 2) + '</small></div></div><p>' + (n >= 30 ? 'With n = ' + n + ', the CLT says the x̄\'s are approximately Normal, even though the population is ' + POPS[pop].name.toLowerCase() + '.' : 'Try n = 30 or more and watch the shape. The center stays at μ, and the spread shrinks like σ/√n.') + '</p>' : '<p>Take some samples. Each one adds a dot to the bottom graph.</p>';
      }
      r.addEventListener('click', function (e) {
        var b = e.target.closest('[data-g=pop] button');
        if (b) { pop = b.dataset.v; r.querySelectorAll('[data-g=pop] button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); prep(); means = []; last = []; draw(); return; }
        var t = e.target.closest('[data-take]'); if (!t) return;
        if (t.dataset.take === '0') { means = []; last = []; draw(); } else take(+t.dataset.take);
      });
      r.addEventListener('input', function (e) { if (e.target.id === 'cnr') { n = +e.target.value; $(r, '#cn').textContent = n; means = []; last = []; draw(); } });
      prep(); draw();
    }
  };

  /* ---------- 3. Confidence interval capture ---------- */
  var ci = {
    title: 'What Does "95% Confident" Mean?', unit: 'Unit 6',
    blurb: 'Build intervals from many random samples and count how many capture the true proportion.',
    html: function () {
      return '<div class="ex-ctl"><label>True p = <b id="ip">0.60</b> <input type="range" id="ipr" min="0.05" max="0.95" step="0.01" value="0.6"></label>' +
        '<label>n = <b id="in">50</b> <input type="range" id="inr" min="10" max="500" step="10" value="50"></label>' +
        '<div class="seg" data-g="cl"><button data-v="0.80" aria-pressed="false">80%</button><button data-v="0.90" aria-pressed="false">90%</button><button data-v="0.95" aria-pressed="true">95%</button><button data-v="0.99" aria-pressed="false">99%</button></div></div>' +
        '<div class="ex-ctl"><button class="btn" data-mk="1">Make 1 interval</button><button class="btn" data-mk="20">Make 20</button><button class="btn primary" data-mk="100">Make 100</button><button class="lnk" data-mk="0">Reset</button></div>' +
        '<svg id="isvg" viewBox="0 0 680 430" class="ex-svg" role="img" aria-label="Confidence intervals compared with the true proportion"></svg><div class="ex-out" id="iout"></div>';
    },
    mount: function (r) {
      var p = 0.6, n = 50, cl = 0.95, all = [];
      function make(k) { var z = SM.qnorm(1 - (1 - cl) / 2); for (var j = 0; j < k; j++) { var x = 0; for (var i = 0; i < n; i++) if (Math.random() < p) x++; var ph = x / n, me = z * Math.sqrt(ph * (1 - ph) / n); all.push({ ph: ph, lo: ph - me, hi: ph + me, hit: ph - me <= p && p <= ph + me }); } draw(); }
      function draw() {
        var x0 = 40, x1 = 650, X = function (v) { return x0 + Math.max(0, Math.min(1, v)) * (x1 - x0); }, s = '';
        var show = all.slice(-100), rows = 100, top = 14, h = 380 / rows;
        show.forEach(function (c, i) { var y = top + i * h + h / 2; s += '<line x1="' + X(c.lo).toFixed(1) + '" x2="' + X(c.hi).toFixed(1) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="' + (c.hit ? 'hit' : 'miss') + '"/><circle cx="' + X(c.ph).toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.6" class="' + (c.hit ? 'hitd' : 'missd') + '"/>'; });
        s += '<line x1="' + X(p) + '" x2="' + X(p) + '" y1="6" y2="398" class="truth"/><text x="' + (X(p) + 6) + '" y="12" class="lbl">true p = ' + p.toFixed(2) + '</text>';
        s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="400" y2="400" class="ax"/>';
        for (var t = 0; t <= 10; t++) s += '<text x="' + X(t / 10) + '" y="418" class="tk">' + (t / 10).toFixed(1) + '</text>';
        $(r, '#isvg').innerHTML = s;
        var hits = all.filter(function (c) { return c.hit; }).length;
        var warn = n * p < 10 || n * (1 - p) < 10 ? '<p class="warn">Large counts fails here (np or n(1−p) is under 10), so the capture rate can drift below ' + Math.round(cl * 100) + '%.</p>' : '';
        $(r, '#iout').innerHTML = all.length ? '<div class="ex-stats"><div><span>Intervals made</span><b>' + all.length + '</b></div><div><span>Captured the true p</span><b>' + hits + ' (' + f(100 * hits / all.length, 1) + '%)</b><small>expected about ' + Math.round(cl * 100) + '%</small></div></div><p>Each line is one sample\'s interval. Green ones capture p; red ones miss. "' + Math.round(cl * 100) + '% confident" means the <i>method</i> captures p about ' + Math.round(cl * 100) + '% of the time. Any single interval either did or didn\'t.</p>' + warn : '<p>Make some intervals. Higher confidence makes them wider; a bigger n makes them narrower.</p>';
      }
      r.addEventListener('input', function (e) {
        if (e.target.id === 'ipr') { p = +e.target.value; $(r, '#ip').textContent = p.toFixed(2); all = []; draw(); }
        if (e.target.id === 'inr') { n = +e.target.value; $(r, '#in').textContent = n; all = []; draw(); }
      });
      r.addEventListener('click', function (e) {
        var b = e.target.closest('[data-g=cl] button');
        if (b) { cl = +b.dataset.v; r.querySelectorAll('[data-g=cl] button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); all = []; draw(); return; }
        var m = e.target.closest('[data-mk]'); if (!m) return; if (m.dataset.mk === '0') { all = []; draw(); } else make(+m.dataset.mk);
      });
      draw();
    }
  };

  /* ---------- 4. Scatterplot & regression ---------- */
  var PRESETS = {
    pos: [[1, 2.1], [1.8, 2.6], [2.5, 3.9], [3.1, 3.6], [3.8, 4.8], [4.4, 5.6], [5.2, 5.4], [5.9, 6.7], [6.6, 7.4], [7.3, 7.1], [8.1, 8.6], [8.8, 8.9]],
    none: [[1, 5.5], [1.7, 2.8], [2.6, 7.4], [3.3, 4.1], [3.9, 6.6], [4.7, 3.2], [5.4, 7.9], [6.1, 4.6], [6.8, 2.4], [7.5, 6.1], [8.3, 3.9], [9, 5.8]],
    curve: [[0.8, 8.4], [1.6, 6.3], [2.4, 4.8], [3.2, 3.5], [4, 2.8], [4.8, 2.6], [5.6, 2.9], [6.4, 3.7], [7.2, 4.9], [8, 6.5], [8.8, 8.3]],
    neg: [[1.2, 8.7], [2, 8.1], [2.9, 7.6], [3.5, 6.4], [4.2, 6.1], [5, 5.3], [5.7, 4.2], [6.5, 3.9], [7.2, 2.8], [8, 2.5], [8.7, 1.6]]
  };
  function lsrl(pts) {
    var n = pts.length; if (n < 2) return null;
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var mx = SM.mean(xs), my = SM.mean(ys), sx = SM.sd(xs), sy = SM.sd(ys); if (!sx || !sy) return null;
    var r = 0; for (var i = 0; i < n; i++) r += (xs[i] - mx) / sx * (ys[i] - my) / sy; r /= (n - 1);
    var b = r * sy / sx; return { r: r, b: b, a: my - b * mx };
  }
  var scatter = {
    title: 'Scatterplot & Regression Playground', unit: 'Unit 4',
    blurb: 'Drag points, add outliers, and watch r, r², the regression line, and the residual plot change.',
    html: function () {
      return '<div class="ex-ctl"><div class="seg" data-g="pre"><button data-v="pos" aria-pressed="true">Strong positive</button><button data-v="neg" aria-pressed="false">Negative</button><button data-v="none" aria-pressed="false">No relationship</button><button data-v="curve" aria-pressed="false">Curved</button></div>' +
        '<label class="fc-opt"><input type="checkbox" id="sres" checked> Show residuals</label></div>' +
        '<p class="ex-tip">Drag a point to move it. Click an empty spot to add a point. Shift-click (or long-press) a point to remove it.</p>' +
        '<svg id="ssvg" viewBox="0 0 680 520" class="ex-svg drag" role="img" aria-label="Scatterplot with regression line"></svg><div class="ex-out" id="sout"></div>';
    },
    mount: function (r) {
      var pts = PRESETS.pos.map(function (p) { return p.slice(); }), dragI = -1, moved = false, pressT = null;
      var svg = $(r, '#ssvg'), x0 = 50, x1 = 650, y0 = 20, y1 = 340, rb0 = 380, rb1 = 490;
      var X = function (v) { return x0 + v / 10 * (x1 - x0); }, Y = function (v) { return y1 - v / 10 * (y1 - y0); };
      var iX = function (px) { return Math.max(0, Math.min(10, (px - x0) / (x1 - x0) * 10)); }, iY = function (py) { return Math.max(0, Math.min(10, (y1 - py) / (y1 - y0) * 10)); };
      function draw() {
        var L = lsrl(pts), s = '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '" class="plot"/>';
        for (var t = 0; t <= 10; t += 2) s += '<text x="' + X(t) + '" y="' + (y1 + 18) + '" class="tk">' + t + '</text><text x="' + (x0 - 10) + '" y="' + (Y(t) + 4) + '" class="tk" text-anchor="end">' + t + '</text>';
        var resids = [];
        if (L) {
          s += '<line x1="' + X(0) + '" y1="' + Y(L.a) + '" x2="' + X(10) + '" y2="' + Y(L.a + 10 * L.b) + '" class="reg" clip-path="url(#clip)"/>';
          pts.forEach(function (p) { var yh = L.a + L.b * p[0]; resids.push([p[0], p[1] - yh]); if ($(r, '#sres').checked) s += '<line x1="' + X(p[0]) + '" x2="' + X(p[0]) + '" y1="' + Y(p[1]) + '" y2="' + Y(yh) + '" class="res"/>'; });
        }
        pts.forEach(function (p, i) { s += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="8" class="pt' + (i === dragI ? ' on' : '') + '" data-i="' + i + '"/>'; });
        // residual plot
        var rm = Math.max(1, Math.max.apply(null, resids.map(function (q) { return Math.abs(q[1]); }).concat([0])) * 1.15), mid = (rb0 + rb1) / 2;
        s += '<text x="' + x0 + '" y="' + (rb0 - 8) + '" class="lbl">Residual plot</text><rect x="' + x0 + '" y="' + rb0 + '" width="' + (x1 - x0) + '" height="' + (rb1 - rb0) + '" class="plot"/><line x1="' + x0 + '" x2="' + x1 + '" y1="' + mid + '" y2="' + mid + '" class="zero"/>';
        resids.forEach(function (q) { s += '<circle cx="' + X(q[0]) + '" cy="' + (mid - q[1] / rm * (rb1 - rb0) / 2) + '" r="4" class="dot"/>'; });
        svg.innerHTML = '<defs><clipPath id="clip"><rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '"/></clipPath></defs>' + s;
        var o = '';
        if (L) {
          var desc = Math.abs(L.r) >= 0.8 ? 'strong' : Math.abs(L.r) >= 0.5 ? 'moderate' : Math.abs(L.r) >= 0.25 ? 'weak' : 'very weak or no';
          o = '<div class="ex-stats"><div><span>Regression line</span><b>ŷ = ' + f(L.a, 2) + ' ' + (L.b < 0 ? '−' : '+') + ' ' + f(Math.abs(L.b), 2) + 'x</b></div><div><span>r</span><b>' + f(L.r, 3) + '</b><small>' + desc + (Math.abs(L.r) >= 0.25 ? (L.r > 0 ? ' positive' : ' negative') : '') + ' linear</small></div><div><span>r²</span><b>' + f(L.r * L.r * 100, 1) + '%</b><small>of the variation in y explained by x</small></div><div><span>Points</span><b>' + pts.length + '</b></div></div>' +
            '<p>Try it: drag one point far to the right and up or down. Points far out in x pull the line hardest (influential). On the "Curved" data, r is weak but the residual plot shows a clear U, so a line is the wrong model.</p>';
        } else o = '<p>Add at least two points with different x and y values.</p>';
        $(r, '#sout').innerHTML = o;
      }
      svg.addEventListener('pointerdown', function (e) {
        var c = e.target.closest('circle.pt'), q = svgPt(svg, e);
        if (c) {
          var i = +c.dataset.i;
          if (e.shiftKey) { pts.splice(i, 1); draw(); return; }
          dragI = i; moved = false; svg.setPointerCapture(e.pointerId);
          clearTimeout(pressT); pressT = setTimeout(function () { if (!moved && dragI === i && pts.length > 2) { pts.splice(i, 1); dragI = -1; draw(); } }, 650);
        } else if (q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1) { pts.push([iX(q.x), iY(q.y)]); draw(); }
      });
      svg.addEventListener('pointermove', function (e) { if (dragI < 0) return; var q = svgPt(svg, e); moved = true; clearTimeout(pressT); pts[dragI] = [iX(q.x), iY(q.y)]; draw(); });
      function up() { clearTimeout(pressT); if (dragI >= 0) { dragI = -1; draw(); } }
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      r.addEventListener('click', function (e) { var b = e.target.closest('[data-g=pre] button'); if (!b) return; pts = PRESETS[b.dataset.v].map(function (p) { return p.slice(); }); r.querySelectorAll('[data-g=pre] button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); });
      r.addEventListener('change', function (e) { if (e.target.id === 'sres') draw(); });
      draw();
    }
  };

  window.EXPLORERS = { normal: normal, clt: clt, ci: ci, scatter: scatter };
})();
