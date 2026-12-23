/* Reto del día real: las preguntas, el tiempo y el ámbar los decide el servidor (reto_* en Supabase).
   La pantalla es la de la demo (r-retos.html, generada por herramientas/build-real.py). */
(function () {
  var SB = null; try { SB = parent.MXSB; } catch (e) {}
  if (!SB) return;
  // créditos de las fotos de Wikimedia Commons (preguntas sin carta): { 'fi/q/xxx.jpg': 'Autor · Licencia · Wikimedia Commons' }
  fetch('fi/q/cred.json').then(function (r) { return r.json(); }).then(function (j) { window.QCRED = j; }).catch(function () {});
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

  // ---------- Confiar (Amigos): la confianza recibida se juega con las preguntas del servidor ----------
  var H = location.hash, CID = +((H.match(/-fi(\d+)/) || [])[1] || 0), cStarted = false;
  function hd(k) { var m = H.match(new RegExp('-' + k + '([^-&]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  window.RCU = hd('fn') || 'tu amigo';
  function send(m) { try { parent.postMessage(m, '*'); } catch (e) {} }
  window.RCFR = function (app) { // pantalla «Confían en ti» con quien confió, el universo y el tiempo que queda
    var f = app.querySelector('.frase'); if (f) f.textContent = '@' + window.RCU + ' confía en tu saber en el tema de';
    var u = hd('fu') || 'Naturaleza';
    app.querySelectorAll('.chipU').forEach(function (c) { for (var n = c.lastChild; n; n = n.previousSibling) if (n.nodeType == 3) { n.textContent = ' ' + u; break; } });
    var left = +(hd('ft') || 0), t0 = Date.now(), b = app.querySelector('.tmA b');
    function tick() { var s = Math.max(0, left - Math.round((Date.now() - t0) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), z = s % 60;
      if (b && b.isConnected) { b.textContent = h + ':' + (m < 10 ? '0' : '') + m + ':' + (z < 10 ? '0' : '') + z; setTimeout(tick, 1000); } }
    tick();
  };
  window.RCQ = function (AMI, i, cb) {
    if (!CID) { fail('sin_confianza'); return; }
    (cStarted ? Promise.resolve() : rpc('confianza_empezar', { cid: CID }).then(function () { cStarted = true; }))
      .then(function () { return rpc('confianza_pregunta', { cid: CID }); })
      .then(function (p) {
        var u = uni(p.universo);
        AMI[i] = { u: p.universo, col: u[1], pi: u[2], t: p.tema, q: p.afirmacion, a: null, ex: '', dato: '',
                   im: { bg: p.foto, fg: null, pos: fpos(p.foto), size: 'cover' }, v: 0, _ok: 1, _rest: p.restante, _t: performance.now() };
        var im = new Image(), done = false, go = function () { if (!done) { done = true; cb(); } };
        im.onload = im.onerror = go; im.src = p.foto; setTimeout(go, 2500);
      })
      .catch(function (e) { send('rc:x'); fail(e.message); });
  };
  window.RCA = function (AMI, i, ch, cb) {
    rpc('confianza_responder', { cid: CID, resp: ch }).then(function (r) {
      var q = AMI[i]; q.a = r.respuesta; q.ex = r.sabias || ''; q._r = 1;
      if (r.fin) window.RCAMB = r.ambar || 0;
      cb(r.tarde ? null : ch);
    }).catch(function (e) { fail(e.message); });
  };
  window.RCX = function () { rpc('confianza_salir', { cid: CID }).catch(function () {}); send('rc:x'); };
  window.RCFIN = function () { send('rc:fin'); };
  // enlace para quien no está en tu lista (o no juega): la confianza se crea al compartir
  window.RCL = function (univ, canal, cb) {
    rpc('confiar', { amigo_id: null, univ: univ }).then(function (r) {
      var link = (function () { try { return parent.location.origin; } catch (e) { return location.origin; } })() + '/?c=' + r.token;
      var me = hd('un') || 'jugador', t = '@' + me + ' confía en lo que sabes de ' + univ + ' en Mexiclopedia. Responde 5 preguntas y, si aciertas 3, los dos ganamos ámbar: ';
      if (/WhatsApp/i.test(canal)) window.open('https://wa.me/?text=' + encodeURIComponent(t + link), '_blank');
      else if (/Mensajes/i.test(canal)) window.open('sms:?&body=' + encodeURIComponent(t + link), '_blank');
      else if (/Más/i.test(canal) && navigator.share) navigator.share({ title: 'Mexiclopedia', text: t, url: link }).catch(function () {});
      else { try { navigator.clipboard.writeText(link).then(function () {}, function () {}); } catch (e) {} cb(true, 'Enlace copiado'); return; }
      cb(true);
    }).catch(function (e) { cb(false, /tope/.test(e.message) ? 'Ya confiaste en 3 amigos hoy' : 'No se pudo crear el enlace'); });
  };
})();
