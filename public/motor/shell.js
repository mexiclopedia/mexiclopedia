// Mexiclopedia · shell del juego real.
// Muestra las pantallas validadas de la demo (r-escena, r-album, r-mialbum) en dos iframes
// y les da los datos reales del servidor (Supabase). Toda regla de azar y saldo vive en el servidor.
const C = window.MX_CONFIG || {};
const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
window.MXSB = sb; // las pantallas (mismo origen) llaman al servidor con la sesión del jugador
const fr = [document.getElementById('fa'), document.getElementById('fb')];
const carga = document.getElementById('carga');
const aviso = document.getElementById('aviso');
let fi = 0, cur = null, STEP = '', PRE = null;
let ST = null;          // my_state
let OWN = {};           // card_id -> qty
let PACK = null;        // sobre preparado {cartas, nf, mc, fuente}
let RES = null;         // resultado de confirmar_sobre
let skew = 0;           // reloj servidor - reloj local (ms)
let busy = false;
let GIFT = null;        // carta de un código que se abre con la animación de los sobres {id, nueva, m, who}
const hex = t => Array.from(new TextEncoder().encode(t || '')).map(b => ('0' + b.toString(16)).slice(-2)).join('');
const giftH = () => GIFT ? '-gf' + GIFT.id + '-gt' + hex(GIFT.who) + (GIFT.nueva ? '' : '-gr') : '';
let RK = null;          // mi_ranking
let RT = null;          // reto_estado
const enc = x => encodeURIComponent(String(x)).replace(/-/g, '%2D').replace(/!/g, '%21');

function toast(t) { aviso.textContent = t; aviso.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => aviso.classList.remove('on'), 2200); }
async function rpc(n, a) { const { data, error } = await sb.rpc(n, a || {}); if (error) throw new Error(error.message); return data; }

async function loadState() {
  ST = await rpc('my_state');
  skew = new Date(ST.server_now).getTime() - Date.now();
}
// catálogo activo (para «Colección X / Y» del menú): se pide una vez
let CAT = { tot: 0, nu: 0 };
async function loadCat() {
  if (CAT.tot) return;
  const { data, error } = await sb.from('cards').select('universe');
  if (error || !data) return;
  CAT = { tot: data.length, nu: new Set(data.map(r => r.universe)).size };
}
async function loadOwn() {
  const { data, error } = await sb.from('collection').select('card_id,qty');
  if (error) throw new Error(error.message);
  OWN = {}; (data || []).forEach(r => { OWN[r.card_id] = r.qty; });
}
async function prepare() { PACK = await rpc('preparar_sobre'); if (!PACK || !PACK.fuente) PACK = null; }

