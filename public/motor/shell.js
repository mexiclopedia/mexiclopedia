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
let VISTOS = [];      // tutoriales ya vistos, guardados en la cuenta (profiles.vistos)
let MKW = null;         // carta del día ganada en el Mercado {q: resumen del día, id} → colocación en el álbum + «Mi mercado de hoy»
let GIFT = null;        // carta de un código que se abre con la animación de los sobres {id, nueva, m, who}
const hex = t => Array.from(new TextEncoder().encode(t || '')).map(b => ('0' + b.toString(16)).slice(-2)).join('');
const giftH = () => GIFT ? '-gf' + GIFT.id + '-gt' + hex(GIFT.who) + (GIFT.nueva ? '' : '-gr') : '';
let RK = null;          // mi_ranking
const SIM = !!(window.SBREAL || window.GUIA); // demo con cuenta simulada: no toca las marcas de este dispositivo
function marca(k, v) { if (SIM) return; try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {} }
let RT = null;          // reto_estado
const enc = x => encodeURIComponent(String(x)).replace(/-/g, '%2D').replace(/!/g, '%21');

// si el servidor no responde, signOut devuelve error y deja la sesión guardada: se borra al menos en este dispositivo
async function cerrarSesion() {
  marca('mxok', null); marca('mxsob', null);
  const au = (window.SBREAL || sb).auth; // en la demo, sb es la cuenta simulada
  try { const r = await au.signOut({ scope: 'local' }); if (r && r.error) throw r.error; }
  catch (_) { try { Object.keys(localStorage).forEach(k => { if (/^sb-.*-auth-token/.test(k)) localStorage.removeItem(k); }); } catch (e) {} }
  location.replace('index.html');
}
// Después de la demo, si la cuenta abrió su primer sobre sin cuenta: aviso una sola vez en Inicio
function posDemo() { let v = null; try { v = localStorage.getItem('mxposd'); localStorage.removeItem('mxposd'); localStorage.removeItem('mxpre_ok'); } catch (e) {} if (!v) return;
  setTimeout(() => { aviso.textContent = 'Las 5 cartas de tu primer sobre ya están en tu álbum'; aviso.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => aviso.classList.remove('on'), 5000); }, 1800); }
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
window.MXOWN = () => ownIds();
const res = () => (ST ? ST.reserve : 0); // solo la reserva (Luis 24/12: «la reserva es la reserva»)
function clk() { if (!ST || !ST.next_at) return -1; return Math.max(0, Math.round((new Date(ST.next_at).getTime() - (Date.now() + skew)) / 1000)); }
window.MXCLK = () => ST ? clk() : null; // las pantallas arrancan su reloj con el dato real
const MISIONES_ON = false;
function shState() {
  const mi = MISIONES_ON && ST && ST.mision; // Luis 23/12: misiones y calendario de 7 días apagados hasta tener la lista nueva (datos guardados)
  window.MXUN = ST ? ST.username || '' : '';
  return JSON.stringify({ clk: clk(), own: ownIds().length, un: ST ? ST.username || '' : '', tot: CAT.tot, nu: CAT.nu, sal: ST ? ST.saldo_m : 0, amb: ST ? ST.ambar : 0, amt: ST ? ST.amatista : 0,
    soc: false, res: ST ? ST.reserve : 0, rx: ST ? ST.extra || 0 : 0, gx: 0, // res = solo la reserva (rayitas del encabezado); los sobres regalados sin abrir van aparte (rx) rnt: rntStr(), pend: 0, rfp: rfpObj(), step: STEP, nof: (ST && ST.ajustes && ST.ajustes.off) || [], ud: !!(ST && ST.uni_hoy), // ud: ya usó hoy su sobre de universo con ámbar
    rd: rdStr(), mk: mkSt(), ag: JSON.stringify(agObj()), ins: insSt(),
    ms: { i: mi || 0, ok: !!(mi && ST.mision_ok), k: ST ? ST.cal_k || 0 : 0, kok: !!(MISIONES_ON && ST && !ST.mision && ST.cal_ok), am: !!(AGD && AGD.ms_amigos) } });
}
function base() { return '-a' + ST.ambar + '-m' + ST.amatista + '-pva-ow' + ownIds().join('~'); }
function packH() { return PACK ? '-c6-dw' + PACK.cartas.join('~') + '-nf' + PACK.nf + '-mc' + PACK.mc + (PACK.np ? '-p' + PACK.np + '-pkSx' + PACK.np : '') + (PACK.reg ? '-rg' + (PACK.reg.origen === 'extra' ? 'x' : PACK.reg.origen === 'codigo' ? 'c' : '') : '') : ''; }
function url(k) {
  const sm = '-sm' + (ST.saldo_m || 0);
  if (k === 'inicio') return 'r-escena.html#demo-r' + res() + base() + sm + packH();
  if (k === 'abrir' && GIFT) return 'r-escena.html#demo-r' + res() + base() + sm + giftH() + '-ga';
  if (k === 'abrir') return 'r-escena.html#demo-r' + res() + base() + sm + packH() + (PACK && PACK.uix !== undefined ? '-u' + PACK.uix : '') + '-ga';
  if (k === 'tienda') return 'r-tienda.html#a' + ST.ambar + '-m' + ST.amatista + (ST.uni_hoy ? '-ud' : '') + '-r' + res() + (ST.uni_libre > 0 ? '-fu' + (MISIONES_ON && ST.mision === 7 ? '-fm' : '') : '') + '-tp0-ow' + ownIds().join('~');
  if (k === 'retos') return 'r-retos.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + Math.min(res(), 6) + '-rd' + rdStr().replace(/^a$/, '') +
    (RT && RT.primero ? '-f1' : '') + '-wk' + wkStr() + '-ag' + (AGD ? AGD.enviadas_hoy : 0) + (ST.uni_hoy ? '-ud' : '') +
    '-un' + enc(ST.username || 'jugador') + (RAF ? '-af' + enc(RAF) : '') + (CONF ? '-fr-fn' + enc(CONF.u) + '-fu' + enc(CONF.universo) + '-fi' + CONF.id + '-ft' + Math.max(0, Math.round((new Date(CONF.vence).getTime() - Date.now() - skew) / 1000)) : '') +
    (rntStr() ? '-nt' + encodeURIComponent(rntStr()) : '');
  if (k === 'mercado' && MKD) { // datos reales en parent.MKD; el hash usa el formato de la pantalla de la demo
    const o = (MKD.ordenes || []).map(x => x.h + '~' + Math.round(x.pct * 10) + '~' + x.m + '~0').join('.');
    const c = MKD.cierre, f = MKD.falta;
    let seen = !!window.GUIA || VISTOS.indexOf('mercado') >= 0; try { seen = seen || localStorage.getItem('mxmks') === '1'; } catch (e) {}
    return 'r-mercado.html#a' + ST.ambar + '-m' + ST.amatista + '-p' + (+MKD.avance_pct || 0) + (o ? '-o' + enc(o) : '') + (seen ? '-sn' : '') +
      (MKD.abierto ? '' : '-c') + '-rp' + (MKD.saldo_m || 0) + (MKD.ya_la_tienes && !c ? '-yt' : '') + '-d0-v' + (MKD.avance_m || 0) +
      (f ? '-tf' + f.carta.id + (f.comprada ? '-tb' : '') : '') + (c ? '-au' + c.card + '_' + c.pct + '_' + c.v + '_' + c.sobrante : '') +
      '-sm' + (MKD.saldo_m || 0) + '-r' + res();
  }
  if (k === 'insignias') { const rc = INSRC; INSRC = ''; return 'r-insignias.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + (rc ? '-rc' + rc : ''); }
  if (k === 'como' || k === 'prob' || k === 'legal') return 'r-' + k + '.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res();
  if (k === 'perfil') {
    const mes = ST.creado ? new Date(ST.creado).toLocaleDateString('es-MX', { month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' }).replace(' de ', ' ') : '';
    return 'r-perfil.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-n' + ownIds().length + '-ow' + ownIds().join('~') + '-g0' +
      (ST.vitrina && ST.vitrina.length ? '-v' + ST.vitrina.join('~') : '') + '-un' + enc(ST.username || 'jugador') + '-ds' + enc(mes) +
      (RKL ? '-rk' + RKL.pos + '-pop' + RKL.pop : '') + (PFA ? '-f' + enc(PFA.u) + '-pj' + enc(JSON.stringify(PFA)) : '');
  }
  if (k === 'ranking') {
    let prev = null; try { prev = JSON.parse(localStorage.getItem('mxrk') || 'null'); } catch (e) {}
    const n = RKL ? RKL.cartas : ownIds().length;
    return 'r-ranking.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-n' + n + '-ow' + ownIds().join('~') +
      '-pn' + (prev ? Math.min(prev.n, n) : n) + '-pr' + (prev && RKL ? Math.max(prev.pos, RKL.pos) : RKL ? RKL.pos : 1);
  }
  if (k === 'ajustes') return 'r-ajustes.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-pd0' +
    (ST.ajustes ? '-st' + enc(JSON.stringify(ST.ajustes)) : '') + '-un' + enc(ST.username || 'jugador') + '-em' + enc(EMAIL);
  if (k === 'amigos') return 'r-amigos.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-st' + enc(JSON.stringify(agObj()));
  if (k === 'codigos') return 'r-codigos.html#a' + ST.ambar + '-m' + ST.amatista + '-r' + res() + '-ow' + ownIds().join('~');
  if (k === 'mialbum') return 'r-mialbum.html#demo-o0-am' + ST.ambar + '-m' + ST.amatista + '-rs' + res() + '-ow' + ownIds().join('~');
  if (k === 'album') {
    const c = RES ? RES.cartas : [];
    const nn = c.filter(x => x.nueva).length, rn = c.length - nn, rv = c.reduce((a, x) => a + (x.m || 0), 0);
    return 'r-album.html#demo' + base() + '-r' + Math.min(ST.reserve, 9) + '-aw-rq' + nn + '.' + rn + '.' + rv + '.' + (ST.saldo_m || 0) +
      '-nw' + c.filter(x => x.nueva).map(x => x.id).join('~') + '-dw' + c.map(x => x.id).join('~') + '-ow' + ownIds().join('~') + (RT && (RT.estado === 'terminado' || RT.estado === 'salio') ? '-rh' : '') + giftH() + (MKW ? '-mk' + MKW.q + '-mkc' + MKW.id : '') + '-un' + enc(ST.username || 'jugador') + rkH();
  }
  return null;
}

function rkH() {
  if (!RK) return '';
  return '-rk' + RK.pos + '-pop' + RK.pop + (RK.temas && RK.temas.length ? '-dt' + RK.temas.map(t => enc(t.u) + '!' + enc(t.t) + '!' + t.top).join('~') : '');
}
function swapTo(n, start) {
  const o = cur; if (window.PCVER) window.PCVER(n); n.classList.add('on'); if (o && o !== n) o.classList.remove('on'); cur = n; fi = fr.indexOf(n);
  if (start) { try { n.contentWindow.postMessage('start', '*'); } catch (e) {} }
  sobreFijo(n); carga.classList.add('fuera');
  const vieja = o && o.src; // si en estos 600 ms ya se pidió otra pantalla en este iframe, no se borra
  setTimeout(() => { if (o && o !== n && !o.classList.contains('on') && o !== PRE && o.src === vieja) o.src = 'about:blank'; }, 600);
}
// Guarda dónde queda el sobre de Inicio para enseñarlo desde el primer momento en la próxima visita (app.html)
function sobreFijo(n) {
  if (SIM || STEP !== 'inicio') return;
  try {
    const pk = PACK && n.contentDocument.querySelector('#DM .stage .pk'); if (!pk) { marca('mxsob', null); return; }
    const an = pk.getAnimations(), f = n.getBoundingClientRect(); an.forEach(a => { a.currentTime = 0; });
    const b = pk.getBoundingClientRect();
    marca('mxsob', JSON.stringify([f.left + b.left, f.top + b.top, b.width, b.height, innerWidth, innerHeight].map(x => +x.toFixed(1))));
  } catch (_) {}
}
function go(k) {
  if (NUEVA && k === 'inicio' && !GIFT) { location.reload(); return; }
  const u = url(k); if (!u) { toast('Muy pronto en el juego'); return; }
  STEP = k; PRE = null;
  const n = fr[1 - fi];
  const abre = () => { n.onload = () => { n.onload = null; swapTo(n, k === 'album'); }; n.dataset.k = k; n.src = u + '&t=' + Date.now(); };
  // si el iframe todavía tiene esa misma página, cambiar solo el hash no la recarga: primero se vacía (el sitio quita .html)
  let misma = false; try { misma = n.contentWindow.location.pathname.replace(/\.html$/, '').endsWith('/' + u.split('#')[0].replace(/\.html$/, '')); } catch (e) {}
  if (misma) { n.onload = abre; n.src = 'about:blank'; } else abre();
}
// modo computadora (motor/pc-real.js): pantalla actual y navegación desde el menú izquierdo
Object.defineProperty(window, 'STEP', { get: () => STEP });
const PCG = { inicio: 'home', mialbum: 'album' };
window.SHGO = g => window.postMessage(PCG[g] || g, '*');
function preload(k) { // carga la pantalla siguiente en el iframe oculto (como la demo)
  const n = fr[1 - fi]; n.onload = null; n.dataset.k = k; n.src = url(k) + '&t=' + Date.now(); PRE = n;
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
async function refresh() { await Promise.all([loadState(), loadOwn(), loadReto(), loadMk(), loadAg(), loadIns(), loadCat().catch(() => {})]); pushSh(); }
// ---------- Insignias de la temporada 1 (insignias_estado: guarda las que se acaban de cumplir; Luis 24/12) ----------
let INS = null, INSRC = '', INSBK = '', INSQ = null; window.INSD = null;
async function loadIns() { if (SIM) return; try { INS = window.INSD = await rpc('insignias_estado'); } catch (e) {} }
function insPend() { return ((INS && INS.ganadas) || []).filter(g => !g.cobrada); } // ya vienen de la más nueva a la más vieja
function insSt() { const p = insPend(); if (!p.length) return { n: 0 }; const D = window.INSDEF; return { n: p.length, k: p[0].k + '_' + p[0].nivel, t: D ? D.nombre(p[0].k, p[0].nivel) : 'Nueva insignia' }; }
// ---------- Amigos (hoja: Confiar, Invitar) ----------
let AGD = null, AGI = {}, RNTI = [], RAF = '', CONF = null, PFA = null;
async function loadAg() { try { AGD = await rpc('amigos_estado'); } catch (e) { AGD = null; } window.AGINV = AGD && AGD.inv || ''; }
const COLS = ['#F07C5A', '#3FA7C9', '#7A4FA0', '#5E7D4C', '#E07B22', '#B07A1E', '#2E6F73', '#C2462E', '#3A6EA5'];
const colOf = n => { let h = 0; for (let j = 0; j < n.length; j++) h = (h * 31 + n.charCodeAt(j)) | 0; return COLS[Math.abs(h) % COLS.length]; };
function agObj() { // estado en el formato de la pantalla Amigos de la demo
  const g = { i: 0, o: [], p: [], f: [], fc: [], r: 0, c: [], dn: [], n: [], gs: {}, k: {}, inv: '' };
  if (!AGD) return g;
  g.i = AGD.i; g.inv = AGD.inv; AGI = {};
  const abr = [];
  (AGD.amigos || []).forEach(a => {
    AGI[a.u] = a.id; g.k[a.u] = a.cartas || 0; g.fc.push(a.u); if (a.confiado) g.c.push(a.u);
    if (a.origen === 'invite') { if (a.abrio) abr.push(a.u); else g.p.push(a.u); if (!a.visto) g.n.push(a.u); } else g.f.push(a.u);
  });
  const s = [1, 5, 10].find(x => x <= AGD.i && x > AGD.cobrado); // regalo secreto por abrir (se cobran en orden)
  const nm = s ? abr[Math.min(s, abr.length) - 1] : null;
  if (nm) { g.o = [nm]; g.gs[nm] = s; }
  g.dn = abr.filter(x => x !== nm);
  const q = (AGD.solicitudes || [])[0]; if (q) { g.r = 1; g.ru = q.u; AGI[q.u] = q.id; }
  return g;
}
function rfpObj() { const c = AGD && (AGD.recibidas || [])[0]; return c ? { u: c.u, uni: c.universo, id: c.id } : 0; }
function rntStr() { // «Ganaron juntos» (RECOGER): nombre~universo~ámbar~recogido~color
  const a = (AGD && AGD.ganadas) || []; RNTI = a.map(x => x.id);
  return a.map(x => [x.u, x.universo, x.ambar, x.cobrado || !x.ambar ? 1 : 0, colOf(x.u)].join('~')).join(',');
}
let RNTP = '';
async function agMsg(m) {
  if (m === 'amigos') { await refresh().catch(() => {}); go('amigos'); return true; }
  if (m.indexOf('am:ac:') === 0 || m.indexOf('am:no:') === 0) {
    const u = m.slice(6), si = m.indexOf('am:ac:') === 0;
    try { await rpc('amigo_responder', { de_id: AGI[u], si }); if (si) toast('Ahora @' + u + ' y tú son amigos'); } catch (_) { toast('No se pudo, intenta de nuevo'); }
    await refresh().catch(() => {}); go('amigos'); return true;
  }
  if (m.indexOf('am:sol:') === 0) {
    const u = m.slice(7);
    try { const r = await rpc('amigo_solicitar', { u }); toast(r && r.amigos ? 'Ahora @' + u + ' y tú son amigos' : 'Le mandamos tu solicitud a @' + u); }
    catch (x) { toast({ no_existe: 'No encontramos a @' + u, eres_tu: 'Ese eres tú', ya_amigos: 'Ya son amigos', espera_rechazo: 'Podrás volver a pedirle en unos días' }[x.message] || 'No se pudo mandar la solicitud'); return true; }
    await refresh().catch(() => {}); go('amigos'); return true;
  }
  if (m.indexOf('am:esc:') === 0) { try { await rpc('escalon_reclamar', { n: +m.slice(7) }); await refresh(); } catch (_) { toast('Este regalo aún no está listo'); } return true; }
  if (m.indexOf('amigos:seen:') === 0) { const u = m.slice(12); if (AGI[u]) await rpc('amigo_visto', { amigo_id: AGI[u] }).catch(() => {}); await refresh().catch(() => {}); go('amigos'); return true; }
  if (m.indexOf('am:conf:') === 0) { // confiar en un amigo de tu lista (el enlace lo crea la pantalla del Reto)
    const q = m.slice(8).split(':'), u = q[0], uni = q.slice(1).join(':');
    try { await rpc('confiar', { amigo_id: AGI[u] || null, univ: uni }); } catch (x) { toast({ tope_confianzas: 'Ya confiaste en 3 amigos hoy', ya_confiaste: 'Ya confiaste en @' + u + '. Podrás otra vez en 24 h' }[x.message] || 'No se pudo mandar tu confianza'); }
    loadAg().then(pushSh); return true;
  }
  if (m.indexOf('am:link') === 0 || m === 'am:enl') { rpc('marcar_enlace').catch(() => {}).then(() => refresh()).catch(() => {}); return true; } // misión 8 de las cuentas nuevas
  if (m.indexOf('retos:af:') === 0) { RAF = m.slice(9); await refresh().catch(() => {}); go('retos'); RAF = ''; return true; }
  if (m === 'retos:fr' || m.indexOf('retos:fr:') === 0) { await refresh().catch(() => {}); openConf(+m.slice(9) || 0); return true; }
  if (m.indexOf('rc:fin') === 0 || m.indexOf('rc:x') === 0) { CONF = null; refresh().catch(() => {}); return true; }
  if (m.indexOf('rn:') === 0) { // RECOGER en la campana: el servidor paga lo que confiaste y ganaron juntos
    const now = m.slice(3).split(',').map(x => x.split('~')[3] === '1'), prev = rntStr().split(',').map(x => x.split('~')[3] === '1');
    const ids = RNTI.filter((id, k) => now[k] && !prev[k]);
    for (const id of ids) { try { await rpc('confianza_recoger', { cid: id }); } catch (_) {} }
    await loadAg(); setTimeout(() => refresh().catch(() => {}), 4000); return true; // el saldo se actualiza después de la animación de RECOGER
  }
  if (m.indexOf('perfil:f:') === 0) { // perfil de un amigo (migr. 23)
    try { PFA = await rpc('perfil_amigo', { u: m.slice(9) }); } catch (_) { toast('No pudimos abrir su perfil'); return true; }
    go('perfil'); return true;
  }
  return false;
}
function openConf(id) {
  const r = (AGD && AGD.recibidas) || [];
  CONF = r.find(x => x.id === id) || r[0] || null;
  if (!CONF) { toast('Este Reto ya no está disponible'); go('retos'); return; }
  go('retos'); CONF = null;
}
// enlaces de invitación (?i=) y de confianza (?c=) guardados por index.html antes de entrar
async function enlaces() {
  let i = null, c = null; try { i = localStorage.getItem('mxinv'); c = localStorage.getItem('mxconf'); localStorage.removeItem('mxinv'); localStorage.removeItem('mxconf'); } catch (_) {}
  if (i) { try { const r = await rpc('invitacion_usar', { c: i }); if (r && r.ok) toast('@' + r.de + ' te invitó: recibiste 20 ámbar'); } catch (_) {} }
  if (c) { try { const r = await rpc('confianza_tomar', { t: c }); if (r && r.ok) return r.id; if (r && r.ya) setTimeout(() => toast('Ya jugaste un Reto de esta persona hace poco. Vuelve mañana'), 1500); } catch (_) {} }
  return 0;
}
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
async function toInicio() { MKW = null;
  // premio de insignia que se abre al momento: al terminar vuelve a Insignias (Luis 24/12)
  if (INSQ && INSQ.back === 'inicio') INSQ = null; // regalo que no cabía en la reserva (Luis 24/12): al terminar, Inicio normal
  if (INSQ) { const b = INSQ.back || 'insignias'; INSQ = null; PACK = null; try { await refresh(); if (b === 'codigos') window.CDH = await rpc('mis_codigos'); } catch (_) {} go(b); return; }
  GIFT = null; try { await refresh(); await prepare(); } catch (e) { toast('Sin conexión, intenta de nuevo'); } go('inicio'); }
// Sobres regalados (Luis 24/12): código de sobres o insignia con premio de sobres. Se abren en ese momento y el regalo se cobra
// al abrir (regalo_confirmar); si sale antes, el regalo sigue esperando. Varios sobres = el pack de 10 adaptado a N.
async function toRegalo(reg, back, src) {
  // Luis 24/12 18:21: si los sobres de la insignia o del código caben en la reserva, entran ahí; si no, se abren ahora
  if (reg.origen !== 'extra') {
    let z = null; try { z = await rpc('regalo_reserva', reg); } catch (x) { toast(/codigo_usado|no_disponible/.test(x.message) ? 'Este regalo ya se abrió' : 'No se pudo abrir el regalo'); try { src && src.postMessage(back === 'codigos' ? 'cd:err' : 'ins:err', '*'); } catch (_) {} return; }
    if (z && z.ok) { try { await refresh(); if (back === 'codigos') window.CDH = await rpc('mis_codigos'); else await loadIns(); } catch (_) {} toast(z.n == 1 ? 'Tu sobre ya está en tu reserva' : 'Tus ' + z.n + ' sobres ya están en tu reserva'); go(back); return; }
  }
  let q; try { await refresh(); q = await rpc('regalo_preparar', reg); } catch (x) { toast(/codigo_usado|no_disponible/.test(x.message) ? 'Este regalo ya se abrió' : 'No se pudo abrir el regalo'); try { src && src.postMessage(back === 'codigos' ? 'cd:err' : 'ins:err', '*'); } catch (_) {} return; }
  PACK = q; PACK.reg = reg; PACK.np = q.n > 1 ? q.n : 0; INSQ = { back }; RES = null; go('abrir');
}
// Sobres de regalo que no cupieron en la reserva (Luis 24/12): ventana del mismo estilo que los premios de insignia
function popRegalo(n) {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;z-index:9500;background:radial-gradient(circle at 50% 38%,rgba(228,0,124,.32),transparent 55%),#1B1817;display:flex;align-items:center;justify-content:center;font-family:Rubik,sans-serif;opacity:0;transition:opacity .3s';
  const img = window.rwImg2 ? rwImg2('s', n, 170) : '';
  d.innerHTML = '<div style="width:100%;max-width:400px;padding:0 24px 30px;display:flex;flex-direction:column;align-items:center;text-align:center">' + img +
    '<div style="font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#e8b8cf;margin-top:8px">Sobre' + (n > 1 ? 's' : '') + ' de regalo</div>' +
    '<div style="font-size:44px;font-weight:800;line-height:1;margin-top:6px;color:#F2EEE7">+' + n + '</div><div style="font-size:14px;margin-top:2px;color:#e8b8cf">' + (n > 1 ? 'sobres' : 'sobre') + '</div>' +
    '<div style="margin-top:14px;font-size:13.5px;line-height:1.45;color:#c9c0b8">Tu reserva está llena, así que ' + (n > 1 ? 'se abren' : 'se abre') + ' ahora.</div>' +
    '<button type="button" data-k="ab" style="align-self:stretch;margin-top:26px;border:0;border-radius:999px;min-height:48px;padding:15px;background:#E4007C;color:#fff;font:800 14px Rubik,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer">' + (n > 1 ? 'Abrir mis ' + n + ' sobres' : 'Abrir mi sobre') + '</button>' +
    '<button type="button" data-k="mt" style="margin-top:14px;border:0;background:none;color:#8a817a;font:600 13px Rubik,sans-serif;cursor:pointer">Más tarde</button></div>';
  document.body.appendChild(d); requestAnimationFrame(() => { d.style.opacity = '1'; });
  const fin = () => { d.style.opacity = '0'; setTimeout(() => d.remove(), 300); };
  d.querySelector('[data-k=ab]').onclick = () => { fin(); toRegalo({ origen: 'extra', ref: '', niv: 0 }, 'inicio'); };
  d.querySelector('[data-k=mt]').onclick = () => { fin(); toast('Tu regalo te espera la próxima vez que entres'); };
}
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
const PAGO = { 'buy:u': 1, 'buy:s1': 1 }; // se pagan con amatista: pagos aún no conectados
const PRONTO = { 'buy:s1': 1 }; // la amatista del encabezado lleva a la Tienda (hoja de reglas: cada moneda lleva a donde se usa)

// Varias pestañas: lo que se anima tiene que ser el sobre que el servidor va a guardar (Luis 22/12)
async function vigente() {
  if (!PACK) return;
  let q; try { q = PACK.reg ? await rpc('regalo_preparar', PACK.reg) : PACK.np ? await rpc('preparar_n', { n: PACK.np }) : PACK.universo ? await rpc('preparar_sobre_uni', { univ: PACK.universo }) : await rpc('preparar_sobre'); } catch (_) { return; }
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
  if (cur && e.source !== cur.contentWindow && e.source !== window) return; // window = menú de computadora (pc-real.js)
  if (m === 'stage:abrir') { STEP = 'abrir'; if (!GIFT) vigente(); return; }
  if (m === 'stage:cartas') {
    if (busy) return; busy = true;
    if (GIFT) { RES = { cartas: [{ id: GIFT.id, nueva: GIFT.nueva, m: GIFT.m }], m: GIFT.m }; try { await refresh(); } catch (_) {} STEP = 'cartas'; preload('album'); busy = false; return; }
    try { RES = await rpc(PACK && PACK.reg ? 'regalo_confirmar' : PACK && PACK.np ? 'confirmar_n' : 'confirmar_sobre', { esperado: PACK ? PACK.cartas : null }); PACK = null; await refresh(); RK = await rpc('mi_ranking').catch(() => null); STEP = 'cartas'; preload('album'); }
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
  if (await agMsg(m)) return;
  if (m === 'home') { toInicio(); return; }
  if (m === 'album') { GIFT = null; MKW = null; await refresh().catch(() => {}); go('mialbum'); return; }
  if (m === 'again' || m === 'pay' || m === 'sobre:ambar') { if (STEP === 'album' || STEP === 'retos') toAbrir(); return; }
  if (m === 'mercado') { toMercado(); return; }
  if (m === 'como' || m === 'prob' || m === 'legal') { go(m); return; }
  if (m === 'rk:back' && STEP === 'insignias' && INSBK === 'perfil') { INSBK = ''; try { await refresh(); RKL = window.RKL = await rpc('ranking_lista'); } catch (_) {} go('perfil'); return; }
  if (m === 'rk:back') { if (PFA) { PFA = null; go('amigos'); return; } toInicio(); return; }
  if (m === 'codigos') { try { await refresh(); window.CDH = await rpc('mis_codigos'); } catch (_) { toast('Sin conexión'); return; } go('codigos'); return; }
  if (m.indexOf('cd:gift:') === 0) { const q = m.split(':'); GIFT = { id: q[2], nueva: q[3] === '1', m: +q[4] || 0, who: q.slice(5).join(':') || 'Mexiclopedia' }; RES = null; STEP = 'abrir'; go('abrir'); return; }
  if (m.indexOf('cd:card:') === 0) { refresh().catch(() => {}); return; } // el servidor ya entregó la carta o el sobre
  if (m === 'ajustes') { await refresh().catch(() => {}); go('ajustes'); return; }
  if (m.indexOf('aj:st:') === 0) { try { await rpc('guardar_ajustes', { a: JSON.parse(m.slice(6)) }); await loadState(); } catch (_) { toast('No se pudo guardar'); } return; }
  if (m === 'aj:out') { await cerrarSesion(); return; }
  if (m === 'aj:del') { try { await rpc('borrar_cuenta'); } catch (_) { toast('No se pudo borrar la cuenta'); return; } await cerrarSesion(); return; }
  if (m === 'perfil' || m === 'ranking') { PFA = null; try { await refresh(); RKL = window.RKL = await rpc('ranking_lista'); } catch (_) { toast('Sin conexión'); return; } go(m); return; }
  if (m.indexOf('rk:seen:') === 0) { try { localStorage.setItem('mxrk', JSON.stringify({ n: RKL ? RKL.cartas : +m.slice(8), pos: RKL ? RKL.pos : 1 })); } catch (_) {} return; }
  if (m.indexOf('pf:un:') === 0) {
    try { await rpc('cambiar_usuario', { u: m.slice(6) }); toast('¡Listo! Ahora eres @' + m.slice(6)); }
    catch (x) { toast(x.message === 'usuario_ocupado' ? 'Ese @usuario ya lo tiene alguien más' : 'No se pudo cambiar tu @usuario'); return; }
    await refresh().catch(() => {}); RKL = window.RKL = await rpc('ranking_lista').catch(() => RKL); go('perfil'); return;
  }
  if (m.indexOf('pf:vit:') === 0) { rpc('guardar_vitrina', { ids: m.slice(7).split('~') }).then(loadState).catch(() => toast('No se pudo guardar la vitrina')); return; }
  if (m === 'insignias' || m === 'ins:ver') {
    INSBK = STEP === 'perfil' ? 'perfil' : ''; try { await refresh(); } catch (_) { toast('Sin conexión'); return; }
    if (m === 'ins:ver') { const p = insPend()[0]; INSRC = p ? p.k + '_' + p.nivel : ''; }
    go('insignias'); return;
  }
  if (m.indexOf('ins:abrir:') === 0) { const q = m.split(':'); toRegalo({ origen: 'insignia', ref: q[2], niv: +q[3] }, 'insignias', e.source); return; }
  if (m.indexOf('cd:sobre:') === 0) { toRegalo({ origen: 'codigo', ref: m.slice(9), niv: 0 }, 'codigos', e.source); return; }
  if (m.indexOf('ins:rec:') === 0) { // ins:rec:<clave>:<nivel>[:abrir] // Recoger: el servidor da el premio una sola vez; la página anima desde el saldo de antes
    const q = m.split(':'), src = e.source, antes = { ambar: ST.ambar, m: ST.saldo_m || 0, sobres: res() };
    let r; try { r = await rpc('insignias_recoger', { clave: q[2], niv: +q[3] }); } catch (_) { try { src.postMessage('ins:err', '*'); } catch (x) {} return; }
    await loadIns();

    try { src.postMessage('ins:ok:' + JSON.stringify({ k: q[2], nivel: +q[3], premio: r.premio, n: r.n, antes: antes[r.premio] }), '*'); } catch (_) {}
    setTimeout(async () => { await loadState().catch(() => {}); pushSh(); }, 2600); return;
  }
  if (m === 'mk:guia') { location.href = 'mercado-guia.html'; return; } // «Cómo funciona» del Mercado = guía interactiva (Luis 24/12)
  if (m === 'mk:seen') { try { localStorage.setItem('mxmks', '1'); } catch (_) {} if (VISTOS.indexOf('mercado') < 0) { VISTOS.push('mercado'); rpc('marcar_visto', { k: 'mercado' }).catch(() => {}); } return; } // «Cómo funciona» del Mercado: una sola vez por cuenta (Luis 23/12)
  if (m.indexOf('mk:buy:') === 0 || m.indexOf('mk:tf:') === 0 || m.indexOf('mk:own:') === 0) { refresh().catch(() => {}); return; }
  if (m.indexOf('mk:album:') === 0) { // carta del día ganada: se coloca en el álbum y sale «Mi mercado de hoy» (Luis 24/12)
    const cid = MKD && MKD.carta && MKD.carta.id;
    try { await refresh(); } catch (_) {}
    if (!cid) { go('mialbum'); return; }
    MKW = { q: m.slice(9).replace(/[^0-9_]/g, ''), id: cid }; RES = { cartas: [{ id: cid, nueva: true, m: 0 }], m: 0 }; go('album'); return;
  }
  if (m.indexOf('mk:err:') === 0) { toast(MKERR[m.slice(7)] || 'No se pudo completar la orden'); if (/precio_vencido|mercado_cerrado/.test(m)) toMercado(); return; }
  if (m.indexOf('mk:') === 0) return;
  if (m === 'retos') { await refresh().catch(() => {}); go('retos'); return; }
  if (m === 'buy:s1') { await refresh().catch(() => {}); go('tienda'); return; } // «¿Sin sobres? Consíguelos en la Tienda» (Luis 22/12)
  if (m === 'tienda' || m.indexOf('tienda:') === 0 && !PAGO[m]) { await refresh().catch(() => {}); go('tienda'); return; }
  if (m.indexOf('buy:ua') === 0 || m.indexOf('buy:fu') === 0) { toAbrirUni(+m.slice(6)); return; }
  if (PAGO[m] || /^buy:(u\d|p:)/.test(m)) { toast('Los pagos con amatista llegan muy pronto'); return; }
  if (m.indexOf('st:') === 0 || m.indexOf('tm:') === 0 || m.indexOf('cu:') === 0) return;
  if (m === 'open:s') { toInicio(); return; }
  if (m.indexOf('rt:error:') === 0) { toast(m.indexOf('ya_jugado') > 0 ? 'Ya jugaste el Reto de hoy' : 'No se pudo cargar la pregunta'); await refresh().catch(() => {}); go('retos'); return; }
  if (m.indexOf('rt:') === 0 || m.indexOf('earnx:') === 0) return;
  if (m.indexOf('earn:') === 0) { refresh().catch(() => {}); return; } // el servidor ya sumó el ámbar
  if (m.indexOf('pend:') === 0 || m === 'cmp-done' || m.indexOf('am:') === 0) return;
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
  if (!data || !data.session) { marca('mxok', null); try { sessionStorage.setItem('mxns', '1'); } catch (_) {} location.replace('index.html'); return; }
  try { sessionStorage.removeItem('mxns'); } catch (_) {}
  EMAIL = (data.session.user && data.session.user.email) || '';
  // Registro 22/12: sin @ y fecha de nacimiento no se entra al juego (index.html pide «Un paso más»)
  // Entrada rápida: si la cuenta ya jugó aquí (mxok) y no trae enlaces pendientes, todo se pide a la vez
  const datos = () => Promise.all(SIM ? [refresh().then(prepare)] : [loadState(), loadOwn(), prepare()]);
  let adel = null;
  try { if (!SIM && localStorage.getItem('mxok') === '1' && !localStorage.getItem('mxinv') && !localStorage.getItem('mxconf')) { adel = datos(); adel.catch(() => {}); } } catch (_) {}
  try { const ce = await rpc('cuenta_estado'); if (ce && ce.falta) { marca('mxok', null); location.replace('index.html'); return; } if (ce && ce.demo === null) { marca('mxok', null); location.replace('demo.html'); return; } VISTOS = (ce && ce.vistos) || []; if (ce) marca('mxok', '1'); } catch (_) {}
  try { if (localStorage.getItem('mxmks') === '1' && VISTOS.indexOf('mercado') < 0) { VISTOS.push('mercado'); rpc('marcar_visto', { k: 'mercado' }).catch(() => {}); } } catch (_) {}
  (function foto(k) { rpc('mi_avatar').then(a => { if (!window.MXAV) window.MXAV = a || ''; }).catch(() => { if (k < 5) setTimeout(() => foto(k + 1), 1500 * k); }); })(1); // con mala señal se vuelve a pedir
  let cf = 0;
  try {
    cf = await enlaces(); await (adel || datos());
    // la campana, el Reto, el Mercado y los amigos llegan después: no retrasan el sobre
    if (!SIM) { const resto = Promise.all([loadReto(), loadMk(), loadAg(), loadIns(), loadCat().catch(() => {})]).then(pushSh); if (cf) await resto; else resto.catch(() => {}); }
  }
  catch (e) { carga.textContent = /cuenta_borrada/.test(e.message) ? 'Esta cuenta está en proceso de borrarse.' : 'No se pudo cargar tu partida. Recarga la página.'; return; }
  if (cf) openConf(cf); else if (!SIM && /[?&]ir=mercado/.test(location.search)) { history.replaceState(null, '', location.pathname); toMercado(); } else if (ST && ST.extra > 0) { go('inicio'); popRegalo(Math.min(ST.extra, 10)); } else { go('inicio'); posDemo(); }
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
  // solo en Sobres: en cualquier otra pantalla una recarga corta lo que estás viendo (Luis 22/12: la carta del Mercado al 100 % sin animación)
  if (ver && NUEVA && !GIFT && STEP === 'inicio') location.reload();
}
window.MXPUSH = pushSh; // la guía de la demo de primera entrada pide repintar la campana y los saldos
