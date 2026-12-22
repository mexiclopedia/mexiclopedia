/* Reto del día real: las preguntas, el tiempo y el ámbar los decide el servidor (reto_* en Supabase).
   La pantalla es la de la demo (r-retos.html, generada por herramientas/build-real.py). */
(function () {
  var SB = null; try { SB = parent.MXSB; } catch (e) {}
  if (!SB) return;
  var started = /-rd[ox]/.test(location.hash);
  function rpc(n, a) { return SB.rpc(n, a || {}).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; }); }
  function uni(u) { var x = (window.UNIS || []).filter(function (z) { return z[0] == u; })[0]; return x || [u, '#5E7D4C', 2]; }
  function fail(m) { try { parent.postMessage('rt:error:' + m, '*'); } catch (e) {} }
  // encuadre de la foto: el mismo de la carta (cabeza entera); si no hay, un poco arriba del centro
  function fpos(f) {
    var m = /(\d+)\.jpg/.exec(f || ''), q = ((m && window.FPOS && FPOS[m[1]]) || '50% 40%').split(' ');
    return q[0] + ' ' + Math.round(parseFloat(q[1]) * 0.5) + '%'; // el marco del Reto es más ancho que el de la carta: se sube un poco
  }
  window.RTQ = function (DIA, i, cb) {
    (started ? Promise.resolve() : rpc('reto_empezar').then(function () { started = true; }))
      .then(function () { return rpc('reto_pregunta'); })
      .then(function (p) {
        var u = uni(p.universo);
        DIA[i] = { u: p.universo, col: u[1], pi: u[2], t: p.tema, q: p.afirmacion, a: null, ex: '', dato: '',
                   im: { bg: p.foto, fg: null, pos: fpos(p.foto), size: 'cover' }, v: p.ambar, _ok: 1, _rest: p.restante, _t: performance.now() };
        var im = new Image(), done = false, go = function () { if (!done) { done = true; cb(); } };
        im.onload = im.onerror = go; im.src = p.foto; setTimeout(go, 2500);
      })
      .catch(function (e) { fail(e.message); });
  };
  window.RTA = function (DIA, i, ch, cb) {
    rpc('reto_responder', { resp: ch }).then(function (r) {
      var q = DIA[i]; q.a = r.respuesta; q.ex = r.sabias || ''; q._r = 1;
      cb(r.tarde ? null : ch);
    }).catch(function (e) { fail(e.message); });
  };
  window.RTX = function () { rpc('reto_salir').catch(function () {}); };
})();
