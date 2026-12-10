(function () {
  var C = window.COURSE, M = window.M108, S = window.SITE_SETTINGS || {};
  var preview = /[?&]preview\b/.test(location.search);
  if (preview) {
    try { var p = JSON.parse(localStorage.getItem('m108-preview') || 'null'); if (p) S = p; } catch (e) {}
  }
  var X = M.context(S, C);
  var app = document.getElementById('app');
  var CAT_ORDER = { slides: 0, notes: 1, practice: 2, keys: 4, review: 3 };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dayById(n) { var f = null; C.units.forEach(function (u) { u.days.forEach(function (d) { if (d.day === n) f = { u: u, d: d }; }); }); return f; }
  function fname(it, d) { return (d ? 'Math 108 Day ' + d.day + ' ' : 'Math 108 ') + it.label + it.file.slice(it.file.lastIndexOf('.')); }

  function chips(items, d) {
    var out = items.slice().sort(function (a, b) { return CAT_ORDER[a.cat] - CAT_ORDER[b.cat]; }).map(function (it) {
      var st = M.state(it, d ? d.day : it.day, X);
      if (!st) return '';
      if (!st.open) return '<span class="chip locked ' + it.cat + '" title="' + esc(st.opens) + '">' + esc(it.label) + ' · ' + esc(st.opens) + '</span>';
      return '<a class="chip ' + it.cat + '" href="' + esc(it.file) + '" target="_blank" rel="noopener">' + esc(it.label) + '</a>';
    }).join('');
    return out;
  }

  function badges(d) {
    var b = '';
    if (X.todayNum === d.day) b += '<span class="badge b-today">Today</span>';
    if (d.quiz) b += '<span class="badge b-quiz">Quiz ' + d.quiz + '</span>';
    if (d.kind === 'test') b += '<span class="badge b-test">' + (d.test === 7 ? 'Final' : 'Test ' + d.test) + '</span>';
    if (d.kind === 'review') b += '<span class="badge b-review">Review</span>';
    return b;
  }

  function dayRow(d) {
    if (d.kind === 'flex' && X.usedFlex && X.usedFlex[d.day]) d = Object.assign({}, d, { title: 'Flex day: used up by the snow day on ' + M.nice(X.usedFlex[d.day]), snowUsed: true });
    var date = X.dates && X.dates[d.day] ? '<span class="dd">' + M.nice(X.dates[d.day], true) + '</span>' : '';
    var c = chips(d.items, d);
    if (d.kind === 'test' && window.STUDY) {
      var sid = d.test === 7 ? 'final' : 't' + d.test, fs = window.STUDY.sets(S).filter(function (f) { return f.id === sid; })[0];
      if (fs) c += '<a class="chip flash" href="#study-' + sid + '">Flashcards</a>';
    }
    if (!c) c = '<span class="none">' + (d.kind === 'test' ? 'Bring your calculator' : d.kind === 'flex' ? (d.snowUsed ? 'No class this day' : 'Catch-up day') : '') + '</span>';
    return '<li class="day ' + d.kind + (X.todayNum === d.day ? ' istoday' : '') + '" id="day-' + d.day + '">' +
      '<div class="dn">Day ' + d.day + date + '</div>' +
      '<div><div class="dt">' + esc(d.title) + badges(d) + '</div>' + (d.sec ? '<div class="ds">OpenStax ' + esc(d.sec) + '</div>' : '') + '</div>' +
      '<div class="chips">' + c + '</div>' + missedPanel(d) + '</li>';
  }

  function missedPanel(d) {
    var M2 = window.MISSED || {}, m = M2[d.day];
    if (S.show && S.show.missed === false) return '';
    if (d.kind === 'test') return (d.day <= X.cur && d.test !== 7) ? '<details class="miss"><summary>Missed the test?</summary><div class="miss-b"><p>See ' + esc(S.teacher || 'your teacher') + ' right away to schedule a make-up. Study with the flashcards and the review sheet in the meantime.</p></div></details>' : '';
    if (!m || d.day > X.cur) return '';
    var has = function (cat) { return d.items.some(function (it) { var st = M.state(it, d.day, X); return it.cat === cat && st; }); };
    var steps = [];
    if (has('slides')) steps.push('Go through the <b>slides</b> for Day ' + d.day + '.');
    if (has('notes')) steps.push('Fill in the <b>notes</b> using the slides.');
    if (has('review')) steps.push('Work through the <b>review handout</b>' + (d.kind === 'review' ? ' and check the key with ' + esc(S.teacher || 'your teacher') : '') + '.');
    if (has('practice')) steps.push('Do the <b>practice sheet</b>' + (has('keys') ? ', then check it with the key' : '') + '.');
    var g = m[2] && (C.guides || []).filter(function (x) { return x.n.toLowerCase() === m[2]; })[0];
    if (g && guidesVisible().indexOf(g) > -1) steps.push('Read <a href="' + esc(g.file) + '" target="_blank" rel="noopener">Guide ' + esc(g.n) + ': ' + esc(g.label) + '</a>.');
    if (d.quiz) steps.push('See ' + esc(S.teacher || 'your teacher') + ' to make up <b>Quiz ' + d.quiz + '</b>.');
    steps.push('Bring questions to the next class.');
    return '<details class="miss"><summary>Missed class?</summary><div class="miss-b"><p><span>In class</span>' + esc(m[0]) + '</p><p><span>Key idea</span>' + esc(m[1]) + '</p><p><span>To catch up</span></p><ol>' + steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div></details>';
  }

  function checklist(u) {
    var L = (window.CHECKLISTS || {})[u.n];
    if (!L || (S.show && S.show.checklists === false)) return '';
    var key = 'm108-ican-u' + u.n, saved = [];
    try { saved = JSON.parse(localStorage.getItem(key) || '[]') || []; } catch (e) {}
    var t = u.days.filter(function (d) { return d.kind === 'test'; })[0];
    var head = t ? (t.test === 7 ? 'Before the final' : 'Before Test ' + t.test) : 'By the end of this unit';
    return '<details class="ican" data-key="' + key + '"><summary><span>' + head + ': I can…</span><em class="ican-n">' + saved.length + ' of ' + L.length + '</em></summary><ul>' +
      L.map(function (x, i) { return '<li><label><input type="checkbox" data-ican="' + i + '"' + (saved.indexOf(i) > -1 ? ' checked' : '') + '> ' + esc(x) + '</label></li>'; }).join('') +
      '</ul><p class="ican-note">Your checks are saved on this device only.</p></details>';
  }

  function range(u) { var a = u.days[0].day, b = u.days[u.days.length - 1].day; return 'Days ' + a + '–' + b; }
  function unitOf(n) { var r = null; C.units.forEach(function (u) { u.days.forEach(function (d) { if (d.day === n) r = u; }); }); return r; }

  function todayCard() {
    var n = X.todayNum, lbl = 'Today';
    if (!n && X.latest && isFinite(X.latest)) { n = Math.min(X.latest, X.last); lbl = X.dates ? 'Most recent class' : 'Latest class'; }
    if (!n) return '';
    var f = dayById(n); if (!f) return '';
    var d = f.d, c = chips(d.items, d);
    var date = X.dates && X.dates[n] ? ' · ' + M.nice(X.dates[n], true) : '';
    return '<section class="today"><div class="lbl">' + lbl + date + '</div><h3>Day ' + n + ': ' + esc(d.title) + badges(d) + '</h3>' +
      (c ? '<div class="chips" style="justify-content:flex-start">' + c + '</div>' : '') +
      ' <p class="sub" style="margin:8px 0 0"><a href="#unit-' + f.u.n + '">See all of Unit ' + f.u.n + ' →</a></p></section>';
  }

  function viewUnits() {
    var cur = X.todayNum || (isFinite(X.latest) ? X.latest : 0);
    var cards = C.units.map(function (u) {
      var lessons = u.days.filter(function (d) { return d.kind === 'class'; }).length, revs = u.days.filter(function (d) { return d.kind === 'review'; }).length;
      var bits = [range(u), lessons ? lessons + ' lessons' : revs + ' review days'];
      u.days.forEach(function (d) { if (d.kind === 'test') { var t = d.test === 7 ? 'Final exam' : 'Test ' + d.test; if (bits.indexOf(t) < 0) bits.push(t); } });
      var a = u.days[0].day, b = u.days[u.days.length - 1].day, pct = 0;
      if (cur) pct = Math.max(0, Math.min(1, (cur - a + 1) / (b - a + 1)));
      return '<a class="card' + (cur >= a && cur <= b ? ' now' : '') + '" href="#unit-' + u.n + '"><span class="num">Unit ' + u.n + '</span><span class="t">' + esc(u.title) + '</span><span class="m">' + bits.join(' · ') + '</span>' +
        (cur ? '<span class="bar" aria-hidden="true"><i style="width:' + Math.round(pct * 100) + '%"></i></span>' : '') + '</a>';
    }).join('');
    return todayCard() + '<h2>Units</h2><p class="sub">Pick a unit to see every class day with its slides, notes, and practice.</p><div class="cards">' + cards + '</div>';
  }

  function viewUnit(n, focus) {
    var u = C.units.filter(function (x) { return x.n === n; })[0];
    if (!u) return viewUnits();
    var prev = C.units.filter(function (x) { return x.n === n - 1; })[0], next = C.units.filter(function (x) { return x.n === n + 1; })[0];
    return '<a class="back" href="#units">← All units</a><h2>Unit ' + u.n + ': ' + esc(u.title) + '</h2><p class="sub">' + range(u) + '</p>' + unitGuides(u.n) + checklist(u) +
      '<ol class="days">' + u.days.map(dayRow).join('') + '</ol>' +
      '<nav class="unav">' + (prev ? '<a href="#unit-' + prev.n + '">← Unit ' + prev.n + '</a>' : '<span></span>') + (next ? '<a href="#unit-' + next.n + '">Unit ' + next.n + ' →</a>' : '') + '</nav>';
  }

  function cls(d) { return d.kind === 'class' ? (d.quiz ? 'quiz' : 'class') : d.kind; }
  function cell(d, dateStr) {
    var tag = d.kind === 'test' ? (d.test === 7 ? 'Final' : 'Test ' + d.test) : d.quiz ? 'Quiz ' + d.quiz : '';
    return '<a class="cell ' + cls(d) + (X.todayNum === d.day ? ' istoday' : '') + '" href="#day-' + d.day + '">' +
      (dateStr ? '<span class="cd">' + dateStr + '</span>' : '') + '<span class="cn">Day ' + d.day + (tag ? ' · ' + tag : '') + '</span><span class="ct">' + esc(d.title) + '</span></a>';
  }

  function viewCalendar() {
    var legend = '<div class="legend"><span style="--c:var(--acc)">Lesson</span><span style="--c:var(--gold)">Quiz</span><span style="--c:var(--violet)">Review</span><span style="--c:var(--red)">Test</span></div>';
    var all = []; C.units.forEach(function (u) { u.days.forEach(function (d) { all.push(d); }); });
    all.sort(function (a, b) { return a.day - b.day; });
    var head = '<h2>Calendar</h2><p class="sub">Every class day in order. Click a day to see its files.</p>' + legend;
    if (!X.dates) {
      return head + '<div class="grid" style="--cols:5">' + all.map(function (d) { return cell(d, ''); }).join('') + '</div>';
    }
    var meets = (S.meets && S.meets.length ? S.meets : [1, 2, 3, 4, 5]).slice().sort();
    var lo = Math.min.apply(null, meets), hi = Math.max.apply(null, meets), cols = hi - lo + 1;
    var byDate = {}; all.forEach(function (d) { if (X.dates[d.day]) byDate[X.dates[d.day]] = d; });
    var start = M.parse(X.dates[all[0].day]), end = M.parse(X.dates[all[all.length - 1].day]);
    var html = head, m = new Date(start.getFullYear(), start.getMonth(), 1);
    while (m <= end) {
      var y = m.getFullYear(), mo = m.getMonth(), cells = '', wd = '';
      for (var k = lo; k <= hi; k++) wd += '<div class="wd">' + M.WD[k] + '</div>';
      var wk = new Date(y, mo, 1); wk.setDate(wk.getDate() - ((wk.getDay() - lo + 7) % 7));
      var eom = new Date(y, mo + 1, 0);
      for (; wk <= eom; wk.setDate(wk.getDate() + 7)) {
        var row = '', used = false;
        for (var k3 = 0; k3 < cols; k3++) {
          var d = new Date(wk); d.setDate(wk.getDate() + k3);
          if (d.getMonth() !== mo) { row += '<div class="cell blank"></div>'; continue; }
          if (d >= start && d <= end) used = true;
          var key = M.iso(d), cd = byDate[key];
          row += cd ? cell(cd, M.nice(key)) : X.snow[key] ? '<div class="cell off snow"><span class="cd">' + M.nice(key) + '</span>❄ Snow day</div>' : '<div class="cell off"><span class="cd">' + M.nice(key) + '</span>' + (d >= start && d <= end ? 'No class' : '') + '</div>';
        }
        if (used) cells += row;
      }
      html += '<section class="month"><h3>' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mo] + ' ' + y + '</h3><div class="grid" style="--cols:' + cols + '">' + wd + cells + '</div></section>';
      m = new Date(y, mo + 1, 1);
    }
    return html;
  }

  function viewResources() {
    var items = C.resources.map(function (r) {
      var c = chips([r], null); if (!c) return '';
      return '<div class="ritem"><h3>' + esc(r.label) + '</h3><p>' + esc(r.note || '') + '</p><div class="chips">' + c.replace('>' + esc(r.label) + '<', '>' + (r.file.slice(-4) === '.csv' ? 'Download CSV' : 'Open PDF') + '<') + '</div></div>';
    }).join('');
    items += '<div class="ritem"><h3>Textbook</h3><p>OpenStax <i>Introductory Statistics 2e</i>. Free to read online or download. Section numbers on each class day point here.</p><div class="chips"><a class="chip review" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">Open textbook</a></div></div>';
    return '<h2>Resources</h2><p class="sub">Things you\'ll use all year.</p><div class="res">' + items + '</div>';
  }


  function guidesVisible() { return (C.guides || []).filter(function (g) { var st = M.state(g, 0, X); return st && st.open; }); }
  function guideChip(g, text) { return '<a class="chip guides" href="' + esc(g.file) + '" target="_blank" rel="noopener">' + esc(text || ('Guide ' + g.n + ': ' + g.label)) + '</a>'; }
  function unitGuides(n) {
    var gs = guidesVisible().filter(function (g) { return g.group !== 'start' && g.units.indexOf(n) > -1; });
    if (!gs.length) return '';
    return '<div class="uguides"><span>Guides for this unit</span>' + gs.map(function (g) { return guideChip(g); }).join('') + '</div>';
  }

  var PICK = {
    'mean-one-test': ['1', 'T-Test'], 'mean-one-int': ['2', 'TInterval'],
    'mean-two-test': ['5', '2-SampTTest (Pooled: No)'], 'mean-two-int': ['5', '2-SampTInt (Pooled: No)'],
    'mean-pair-test': ['6', 'T-Test on the list of differences'], 'mean-pair-int': ['6', 'TInterval on the list of differences'],
    'prop-one-test': ['3', '1-PropZTest'], 'prop-one-int': ['4', '1-PropZInt'],
    'prop-two-test': ['7', '2-PropZTest'], 'prop-two-int': ['7', '2-PropZInt'],
    'cat-gof': ['8', 'χ²GOF-Test'], 'cat-two': ['9', 'χ²-Test with matrix [A]']
  };
  var pick = { data: null, groups: null, goal: null };
  function chooser() {
    function opt(k, v, t) { return '<button class="pk" data-pk="' + k + '" data-v="' + v + '" aria-pressed="' + (pick[k] === v) + '">' + t + '</button>'; }
    var h = '<section class="chooser"><h3>Which procedure do I use?</h3>' +
      '<div class="pq"><span class="pn">1</span><div><p>What kind of data?</p>' + opt('data', 'mean', 'A number for each person (mean)') + opt('data', 'prop', 'Yes/no for each person (proportion)') + opt('data', 'cat', 'Categories: 3+ groups or two variables') + '</div></div>';
    if (pick.data === 'cat') {
      h += '<div class="pq"><span class="pn">2</span><div><p>What are you checking?</p>' + opt('groups', 'gof', 'One variable against a claimed distribution') + opt('groups', 'two', 'Two variables, or the same variable in several groups') + '</div></div>';
    } else if (pick.data) {
      h += '<div class="pq"><span class="pn">2</span><div><p>How many samples?</p>' + opt('groups', 'one', 'One sample') + opt('groups', 'two', 'Two independent groups') + (pick.data === 'mean' ? opt('groups', 'pair', 'Paired: same people twice, or matched') : '') + '</div></div>' +
        '<div class="pq"><span class="pn">3</span><div><p>What does the question ask?</p>' + opt('goal', 'test', 'Is there evidence that…? (test)') + opt('goal', 'int', 'Estimate how much (interval)') + '</div></div>';
    }
    var key = pick.data === 'cat' ? (pick.groups ? 'cat-' + pick.groups : '') : (pick.data && pick.groups && pick.goal ? pick.data + '-' + pick.groups + '-' + pick.goal : '');
    var r = PICK[key];
    if (r) {
      var g = (C.guides || []).filter(function (x) { return x.n === r[0]; })[0], vis = g && guidesVisible().indexOf(g) > -1;
      h += '<div class="pres"><div><span class="pl">Use</span><b>' + (g ? esc(g.label) : '') + '</b><span class="pl">TI-84</span><code>STAT → TESTS → ' + esc(r[1]) + '</code></div>' + (vis ? guideChip(g, 'Open Guide ' + g.n) : '') + '</div>';
    }
    return h + '</section>';
  }

  function viewGuides() {
    var gs = guidesVisible();
    var groups = [['start', 'Start here', 'Read these first. They work for every unit.'], ['before', 'Before inference', 'Units 1–6: design, describing data, Normal, regression, probability, sampling.'], ['infer', 'Inference procedures', 'One guide for each test and interval: hypotheses, conditions, calculator steps, and a model write-up.']];
    var body = groups.map(function (gr) {
      var list = gs.filter(function (g) { return g.group === gr[0]; });
      if (!list.length) return '';
      return '<h3 class="gh">' + gr[1] + '</h3><p class="sub">' + gr[2] + '</p><div class="res">' + list.map(function (g) {
        var u = g.units.length >= 10 ? 'All year' : g.units.length > 2 ? 'Units ' + g.units[0] + '–' + g.units[g.units.length - 1] : (g.units.length > 1 ? 'Units ' : 'Unit ') + g.units.join(', ');
        return '<div class="ritem guide"><div class="gtop"><span class="gnum">' + esc(g.n) + '</span><span class="gu">' + u + '</span></div><h3>' + esc(g.label) + '</h3><p>' + esc(g.note) + '</p><div class="chips">' + guideChip(g, 'Open PDF') + '</div></div>';
      }).join('') + '</div>';
    }).join('');
    return '<h2>Guides</h2><p class="sub">One-page references for each skill and procedure. Copy from them onto your 4×6 card.</p>' + chooser() + body;
  }

  function setTab(tab) {
    document.querySelectorAll('.tabs a').forEach(function (a) { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  if (window.STUDY) window.STUDY.refresh = function () { window.STUDY.render(app, S, location.hash.slice(1)); };

  function route() {
    var h = location.hash.replace('#', '') || 'units', html, focus = 0, tab = 'units';
    var m;
    if ((m = h.match(/^unit-(\d+)$/))) html = viewUnit(+m[1]);
    else if ((m = h.match(/^day-(\d+)$/))) { var u = unitOf(+m[1]); focus = +m[1]; html = u ? viewUnit(u.n) : viewUnits(); }
    else if (h === 'calendar') { html = viewCalendar(); tab = 'calendar'; }
    else if (h === 'resources') { html = viewResources(); tab = 'resources'; }
    else if (h === 'guides') { html = viewGuides(); tab = 'guides'; }
    else if (/^practice/.test(h) && window.PRACTICE) { window.PRACTICE.render(app, S, h); setTab('practice'); window.scrollTo(0, 0); return; }
    else if (/^study/.test(h) && window.STUDY) { tab = 'study'; window.STUDY.render(app, S, h); setTab(tab); window.scrollTo(0, 0); return; }
    else html = viewUnits();
    app.innerHTML = html;
    setTab(tab);
    if (focus) { var el = document.getElementById('day-' + focus); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); } }
    else window.scrollTo(0, 0);
  }

  // header bits
  var who = document.getElementById('who');
  if (who) who.innerHTML = esc(S.teacher || '') + (S.email ? ' · <a href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a>' : '');
  if (window.STUDY && !window.STUDY.sets(S).length) { var ft = document.querySelector('.tabs a[data-tab=study]'); if (ft) ft.remove(); }
  if (!window.PRACTICE || !window.PRACTICE.has(S)) { var pt = document.querySelector('.tabs a[data-tab=practice]'); if (pt) pt.remove(); }
  if (!guidesVisible().length) { var gt = document.querySelector('.tabs a[data-tab=guides]'); if (gt) gt.remove(); }
  app.addEventListener('change', function (e) {
    var c = e.target.closest('[data-ican]'); if (!c) return;
    var box = c.closest('.ican'), on = [];
    box.querySelectorAll('[data-ican]').forEach(function (x) { if (x.checked) on.push(+x.dataset.ican); });
    box.querySelector('.ican-n').textContent = on.length + ' of ' + box.querySelectorAll('[data-ican]').length;
    try { localStorage.setItem(box.dataset.key, JSON.stringify(on)); } catch (err) {}
  });
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pk]'); if (!b) return;
    var k = b.dataset.pk, v = b.dataset.v;
    if (k === 'data' && pick.data !== v) { pick.groups = null; pick.goal = null; }
    if (k === 'groups' && v === 'pair' && pick.data !== 'mean') return;
    pick[k] = v;
    var y = window.scrollY; app.innerHTML = viewGuides(); window.scrollTo(0, y);
  });
  var ann = document.getElementById('announce');
  var msg = '';
  if (preview) msg += '<div class="announce preview"><div class="wrap">Preview of your unsaved settings from the teacher page. Students won\'t see this until you upload the new settings.js.</div></div>';
  if (X.snow && X.snow[X.today] && X.dates) {
    var nx = 0; for (var dn in X.dates) if (X.dates[dn] > X.today && (!nx || +dn < nx)) nx = +dn;
    msg += '<div class="announce snowbar"><div class="wrap">❄ Snow day today, no class.' + (nx ? ' Day ' + nx + ' is now ' + M.nice(X.dates[nx], true) + '.' : '') + ' Stay safe!</div></div>';
  }
  if (S.announcement) msg += '<div class="announce"><div class="wrap">' + esc(S.announcement) + '</div></div>';
  ann.innerHTML = msg;
  window.addEventListener('hashchange', route);
  route();
})();
