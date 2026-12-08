/* Flashcards and Learn mode. Routes: #study (pick a set), #study-t1 ... #study-final */
(function () {
  var F = window.FLASH || [];
  var st = null; // current session
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('m108-fc-' + k) || 'null'); localStorage.setItem('m108-fc-' + k, JSON.stringify(v)); } catch (e) { return null; } }

  function sets(S) {
    var hid = (S.hidden || []), on = !(S.show && S.show.flashcards === false);
    if (!on) return [];
    var list = F.filter(function (f) { return hid.indexOf('fc-' + f.id) < 0; });
    if (list.length && hid.indexOf('fc-final') < 0) {
      var all = []; list.forEach(function (f) { f.cards.forEach(function (c) { all.push(c.concat(f.title)); }); });
      list = list.concat([{ id: 'final', title: 'Final Exam', sub: 'Every card from every test', cards: all, day: 74 }]);
    }
    return list;
  }

  function picker(S) {
    var list = sets(S);
    if (!list.length) return '<h2>Flashcards</h2><p class="sub">Flashcards aren\'t available right now.</p>';
    return '<h2>Flashcards</h2><p class="sub">Pick a test to study. Flip cards, or switch to Learn for multiple choice.</p><div class="cards">' +
      list.map(function (f) {
        var p = store(f.id) || {}, k = (p.known || []).length;
        return '<a class="card" href="#study-' + f.id + '"><span class="num">' + esc(f.title) + '</span><span class="t">' + esc(f.sub) + '</span><span class="m">' + f.cards.length + ' cards' + (k ? ' · ' + k + ' known' : '') + '</span>' +
          (k ? '<span class="bar" aria-hidden="true"><i style="width:' + Math.round(100 * k / f.cards.length) + '%"></i></span>' : '') + '</a>';
      }).join('') + '</div>';
  }

  function start(f, opts) {
    opts = opts || {};
    var saved = store(f.id) || {};
    var idx = opts.only || f.cards.map(function (_, i) { return i; });
    st = { f: f, mode: opts.mode || (st && st.f.id === f.id ? st.mode : 'cards'), order: opts.shuffle === false ? idx : shuffle(idx), i: 0, flip: false,
           reverse: st && st.f.id === f.id ? st.reverse : false, known: saved.known || [], round: { know: [], learn: [] },
           q: null, score: 0, missed: [] };
  }
  function save() { store(st.f.id, { known: st.known }); }

  function front(c) { return st.reverse ? c[1] : c[0]; }
  function back(c) { return st.reverse ? c[0] : c[1]; }

  function head() {
    var f = st.f;
    return '<a class="back" href="#study">← All flashcards</a><h2>' + esc(f.title) + ': ' + esc(f.sub) + '</h2>' +
      '<div class="fc-tools"><div class="seg" role="tablist">' +
      '<button data-act="mode" data-v="cards" aria-pressed="' + (st.mode === 'cards') + '">Flashcards</button>' +
      '<button data-act="mode" data-v="learn" aria-pressed="' + (st.mode === 'learn') + '">Learn</button></div>' +
      '<label class="fc-opt"><input type="checkbox" data-act="reverse"' + (st.reverse ? ' checked' : '') + '> Show definition first</label>' +
      '<button class="lnk" data-act="restart">Shuffle &amp; restart</button></div>';
  }

  function viewCards() {
    var n = st.order.length;
    if (st.i >= n) {
      var learn = st.round.learn;
      return head() + '<div class="fc-done"><h3>Round done</h3><p>You knew <b>' + st.round.know.length + '</b> and are still learning <b>' + learn.length + '</b>.</p><div class="row-btns">' +
        (learn.length ? '<button class="btn primary" data-act="again">Study the ' + learn.length + ' you\'re still learning</button>' : '') +
        '<button class="btn" data-act="restart">Start over with all ' + st.f.cards.length + '</button><button class="btn" data-act="mode" data-v="learn">Try Learn mode</button></div></div>';
    }
    var c = st.f.cards[st.order[st.i]];
    var tag = c[2] ? '<span class="fc-tag">' + esc(c[2]) + '</span>' : '';
    return head() +
      '<div class="fc-meta"><span>Card ' + (st.i + 1) + ' of ' + n + '</span><span>' + st.round.know.length + ' know · ' + st.round.learn.length + ' still learning</span></div>' +
      '<div class="fc-progress"><i style="width:' + Math.round(100 * st.i / n) + '%"></i></div>' +
      '<button class="fc' + (st.flip ? ' flipped' : '') + '" data-act="flip" aria-label="Flip card"><span class="fc-in">' +
        '<span class="fc-face fc-front">' + tag + '<span class="fc-text big">' + esc(front(c)) + '</span><span class="fc-hint">Click or press space to flip</span></span>' +
        '<span class="fc-face fc-back">' + tag + '<span class="fc-text">' + esc(back(c)) + '</span></span></span></button>' +
      '<div class="fc-nav"><button class="btn" data-act="prev"' + (st.i ? '' : ' disabled') + ' aria-label="Previous card">←</button>' +
      '<button class="btn learn" data-act="learn">Still learning</button><button class="btn know" data-act="know">Know it</button>' +
      '<button class="btn" data-act="next" aria-label="Skip">→</button></div>' +
      '<p class="fc-keys">Keys: space flips · ← → move · 1 still learning · 2 know it</p>';
  }

  function newQ() {
    var cards = st.f.cards, ci = st.order[st.i], c = cards[ci];
    var pool = shuffle(cards.map(function (_, i) { return i; }).filter(function (i) { return i !== ci && back(cards[i]) !== back(c); })).slice(0, 3);
    st.q = { ci: ci, opts: shuffle(pool.concat([ci])), pick: null };
  }
  function viewLearn() {
    var n = st.order.length;
    if (st.i >= n) {
      return head() + '<div class="fc-done"><h3>' + st.score + ' / ' + n + ' correct</h3><p>' + (st.missed.length ? 'Review the ones you missed, then try them again.' : 'Every one right. Nice work.') + '</p><div class="row-btns">' +
        (st.missed.length ? '<button class="btn primary" data-act="againlearn">Retry the ' + st.missed.length + ' you missed</button>' : '') +
        '<button class="btn" data-act="restart">Start over</button></div>' +
        (st.missed.length ? '<ul class="fc-missed">' + st.missed.map(function (i) { var c = st.f.cards[i]; return '<li><b>' + esc(c[0]) + '</b> ' + esc(c[1]) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }
    if (!st.q || st.q.ci !== st.order[st.i]) newQ();
    var q = st.q, c = st.f.cards[q.ci], done = q.pick !== null;
    return head() +
      '<div class="fc-meta"><span>Question ' + (st.i + 1) + ' of ' + n + '</span><span>' + st.score + ' correct</span></div>' +
      '<div class="fc-progress"><i style="width:' + Math.round(100 * st.i / n) + '%"></i></div>' +
      '<div class="lq"><p class="lq-k">' + (st.reverse ? 'Which term matches?' : 'Which definition matches?') + '</p><p class="lq-q">' + esc(front(c)) + '</p><div class="lq-opts">' +
      q.opts.map(function (i, k) {
        var cls = '';
        if (done) cls = i === q.ci ? ' right' : (i === q.pick ? ' wrong' : ' dim');
        return '<button class="lq-o' + cls + '" data-act="pick" data-v="' + i + '"' + (done ? ' disabled' : '') + '><span class="lq-n">' + (k + 1) + '</span>' + esc(back(st.f.cards[i])) + '</button>';
      }).join('') + '</div>' +
      (done ? '<div class="lq-fb ' + (q.pick === q.ci ? 'ok' : 'no') + '">' + (q.pick === q.ci ? 'Correct.' : 'Not quite. The answer is highlighted.') + ' <button class="btn primary" data-act="nextq">Next →</button></div>' : '<p class="fc-keys">Keys: 1–4 to answer · Enter for next</p>') +
      '</div>';
  }

  function render(app, S, h) {
    var m = h.match(/^study-(\w+)$/);
    var list = sets(S);
    var f = m && list.filter(function (x) { return x.id === m[1]; })[0];
    if (!f) { st = null; app.innerHTML = picker(S); return; }
    if (!st || st.f.id !== f.id) start(f);
    app.innerHTML = st.mode === 'learn' ? viewLearn() : viewCards();
  }

  function act(a, v) {
    if (!st) return;
    var n = st.order.length;
    if (a === 'flip') st.flip = !st.flip;
    else if (a === 'next') { if (st.i < n) { st.i++; st.flip = false; } }
    else if (a === 'prev') { if (st.i > 0) { st.i--; st.flip = false; } }
    else if (a === 'know' || a === 'learn') {
      var ci = st.order[st.i];
      if (a === 'know') { st.round.know.push(ci); if (st.known.indexOf(ci) < 0) st.known.push(ci); }
      else { st.round.learn.push(ci); st.known = st.known.filter(function (x) { return x !== ci; }); }
      save(); st.i++; st.flip = false;
    }
    else if (a === 'again') { var l = st.round.learn.slice(); start(st.f, { only: l, mode: 'cards' }); }
    else if (a === 'againlearn') { var ms = st.missed.slice(); start(st.f, { only: ms, mode: 'learn' }); }
    else if (a === 'restart') start(st.f, { mode: st.mode });
    else if (a === 'mode') { start(st.f, { mode: v }); }
    else if (a === 'reverse') { st.reverse = !st.reverse; st.flip = false; st.q = null; }
    else if (a === 'pick') { if (st.q && st.q.pick === null) { st.q.pick = +v; if (+v === st.q.ci) st.score++; else st.missed.push(st.q.ci); } }
    else if (a === 'nextq') { if (st.q && st.q.pick !== null) { st.i++; st.q = null; } }
    window.STUDY.refresh();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || !st || !/^#study-/.test(location.hash)) return;
    if (b.dataset.act === 'reverse') { act('reverse'); return; }
    e.preventDefault(); act(b.dataset.act, b.dataset.v);
  });
  document.addEventListener('keydown', function (e) {
    if (!st || !/^#study-/.test(location.hash) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.matches('input,textarea,select')) return;
    var k = e.key;
    if (st.mode === 'cards') {
      if (k === ' ' || k === 'Enter') { if (e.target.matches('button') && k === 'Enter') return; e.preventDefault(); act('flip'); }
      else if (k === 'ArrowRight') act('next'); else if (k === 'ArrowLeft') act('prev');
      else if (k === '1') act('learn'); else if (k === '2') act('know');
    } else {
      if (/^[1-4]$/.test(k) && st.q && st.q.pick === null) { var o = st.q.opts[+k - 1]; if (o !== undefined) act('pick', o); }
      else if (k === 'Enter' && st.q && st.q.pick !== null) { e.preventDefault(); act('nextq'); }
    }
  });

  window.STUDY = { render: render, sets: sets, refresh: function () {} };
})();
