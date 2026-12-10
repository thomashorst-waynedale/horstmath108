/* Practice tab: routes #practice and #practice-<tool>. Tools come from EXPLORERS and PRACTICE_TOOLS. */
(function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var GROUPS = [
    ['Explore', 'Move things around and watch the statistics change.', ['normal', 'clt', 'ci', 'scatter']],
    ['Practice', 'Questions with instant feedback. New numbers every time.', ['skills', 'drill', 'fix']]
  ];
  function tools() { var t = {}, E = window.EXPLORERS || {}, P = window.PRACTICE_TOOLS || {}; for (var k in E) t[k] = E[k]; for (var j in P) t[j] = P[j]; return t; }
  function visible(S) {
    if (S.show && S.show.tools === false) return {};
    var all = tools(), out = {}, hid = S.hidden || [];
    for (var k in all) if (hid.indexOf('p-' + k) < 0) out[k] = all[k];
    return out;
  }
  function landing(S) {
    var T = visible(S);
    return '<h2>Practice</h2><p class="sub">Tools to explore the big ideas and practice until they stick.</p>' + GROUPS.map(function (g) {
      var list = g[2].filter(function (k) { return T[k]; }); if (!list.length) return '';
      return '<h3 class="gh">' + g[0] + '</h3><p class="sub">' + g[1] + '</p><div class="cards">' + list.map(function (k) {
        return '<a class="card" href="#practice-' + k + '"><span class="num">' + esc(T[k].unit) + '</span><span class="t">' + esc(T[k].title) + '</span><span class="m">' + esc(T[k].blurb) + '</span></a>';
      }).join('') + '</div>';
    }).join('');
  }
  function render(app, S, h) {
    var T = visible(S), m = h.match(/^practice-(\w+)$/), t = m && T[m[1]];
    if (!t) { app.innerHTML = landing(S); return; }
    app.innerHTML = '<a class="back" href="#practice">← All practice</a><h2>' + esc(t.title) + '</h2><p class="sub">' + esc(t.blurb) + '</p><div class="ex" id="exroot">' + t.html() + '</div>';
    t.mount(document.getElementById('exroot'));
  }
  window.PRACTICE = { render: render, visible: visible, has: function (S) { return Object.keys(visible(S)).length > 0; } };
})();
