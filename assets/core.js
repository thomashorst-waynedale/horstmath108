/* Shared logic: dates and what is visible. Used by index.html and teacher.html. */
(function () {
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nice(s, long) { var d = parse(s); return (long ? WD[d.getDay()] + ', ' : '') + MON[d.getMonth()] + ' ' + d.getDate(); }
  function valid(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '').trim()); }

  function skipSet(list) {
    var set = {};
    (list || []).forEach(function (x) {
      x = String(x).trim(); if (!x) return;
      var r = x.split('..');
      if (r.length === 2 && valid(r[0]) && valid(r[1])) {
        for (var d = parse(r[0]); d <= parse(r[1]); d.setDate(d.getDate() + 1)) set[iso(d)] = 1;
      } else if (valid(x)) set[x] = 1;
    });
    return set;
  }

  /* day number -> "YYYY-MM-DD", or null when no first day is set */
  function snowList(s) { return (s.snowDays || []).map(function (x) { return typeof x === 'string' ? { date: x, flexDay: null } : x; }).filter(function (x) { return valid(x.date); }); }

  /* day number -> "YYYY-MM-DD", or null when no first day is set.
     Snow days are skipped like no-school days. A flex day "used" by a snow day gets no date,
     so the days after it don't move. */
  function classDates(s, last) {
    if (!valid(s.firstDay)) return null;
    var meets = (s.meets && s.meets.length) ? s.meets : [1, 2, 3, 4, 5];
    var skip = skipSet(s.noSchool), used = {};
    snowList(s).forEach(function (x) { skip[x.date] = 1; if (x.flexDay) used[x.flexDay] = 1; });
    var out = {}, n = 1, d = parse(s.firstDay), guard = 0;
    while (n <= last && guard++ < 1000) {
      if (used[n]) { n++; continue; }
      var k = iso(d);
      if (meets.indexOf(d.getDay()) > -1 && !skip[k]) out[n++] = k;
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  function todayIso() { return iso(new Date()); }

  /* the latest class day on or before today (0 if the course hasn't started) */
  function dayOnDate(dates, t) {
    var best = 0;
    for (var n in dates) if (dates[n] <= t && +n > best) best = +n;
    return best;
  }

  function context(s, course) {
    var last = 0;
    course.units.forEach(function (u) { u.days.forEach(function (d) { last = Math.max(last, d.day); }); });
    var dates = classDates(s, last), t = todayIso();
    var mode = s.release || 'all', cur;
    if (mode === 'throughDay') cur = +s.openThroughDay || 0;
    else if (mode === 'byDate' && dates) cur = dayOnDate(dates, t);
    else cur = Infinity;
    var snow = {}, usedFlex = {};
    snowList(s).forEach(function (x) { snow[x.date] = x; if (x.flexDay) usedFlex[x.flexDay] = x.date; });
    var todayNum = 0;
    if (dates) for (var n in dates) if (dates[n] === t) todayNum = +n;
    return { s: s, snow: snow, usedFlex: usedFlex, dates: dates, last: last, mode: mode, cur: cur, today: t, todayNum: todayNum,
             latest: dates ? dayOnDate(dates, t) : (mode === 'throughDay' ? cur : 0) };
  }

  /* returns null (don't show), {open:true}, or {open:false, opens:"..."} */
  function state(item, day, ctx) {
    var s = ctx.s;
    if (s.show && s.show[item.cat] === false) return null;
    if ((s.hidden || []).indexOf(item.id) > -1) return null;
    var at = (day == null ? 1 : day) + (item.cat === 'keys' ? (+s.keyLag || 0) : 0);
    if (at <= ctx.cur) return { open: true };
    var opens = 'Coming soon';
    if (ctx.mode === 'byDate' && ctx.dates && ctx.dates[Math.min(at, ctx.last)]) opens = 'Opens ' + nice(ctx.dates[Math.min(at, ctx.last)]);
    return { open: false, opens: opens };
  }

  window.M108 = { snowList: snowList, parse: parse, iso: iso, nice: nice, valid: valid, classDates: classDates,
                  context: context, state: state, WD: WD, MON: MON };
})();