const ownIds = () => Object.keys(OWN).filter(k => window.VP ? VP[k] : true);
const res = () => (ST ? ST.reserve + (ST.extra || 0) : 0);
function clk() { if (!ST || !ST.next_at) return -1; return Math.max(0, Math.round((new Date(ST.next_at).getTime() - (Date.now() + skew)) / 1000)); }
function shState() {
  const mi = ST && ST.mision;
  return JSON.stringify({ clk: clk(), own: ownIds().length, un: ST ? ST.username || '' : '', tot: CAT.tot, nu: CAT.nu, sal: ST ? ST.saldo_m : 0, amb: ST ? ST.ambar : 0, amt: ST ? ST.amatista : 0,
    soc: false, res: res(), gx: 0, rnt: '', pend: 0, rfp: 0, step: STEP, nof: [], ud: !!(ST && ST.uni_hoy), // ud: ya usó hoy su sobre de universo con ámbar
    // Pantallas aún no conectadas (Mercado, Amigos): sin avisos de ejemplo en la campana
    rd: rdStr(), mk: mkSt(), ag: '{"i":0,"o":[],"p":[],"f":[],"r":0,"c":[]}',
    ms: { i: mi || 0, ok: !!(mi && ST.mision_ok), k: ST ? ST.cal_k || 0 : 0, kok: !!(ST && !mi && ST.cal_ok) } });
}
function base() { return '-a' + ST.ambar + '-m' + ST.amatista + '-pva-ow' + ownIds().join('~'); }
function packH() { return PACK ? '-c6-dw' + PACK.cartas.join('~') + '-nf' + PACK.nf + '-mc' + PACK.mc : ''; }
function url(k) {
  const sm = '-sm' + (ST.saldo_m || 0);
  if (k === 'inicio') return 'r-escena.html#demo-r' + res() + base() + sm + packH();
  if (k === 'abrir' && GIFT) return 'r-escena.html#demo-r' + res() + base() + sm + giftH() + '-ga';
  if (k === 'abrir') return 'r-escena.html#demo-r' + res() + base() + sm + packH() + (PACK && PACK.uix !== undefined ? '-u' + PACK.uix : '') + '-ga';
  if (k === 'tienda') return 'r-tienda.html#a' + ST.ambar + '-m' + ST.amatista + (ST.uni_hoy ? '-ud' : '') + '-r' + res() + (ST.uni_libre > 0 ? '-fu' + (ST.mision === 7 ? '-fm' : '') : '') + '-tp0-ow' + ownIds().join('~');
  if (k === 'retos') return 'r-retos.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + Math.min(res(), 6) + '-rd' + rdStr().replace(/^a$/, '') +
    (RT && RT.primero ? '-f1' : '') + '-wk' + wkStr() + '-ag0' + (ST.uni_hoy ? '-ud' : '');
  if (k === 'mercado' && MKD) { // datos reales en parent.MKD; el hash usa el formato de la pantalla de la demo
    const o = (MKD.ordenes || []).map(x => x.h + '~' + Math.round(x.pct * 10) + '~' + x.m + '~0').join('.');
    const c = MKD.cierre, f = MKD.falta;
    let seen = false; try { seen = localStorage.getItem('mxmks') === '1'; } catch (e) {}
    return 'r-mercado.html#a' + ST.ambar + '-m' + ST.amatista + '-p' + (+MKD.avance_pct || 0) + (o ? '-o' + enc(o) : '') + (seen ? '-sn' : '') +
      (MKD.abierto ? '' : '-c') + '-rp' + (MKD.saldo_m || 0) + (MKD.ya_la_tienes && !c ? '-yt' : '') + '-d0-v' + (MKD.avance_m || 0) +
      (f ? '-tf' + f.carta.id + (f.comprada ? '-tb' : '') : '') + (c ? '-au' + c.card + '_' + c.pct + '_' + c.v + '_' + c.sobrante : '') +
      '-sm' + (MKD.saldo_m || 0) + '-r' + res();
  }
  if (k === 'como' || k === 'prob' || k === 'legal') return 'r-' + k + '.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res();
  if (k === 'perfil') {
    const mes = ST.creado ? new Date(ST.creado).toLocaleDateString('es-MX', { month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' }).replace(' de ', ' ') : '';
    return 'r-perfil.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-n' + ownIds().length + '-ow' + ownIds().join('~') + '-g0' +
      (ST.vitrina && ST.vitrina.length ? '-v' + ST.vitrina.join('~') : '') + '-un' + enc(ST.username || 'jugador') + '-ds' + enc(mes) +
      (RKL ? '-rk' + RKL.pos + '-pop' + RKL.pop : '');
  }
  if (k === 'ranking') {
    let prev = null; try { prev = JSON.parse(localStorage.getItem('mxrk') || 'null'); } catch (e) {}
    const n = RKL ? RKL.cartas : ownIds().length;
    return 'r-ranking.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-n' + n + '-ow' + ownIds().join('~') +
      '-pn' + (prev ? Math.min(prev.n, n) : n) + '-pr' + (prev && RKL ? Math.max(prev.pos, RKL.pos) : RKL ? RKL.pos : 1);
  }
  if (k === 'ajustes') return 'r-ajustes.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-pd0' +
    (ST.ajustes ? '-st' + enc(JSON.stringify(ST.ajustes)) : '') + '-un' + enc(ST.username || 'jugador') + '-em' + enc(EMAIL);
  if (k === 'codigos') return 'r-codigos.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-ow' + ownIds().join('~');
  if (k === 'mialbum') return 'r-mialbum.html#demo-o0-am' + ST.ambar + '-m' + ST.amatista + '-rs' + res() + '-ow' + ownIds().join('~');
  if (k === 'album') {
    const c = RES ? RES.cartas : [];
    const nn = c.filter(x => x.nueva).length, rn = c.length - nn, rv = c.reduce((a, x) => a + (x.m || 0), 0);
    return 'r-album.html#demo' + base() + '-r' + res() + '-aw-rq' + nn + '.' + rn + '.' + rv + '.' + (ST.saldo_m || 0) +
      '-nw' + c.filter(x => x.nueva).map(x => x.id).join('~') + '-dw' + c.map(x => x.id).join('~') + '-ow' + ownIds().join('~') + (RT && (RT.estado === 'terminado' || RT.estado === 'salio') ? '-rh' : '') + giftH() + '-un' + enc(ST.username || 'jugador') + rkH();
  }
  return null;
}

function rkH() {
  if (!RK) return '';
  return '-rk' + RK.pos + '-pop' + RK.pop + (RK.temas && RK.temas.length ? '-dt' + RK.temas.map(t => enc(t.u) + '!' + enc(t.t) + '!' + t.top).join('~') : '');
}
function swapTo(n, start) {
  const o = cur; n.classList.add('on'); if (o && o !== n) o.classList.remove('on'); cur = n; fi = fr.indexOf(n);
  if (start) { try { n.contentWindow.postMessage('start', '*'); } catch (e) {} }
  carga.classList.add('fuera');
  setTimeout(() => { if (o && o !== n && !o.classList.contains('on') && o !== PRE) o.src = 'about:blank'; }, 600);
}
function go(k) {
  if (NUEVA && (k === 'inicio' || k === 'mialbum')) { location.reload(); return; }
  const u = url(k); if (!u) { toast('Muy pronto en el juego'); return; }
  STEP = k; PRE = null;
  const n = fr[1 - fi];
  n.onload = () => { n.onload = null; swapTo(n, k === 'album'); };
  n.src = u + '&t=' + Date.now();
}
function preload(k) { // carga la pantalla siguiente en el iframe oculto (como la demo)
  const n = fr[1 - fi]; n.onload = null; n.src = url(k) + '&t=' + Date.now(); PRE = n;
}

let EMAIL = '';
let MKD = null; window.MKD = null; let RKL = null; window.RKL = null;
const MKERR = { saldo_insuficiente: 'No te alcanza el saldo', ya_la_tienes: 'Ya tienes esta carta', precio_vencido: 'Pasó el minuto · vuelve a ver el precio', mercado_cerrado: 'El Mercado ya cerró · abre a las 9:00' };
async function toMercado() {
  try { await refresh(); MKD = window.MKD = await rpc('mercado_estado'); await loadState(); } catch (e) { toast('Sin conexión'); return; }
  go('mercado');
}
// Avisos del Mercado en la campana (hoja sec. 5): 9:00 avance cerrado o carta del día, 18:30 solo si compraste hoy
let MKA = null; const MKN = {};
async function loadMk() {
  try { MKA = await rpc('mercado_estado'); } catch (e) { MKA = null; return; }
  const c = MKA && MKA.cierre;
  if (c && c.card && !MKN[c.card]) { try { const { data } = await sb.from('cards').select('name').eq('id', c.card).single(); MKN[c.card] = data ? data.name : 'la carta'; } catch (_) { MKN[c.card] = 'la carta'; } }
}
function mkSt() {
  if (!MKA || !MKA.abierto) return { r: 1 };
  const c = MKA.cierre && MKA.cierre.dia === MKA.dia ? MKA.cierre : null, h = +MKA.hora || 0;
  return { r: 0, c: 0, p: 0, b: (MKA.ordenes || []).length ? 1 : 0, e: h >= 18.5 && h < 19 ? 1 : 0,
    au: c ? MKN[c.card] || 'la carta' : 0, as: c ? +c.sobrante || 0 : 0, v: +MKA.avance_pct || 0 };
}
async function loadReto() { try { RT = await rpc('reto_estado'); } catch (e) { RT = null; } }
async function refresh() { await Promise.all([loadState(), loadOwn(), loadReto(), loadMk(), loadCat().catch(() => {})]); pushSh(); }
function rdStr() { // respuestas de hoy en el formato de la pantalla: o acierto, x error, aaaaaaaaa = se salió
  if (!RT) return 'a';
  if (RT.estado === 'salio') return 'aaaaaaaaa';
  return (RT.respuestas || []).map(r => r.ok ? 'o' : 'x').join('');
}
function wkStr() { // 6 días anteriores: 0 sin jugar, 1 jugado, 2 perfecto (9/9)
  const d = {}; ((RT && RT.dias) || []).forEach(x => { if (x.estado !== 'jugando') d[x.dia] = x.aciertos === 9 ? 2 : 1; });
  const hoy = new Date(Date.now() + skew - 6 * 3600e3); let o = '';
  for (let k = 6; k >= 1; k--) { const t = new Date(hoy.getTime() - k * 86400e3).toISOString().slice(0, 10); o += d[t] || 0; }
  return o;
}
function pushSh() { // avisa a las pantallas abiertas (campana, banner de misión, saldos)
  const t = 'shell:' + shState();
  try { localStorage.setItem('mxst', shState()); } catch (e) {}
  fr.forEach(f => { try { f.contentWindow && f.contentWindow.postMessage(t, '*'); } catch (e) {} });
}
async function toInicio() { GIFT = null; try { await refresh(); await prepare(); } catch (e) { toast('Sin conexión, intenta de nuevo'); } go('inicio'); }
async function toAbrir() {
  try { await refresh(); await prepare(); } catch (e) { toast('Sin conexión'); return; }
  if (!PACK) { toast('No tienes sobres por ahora'); go('inicio'); return; }
  go('abrir');
}

const LIBU = ['Arte', 'Deportes', 'Naturaleza', 'Internet y cultura pop', 'Sabores y hogar', 'Genio mexicano', 'Música', 'Patrimonio y cultura', 'Cine', 'Oficios', 'Televisión', 'Historia', 'Mitos y leyendas'];
async function toAbrirUni(ix) { // sobre de universo (40 ámbar 1 al día, o el gratis del calendario)
  try { await refresh(); PACK = await rpc('preparar_sobre_uni', { univ: LIBU[ix] }); } catch (e) { toast('Ese universo aún no tiene cartas'); return; }
  if (!PACK || !PACK.fuente) { PACK = null; toast(ST.uni_hoy ? 'Mañana puedes abrir otro con ámbar' : 'Te falta ámbar · gánalo en Retos'); return; }
  PACK.uix = ix; go('abrir');
}
const PAGO = { 'buy:u': 1, 'buy:s1': 1, 'tienda:amatista': 1 }; // se pagan con amatista: pagos aún no conectados
const PRONTO = { amigos: 1, 'tienda:amatista': 1, 'buy:s1': 1 };

// Varias pestañas: lo que se anima tiene que ser el sobre que el servidor va a guardar (Luis 22/12)
async function vigente() {
  if (!PACK) return;
  let q; try { q = PACK.universo ? await rpc('preparar_sobre_uni', { univ: PACK.universo }) : await rpc('preparar_sobre'); } catch (_) { return; }
  if (!q || !q.fuente || (q.cartas || []).join('~') !== PACK.cartas.join('~')) cambio();
}
function cambio() { PACK = null; RES = null; busy = false; toast('Este sobre ya se abrió en otra pestaña'); toInicio(); }
window.addEventListener('message', async e => {
  const m = e.data; if (typeof m !== 'string') return;
  if (m === 'shell:hi') { try { e.source.postMessage('shell:' + shState(), '*'); } catch (_) {} return; }
  if (m === 'ms:d') { rpc('marcar_descubrelo').then(loadState).then(pushSh).catch(() => {}); return; }
  if (m === 'ms:s') { rpc('marcar_compartido').then(loadState).then(pushSh).catch(() => {}); return; }
  if (m === 'ms:c') {
    try { await rpc(ST && ST.mision ? 'reclamar_mision' : 'reclamar_calendario'); toast('¡Premio recibido!'); } catch (x) { toast('Aún no completas esta misión'); return; }
    if (STEP === 'inicio' || STEP === 'mialbum') { if (STEP === 'inicio') toInicio(); else { await refresh(); go('mialbum'); } } else await loadState();
    return;
  }
  if (cur && e.source !== cur.contentWindow) return;
  if (m === 'stage:abrir') { STEP = 'abrir'; if (!GIFT) vigente(); return; }
  if (m === 'stage:cartas') {
    if (busy) return; busy = true;
    if (GIFT) { RES = { cartas: [{ id: GIFT.id, nueva: GIFT.nueva, m: GIFT.m }], m: GIFT.m }; try { await refresh(); } catch (_) {} STEP = 'cartas'; preload('album'); busy = false; return; }
    try { RES = await rpc('confirmar_sobre', { esperado: PACK ? PACK.cartas : null }); PACK = null; await refresh(); RK = await rpc('mi_ranking').catch(() => null); STEP = 'cartas'; preload('album'); }
    catch (x) { RES = null; if (/sobre_cambio/.test(x.message)) { cambio(); return; } toast(x.message === 'sin_sobres' ? 'No tienes sobres por ahora' : 'No se pudo guardar el sobre'); }
    finally { busy = false; }
    return;
  }
  if (m === 'next') {
    if (STEP === 'cartas' || STEP === 'abrir') {
      if (busy) { const w = setInterval(() => { if (!busy) { clearInterval(w); next(); } }, 120); return; }
      next(); return;
    }
    toInicio(); return;
  }
  if (m === 'home') { toInicio(); return; }
  if (m === 'album') { GIFT = null; await refresh().catch(() => {}); go('mialbum'); return; }
  if (m === 'again' || m === 'pay' || m === 'sobre:ambar') { if (STEP === 'album' || STEP === 'retos') toAbrir(); return; }
  if (m === 'mercado') { toMercado(); return; }
  if (m === 'como' || m === 'prob' || m === 'legal') { go(m); return; }
  if (m === 'rk:back') { toInicio(); return; }
  if (m === 'codigos') { try { await refresh(); window.CDH = await rpc('mis_codigos'); } catch (_) { toast('Sin conexión'); return; } go('codigos'); return; }
  if (m.indexOf('cd:gift:') === 0) { const q = m.split(':'); GIFT = { id: q[2], nueva: q[3] === '1', m: +q[4] || 0, who: q.slice(5).join(':') || 'Mexiclopedia' }; RES = null; STEP = 'abrir'; go('abrir'); return; }
  if (m.indexOf('cd:card:') === 0) { refresh().catch(() => {}); return; } // el servidor ya entregó la carta o el sobre
  if (m === 'ajustes') { await refresh().catch(() => {}); go('ajustes'); return; }
  if (m.indexOf('aj:st:') === 0) { try { await rpc('guardar_ajustes', { a: JSON.parse(m.slice(6)) }); await loadState(); } catch (_) { toast('No se pudo guardar'); } return; }
  if (m === 'aj:out') { await sb.auth.signOut().catch(() => {}); location.replace('index.html'); return; }
  if (m === 'aj:del') { try { await rpc('borrar_cuenta'); } catch (_) { toast('No se pudo borrar la cuenta'); return; } await sb.auth.signOut().catch(() => {}); location.replace('index.html'); return; }
  if (m === 'perfil' || m === 'ranking') { try { await refresh(); RKL = window.RKL = await rpc('ranking_lista'); } catch (_) { toast('Sin conexión'); return; } go(m); return; }
  if (m.indexOf('rk:seen:') === 0) { try { localStorage.setItem('mxrk', JSON.stringify({ n: RKL ? RKL.cartas : +m.slice(8), pos: RKL ? RKL.pos : 1 })); } catch (_) {} return; }
  if (m.indexOf('pf:un:') === 0) {
    try { await rpc('cambiar_usuario', { u: m.slice(6) }); toast('¡Listo! Ahora eres @' + m.slice(6)); }
    catch (x) { toast(x.message === 'usuario_ocupado' ? 'Ese @usuario ya lo tiene alguien más' : 'No se pudo cambiar tu @usuario'); return; }
    await refresh().catch(() => {}); RKL = window.RKL = await rpc('ranking_lista').catch(() => RKL); go('perfil'); return;
  }
  if (m.indexOf('pf:vit:') === 0) { rpc('guardar_vitrina', { ids: m.slice(7).split('~') }).then(loadState).catch(() => toast('No se pudo guardar la vitrina')); return; }
  if (m === 'mk:seen') { try { localStorage.setItem('mxmks', '1'); } catch (_) {} return; }
  if (m.indexOf('mk:buy:') === 0 || m.indexOf('mk:tf:') === 0 || m.indexOf('mk:own:') === 0) { refresh().catch(() => {}); return; }
  if (m.indexOf('mk:album:') === 0) { await refresh().catch(() => {}); go('mialbum'); return; }
  if (m.indexOf('mk:err:') === 0) { toast(MKERR[m.slice(7)] || 'No se pudo completar la orden'); if (/precio_vencido|mercado_cerrado/.test(m)) toMercado(); return; }
  if (m.indexOf('mk:') === 0) return;
  if (m === 'retos') { await refresh().catch(() => {}); go('retos'); return; }
  if (m === 'tienda' || m.indexOf('tienda:') === 0 && !PAGO[m]) { await refresh().catch(() => {}); go('tienda'); return; }
  if (m.indexOf('buy:ua') === 0 || m.indexOf('buy:fu') === 0) { toAbrirUni(+m.slice(6)); return; }
  if (PAGO[m] || /^buy:(u\d|p:)/.test(m)) { toast('Los pagos con amatista llegan muy pronto'); return; }
  if (m.indexOf('st:') === 0 || m.indexOf('tm:') === 0 || m.indexOf('cu:') === 0) return;
  if (m === 'open:s') { toInicio(); return; }
  if (m.indexOf('rt:error:') === 0) { toast(m.indexOf('ya_jugado') > 0 ? 'Ya jugaste el Reto de hoy' : 'No se pudo cargar la pregunta'); await refresh().catch(() => {}); go('retos'); return; }
  if (m.indexOf('rt:') === 0 || m.indexOf('earnx:') === 0) return;
  if (m.indexOf('earn:') === 0) { refresh().catch(() => {}); return; } // el servidor ya sumó el ámbar
  if ( m.indexOf('rn:') === 0 || m.indexOf('pend:') === 0 || m === 'cmp-done') return;
  if (PRONTO[m]) { toast('Muy pronto en el juego'); return; }
});
function next() {
  if (!RES) { toInicio(); return; }
  STEP = 'album';
  if (PRE) { const n = PRE; PRE = null; if (n.contentDocument && n.contentDocument.readyState === 'complete') swapTo(n, true); else n.onload = () => { n.onload = null; swapTo(n, true); }; }
  else go('album');
}

(async () => {
  const { data } = await sb.auth.getSession();
  if (!data || !data.session) { location.replace('index.html'); return; }
  EMAIL = (data.session.user && data.session.user.email) || '';
  try { await refresh(); await prepare(); }
  catch (e) { carga.textContent = /cuenta_borrada/.test(e.message) ? 'Esta cuenta está en proceso de borrarse.' : 'No se pudo cargar tu partida. Recarga la página.'; return; }
  go('inicio');
  setInterval(() => { if (STEP === 'inicio' && ST && ST.next_at && clk() === 0) toInicio(); }, 15000);
  nueva(); setInterval(() => nueva(true), 5 * 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') nueva(true); });
})();

// Versión nueva publicada con la pestaña abierta: las pantallas se cargan nuevas pero este shell seguía viejo
// y no entendía sus mensajes (Luis 22/12: «Abrir ahora» de los códigos no hacía nada). Se recarga solo, fuera de un sobre.
let VER = null, NUEVA = false;
async function nueva(ver) {
  try {
    const r = await fetch(new URL('shell.js', import.meta.url), { method: 'HEAD', cache: 'no-store' });
    const v = r.ok && (r.headers.get('etag') || r.headers.get('last-modified'));
    if (!v) return;
    if (VER === null) { VER = v; return; }
    if (v !== VER) NUEVA = true;
  } catch (_) { return; }
  if (ver && NUEVA && !GIFT && STEP !== 'abrir' && STEP !== 'cartas' && STEP !== 'album' && STEP !== 'retos') location.reload();
}
