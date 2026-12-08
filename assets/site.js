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
    var date = X.dates && X.dates[d.day] ? '<span class="dd">' + M.nice(X.dates[d.day], true) + '</span>' : '';
    var c = chips(d.items, d);
    if (d.kind === 'test' && window.STUDY) {
      var sid = d.test === 7 ? 'final' : 't' + d.test, fs = window.STUDY.sets(S).filter(function (f) { return f.id === sid; })[0];
      if (fs) c += '<a class="chip flash" href="#study-' + sid + '">Flashcards</a>';
    }
    if (!c) c = '<span class="none">' + (d.kind === 'test' ? 'Bring your calculator' : d.kind === 'flex' ? 'Catch-up day' : '') + '</span>';
    return '<li class="day ' + d.kind + (X.todayNum === d.day ? ' istoday' : '') + '" id="day-' + d.day + '">' +
      '<div class="dn">Day ' + d.day + date + '</div>' +
      '<div><div class="dt">' + esc(d.title) + badges(d) + '</div>' + (d.sec ? '<div class="ds">OpenStax ' + esc(d.sec) + '</div>' : '') + '</div>' +
      '<div class="chips">' + c + '</div></li>';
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
    return '<a class="back" href="#units">← All units</a><h2>Unit ' + u.n + ': ' + esc(u.title) + '</h2><p class="sub">' + range(u) + '</p>' +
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
          row += cd ? cell(cd, M.nice(key)) : '<div class="cell off"><span class="cd">' + M.nice(key) + '</span>' + (d >= start && d <= end ? 'No class' : '') + '</div>';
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
  var ann = document.getElementById('announce');
  var msg = '';
  if (preview) msg += '<div class="announce preview"><div class="wrap">Preview of your unsaved settings from the teacher page. Students won\'t see this until you upload the new settings.js.</div></div>';
  if (S.announcement) msg += '<div class="announce"><div class="wrap">' + esc(S.announcement) + '</div></div>';
  ann.innerHTML = msg;
  window.addEventListener('hashchange', route);
  route();
})();
