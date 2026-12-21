/* Cifras REALES para las pantallas de la demo (reemplaza el bloque CIFRAS de cada página).
   Totales = cartas activas del servidor (vpool-real.js: CIFU, VC). Cartas propias = lista -ow del hash (la manda el shell). */
var CIF = window.CIF = (function () {
  var U = JSON.parse(JSON.stringify(window.CIFU || [])), C = Object.assign({}, window.VC || {});
  var PRE = [], FA = [], S1 = [], S2 = [], BASE = 0, POP = +((location.hash.match(/-pop(\d+)/) || [0, 1])[1]);
  var TOT = 0; U.forEach(function (u) { u[1].forEach(function (t) { TOT += t[1]; }); });
  window.E1N = {}; window.E1T = {};
  U.forEach(function (u) { window.E1T[u[0]] = u[1].filter(function (t) { return t[1] > 0; }).map(function (t) { return t[0]; }); });
  function ui(n) { for (var i = 0; i < U.length; i++) if (U[i][0] == n) return i; return -1; }
  function uniq(a) { var o = []; (a || []).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function cnt(id) { return !!C[id]; }
  function st(ids) {
    ids = uniq(ids);
    var r = U.map(function (u) { return { th: u[1].map(function (t) { return [0, t[1]]; }) }; }), n = 0;
    ids.forEach(function (id) { if (!cnt(id)) return; r[C[id][0]].th[C[id][1]][0]++; n++; });
    r.forEach(function (x) { x.own = 0; x.tot = 0; x.th.forEach(function (t) { x.own += t[0]; x.tot += t[1]; }); });
    return { u: r, n: n };
  }
  function n0(u, t) { var n = 1; for (var i = 0; i < U.length; i++) for (var j = 0; j < U[i][1].length; j++) { if (i == u && j == t) return n; n += U[i][1][j][1]; } return n; }
  function num(id) { var v = window.VP && VP[id]; return v ? +v.n : 0; }
  // Ranking real: lo manda el shell en el hash (-rk lugar, -pop jugadores); sin dato, se muestra 1
  function rank(n) { return +((location.hash.match(/-rk(\d+)/) || [0, 1])[1]); }
  function top(n) { var r = rank(n); return Math.max(1, Math.ceil(r / Math.max(1, POP) * 100)); }
  function ids(h) { var m = (h || location.hash).match(/-ow([^-&]*)/); return m && m[1] ? m[1].split('~').map(function (x) { return x.replace(/_/g, '-'); }) : []; }
  function nf(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  return { U: U, C: C, PRE: PRE, FA: FA, S1: S1, S2: S2, TOT: TOT, BASE: BASE, ui: ui, st: st, n0: n0, num: num, rank: rank, top: top, ids: ids, cnt: cnt, uniq: uniq, nf: nf, POP: POP };
})();
