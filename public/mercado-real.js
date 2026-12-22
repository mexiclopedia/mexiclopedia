/* Mercado real: carta del día, cotización, órdenes y cierre los decide el servidor (mercado_* en Supabase).
   La pantalla es la de la demo (r-mercado.html, generada por herramientas/build-real.py).
   El shell carga mercado_estado antes de abrir la pantalla y lo deja en parent.MKD. */
(function () {
  var SB = null, D = null;
  try { SB = parent.MXSB; D = parent.MKD; } catch (e) {}
  var RN = { C: 'Común', R: 'Rara', UR: 'Ultra Rara', M: 'Mística', L: 'Legendaria', UL: 'Ultra Legendaria', FA: 'Full art' };
  function rpc(n, a) { return SB.rpc(n, a || {}).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; }); }
  function fail(m) { try { parent.postMessage('mk:err:' + m, '*'); } catch (e) {} }
  function card(c, ap, pr) { return [c.nombre, RN[c.rareza] || c.rareza, c.universo, c.img, ap, pr || '']; }
  window.MKDAT = function () { return D; };
  // Cartas reales en lugar de las de ejemplo (CDS/DAYS de la demo)
  window.MKSET = function (CDS, DAYS) {
    for (var k in CDS) delete CDS[k];
    DAYS.length = 0;
    if (!D) return;
    CDS[D.carta.id] = card(D.carta, D.apertura, D.prob);
    DAYS.push(D.carta.id);
    if (D.falta) CDS[D.falta.carta.id] = card(D.falta.carta, D.falta.precio, '');
  };
  // ¿Hay previsión? (forma del día de las 10 últimas cartas de la misma rareza)
  window.MDOK = !!(D && D.forma && D.forma.length > 1);
  window.MKNOW = function () { return D ? Math.max(9, Math.min(19, D.hora)) : 9; };
  window.MKHIST = function () {
    var h = D && D.hist && D.hist.length ? D.hist.map(function (p) { return [+p[0], +p[1]]; }) : [[9, D ? D.apertura : 1]];
    return h;
  };
  window.MKMD = function () { // media histórica por hora (forma × apertura de hoy)
    if (!MDOK) return [[9, D.apertura], [19, D.apertura]];
    return D.forma.map(function (p) { return [+p[0], +p[1] * D.apertura]; });
  };
  window.MKWIN = function () { // ventanas de compra: horas donde la forma solía estar bajo su media del día
    if (!MDOK) return [];
    var f = D.forma, avg = 0; f.forEach(function (p) { avg += +p[1]; }); avg /= f.length;
    var out = [], a = null;
    f.forEach(function (p, i) {
      var low = +p[1] < avg * 0.97;
      if (low && a === null) a = +p[0];
      if ((!low || i === f.length - 1) && a !== null) { var b = low ? Math.min(19, +p[0] + 0.5) : +p[0]; if (b - a >= 0.5) out.push([a, b]); a = null; }
    });
    return out.slice(0, 3);
  };
  window.MKMAN = function () { return D && D.antes ? 'Hoy a las 9:00 (hora de México)' : 'Mañana a las 9:00 (hora de México)'; };
  window.MKCL = function () { return D && D.antes ? 'abre a las 9:00 (hora de México)' : '19:00'; };
  // Cotización en vivo: se vuelve a pedir al servidor
  window.MKPOLL = function (cb) {
    if (!SB) return;
    rpc('mercado_estado').then(function (d) { D = d; try { parent.MKD = d; } catch (e) {} cb(d); }).catch(function () {});
  };
  window.MKLOCK = function (cb) {
    rpc('mercado_cotizar').then(function (r) { cb(+r.cot); }).catch(function (e) { fail(e.message); });
  };
  window.MKBUY = function (m, ok, ko) {
    rpc('mercado_comprar', { monto: m }).then(ok).catch(function (e) { fail(e.message); if (ko) ko(); });
  };
  window.MKTF = function (ok, ko) {
    rpc('mercado_falta_comprar').then(ok).catch(function (e) { fail(e.message); if (ko) ko(); });
  };
})();
