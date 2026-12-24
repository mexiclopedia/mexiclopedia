/* Guía de primera entrada. Corre encima del juego real: mide cada elemento en la pantalla abierta,
   lo rodea, y solo deja tocar lo que toca en ese paso. Mientras el juego se anima, la guía desaparece. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, D = window.DEMO, tel = $('tel');
  var PC = document.body.classList.contains('pc'); // computadora (motor/pc-real.js): la guía cubre toda la ventana, menú y encabezado incluidos
  var CAP = [['Mercado', '#2FE58F']];
  var RZ = { C: 'Común', R: 'Rara', UR: 'Ultra Rara', M: 'Mística', L: 'Legendaria', UL: 'Ultra Legendaria' };

  // ---- acceso a la pantalla abierta del juego
  function win() { var f = tel.querySelector('iframe.on'); return f && f.contentWindow; }
  function vis(e) { var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; for (var n = e; n && n.nodeType == 1; n = n.parentElement) { var s = e.ownerDocument.defaultView.getComputedStyle(n); if (s.display == 'none' || s.visibility == 'hidden' || +s.opacity < .5) return false; } return true; }
  function qq(s, re) { var w = win(); if (!w || !w.document.body) return []; return [].filter.call(w.document.querySelectorAll(s), function (e) { return vis(e) && (!re || re.test(e.textContent)); }); }
  function q(s, re) { return qq(s, re)[0] || null; }
  function en(p) { var w = win(); try { return !!w && w.location.pathname.indexOf(p) >= 0; } catch (e) { return false; } }
  function esc() { var w = win(); return (w && w.ESC) || {}; }
  function tab(re) { return q('.tab2>s,.tbar2>.tb', re); }
  function men(k) { return document.querySelector('#pcs a[data-g="' + k + '"]'); } // menú izquierdo de la computadora
  function sup(s, i) { var e = document.querySelectorAll(s)[i || 0], b; if (!e || !e.offsetWidth) return null; b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, top: 1 }; } // encabezado y paneles de la computadora (se redibujan solos: solo importa su lugar)
  function va(m) { window.postMessage(m, '*'); }
  function ficha() { var f = win() && win().document.querySelector('.fiche.on'); return !!f; }
  function carta(n) { return function () { var e = esc(); return e.phase == 'cards' && e.pos == n && !e.busy; }; }
  function pasa() { var e = esc(); if (ficha()) { var x = q('.fiche .x'); return x && x.click(); } if (abierto && e.phase == 'cards' && !e.busy) { cierra(null); limpia(); e.next(0); } } // pasa la carta aunque el juego no haya contado el toque
  function mazo() { return function () { return q('.rc.top'); }; }
  function mias() { return Object.keys(D.uno()); }
  function lleno() { // tema con más cartas: {n, tot, tema, universo}
    var c = {}, V = window.VPD || {}; mias().forEach(function (k) { var x = V[k]; if (x) { c[x.t] = c[x.t] || { n: 0, tema: x.t, uni: x.u, tot: x.tot }; c[x.t].n++; } });
    return Object.keys(c).map(function (k) { return c[k]; }).sort(function (a, b) { return b.n - a.n; })[0] || { n: 0, tema: '', uni: '', tot: 0 };
  }
  function cuantas(u) { var V = window.VPD, m = mias(), c = m.filter(function (k) { return V[k].u == u; }).length; return c == m.length ? 'Tus ' + c + ' cartas son de ' : c * 2 > m.length ? 'La mayoría de tus cartas son de ' : c > 1 ? 'Tienes ' + c + ' cartas de ' : 'Tienes una carta de '; }
  var MT = D.mkT, MG = MT - 1; // 20 % de la carta del Mercado (precio real del día) y el regalo (ya tenía 1 M de la repetida)
  function saldo7() { return D.st.saldo_m == MT && new RegExp('-rp' + MT + '(-|$)').test(win().location.hash); }
  function vence() { var o = q('.mk-sh #ok'); if (o && o.dataset.exp && !o._v) { o._v = 1; var id = turno; o.click(); setTimeout(function () { if (id == turno) ir(P.findIndex(function (p) { return p.x == 'todo'; })); }, 900); } } // pasó el minuto: vuelve a pedir el precio
  function guarda(k) { return function () { return q('.cnum', new RegExp('^Carta ' + k + ' de')) && q('.nx .bt'); }; }
  function igual(t) { return function (e) { return e.textContent.trim() == t; }; }

  /* c capítulo · va mensaje al juego al entrar · si cuándo está lista la pantalla · en elementos que se rodean (el primero es el que se toca)
     modo: toca, info (Siguiente), libre (sin oscurecer), pop · listo: cuándo pasa al siguiente · ya: espera en ms para dejar ver la animación */
  function mk() { return en('r-mercado'); }
  var P = [
    { c: 0, modo: 'pop', x: 'mkhola', entra: function () { D.regaloM(); va('mercado'); }, t: 'Así funciona el Mercado', d: 'Aquí compras cartas con las M que vas juntando. Te lo enseñamos paso a paso, y la compra que hagas es de práctica: no se te descuenta nada.' },
    { c: 0, modo: 'info', ya: 900, si: function () { return mk() && q('#hc'); }, en: function () { return [q('#hc')]; }, y: 'b', t: 'Hoy se vende esta carta', d: 'Cada día sale una carta distinta, y puede tocar tanto una Común como una de las más raras. Está a la venta de 9:00 a 19:00, hora del centro de México. Mañana habrá otra.' },
    { c: 0, modo: 'info', si: function () { return mk() && q('.caps .cvm'); }, en: function () { return [q('.caps .cvm')]; }, y: 'b', t: 'Aquí están tus M', d: 'Con ellas pagas en el Mercado. Se juntan solas: cada carta repetida que te sale se vuelve M, y las más raras te dan más. No caducan, así que puedes ahorrarlas.', pc: { si: mk, en: function () { return [sup('#pch [data-m]')]; } } },
    { c: 0, modo: 'info', si: function () { return mk() && q('.px'); }, en: function () { return [q('.px')]; }, y: 'b', t: 'Lo que cuesta la carta entera', d: 'El precio no se queda fijo: si mucha gente está comprando, sube; si nadie compra, baja. Por eso a veces conviene esperar un rato.' },
    { c: 0, modo: 'info', si: function () { return mk() && q('.ch'); }, en: function () { return [q('.ch')]; }, y: 'a', t: 'Así se ha movido hoy', d: 'La línea rosa es el precio a lo largo del día, y la gris, el precio con el que abrió. Si la rosa va por debajo, es buen momento para comprar.' },
    { c: 0, modo: 'toca', ya: 300, si: function () { return mk() && q('#buy'); }, en: function () { return [q('#buy')]; }, y: 'a', t: 'No tienes que comprarla entera', d: 'Puedes ir comprando pedacitos con las M que tengas. Vamos a probar con ' + MT + ' M. Toca «Comprar».', listo: function () { return q('.mk-sh #ok'); }, pc: { d: 'Puedes ir comprando pedacitos con las M que tengas. Vamos a probar con ' + MT + ' M. Haz clic en «Comprar».' } },
    { c: 0, x: 'todo', modo: 'toca', ya: 600, si: function () { return q('.mk-sh .qk [data-q=all]'); }, en: function () { return [q('.mk-sh .qk [data-q=all]'), q('.mk-sh')]; }, y: 'a', t: '¿Cuánto quieres poner?', d: 'Tú decides cuántas M usar: entre más pongas, más avanzas. Esta vez ponemos todas. Toca «Todo».', listo: function () { vence(); return toco(); }, pc: { d: 'Tú decides cuántas M usar: entre más pongas, más avanzas. Esta vez ponemos todas. Haz clic en «Todo».' } },
    { c: 0, modo: 'toca', ya: 300, si: function () { return q('.mk-sh #ok'); }, en: function () { return [q('.mk-sh #ok'), q('.mk-sh')]; }, y: 'a', t: 'Ahora confírmalo', d: 'Te apartamos el precio un minuto, así que no hay prisa.', listo: function () { vence(); return D.compro(); } },
    { c: 0, modo: 'info', ya: 2600, si: function () { return q('.bd1', /avance/i); }, en: function () { return [q('.bd1')]; }, t: '¡Ya llevas un pedazo!', d: 'Este es tu avance. Cuando llegue al 100 %, la carta es tuya. Puedes seguir comprando las veces que quieras mientras el Mercado esté abierto.' },
    { c: 0, modo: 'pop', x: 'mkcierre', t: '¿Y si no llego al 100 %?', d: 'No pasa nada, no pierdes lo que pusiste. A las 19:00 el Mercado cierra y tu avance se pasa a la carta del día siguiente. Si esa carta es más barata, te acerca más; si es más cara, un poco menos. Eso sí, nunca te la da sola: llega como mucho al 99 % y el último % lo decides tú.' },
    { c: 0, modo: 'final', si: function () { return mk() && q('#hc'); }, en: function () { return [q('#hc')]; }, y: 'b', t: '¡Listo, ya sabes cómo funciona!', d: 'Esto fue solo práctica: tus M y tu avance quedaron igual que antes.' },
    { c: 0, modo: 'final', si: function () { return mk() && q('#hc'); }, en: function () { return [q('#hc')]; }, y: 'b', t: '¡Listo, ya sabes cómo funciona!', d: 'Si se te olvida algo, «Cómo funciona» está arriba de la carta del día.' }
  ];
  if (PC) P.forEach(function (p) { for (var k in p.pc) p[k] = p.pc[k]; });
  function tema() { var t = lleno().tema; return qq('.pcab .tc').filter(function (e) { return e.querySelector('b').textContent.trim() == t; })[0]; }
  var FIN = P.length - 2, SIN = P.length - 1, REG = P.findIndex(function (p) { return p.x == 'regalo'; });
  function inicio() { return en('r-escena') && window.STEP == 'inicio' && (PC ? document.body.classList.contains('col') : q('.grp .pp')) && q('.bt'); }
  function circ(e, d) { if (!e) return null; var r = e.getBoundingClientRect(), h = Math.min(r.height, d), s = e.querySelector('svg') || e, z = s.getBoundingClientRect(); return { x: z.left, y: z.top, w: z.width, h: z.height, red: 1 }; }
  function junta(a) { if (!a.length) return null; var x = 1e4, y = 1e4, X = 0, Y = 0, H = tel.clientHeight; a.forEach(function (e) { var r = e.getBoundingClientRect(); x = Math.min(x, r.left); y = Math.min(y, r.top); X = Math.max(X, r.right); Y = Math.max(Y, r.bottom); }); return { x: x, y: y, w: X - x, h: Math.min(Y, H - 6) - y }; }
  function toco() { return tocado; }

  // ---- dibujo
  var g = document.createElement('div'); g.id = 'g'; g.innerHTML = '<div id="gb"></div><div class="cap" id="gc"></div><div id="gd"></div>'; (PC ? document.body : tel).append(g);
  var n = 0, turno = 0, tocado = 0, dedo = 0, abierto = false, visto = [], fin = false, huec = null, hues = [], leia = false, duda = false, donde = [];
  function pone(k, v) { document.documentElement.style.setProperty(k, v); }
  // medidas: en teléfono la capa vive dentro del juego; en computadora ocupa la ventana, así que lo de adentro del juego se recorre a su lugar
  function ancho() { return PC ? g.clientWidth : tel.clientWidth; }
  function alto() { return PC ? g.clientHeight : tel.clientHeight; }
  function pant() { var o = juego(); return { x: o.x, y: o.y + 64, w: o.w, h: o.h - 64, cx: o.x + o.w / 2, r: 0 }; } // toda la pantalla del juego, menos la franja de arriba (cerrar, saldos)
  function juego() { var r = ((PC && tel.querySelector('iframe.on')) || tel).getBoundingClientRect(); return PC ? { x: r.left, y: r.top, w: r.width, h: r.height } : { x: 0, y: 0, w: tel.clientWidth, h: tel.clientHeight }; }
  function rect(e) { if (!e) return null; var r = e, o = juego(); if (e.getBoundingClientRect) { r = e.getBoundingClientRect(); r = { x: r.left, y: r.top, w: r.width, h: r.height, top: e.ownerDocument == document }; } if (r.top) return r; if (PC) { var x = Math.max(0, r.x), y = Math.max(0, r.y); r = { x: x, y: y, w: Math.min(o.w, r.x + r.w) - x, h: Math.min(o.h, r.y + r.h) - y, red: r.red }; } return { x: r.x + o.x, y: r.y + o.y, w: r.w, h: r.h, red: r.red }; }
  function marca(e, i, m) { var r = rect(e); if (!r) return null; var W = ancho(), p = r.w > W * .8 || r.h > 90 ? 5 : 7, x = Math.max(4, r.x - p), y = Math.max(4, r.y - p), X = Math.min(W - 4, r.x + r.w + p), Y = Math.min(alto() - 4, r.y + r.h + p), h = Y - y; return { x: x, y: y, w: X - x, h: h, cx: (x + X) / 2, r: r.red ? h / 2 : h < 66 ? h / 2 : 18 }; }
  function cierra(h, mas) { // bloquea todo menos los huecos: h y los de «mas»
    var W = ancho(), H = alto(), L = h ? [h].concat(mas || []) : [], o = '';
    var X = [0, W], Y = [0, H]; L.forEach(function (r) { X.push(r.x, r.x + r.w); Y.push(r.y, r.y + r.h); }); var num = function (a, b) { return a - b; }; X.sort(num); Y.sort(num);
    for (var j = 0; j < Y.length - 1; j++) for (var i = 0; i < X.length - 1; i++) { var cx = (X[i] + X[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2; if (X[i + 1] > X[i] && Y[j + 1] > Y[j] && !dentro(L, cx, cy)) o += '<i class="b" style="left:' + X[i] + 'px;top:' + Y[j] + 'px;width:' + (X[i + 1] - X[i]) + 'px;height:' + (Y[j + 1] - Y[j]) + 'px"></i>'; }
    huec = h; hues = L; $('gb').innerHTML = o;
  }
  function dentro(L, x, y) { return L.some(function (r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }); }
  function todo() { cierra(juego()); }
  function desc() { var e = esc().phase == 'cards' && !ficha() && q('.dbtn'), r = e && marca(e); return r ? [r] : []; } // «Descúbrelo» siempre se puede tocar
  function flecha(x0, y0, b, sube) {
    var x1 = Math.abs(b.cx - x0) < 40 ? b.cx : Math.max(b.x + 18, Math.min(b.x + b.w - 18, b.cx)), y1 = sube ? b.y + b.h + 11 : b.y - 11, W = ancho();
    var rec = Math.abs(x1 - x0) < 40, cx = rec ? x1 + (x1 > W / 2 ? -1 : 1) * 26 : x1, cy = rec ? (y0 + y1) / 2 : y0 + (y1 - y0) * .25, a = Math.atan2(y1 - cy, x1 - cx);
    var k = function (d) { return (x1 - 13 * Math.cos(a + d)).toFixed(1) + ' ' + (y1 - 13 * Math.sin(a + d)).toFixed(1); };
    return '<path class="fl" pathLength="1" d="M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + '"/><path class="fl pt" pathLength="1" d="M' + k(.6) + 'L' + x1 + ' ' + y1 + 'L' + k(-.6) + '"/>';
  }
  var GOTA = '<svg viewBox="0 0 40 50"><defs><linearGradient id="gg" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FFD27A"/><stop offset=".55" stop-color="#F0912B"/><stop offset="1" stop-color="#B9590F"/></linearGradient></defs><path d="M20 2C28 14 37 22 37 32a17 17 0 0 1-34 0C3 22 12 14 20 2z" fill="url(#gg)"/><path d="M11 30c0-5 3-9 6-13" stroke="#FFF1D0" stroke-width="3.500" stroke-linecap="round" fill="none" opacity=".8"/></svg>';
  var EME = '<svg viewBox="0 0 24 24" fill="none" stroke="#2FE58F" stroke-linecap="round"><path stroke-width="2.7" stroke-linecap="square" d="M6 19V5.6l6 7.6 6-7.6V19"/><path stroke-width="1.5" d="M3.4 12.2h17.2M3.4 15.4h17.2"/></svg>';
  var X = {
    mkhola: ['<div class="reg eme">' + EME + '</div>', ''],
    mkcierre: ['<div class="mkc"><span><small>Hoy, 19:00</small><b>20 %</b></span><i>→</i><span><small>Mañana, 9:00</small><b>Carta nueva</b></span></div>', ''],
    hola: ['<div class="aba"><img src="g/r6.webp" alt=""><img src="g/r2.webp" alt=""><img src="g/r1.webp" alt=""></div>', '<div class="bo"><button id="sid">Hacer la demo</button><button id="nod">Ya conozco el juego</button></div>'],
    rar: ['<div class="rar">' + ['C', 'R', 'UR', 'M', 'L', 'UL', 'FA'].map(function (k, i) { return (i == 3 ? '<hr>' : '') + '<figure style="animation-delay:' + (.1 + i * .08) + 's"><span class="' + (i < 3 ? 'ma' : '') + '"><img src="g/r' + (i > 5 ? 7 : i) + '.webp" alt=""></span><figcaption' + (i > 2 ? ' class="q" aria-label="Secreta" style="color:' + ['#FF7DB8', '#CFC7BE', '#5FD3C5', '#C79BFF'][i - 3] + '"' : '') + '>' + (i > 2 ? ['Mística', 'Legendaria', 'Ultra Legendaria', 'Full art'][i - 3] : RZ[k]) + '</figcaption></figure>'; }).join('') + '</div>', ''],
    regalo: ['<div class="reg">' + GOTA + '<b>+<span id="cu">0</span></b></div>', ''],
    regaloM: ['<div class="reg eme">' + EME + '<b>+<span id="cu">0</span></b></div>', ''],
    reglas: ['', '<ul class="rg">' + [['#FFC629', 'Sobres', 'Te llega uno gratis cada 2 horas y puedes juntar hasta 6.'], ['#F5A83B', 'Ámbar', 'Lo ganas en los retos. Con 20 abres un sobre.'], ['#FF8148', 'Reto del día', 'Son 9 preguntas y hasta 40 de ámbar.'], ['#5AA8FF', 'Amigos', 'Rétalos: si aciertan 3 de 5, los dos ganan.'], ['#3CCBF2', 'Álbum', 'Cada carta tiene su lugar. Ve llenando tus temas y universos.'], ['#2FE58F', 'Mercado', 'Compra la carta del día con las M de tus repetidas.']].map(function (r, i) { return '<li style="animation-delay:' + (.1 + i * .08) + 's;--p:' + r[0] + '"><b>' + r[1] + '</b>' + r[2] + '</li>'; }).join('') + '</ul><p class="no">Si se te olvida algo, está en ' + (PC ? 'el menú' : 'Menú') + ', en «Cómo se juega».</p>']
  };
  function dice(v) { return typeof v == 'function' ? v() : v; }
  function dibuja(p) {
    var W = ancho(), H = alto(), c = $('gc'), s = '';
    if (p.modo != 'hoja' && ficha()) { leia = true; limpia(); todo(); return; } // está leyendo una historia: la guía espera
    g.classList.remove('sin');
    if (p.modo == 'hoja') { todo(); var z = rect(visto[0]), b = z && z.y > -4 && marca(visto[0]); c.innerHTML = '<svg class="m">' + (b ? '<rect class="onda" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="' + b.r + '"/><rect class="aro" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="' + b.r + '"/>' : '') + '</svg>'; return; }
    if (p.modo == 'pop') {
      c.innerHTML = '<svg class="m"><rect width="100%" height="100%" fill="#120F0E" fill-opacity=".8"/></svg><section class="pop p-' + p.x + '" style="pointer-events:auto">' + X[p.x][0] + '<div class="t"><h1>' + dice(p.t) + '</h1>' + (p.d ? '<p>' + dice(p.d) + '</p>' : '') + X[p.x][1] + '</div></section>'; cierra(null);
      cabe(); if (document.fonts) document.fonts.ready.then(cabe);
      if (p.x == 'hola') { $('sid').onclick = function () { ir(1); }; $('nod').onclick = pregunta; }
      if (p.x == 'regalo' || p.x == 'regaloM') { var m = p.x == 'regalo', v = 0, T = setInterval(function () { var e = $('cu'); if (!e) return clearInterval(T); e.textContent = v += m ? 2 : 1; if (v >= (m ? 40 : MG)) clearInterval(T); }, m ? 38 : Math.max(40, Math.round(780 / MG))); }
      return;
    }
    var ms = p.pantalla ? [pant()] : visto.map(marca).filter(Boolean), a = ms[0], rc = function (b, k) { return '<rect ' + k + ' x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="' + b.r + '"/>'; };
    cierra(p.pantalla ? a : p.desliza ? { x: juego().x, y: a.y, w: juego().w, h: a.h } : p.modo == 'toca' || p.modo == 'libre' ? a : null, p.mantener ? [] : desc());
    if (p.modo == 'libre') { c.innerHTML = '<svg class="m">' + rc(a, 'class="onda"') + rc(a, 'class="aro"') + '</svg>'; return; }
    var x = '<div class="tx' + (p.y == 't' ? ' alto' : dice(p.claro) ? ' caja' : '') + '"><h1>' + dice(p.t) + '</h1>' + (p.d ? '<p>' + dice(p.d) + '</p>' : '') + '</div>';
    c.innerHTML = '<svg class="m"></svg>' + x; var tx = c.querySelector('.tx'), h = tx.offsetHeight;
    if (PC) { s = lado(p, ms, tx, W, H); pinta(); return; }
    // el texto va en el espacio libre más grande entre lo rodeado y los bordes
    var L = ms.slice().sort(function (i, j) { return i.y - j.y; }), hu = [], y0 = 0; L.forEach(function (b) { if (b.y > y0) hu.push([y0, b.y, y0 ? 1 : 0, 1]); y0 = Math.max(y0, b.y + b.h); }); hu.push([y0, H, 1, 0]);
    if (p.y == 'b') hu = hu.slice(-1); if (p.y == 'a' || p.y == 't') hu = hu.slice(0, 1);
    var z = hu.sort(function (i, j) { return (j[1] - j[0]) - (i[1] - i[0]); })[0], libre = z[1] - z[0], y;
    if (libre < h + 14) { y = p.y == 'b' ? H - h - 10 : Math.max(10, z[0] + 8); }
    else { var d = Math.min(74, Math.max(14, (libre - h) / 2)); y = z[2] && !z[3] ? z[0] + d : z[3] && !z[2] ? z[1] - d - h : z[0] + (libre - h) / 2; if (p.arriba && z[3]) y = Math.max(12, Math.min(y, z[0] + 60)); }
    y = p.y == 't' ? 8 : Math.max(8, Math.min(y, H - h - 8)); tx.style.top = y + 'px';
    var cerca = {}; ms.forEach(function (b) { var k = b.y < y ? 1 : 0, o = cerca[k]; if (!o || (k ? b.y + b.h > o.y + o.h : b.y < o.y)) cerca[k] = b; });
    if (!p.desliza && p.y != 't') ms.forEach(function (b, i) { var sube = b.y < y, dis = sube ? y - b.y - b.h : b.y - y - h; if (dis < 40 || b.h > 330 || cerca[sube ? 1 : 0] !== b) return; if (i && L.length > 1 && Math.abs(b.y - a.y) < 30) return; s += flecha(W / 2 + (ms.length > 1 ? (b.cx < W / 2 ? -46 : 46) : 0), sube ? y - 7 : y + h + 9, b, sube); });
    if (p.desliza) { var yy = a.y + a.h / 2; s += '<path class="fl" pathLength="1" d="M' + (W * .72) + ' ' + yy + 'H' + (W * .3) + '"/><path class="fl pt" pathLength="1" d="M' + (W * .3 + 13) + ' ' + (yy - 12) + 'L' + (W * .3) + ' ' + yy + 'l13 12"/>'; }
    pinta();
    function pinta() { c.querySelector('svg').innerHTML = '<defs><mask id="gk"><rect width="100%" height="100%" fill="#fff"/>' + ms.concat(p.mantener ? [] : desc()).map(function (b) { return rc(b, 'fill="#000"'); }).join('') + '</mask></defs><rect width="100%" height="100%" fill="#120F0E" fill-opacity="' + (dice(p.claro) || (PC ? .7 : .76)) + '" mask="url(#gk)"/>' + (p.pantalla ? '' : ms.map(function (b) { return rc(b, 'class="onda"') + rc(b, 'class="aro"'); }).join('') + s); }
  }
  // computadora: el texto va junto a lo rodeado (derecha, izquierda, abajo o arriba), en el primer lado donde quepa sin tapar nada
  function lado(p, ms, tx, W, H) {
    var a = ms[0], w = tx.offsetWidth, h = tx.offsetHeight, D = 76, B, o = '', J = juego();
    var lim = function (v, m, M) { return Math.max(m, Math.min(v, M)); }, cy = lim(a.y + a.h / 2 - h / 2, 28, H - h - 28), cx = lim(a.cx - w / 2, 28, W - w - 28);
    if (p.y == 't') B = { x: J.x + J.w / 2 - w / 2, y: 14 };
    else {
      var op = [[a.x + a.w + D, cy], [a.x - D - w, cy], [cx, a.y + a.h + D], [cx, a.y - D - h]].map(function (v) { return { x: v[0], y: v[1] }; });
      var bien = function (b) { return b.x >= 24 && b.y >= 20 && b.x + w <= W - 24 && b.y + h <= H - 16 && !ms.some(function (m) { return b.x < m.x + m.w + 30 && b.x + w > m.x - 30 && b.y < m.y + m.h + 30 && b.y + h > m.y - 30; }); };
      B = op.filter(bien)[0] || { x: lim(J.x + J.w / 2 - w / 2, 24, W - w - 24), y: a.y > H / 2 ? 24 : H - h - 24 };
    }
    tx.style.left = B.x + 'px'; tx.style.top = B.y + 'px';
    if (p.desliza) { var yy = a.y + a.h / 2; return '<path class="fl" pathLength="1" d="M' + (a.x + a.w * .8) + ' ' + yy + 'H' + (a.x + a.w * .15) + '"/><path class="fl pt" pathLength="1" d="M' + (a.x + a.w * .15 + 13) + ' ' + (yy - 12) + 'L' + (a.x + a.w * .15) + ' ' + yy + 'l13 12"/>'; }
    if (p.y != 't') ms.forEach(function (b, i) {
      if (i && b.w * b.h > 9e4) return; // marcos grandes de contexto: basta con el contorno
      var der = B.x >= b.x + b.w, izq = B.x + w <= b.x, aba = B.y >= b.y + b.h, x0, y0, x1, y1, qx, qy;
      if (der || izq) { x0 = der ? B.x - 10 : B.x + w + 10; y0 = lim(b.y + b.h / 2 + (b.h > 200 ? 0 : 26), B.y + 14, B.y + h - 14); x1 = der ? b.x + b.w + 12 : b.x - 12; y1 = lim(y0, b.y + Math.min(20, b.h / 2), b.y + b.h - Math.min(20, b.h / 2)); if (Math.abs(x1 - x0) < 34 || Math.hypot(x1 - x0, y1 - y0) > 320) return; qx = (x0 + x1) / 2; qy = Math.abs(y1 - y0) < 60 ? Math.min(y0, y1) - 14 : y1; }
      else { x0 = lim(b.cx, B.x + 40, B.x + w - 40); y0 = aba ? B.y - 8 : B.y + h + 10; x1 = b.cx; y1 = aba ? b.y + b.h + 12 : b.y - 12; if (Math.abs(y1 - y0) < 30 || Math.abs(y1 - y0) > 260) return; qx = Math.abs(x1 - x0) < 40 ? x1 + 22 : x1; qy = (y0 + y1) / 2; }
      var t = Math.atan2(y1 - qy, x1 - qx), k = function (d) { return (x1 - 13 * Math.cos(t + d)).toFixed(1) + ' ' + (y1 - 13 * Math.sin(t + d)).toFixed(1); };
      o += '<path class="fl" pathLength="1" d="M' + x0 + ' ' + y0 + 'Q' + qx + ' ' + qy + ' ' + x1 + ' ' + y1 + '"/><path class="fl pt" pathLength="1" d="M' + k(.6) + 'L' + x1 + ' ' + y1 + 'L' + k(-.6) + '"/>';
    });
    return o;
  }
  function cabe() { var o = $('gc').querySelector('.pop'); if (o) o.style.setProperty('--k', Math.min(1, (alto() - 20) / o.offsetHeight)); } // la ventana siempre entra completa y centrada (sin zoom: en iPhone la movía)
  function ajusta() { // en pantallas chicas el juego se dibuja completo y un poco más pequeño, para que la barra de abajo no se corte
    if (PC || innerWidth >= 700) { tel.style.cssText = ''; return; }
    var W = innerWidth, H = innerHeight - $('ba').offsetHeight, k = Math.min(1, W / 375, H / 664), w = Math.min(480, W / k);
    tel.style.cssText = k < 1 ? 'width:' + w + 'px;height:' + H / k + 'px;margin:0;position:absolute;left:' + (W - w * k) / 2 + 'px;top:0;transform:scale(' + k + ');transform-origin:0 0' : '';
    $('ba').style.cssText = k < 1 ? 'position:absolute;left:0;right:0;bottom:0' : '';
  }
  function limpia() { g.classList.add('sin'); }

  // ---- los toques dentro del juego: un clic que llega cuando la guía no lo espera no cuenta
  function oye(w) {
    if (!w || w._guia || !w.document.body || w.location.href == 'about:blank') return; w._guia = 1;
    [200, 900, 2500].forEach(function (t) { setTimeout(function () { window.MXPUSH && MXPUSH(); }, t); });
    var d = w.document; if (PC) w.addEventListener('keydown', tecla, true);
    d.addEventListener('pointerdown', function (e) { if (!e.isTrusted || fin) return; if (!abierto) { e.stopImmediatePropagation(); return; } dedo = 1; if (P[n].mantener) try { d.documentElement.setPointerCapture(e.pointerId); } catch (x) {} if (P[n].modo == 'toca' && !P[n].desliza && !P[n].pantalla) limpia(); }, true);
    ['pointerup', 'pointercancel'].forEach(function (t) { d.addEventListener(t, function (e) { if (!e.isTrusted) return; var id = turno; setTimeout(function () { dedo = 0; if (id == turno && abierto && P[n].modo != 'pop') setTimeout(function () { if (id == turno && !dedo && abierto) dibuja(P[n]); }, P[n].varios && huec ? 500 : P[n].mantener ? 900 : 1500); }, 60); }, true); });
    d.addEventListener('click', function (e) { if (!e.isTrusted || fin) return; if (soltar || !abierto) { e.stopImmediatePropagation(); e.preventDefault(); return; } /* con ratón, el carrusel captura el puntero y el clic no llega a la tarjeta de al lado */ if (P[n].pasa1 && !e.target.closest('.side')) d.querySelector('.side').dispatchEvent(new MouseEvent('click', { bubbles: true })); if (e.target.closest('.out')) { e.stopImmediatePropagation(); return; } if (P[n].roba) { e.stopImmediatePropagation(); e.preventDefault(); } tocado = 1; if (P[n].pasa && !e.target.closest('.dbtn,.fiche,.x')) { var id = turno, u = esc().pos; setTimeout(function () { if (id == turno && esc().pos == u) pasa(); }, 60); } if (P[n].modo == 'toca' && !P[n].mantener && !P[n].pantalla && (!P[n].varios || e.target.closest('.cbt'))) cierra(null); }, true);
  }
  function tecla(e) { // computadora: el teclado del juego no se adelanta a la guía; Enter y → avanzan, y en el Reto valen F y V
    if (!e.isTrusted || fin || e.key == 'Tab' || e.metaKey || e.ctrlKey) return;
    if (/^(Enter| )$/.test(e.key) && e.target.closest && e.target.closest('#g button,#ba button')) return e.stopImmediatePropagation();
    if (duda) { if (e.key == 'Escape') no(); }
    else if (abierto && P[n].c == 4 && !P[n].roba && /toca|libre/.test(P[n].modo) && q('.tiles')) { if (/^([fv]|Arrow(Left|Right)|Enter)$/i.test(e.key)) return; }
    else if (/^(Enter|ArrowRight)$/.test(e.key) && !e.repeat) { if (abierto && P[n].roba) tocado = 1; else sigue(); }
    e.stopImmediatePropagation(); e.preventDefault();
  }
  if (PC) { addEventListener('keydown', tecla, true); men('mialbum').parentNode.addEventListener('click', function (e) { if (e.isTrusted && abierto) { tocado = 1; limpia(); setTimeout(function () { cierra(null); }); } }, true); }
  var soltar = 0; // tras mantener el dedo, el clic que queda al levantarlo no debe abrir «Descúbrelo»

  // ---- pasos
  function barra() {
    var p = P[n]; pone('--c', CAP[p.c][1]); $('no').textContent = CAP[p.c][0]; $('ba').className = !abierto || !p.pasa && (p.modo == 'toca' || p.modo == 'libre') ? 'juega' : p.modo == 'final' ? 'fin' : '';
    $('si').textContent = p.b || 'Siguiente';
    [].forEach.call($('se').children, function (b, i) { var L = P.map(function (_, j) { return j; }).filter(function (j) { return P[j].c == i && j <= FIN; }), k = L.filter(function (j) { return j <= n; }).length; b.firstChild.style.width = k / L.length * 100 + '%'; });
  }
  function ir(i) {
    if (P[n].sale && i == n + 1) P[n].sale();
    n = i; while (P[n].salta && P[n].salta()) n++;
    var p = P[n], id = ++turno, t0 = Date.now(), ant = '', est = 0; tocado = 0; leia = false; abierto = false; fin = false; limpia(); cierra(null);
    if (p.entra) try { p.entra(); } catch (x) { console.error('demo', x); } // una falla del servidor nunca debe dejar atorada la demo
    if (p.va) va(p.va); barra();
    (function espera() {
      if (id != turno) return;
      if (duda) return setTimeout(espera, 120);
      try { oye(win());
        if (!abierto) {
          var L = null;
          if (Date.now() - t0 >= (dice(p.ya) || 0) && (!(soltar && dedo) || Date.now() - t0 > 6000) && (!p.si || p.si())) { L = p.modo == 'pop' ? [] : [].concat(p.en()).filter(Boolean); if (p.modo != 'pop' && !L.length) L = null; }
          if (L) { var k = L.map(function (e) { var r = rect(e); return [r.x, r.y, r.w, r.h].map(function (v) { return Math.round(v / 2); }).join(); }).join('|'); est = k == ant ? est + 1 : 0; ant = k; if (est > 1 || p.modo == 'pop') { visto = L; donde = L.map(function (e) { var r = rect(e); return r.x + r.y + r.w + r.h; }); abierto = true; soltar = 0; dibuja(p); barra(); } }
        } else {
          if (PC && p.modo != 'pop' && !dedo && !ficha() && !g.classList.contains('sin')) { var N = [].concat(p.en()).filter(Boolean), sit = function (L) { return L.map(function (e) { var r = rect(e); return r.x + r.y + r.w + r.h; }); }, S = sit(N); if (N.length && N.every(function (e) { return rect(e).w > 2; }) && (S.length != donde.length || S.some(function (v, i) { return Math.abs(v - donde[i]) > 5; }))) { visto = N; donde = S; dibuja(p); } }
        if (p.listo) {
          if (leia && !ficha()) { leia = false; tocado = 0; dibuja(p); }
          if (ficha() && !leia && p.modo != 'hoja') dibuja(p);
          if (p.modo == 'libre' || p.modo == 'hoja') { var e = [].concat(p.en()).filter(Boolean); if (e[0] && e[0] !== visto[0] || e[0] && Math.abs(rect(e[0]).y - rect(visto[0]).y) > 3) { visto = e; dibuja(p); } }
          if (p.listo()) { if (p.mantener) soltar = 1; return ir(n + 1); }
        } }
      } catch (x) { if (window.GUIA.ver) console.log('guia', n, x.message); }
      setTimeout(espera, 70);
    })();
  }
  function salta() { acaba(); }
  function pregunta() { // «Saltar» y «Ya conozco el juego» confirman antes: la demo no se vuelve a ver
    var ini = false; if (duda) return; duda = true; pone('--c', CAP[P[n].c][1]); document.documentElement.classList.add('duda');
    $('gd').innerHTML = '<section class="pop p-duda" role="alertdialog" aria-modal="true" aria-labelledby="dt"><div class="t"><h1 id="dt">' + (ini ? '¿Seguro que no quieres hacer la demo?' : '¿Salir de la guía?') + '</h1><p>' + (ini ? 'Solo se puede ver esta vez. Después ya no vas a poder abrirla.' : 'Puedes volver a verla cuando quieras en «Cómo funciona».') + '</p><div class="bo"><button id="dn">' + (ini ? 'Hacer la demo' : 'Seguir') + '</button><button id="ds">' + (ini ? 'Sí, ya conozco el juego' : 'Sí, salir') + '</button></div></div></section>';
    $('dn').onclick = function () { no(); if (ini) ir(1); }; $('ds').onclick = function () { no(); salta(); }; $('dn').focus({ preventScroll: true });
  }
  function no() { duda = false; $('gd').innerHTML = ''; document.documentElement.classList.remove('duda'); }
  function acaba() { if (window.DEMO_FIN) return window.DEMO_FIN();  fin = true; turno++; limpia(); $('gb').innerHTML = ''; $('ba').className = 'fin'; $('si').textContent = 'Ver otra vez'; }
  function sigue() { if (duda) return; if (fin) { D.nuevo(); va('home'); return ir(0); } if (!abierto) return; if (P[n].pasa) return pasa(); var m = P[n].modo; if (m == 'final') return acaba(); if (m == 'hoja') { var x = q('.fiche .x'); return x && x.click(); } if (m == 'info' || m == 'pop') ir(n + 1); }
  var ba = document.createElement('nav'); ba.id = 'ba'; ba.innerHTML = '<button id="sa">Saltar</button><div id="ce"><div id="no"></div><div id="se">' + CAP.map(function (c) { return '<i style="--k:' + c[1] + '"><b></b></i>'; }).join('') + '</div></div><button id="si">Siguiente</button>'; tel.after(ba);
  $('sa').onclick = pregunta; $('si').onclick = sigue;
  $('gb').addEventListener('click', sigue);
  ajusta(); addEventListener('resize', function () { ajusta(); if (abierto) setTimeout(function () { if (!abierto) return; var L = P[n].modo == 'pop' ? [] : [].concat(P[n].en()).filter(Boolean); if (L.length) visto = L; dibuja(P[n]); }, 250); });
  window.GUIA = { ir: ir, get n() { return n; }, get abierto() { return abierto; }, get fin() { return fin; }, get paso() { return P[n]; }, P: P, sigue: sigue, get hueco() { return huec; } };
  var _st = document.createElement('style'); _st.textContent = '.mkc{display:flex;align-items:center;justify-content:center;gap:14px;margin:4px 0 18px}.mkc span{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 16px;border-radius:16px;background:rgba(47,229,143,.1);border:1px solid rgba(47,229,143,.45)}.mkc small{font:500 11px Rubik;color:#a89f99;letter-spacing:.04em}.mkc b{font:800 18px Rubik;color:#2FE58F}.mkc i{font-style:normal;color:#2FE58F;font-size:22px}'; document.head.appendChild(_st);
  (function arranca() { if (window.STEP == 'inicio' && win() && q(PC ? '.bt' : '.grp')) ir(0); else setTimeout(arranca, 100); })();
})();
