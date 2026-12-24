/* Datos de la demo: una cuenta nueva simulada en memoria. Responde lo mismo que el servidor del juego
   (mismas funciones y formatos), sin guardar nada. window.DEMO deja que la guía cambie la cuenta. */
(function () {
  var PAQ = window.DEMO_PAQ ? [window.DEMO_PAQ.map(function (id, i) { return i == 4 ? null : id; })] : [ // la quinta carta (null) se sortea con la probabilidad normal de un sobre
    ['v1857', 'v1888', 'v1817', 'v1842', null, 'v1857'],
    ['v5020', 'v1859', 'v1811', 'v1842', null, 'v5020'],
    ['v5570', 'v1860', 'v1970', 'v1845', null, 'v5570']
  ];
  var own = {}, pend = null, rt = null, inv = [], mk = null, cards = null;
  var st = { ambar: 0, amatista: 0, saldo_m: 0, reserve: 1, extra: 0, next_at: new Date(Date.now() + 2 * 3600e3 - 1000).toISOString(), server_now: '', username: 'tu.nombre', segura: null, mision: 0, cal_ok: false, cal_k: 0, mision_ok: false, carga_hoy: 0 };
  var hoy = new Date().toISOString().slice(0, 10), dosH = 2 * 3600e3;
  var esp = null, forz = (/[?&]e=(v\d+)/.exec(location.search) || [])[1];
  function sortea() { if (window.DEMO_PAQ) { esp = window.DEMO_PAQ[4]; return; } var z = Math.random() * 100, R = z < 4.5 ? 'UL' : z < 42 ? 'UR' : z < 78.8 ? 'M' : 'L', L = cards.filter(function (x) { return x.rarity == R && x.id != esp; }); /* como cualquier sobre */ esp = forz || L[Math.floor(Math.random() * L.length)].id; }
  function cargar() { return cards ? Promise.resolve(cards) : fetch('datos/cartas.json').then(function (r) { return r.json(); }).then(function (c) {
    var tot = {}, V = window.VPD = {}; cards = c.filter(function (x) { return x.active; });
    cards.forEach(function (x) { tot[x.theme] = (tot[x.theme] || 0) + 1; });
    cards.forEach(function (x) { V[x.id] = { t: x.theme, u: x.universe, r: x.rarity, tot: tot[x.theme] }; });
    sortea(); return cards; }); }
  function fuente() { return st.reserve > 0 ? 'reserva' : st.extra > 0 ? 'regalo' : st.ambar >= 20 ? 'ambar' : null; }
  var PRE = [['El guajolote fue domesticado en México.', 'Aves', 1857, true, 'El pavo que se come en todo el mundo desciende del guajolote silvestre de México.'],
    ['La tuna es el fruto del nopal.', 'Plantas y flores', 1960, true, 'Cuando es agria se llama xoconostle y se usa en salsas y caldos.'],
    ['El flamenco americano nace de color rosa.', 'Aves', 1860, false, 'Nace gris. Se va poniendo rosa por los crustáceos que come.']];
  function mercado() {
    if (!mk) mk = { av: 0, pct: 0, or: [] };
    var MK = window.DEMO_MK || { carta: { id: 'v1960', nombre: 'Nopal', rareza: 'UR', universo: 'Naturaleza', img: 'cartas/v1960.webp', tema: 'Plantas y flores' }, apertura: 39, cot: 35 };
    return { dia: hoy, abierto: true, antes: false, hora: 12.4, server_now: st.server_now, carta: MK.carta, apertura: MK.apertura, especial: false, prob: '', cot: MK.cot,
      hist: Array.from({ length: 42 }, function (_, i) { return [9 + i * .081, Math.round(10 * (MK.apertura * (1 + (Math.sin(i / 6) * 4.5 * (1 - i / 41) - i * .098 + Math.sin(i * 1.9) * .4 * (i < 41)) / 39) - (MK.apertura - MK.cot) * i / 41)) / 10]; }),
      forma: null, ya_la_tienes: mk.pct >= 100, cierre: null, avance_m: mk.av, avance_pct: mk.pct, saldo_m: st.saldo_m, ordenes: mk.or, falta: null, socio: false };
  }
  var F = {
    my_state: function () { return Object.assign({}, st); },
    cuenta_estado: function () { return { falta: false }; }, mi_avatar: function () { return 'venado'; },
    mi_ranking: function () { return { pos: 1, pop: 1, cartas: Object.keys(own).length, temas: [] }; },
    preparar_sobre: function () {
      var f = fuente(); if (!f) return { fuente: null };
      if (!pend) pend = PAQ[DEMO.paquete % PAQ.length].map(function (id) { return id || esp; });
      var ya = [], nf = pend.map(function (id) { var n = !own[id] && ya.indexOf(id) < 0; ya.push(id); return n ? '1' : '0'; }).join('');
      return { cartas: pend, nf: nf, mc: 30, fuente: f };
    },
    confirmar_sobre: function () {
      var f = fuente(), ya = [], m = 0; if (!f || !pend) throw 'sin_sobres';
      if (f == 'reserva') { st.reserve--; if (!st.next_at) st.next_at = new Date(Date.now() + dosH).toISOString(); } else if (f == 'regalo') st.extra--; else st.ambar -= 20;
      var out = pend.map(function (id, i) { var n = !own[id] && ya.indexOf(id) < 0, v = n ? 0 : 1; ya.push(id); m += v; return { id: id, nueva: n, m: v, tope: false, saldo: i == 5 }; });
      pend.forEach(function (id) { own[id] = (own[id] || 0) + 1; }); st.saldo_m += m; pend = null;
      return { cartas: out, m: m, fuente: f };
    },
    reto_estado: function () { return { estado: rt ? rt.estado : 'nuevo', idx: rt ? rt.idx : 0, respuestas: rt ? rt.resp : [], racha: 0, dias: [], primero: false }; },
    reto_empezar: function () { rt = rt || { estado: 'jugando', idx: 0, resp: [] }; return {}; },
    reto_pregunta: function () { var q = PRE[rt.idx % 3]; return { n: rt.idx + 1, afirmacion: q[0], universo: 'Naturaleza', tema: q[1], ambar: [2, 2, 3, 3, 4, 5, 6, 7, 8][rt.idx], restante: 15, foto: 'fi/v/' + q[2] + '.jpg' }; },
    reto_responder: function (a) { var q = PRE[rt.idx % 3], ok = a.resp === q[3]; rt.resp.push({ r: a.resp, ok: ok }); rt.idx++; return { ok: ok, tarde: false, respuesta: q[3], sabias: q[4], gana: 0, fin: false }; },
    reto_salir: function () { rt.estado = 'salio'; return null; },
    mercado_estado: mercado,
    mercado_cotizar: function () { var c = (window.DEMO_MK || { cot: 35 }).cot; return { cot: c, precio: c, hasta: new Date(Date.now() + 60e3).toISOString(), server_now: st.server_now }; },
    mercado_comprar: function (a) { var C = (window.DEMO_MK || { cot: 35 }).cot, m = a.monto, p = +(m / C * 100).toFixed(2); mk.av += m; mk.pct = Math.min(100, mk.pct + p); st.saldo_m -= m; mk.or.push({ h: '12:24', m: m, pct: p, cot: C }); return { m: m, pct: p, avance_pct: mk.pct, avance_m: mk.av, gano: false, saldo_m: st.saldo_m, sobrante: 0, cot: C }; },
    amigos_estado: function () { return { inv: 'DEMO', i: 0, cobrado: 0, ms_amigos: false, amigos: DEMO.amigos, solicitudes: [], enviadas_hoy: 0, recibidas: [], ganadas: [] }; },
    confiar: function (a) { DEMO.amigos.forEach(function (x) { if (x.id === a.amigo_id) x.confiado = true; }); return { id: 1, token: 'demo' }; },
    mis_codigos: function () { return []; },
    codigo_ver: function () { return { estado: 'ok', info: { quien: 'Mexiclopedia', tipo: 'sobre', n: 1, label: '1 sobre', sub: 'sorpresa' } }; },
    canjear_codigo: function () { return { tipo: 'sobre', n: 1, quien: 'Mexiclopedia', carta: null, repetida: false, valor: 0 }; },
    ranking_lista: function () { return { pos: 1, pop: 1, cartas: 5, lista: [] }; },
    marcar_descubrelo: function () { return null; }, marcar_compartido: function () { return null; }, marcar_enlace: function () { return null; }
  };
  var DEMO = window.DEMO = { paquete: +(/[?&]p=(\d)/.exec(location.search) || [])[1] || 0, st: st, amigos: [],
    get especial() { var x = (window.VPD || {})[esp]; return x ? x.r : 'L'; }, get carta() { return esp; },
    compro: function () { return !!mk && mk.pct > 0; },
    regaloM: function () { st.saldo_m = DEMO.mkT; }, get mkT() { var c = (window.DEMO_MK || { cot: 35 }).cot; return Math.max(2, Math.ceil(c * .2 - 1e-9)); }, // justo el 20 % de la carta del Mercado (35 M)
    resp: function () { return rt ? rt.resp.length : 0; }, bien: function () { return rt ? rt.resp.filter(function (r) { return r.ok; }).length : 0; },
    regalo: function () { st.ambar = 40; rt.estado = 'salio'; DEMO.amigos = [{ id: 'ana', u: 'ana', origen: 'sol', visto: true, abrio: true, cartas: 34, confiado: false }]; },
    termina: function (demo) { if (window.DEMO_CIERRA) window.DEMO_CIERRA(demo);  st.reserve = 3; st.next_at = new Date(Date.now() + dosH).toISOString(); DEMO.amigos = []; if (demo) st.ambar = 40; else { own = {}; pend = rt = mk = null; st.ambar = st.saldo_m = 0; } }, uno: function () { return own; },
    nuevo: function () { DEMO.paquete++; sortea(); own = {}; pend = rt = mk = null; DEMO.amigos = []; Object.assign(st, { ambar: 0, saldo_m: 0, reserve: 1, extra: 0, next_at: new Date(Date.now() + dosH - 1000).toISOString() }); } };
  window.supabase = { createClient: function () {
    return {
      auth: { getSession: function () { return Promise.resolve({ data: { session: { user: { email: '' } } } }); }, signOut: function () { return Promise.resolve(); } },
      rpc: function (n, a) { return cargar().then(function () { st.server_now = new Date().toISOString(); if (!F[n]) return { error: { message: 'sin_' + n } }; try { return { data: F[n](a || {}) }; } catch (e) { return { error: { message: String(e) } }; } }); },
      from: function (t) { return { select: function () { return cargar().then(function (c) { return { data: t == 'cards' ? c.map(function (x) { return { universe: x.universe }; }) : Object.keys(own).map(function (k) { return { card_id: k, qty: own[k] }; }) }; }); } }; }
    };
  } };
})();
