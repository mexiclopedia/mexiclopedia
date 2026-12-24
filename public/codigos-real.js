/* Canjear código real: la pantalla es la de la demo (r-codigos.html, generada por herramientas/build-real.py);
   el servidor revisa y entrega el premio (codigo_ver, canjear_codigo, mis_codigos en Supabase). */
(function () {
  var SB = null; try { SB = parent.MXSB; } catch (e) {}
  function rpc(n, a) {
    if (!SB) return Promise.reject(new Error('sin_sesion'));
    return SB.rpc(n, a || {}).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; });
  }
  var COL = { carta: '#2E6F73', sobre: '#E4007C', ambar: '#B07A1E', m: '#1E9E68' };
  window.CDRN = { C: 'Común', R: 'Rara', UR: 'Ultra Rara', M: 'Mística', L: 'Legendaria', UL: 'Ultra Legendaria', FA: 'Full art' };
  window.CDRC = { C: '#5E7D4C', R: '#8C959C', UR: '#C9A24A', M: '#E4007C', L: '#B9B2A8', UL: '#2FB5A9', FA: '#C9A24A' };
  function entry(info, unico) {
    return { who: info.quien, kind: info.tipo, label: info.label, sub: info.sub, col: COL[info.tipo] || '#555', n: info.n, type: unico ? 'uni' : 'pub' };
  }
  // Historial «Ya canjeaste» desde el servidor (el shell lo deja en parent.CDH).
  window.CDINIT = function (CODES, USED) {
    var h = null; try { h = parent.CDH; } catch (e) {}
    if (!h || !h.length) return;
    USED.length = 0;
    h.forEach(function (x) { CODES[x.code] = entry(x.info); USED.push({ c: x.code, d: x.el }); });
  };
  // Revisa el código (sin usarlo) y deja su ficha en CODES[code].
  window.CDVER = function (code, CODES, ok, ko) {
    rpc('codigo_ver', { c: code }).then(function (r) {
      delete CODES[code];
      if (r.estado === 'ok') CODES[code] = entry(r.info);
      else if (r.estado === 'vencido') CODES[code] = { who: '', expired: r.vence };
      else if (r.estado === 'usado' || r.estado === 'agotado') CODES[code] = { who: '', type: r.unico ? 'uni' : 'pub', used: { d: r.el || '' } };
      ok();
    }).catch(ko);
  };
  // Sobres de código (Luis 24/12): pop-up del sobre → se abren en ese momento; el código solo se cobra al abrirlos.
  window.CDPOPS = function (code, c) {
    var go = function () { try { parent.postMessage('cd:sobre:' + code, '*'); } catch (e) {} };
    var cp = document.querySelector('.caps'), el = cp && cp.querySelector('.res');
    if (!window.rwShow2 || !el) { go(); return; }
    var cabe = (+((location.hash.match(/-r(\d+)/) || [0, 6])[1])) + c.n <= 6; // cabe en la reserva → «Recoger» y vuela a las rayitas (Luis 24/12)
    rwShow2({ k: 's', n: c.n, a: 0, sub: 'Código de ' + c.who, tgt: el,
      done: cabe ? go : null,
      alt: cabe ? null : '<button type="button" class="rwR" data-b="ab">' + (c.n == 1 ? 'Abrir mi sobre' : 'Abrir mis ' + c.n + ' sobres') + '</button>', on: { ab: go } });
  };
  // Usa el código: el servidor da el premio y regresa la carta (si es de carta).
  window.CDUSE = function (code, ok, ko) { rpc('canjear_codigo', { c: code }).then(ok).catch(ko); };
})();
