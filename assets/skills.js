/* Self-check practice: random problems with instant feedback. Registers PRACTICE_TOOLS.skills */
(function () {
  var SM = window.SM, f = SM.fmt, R = SM.rint, P = SM.pick;
  function r2(x) { return Math.round(x * 100) / 100; }
  function r4(x) { return Math.round(x * 10000) / 10000; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n2(x) { return f(x, 2); }

  var GEN = [
    { id: 'z', unit: 2, name: 'z-scores', make: function () {
      var c = P([['quiz score', 'points', 78, 8], ['commute time', 'minutes', 24, 6], ['reaction time', 'milliseconds', 250, 30], ['phone battery life', 'hours', 14, 2.5], ['shoe size', '', 9.5, 1.4]]);
      var x = r2(c[2] + c[3] * (R(-25, 25) / 10)), z = (x - c[2]) / c[3];
      return { q: 'A class\'s ' + c[0] + 's have mean ' + c[2] + ' and standard deviation ' + c[3] + (c[1] ? ' ' + c[1] : '') + '. Find the z-score for a ' + c[0] + ' of ' + x + '.',
        a: [{ label: 'z', v: z, tol: 0.011 }],
        sol: 'z = (x − mean) ÷ SD = (' + x + ' − ' + c[2] + ') ÷ ' + c[3] + ' = <b>' + n2(z) + '</b>. The value is ' + n2(Math.abs(z)) + ' standard deviations ' + (z >= 0 ? 'above' : 'below') + ' the mean.' };
    } },
    { id: 'narea', unit: 3, name: 'Normal areas', make: function () {
      var c = P([['Lengths of adult largemouth bass', 'inches', 15.2, 2.4], ['Bottles of sports drink', 'mL', 591, 6], ['Battery lifetimes', 'hours', 410, 35], ['Daily water intake', 'ounces', 64, 12], ['Lengths of songs on a playlist', 'minutes', 3.6, 0.7]]);
      var mu = c[2], sd = c[3], t = P(['lt', 'gt', 'btw']), a = r2(mu + sd * R(-22, 22) / 10), b = r2(a + sd * R(5, 20) / 10), area, txt, cmd;
      if (t === 'lt') { area = SM.normalcdf(-1e99, a, mu, sd); txt = 'less than ' + a; cmd = 'normalcdf(−1E99, ' + a + ', ' + mu + ', ' + sd + ')'; }
      else if (t === 'gt') { area = SM.normalcdf(a, 1e99, mu, sd); txt = 'more than ' + a; cmd = 'normalcdf(' + a + ', 1E99, ' + mu + ', ' + sd + ')'; }
      else { area = SM.normalcdf(a, b, mu, sd); txt = 'between ' + a + ' and ' + b; cmd = 'normalcdf(' + a + ', ' + b + ', ' + mu + ', ' + sd + ')'; }
      return { q: c[0] + ' are approximately Normal with mean ' + mu + ' and standard deviation ' + sd + ' ' + c[1] + '. What proportion are ' + txt + ' ' + c[1] + '? (4 decimal places)',
        a: [{ label: 'proportion', v: area, tol: 0.0025 }], sol: '<code>' + cmd + '</code> = <b>' + f(area, 4) + '</b>. Sketch the curve and shade ' + (t === 'lt' ? 'to the left' : t === 'gt' ? 'to the right' : 'between the two values') + ' first.' };
    } },
    { id: 'pct', unit: 3, name: 'Percentiles (invNorm)', make: function () {
      var c = P([['Bowling scores in a league', '', 165, 22], ['Weights of adult golden retrievers', 'pounds', 66, 7], ['Times to finish a 400-piece puzzle', 'minutes', 95, 18], ['Weekly allowances', 'dollars', 22, 6]]);
      var p = P([0.10, 0.15, 0.20, 0.25, 0.75, 0.80, 0.90, 0.95, 0.99]), top = Math.random() < 0.4 && p > 0.5, area = top ? r2(1 - p) : p;
      var x = SM.invNorm(p, c[2], c[3]);
      return { q: c[0] + ' are approximately Normal with mean ' + c[2] + ' and standard deviation ' + c[3] + (c[1] ? ' ' + c[1] : '') + '. ' + (top ? 'What value marks the top ' + Math.round(area * 100) + '%?' : 'Find the ' + Math.round(p * 100) + 'th percentile.') + ' (2 decimal places)',
        a: [{ label: 'value', v: x, tol: Math.max(0.011, c[3] * 0.004) }],
        sol: (top ? 'The top ' + Math.round(area * 100) + '% has ' + Math.round(p * 100) + '% below it. ' : '') + '<code>invNorm(' + p + ', ' + c[2] + ', ' + c[3] + ')</code> = <b>' + n2(x) + '</b>.' };
    } },
    { id: 'reg', unit: 4, name: 'Predictions & residuals', make: function () {
      var c = P([['practice problems completed', 'quiz score', 52, 1.9, [5, 20], 'points'], ['outside temperature (°F)', 'ice cream cones sold', -45, 3.2, [55, 95], 'cones'], ['weight of a car (thousands of lb)', 'highway mpg', 48, -5.2, [2, 5], 'mpg'], ['height (inches)', 'arm span (inches)', 1.2, 0.98, [58, 76], 'inches']]);
      var a = c[2] + R(-20, 20) / 10, b = c[3], x = R(c[4][0], c[4][1]), yh = a + b * x, y = r2(yh + R(-15, 15) / 10 * Math.abs(b) + (Math.random() < 0.5 ? -1 : 1) * 0.5), res = y - yh;
      a = r2(a);
      yh = a + b * x; res = y - yh;
      return { q: 'The regression line for predicting ' + c[1] + ' from ' + c[0] + ' is <b>ŷ = ' + n2(a) + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + 'x</b>. One case has x = ' + x + ' and an actual y of ' + y + '. Find the predicted value and the residual.',
        a: [{ label: 'ŷ', v: yh, tol: 0.011 }, { label: 'residual', v: res, tol: 0.021 }],
        sol: 'ŷ = ' + n2(a) + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + '(' + x + ') = <b>' + n2(yh) + '</b>. Residual = actual − predicted = ' + y + ' − ' + n2(yh) + ' = <b>' + n2(res) + '</b>. The point is ' + (res >= 0 ? 'above' : 'below') + ' the line, so the line ' + (res >= 0 ? 'under' : 'over') + '-predicted.' };
    } },
    { id: 'cond', unit: 5, name: 'Two-way table probability', make: function () {
      var c = P([['Grade', ['Junior', 'Senior'], 'Takes the bus', ['Yes', 'No']], ['Phone', ['iPhone', 'Android'], 'Has a part-time job', ['Yes', 'No']], ['Lunch', ['Buys lunch', 'Brings lunch'], 'Has a pet', ['Yes', 'No']]]);
      var t = [[R(12, 45), R(12, 45)], [R(12, 45), R(12, 45)]], N = t[0][0] + t[0][1] + t[1][0] + t[1][1];
      var r0 = t[0][0] + t[0][1], c0 = t[0][0] + t[1][0], kind = P(['and', 'given', 'or']), ans, ask, sol;
      if (kind === 'and') { ans = t[0][0] / N; ask = 'P(' + c[1][0] + ' and ' + c[2].toLowerCase() + ')'; sol = t[0][0] + ' ÷ ' + N; }
      else if (kind === 'given') { ans = t[0][0] / c0; ask = 'P(' + c[1][0] + ' | ' + c[2].toLowerCase() + ')'; sol = 'Use only the "' + c[3][0] + '" column: ' + t[0][0] + ' ÷ ' + c0; }
      else { ans = (r0 + c0 - t[0][0]) / N; ask = 'P(' + c[1][0] + ' or ' + c[2].toLowerCase() + ')'; sol = '(' + r0 + ' + ' + c0 + ' − ' + t[0][0] + ') ÷ ' + N; }
      var tbl = '<table class="sk-t"><tr><th></th><th>' + c[2] + ': ' + c[3][0] + '</th><th>' + c[3][1] + '</th><th>Total</th></tr>' +
        '<tr><th>' + c[1][0] + '</th><td>' + t[0][0] + '</td><td>' + t[0][1] + '</td><td>' + r0 + '</td></tr><tr><th>' + c[1][1] + '</th><td>' + t[1][0] + '</td><td>' + t[1][1] + '</td><td>' + (t[1][0] + t[1][1]) + '</td></tr>' +
        '<tr><th>Total</th><td>' + c0 + '</td><td>' + (t[0][1] + t[1][1]) + '</td><td>' + N + '</td></tr></table>';
      return { q: 'A survey of students (' + c[0].toLowerCase() + ' vs. ' + c[2].toLowerCase() + '):' + tbl + 'Pick one student at random. Find <b>' + ask + '</b>. (4 decimal places)',
        a: [{ label: 'probability', v: ans, tol: 0.0011 }], sol: sol + ' = <b>' + f(ans, 4) + '</b>.' };
    } },
    { id: 'ev', unit: 5, name: 'Expected value', make: function () {
      var c = P([['number of pets in a household', 'pets'], ['number of texts a student sends during lunch', 'texts'], ['number of correct answers when guessing on 3 questions', 'correct answers'], ['number of siblings', 'siblings']]);
      var xs = [0, 1, 2, 3], w = xs.map(function () { return R(1, 9); }), s = w.reduce(function (a, b) { return a + b; }, 0);
      var ps = w.map(function (v) { return Math.round(v / s * 100) / 100; }); ps[3] = r2(1 - ps[0] - ps[1] - ps[2]);
      if (ps[3] <= 0) { ps = [0.2, 0.35, 0.3, 0.15]; }
      var miss = R(0, 3), E = xs.reduce(function (a, x, i) { return a + x * ps[i]; }, 0);
      var tbl = '<table class="sk-t"><tr><th>x</th>' + xs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>P(x)</th>' + ps.map(function (p, i) { return '<td>' + (i === miss ? '?' : p.toFixed(2)) + '</td>'; }).join('') + '</tr></table>';
      return { q: 'X = the ' + c[0] + '.' + tbl + 'Find the missing probability, then E(X).',
        a: [{ label: 'missing P', v: ps[miss], tol: 0.0051 }, { label: 'E(X)', v: E, tol: 0.011 }],
        sol: 'Missing = 1 − (sum of the others) = <b>' + ps[miss].toFixed(2) + '</b>. E(X) = ' + xs.map(function (x, i) { return x + '(' + ps[i].toFixed(2) + ')'; }).join(' + ') + ' = <b>' + n2(E) + '</b> ' + c[1] + '.' };
    } },
    { id: 'pci', unit: 6, name: 'Interval for a proportion', make: function () {
      var c = P(['have a library card', 'pay for at least one streaming service', 'plan to vote in the next local election', 'own a smart watch', 'used a self-checkout in the past week']);
      var n = P([80, 120, 150, 200, 250, 400, 500, 800]), x = Math.round(n * R(25, 75) / 100), cl = P([90, 95, 99]), z = SM.qnorm(1 - (100 - cl) / 200), ph = x / n, me = z * Math.sqrt(ph * (1 - ph) / n);
      return { q: 'In a random sample of ' + n + ' adults, ' + x + ' ' + c + '. Build a ' + cl + '% confidence interval for the true proportion. (4 decimal places)',
        a: [{ label: 'p̂', v: ph, tol: 0.0011 }, { label: 'lower', v: ph - me, tol: 0.0021 }, { label: 'upper', v: ph + me, tol: 0.0021 }],
        sol: 'p̂ = ' + x + ' ÷ ' + n + ' = ' + f(ph, 4) + '. <code>1-PropZInt</code> with x = ' + x + ', n = ' + n + ', C-Level = .' + cl + ' gives <b>(' + f(ph - me, 4) + ', ' + f(ph + me, 4) + ')</b>. Margin of error = ' + f(me, 4) + '. Check large counts: ' + x + ' and ' + (n - x) + ' are both at least 10.' };
    } },
    { id: 'tci', unit: 6, name: 'Interval for a mean', make: function () {
      var c = P([['minutes of homework per night', 62, 18], ['pages read per week', 45, 15], ['hours of screen time per day', 6.4, 2.1], ['miles driven per week', 140, 45]]);
      var n = P([12, 15, 20, 25, 30, 40]), xb = r2(c[1] * (1 + R(-15, 15) / 100)), s = r2(c[2] * (1 + R(-20, 20) / 100)), cl = P([90, 95, 99]), ts = SM.qt(1 - (100 - cl) / 200, n - 1), me = ts * s / Math.sqrt(n);
      return { q: 'A random sample of ' + n + ' students had a mean of ' + xb + ' ' + c[0] + ' with s = ' + s + '. Build a ' + cl + '% confidence interval for the true mean. (2 decimal places)',
        a: [{ label: 'lower', v: xb - me, tol: Math.max(0.015, s * 0.002) }, { label: 'upper', v: xb + me, tol: Math.max(0.015, s * 0.002) }],
        sol: '<code>TInterval</code> (Stats): x̄ = ' + xb + ', Sx = ' + s + ', n = ' + n + ', C-Level = .' + cl + ' gives <b>(' + n2(xb - me) + ', ' + n2(xb + me) + ')</b>. df = ' + (n - 1) + ', t* = ' + f(ts, 3) + ', margin of error = ' + n2(me) + '.' };
    } },
    { id: 'ttest', unit: 7, name: 'One-sample t test', make: function () {
      var c = P([['A snack company claims its bags average', 'grams', 50, 2.4], ['A gym says members work out an average of', 'minutes per visit', 50, 12], ['A printer maker says its cartridges print an average of', 'pages', 200, 18], ['A coffee shop says its large drinks contain an average of', 'ounces', 20, 0.9]]);
      var mu0 = c[2], s = r2(c[3] * (1 + R(-15, 15) / 100)), n = P([16, 20, 25, 30, 36]), alt = P(['<', '>', '≠']);
      var shift = (alt === '<' ? -1 : alt === '>' ? 1 : P([-1, 1])) * R(1, 5) / 10 * s;
      var xb = r2(mu0 + shift), t = (xb - mu0) / (s / Math.sqrt(n)), df = n - 1, pl = SM.pt(t, df), p = alt === '<' ? pl : alt === '>' ? 1 - pl : 2 * Math.min(pl, 1 - pl);
      return { q: c[0] + ' ' + mu0 + ' ' + c[1] + '. A random sample of ' + n + ' has x̄ = ' + xb + ' and s = ' + s + '. Test H₀: μ = ' + mu0 + ' vs. Hₐ: μ ' + alt + ' ' + mu0 + '. Find the test statistic and the P-value.',
        a: [{ label: 't', v: t, tol: 0.011 }, { label: 'P-value', v: p, tol: Math.max(0.0011, p * 0.02) }],
        sol: '<code>T-Test</code> (Stats), μ₀ = ' + mu0 + ', alternative ' + alt + ': t = (' + xb + ' − ' + mu0 + ') ÷ (' + s + '/√' + n + ') = <b>' + n2(t) + '</b>, df = ' + df + ', P-value = <b>' + f(p, 4) + '</b>. At α = 0.05 we ' + (p < 0.05 ? 'reject H₀: there is convincing evidence that μ ' + alt + ' ' + mu0 + '.' : 'fail to reject H₀: there is not convincing evidence that μ ' + alt + ' ' + mu0 + '.') };
    } },
    { id: 'ptest', unit: 7, name: 'One-proportion z test', make: function () {
      var c = P([['A website says', 'of its visitors use a phone'], ['A school reports that', 'of students eat breakfast'], ['A news story claims', 'of teens have a part-time job'], ['A company says', 'of its orders ship the same day']]);
      var p0 = P([0.30, 0.40, 0.50, 0.60, 0.70, 0.75]), n = P([100, 150, 200, 300, 400]), alt = P(['<', '>', '≠']);
      var ph = p0 + (alt === '<' ? -1 : alt === '>' ? 1 : P([-1, 1])) * R(1, 8) / 100, x = Math.round(ph * n); ph = x / n;
      var z = (ph - p0) / Math.sqrt(p0 * (1 - p0) / n), pl = SM.pnorm(z), p = alt === '<' ? pl : alt === '>' ? 1 - pl : 2 * Math.min(pl, 1 - pl);
      return { q: c[0] + ' ' + Math.round(p0 * 100) + '% ' + c[1] + '. In a random sample of ' + n + ', ' + x + ' did. Test H₀: p = ' + p0 + ' vs. Hₐ: p ' + alt + ' ' + p0 + '. Find z and the P-value.',
        a: [{ label: 'z', v: z, tol: 0.011 }, { label: 'P-value', v: p, tol: Math.max(0.0011, p * 0.02) }],
        sol: '<code>1-PropZTest</code>: p₀ = ' + p0 + ', x = ' + x + ', n = ' + n + '. p̂ = ' + f(ph, 4) + ', z = <b>' + n2(z) + '</b>, P-value = <b>' + f(p, 4) + '</b>. Large counts uses p₀: ' + n + '(' + p0 + ') = ' + r2(n * p0) + ' and ' + n + '(' + r2(1 - p0) + ') = ' + r2(n * (1 - p0)) + ', both at least 10.' };
    } },
    { id: 'chiexp', unit: 9, name: 'Chi-square expected counts', make: function () {
      var rt = [R(40, 120), R(40, 120)], ct = [R(20, 70), R(20, 70), 0], N; ct[2] = rt[0] + rt[1] - ct[0] - ct[1];
      if (ct[2] < 10) { ct = [Math.round((rt[0] + rt[1]) * 0.3), Math.round((rt[0] + rt[1]) * 0.3), 0]; ct[2] = rt[0] + rt[1] - ct[0] - ct[1]; }
      N = rt[0] + rt[1]; var i = R(0, 1), j = R(0, 2), E = rt[i] * ct[j] / N;
      return { q: 'A two-way table has row totals ' + rt[0] + ' and ' + rt[1] + ', and column totals ' + ct.join(', ') + ' (table total ' + N + '). Find the expected count for row ' + (i + 1) + ', column ' + (j + 1) + ', and the degrees of freedom.',
        a: [{ label: 'expected', v: E, tol: 0.011 }, { label: 'df', v: 2, tol: 0.001 }],
        sol: 'Expected = (row total × column total) ÷ table total = ' + rt[i] + ' × ' + ct[j] + ' ÷ ' + N + ' = <b>' + n2(E) + '</b>. df = (2 − 1)(3 − 1) = <b>2</b>.' };
    } }
  ];

  function parse(s) { s = String(s).trim().replace(/[−–]/g, '-').replace(/,/g, ''); if (!s) return NaN; if (/%$/.test(s)) return parseFloat(s) / 100; return parseFloat(s); }

  var tool = {
    title: 'Self-Check Practice', unit: 'Units 2–9',
    blurb: 'Calculator problems with new numbers every time. Check your answer and see the solution.',
    html: function () {
      var units = {}; GEN.forEach(function (g) { units[g.unit] = 1; });
      return '<div class="ex-ctl sk-topics"><select id="sktopic" aria-label="Topic"><option value="all">All topics (mixed)</option>' + GEN.map(function (g) { return '<option value="' + g.id + '">Unit ' + g.unit + ' · ' + esc(g.name) + '</option>'; }).join('') + '</select><span class="sk-score" id="skscore"></span></div><div id="skq"></div>';
    },
    mount: function (r) {
      var cur = null, right = 0, tried = 0, streak = 0;
      function fresh() {
        var t = r.querySelector('#sktopic').value, g = t === 'all' ? P(GEN) : GEN.filter(function (x) { return x.id === t; })[0];
        cur = g.make(); cur.g = g; cur.done = false; draw();
        var inp = r.querySelector('.sk-in input'); if (inp) inp.focus({ preventScroll: true });
      }
      function draw() {
        r.querySelector('#skscore').textContent = tried ? right + ' of ' + tried + ' correct' + (streak > 1 ? ' · streak ' + streak : '') : '';
        r.querySelector('#skq').innerHTML = '<div class="sk-card"><div class="sk-tag">Unit ' + cur.g.unit + ' · ' + esc(cur.g.name) + '</div><div class="sk-q">' + cur.q + '</div>' +
          '<form class="sk-in" autocomplete="off">' + cur.a.map(function (a, i) { return '<label><span>' + a.label + '</span><input inputmode="decimal" data-i="' + i + '"' + (cur.done ? ' disabled' : '') + ' value="' + (a.typed != null ? esc(a.typed) : '') + '"><em class="sk-mark">' + (a.ok == null ? '' : a.ok ? '✓' : '✗') + '</em></label>'; }).join('') +
          '<div class="row-btns" style="justify-content:flex-start;margin-top:4px">' + (cur.done ? '<button class="btn primary" type="button" data-sk="new">New problem →</button>' : '<button class="btn primary" type="submit">Check</button><button class="btn" type="button" data-sk="show">Show solution</button>') + '</div></form>' +
          (cur.done ? '<div class="sk-sol ' + (cur.allOk ? 'ok' : 'no') + '"><b>' + (cur.allOk ? 'Correct!' : cur.gaveUp ? 'Solution' : 'Not quite.') + '</b> ' + cur.sol + (cur.allOk ? '' : '<p class="sk-tolnote">Answers within rounding count as correct.</p>') + '</div>' : '') + '</div>';
      }
      function check(giveUp) {
        var all = true;
        cur.a.forEach(function (a, i) { var el = r.querySelector('.sk-in input[data-i="' + i + '"]'); a.typed = el.value; var v = parse(el.value); a.ok = !giveUp && isFinite(v) && Math.abs(v - a.v) <= a.tol + 1e-9; if (!a.ok) all = false; });
        cur.done = true; cur.allOk = all; cur.gaveUp = giveUp; tried++; if (all) { right++; streak++; } else streak = 0; draw();
        var nb = r.querySelector('[data-sk=new]'); if (nb) nb.focus({ preventScroll: true });
      }
      r.addEventListener('submit', function (e) { e.preventDefault(); if (!cur.done) check(false); });
      r.addEventListener('click', function (e) { var b = e.target.closest('[data-sk]'); if (!b) return; if (b.dataset.sk === 'new') fresh(); else if (b.dataset.sk === 'show') check(true); });
      r.addEventListener('change', function (e) { if (e.target.id === 'sktopic') fresh(); });
      fresh();
    }
  };
  window.PRACTICE_TOOLS = window.PRACTICE_TOOLS || {};
  window.PRACTICE_TOOLS.skills = tool;
  window.SKILL_GENERATORS = GEN;
})();
