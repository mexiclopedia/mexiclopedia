// Mexiclopedia · juego oficial (fase 1: sobres y álbum)
// El azar, la reserva y los saldos los decide el servidor (Supabase, funciones abrir_sobre y my_state).
import { UNIVERSOS } from './universos.js';

const cfg = window.MX_CONFIG || {};
const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const RAREZA = { C: 'Común', R: 'Rara', UR: 'Ultra Rara', M: 'Mística', L: 'Legendaria', UL: 'Ultra Legendaria' };
const ORDEN_R = ['C', 'R', 'UR', 'M', 'L', 'UL'];
const UNI = Object.fromEntries(UNIVERSOS.map(u => [u.n, u]));
// Misiones de bienvenida (textos de la demo / hoja de trabajo). El servidor decide si se cumplió y entrega el premio.
const MISIONES = [
  ['Abre tu primer sobre', '1 sobre con una Mística segura', 'sobres'],
  ['Abre tu 3.er sobre', '1 sobre', 'sobres'],
  ['Abre tu 5.º sobre', '1 sobre y 12 Ɱ', 'sobres'],
  ['Descubre una carta: toca «Descúbrelo» en cualquier carta', '1 sobre', 'album'],
  ['Juega tu primer Reto del día', '1 sobre', 'retos'],
  ['Gasta tu primer ámbar', '1 sobre', 'tienda'],
  ['Abre un sobre de universo', '1 sobre con una Legendaria segura', 'tienda'],
  ['Comparte tu resultado del Reto', '1 sobre', 'retos'],
  ['Compra tu primer avance en el Mercado', '1 sobre', 'mercado'],
  ['Llena 50 casillas de tu álbum', '1 sobre con una Ultra Legendaria segura', 'album']
];
const SEGURA = { M: 'una Mística segura', L: 'una Legendaria segura', UL: 'una Ultra Legendaria segura' };

const IC = {
  sobres: '<path d="M6 5l1.5-1.5L9 5l1.5-1.5L12 5l1.5-1.5L15 5l1.5-1.5L18 5V20.5H6Z"/><path d="M6 8h12M6 17.5h12"/>',
  retos: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M8 10v4M6 12h4"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13.5" r="1"/>',
  album: '<rect x="4" y="3.5" width="16" height="17" rx="1.5"/><rect x="7" y="6.5" width="4" height="5"/><rect x="13" y="6.5" width="4" height="5"/><rect x="7" y="13.5" width="4" height="5"/><rect x="13" y="13.5" width="4" height="5"/>',
  mercado: '<path d="M3.5 19.5h17"/><path d="M4.5 15.5l4.5-5 4 3 6.5-7.5"/><path d="M15.5 6h4v4"/>',
  tienda: '<path d="M5 8h14l-1.2 12.5H6.2Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  ranking: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/>',
  cuenta: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  ayuda: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 1 1 3 2.2c-.5.2-.8.6-.8 1.1v.5"/><circle cx="12" cy="16" r=".6" fill="currentColor"/>',
  salir: '<path d="M14 4H6v16h8M10 12h10M16.5 8.5 20 12l-3.5 3.5"/>',
  buscar: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>',
  mas: '<path d="M9 5l7 7-7 7"/>'
};
const ic = (k, sz = 20) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
let gid = 0;
const picto = (u, col = '#fff') => { const id = 'pk' + (++gid); return `<svg viewBox="0 0 24 24"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">${u.p}</mask><rect width="24" height="24" fill="${col}" mask="url(#${id})"/></svg>`; };
const fmt = n => Number(n || 0).toLocaleString('es-MX');

// ---------- estado ----------
const S = { user: null, st: null, offset: 0, cards: [], byId: {}, own: {}, tab: 'sobres' };

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }

async function cargarEstado() {
  const { data, error } = await sb.rpc('my_state');
  if (error) throw error;
  S.st = data;
  S.offset = new Date(data.server_now).getTime() - Date.now();
  pintarHud();
}
async function cargarCartas() {
  const { data, error } = await sb.from('cards').select('id,num,name,rarity,universe,theme,img,hook,story,fact').order('num');
  if (error) throw error;
  S.cards = data; S.byId = Object.fromEntries(data.map(c => [c.id, c]));
}
async function cargarColeccion() {
  const { data, error } = await sb.from('collection').select('card_id,qty');
  if (error) throw error;
  S.own = Object.fromEntries(data.map(r => [r.card_id, r.qty]));
}

// ---------- encabezado ----------
function pintarHud() {
  const st = S.st; if (!st) return;
  $('#pips').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < st.reserve ? 'f' : ''}"></i>`).join('');
  $('#ambar').textContent = fmt(st.ambar);
  $('#amatista').textContent = fmt(st.amatista);
  $('#saldo').textContent = fmt(st.saldo_m);
  $('#extra').textContent = st.extra ? '+' + st.extra : '';
  const n = filasAvisos().filter(f => f.accion).length;
  $('.bell').innerHTML = ic('bell', 22) + (n ? `<b>${n}</b>` : '');
  tic();
}
function restante() {
  if (!S.st || !S.st.next_at) return null;
  return Math.max(0, new Date(S.st.next_at).getTime() - (Date.now() + S.offset));
}
const mmss = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); };
function tic() {
  const ms = restante();
  $('#timer').textContent = ms == null ? 'Llena' : mmss(ms);
  if (ms === 0 && !tic.busy) { tic.busy = true; cargarEstado().finally(() => { tic.busy = false; if (S.tab === 'sobres' && !$('.full')) render(); }); }
  const t = $('#cta-time'); if (t && ms != null) t.textContent = mmss(ms);
}
setInterval(tic, 1000);

// ---------- pestañas ----------
const TABS = [['sobres', 'Sobres'], ['retos', 'Retos'], ['mercado', 'Mercado'], ['album', 'Álbum'], ['menu', 'Menú']];
function pintarTabs() {
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-tab="${k}" class="${S.tab === k || (k === 'album' && S.tab.startsWith('album')) ? 'on' : ''}">${ic(k)}<span>${n}</span></button>`).join('');
}
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  if (b.dataset.tab === 'menu') return menu();
  ir(b.dataset.tab);
});
$('#hud').addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return;
  if (b.dataset.go === 'menu') menu();
  if (b.dataset.go === 'avisos') avisos();
});

function ir(tab) { location.hash = tab; }
window.addEventListener('hashchange', () => { cerrarCapa(); render(); });

function render() {
  const h = (location.hash.slice(1) || 'sobres').split('/').map(decodeURIComponent);
  S.tab = h[0] === 'album' ? 'album' : h[0];
  pintarTabs();
  const v = $('#view'); v.scrollTop = 0;
  if (h[0] === 'album') return h[1] === 't' ? vistaTema(h[2], h[3]) : h[1] === 'u' ? vistaUniverso(h[2]) : vistaAlbum();
  if (h[0] === 'retos') return pronto('retos', 'Reto del día', 'Tres preguntas de verdadero o falso para ganar ámbar. Lo estamos construyendo.');
  if (h[0] === 'mercado') return pronto('mercado', 'Mercado', 'Aquí usarás tu saldo Ɱ para conseguir la carta del día. Muy pronto.');
  return vistaSobres();
}
function pronto(k, t, p) { $('#view').innerHTML = `<div class="pronto">${ic(k, 44)}<h2>${t}</h2><p>${p}</p></div>`; }

// ---------- inicio: sobres ----------
function vistaSobres() {
  const st = S.st, hay = st && (st.reserve > 0 || st.extra > 0), ms = restante();
  const est = [[12, 22], [86, 18], [8, 70], [90, 62], [78, 88], [20, 92]].map(([x, y], i) => `<span class="estrella" style="left:${x}%;top:${y}%;animation-delay:${i * .5}s">✦</span>`).join('');
  $('#view').innerHTML = `<div class="home">
    <div class="stage">${est}<div class="sobre" id="sobre"><img src="pa/sb-n.svg" alt="Sobre de Naturaleza"><div class="brillo"></div></div><div class="sombra"></div></div>
    ${hay ? `<button class="cta" id="abrir">ABRIR SOBRE</button>`
          : `<button class="cta" disabled>Próximo sobre en <span id="cta-time">${ms != null ? mmss(ms) : ''}</span></button>`}
    ${hay && st.segura ? `<p class="nota">Tu próximo sobre trae ${SEGURA[st.segura]}</p>` : ''}
    <button class="lnk" id="vt">Ver tienda ›</button>
  </div>`;
  const sob = $('#sobre'), stg = $('.stage');
  stg.addEventListener('pointermove', e => { const r = stg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; sob.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 14}deg)`; });
  stg.addEventListener('pointerleave', () => sob.style.transform = '');
  sob.addEventListener('click', () => hay && apertura());
  $('#abrir')?.addEventListener('click', apertura);
  $('#vt').addEventListener('click', () => toast('La tienda abre muy pronto.'));
}

// ---------- apertura ----------
function apertura() {
  if (!S.st || (S.st.reserve < 1 && S.st.extra < 1)) return;
  const el = document.createElement('div');
  el.className = 'full';
  el.innerHTML = `<div class="picado top">${picadoTiras()}</div><div class="picado bot">${picadoTiras()}</div>
    <div class="top2"><button class="x">✕</button><span id="cnt">Sobre de Naturaleza</span><span></span></div>
    <div class="op-stage"><div class="op-sobre" id="ops"><div class="cuerpo"><img src="pa/sb-n.svg" alt=""></div><div class="tapa"><img src="pa/sb-n.svg" alt=""></div></div><div class="flash"></div></div>
    <div class="hold" id="hold"><div class="bt"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="28" fill="none" stroke="#3a3330" stroke-width="3"/><circle id="ring" cx="31" cy="31" r="28" fill="none" stroke="#F2EEE7" stroke-width="3" stroke-linecap="round" stroke-dasharray="176" stroke-dashoffset="176"/></svg><i></i></div><b>Mantén para abrir</b></div>`;
  document.body.appendChild(el);
  $('.x', el).onclick = () => el.remove();
  const hold = $('#hold', el), ring = $('#ring', el), ops = $('#ops', el);
  let t0 = 0, raf = 0, hecho = false;
  const DUR = 1100;
  const paso = () => {
    const p = Math.min(1, (performance.now() - t0) / DUR);
    ring.style.strokeDashoffset = 176 * (1 - p);
    if (p >= 1) { soltar(true); return; }
    raf = requestAnimationFrame(paso);
  };
  const empezar = e => { if (hecho) return; e.preventDefault(); t0 = performance.now(); hold.classList.add('on'); ops.classList.add('temb'); raf = requestAnimationFrame(paso); };
  const soltar = ok => {
    cancelAnimationFrame(raf); hold.classList.remove('on'); ops.classList.remove('temb');
    if (ok === true && !hecho) { hecho = true; abrir(el); }
    else if (!hecho) ring.style.strokeDashoffset = 176;
  };
  hold.addEventListener('pointerdown', empezar);
  ops.addEventListener('pointerdown', empezar);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => { hold.addEventListener(ev, () => soltar(false)); ops.addEventListener(ev, () => soltar(false)); });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
function picadoTiras() { const c = ['#FFD23F', '#3FC1C9', '#F2EEE7', '#7AD36B', '#FF8A3D', '#B48CFF']; return c.map(x => `<i style="background:${x}"></i>`).join(''); }

async function abrir(el) {
  const ops = $('#ops', el), hold = $('#hold', el);
  hold.style.visibility = 'hidden';
  const pedido = sb.rpc('abrir_sobre');
  ops.classList.add('rota');
  $('.flash', el).classList.add('on');
  const [{ data, error }] = await Promise.all([pedido, new Promise(r => setTimeout(r, 750))]);
  if (error) {
    el.remove();
    toast(/sin_sobres/.test(error.message) ? 'No tienes sobres en tu reserva.' : 'No se pudo abrir el sobre. Intenta de nuevo.');
    await cargarEstado(); render(); return;
  }
  // los datos ya cambiaron en el servidor: refrescamos en segundo plano
  const refresco = Promise.all([cargarEstado(), cargarColeccion()]);
  revelar(el, data.cartas, data.m, refresco);
}

function revelar(el, cartas, mTotal, refresco) {
  $('.op-stage', el).innerHTML = `<div class="deck" id="deck"></div>`;
  $('.op-stage', el).insertAdjacentHTML('afterend', `<div class="info" id="info"></div><div class="hint">Toca para ver la siguiente</div>`);
  $('#hold', el).remove();
  const deck = $('#deck', el);
  cartas.forEach((c, i) => {
    const k = S.byId[c.id] || {};
    const w = document.createElement('div');
    w.className = 'cardw' + (i ? ' bajo' : ' entra');
    w.style.zIndex = 10 - i;
    w.innerHTML = (c.nueva ? '<span class="nw">NUEVA</span>' : '') + (c.m ? `<span class="mv">+${c.m} Ɱ</span>` : '') + `<img src="${esc(k.img)}" alt="${esc(k.name)}">`;
    if (i > 1) w.style.opacity = 0;
    deck.appendChild(w);
  });
  let i = 0;
  const mostrar = () => {
    const c = cartas[i], k = S.byId[c.id] || {};
    $('#cnt', el).textContent = `${i + 1} / ${cartas.length}`;
    el.className = 'full r-' + (c.saldo ? 'C' : k.rarity);
    $('#info', el).innerHTML = `<div class="ra ${c.saldo ? 's6' : ''}">${c.saldo ? 'CARTA DE SALDO · ' : ''}${(RAREZA[k.rarity] || '').toUpperCase()}</div>
      <div class="ut">${esc(k.universe)} • ${esc(k.theme)}</div>
      ${c.tope ? '<div class="ut" style="color:#E8C272">Llegaste al tope de 30 Ɱ del día</div>' : ''}
      ${k.story ? `<button class="desc" data-id="${esc(c.id)}">DESCÚBRELO</button>` : ''}`;
    $('#info .desc', el)?.addEventListener('click', ev => { ev.stopPropagation(); ficha(c.id); });
  };
  mostrar();
  let fin = false;
  const sig = () => {
    if (fin) return;
    const ws = deck.children;
    ws[i].classList.add('fuera');
    i++;
    if (i >= cartas.length) { fin = true; setTimeout(() => resumen(el, cartas, mTotal, refresco), 350); return; }
    ws[i].classList.remove('bajo'); ws[i].classList.add('entra');
    if (ws[i + 1]) ws[i + 1].style.opacity = 1;
    mostrar();
  };
  setTimeout(() => el.addEventListener('click', e => { if (e.target.closest('.x,.desc')) return; sig(); }), 400);
}

async function resumen(el, cartas, mTotal, refresco) {
  await refresco;
  el.className = 'full';
  const nuevas = cartas.filter(c => c.nueva), rep = cartas.filter(c => !c.nueva);
  const unis = [...new Set(cartas.map(c => S.byId[c.id]?.universe).filter(Boolean))];
  const total = u => S.cards.filter(c => c.universe === u).length;
  const tengo = u => S.cards.filter(c => c.universe === u && S.own[c.id]).length;
  const nuevasU = u => nuevas.filter(c => S.byId[c.id]?.universe === u).length;
  const img = id => esc(S.byId[id]?.img);
  el.innerHTML = `<div class="top2"><button class="x">✕</button><span>Tu sobre</span><span></span></div>
   <div class="res-sobre">
    ${nuevas.length ? `<div class="shd"><b>NUEVAS</b><span>${nuevas.length} para tu álbum</span></div><div class="g5">${nuevas.map(c => `<div class="w"><span class="nw">NUEVA</span><img src="${img(c.id)}" alt=""></div>`).join('')}</div>` : ''}
    ${rep.length ? `<div class="shd"><b class="rp">REPETIDAS</b><span>${rep.some(c => c.tope) ? 'tope de 30 Ɱ del día' : 'van a tu saldo'}</span><em>+${mTotal} Ɱ</em></div><div class="g5">${rep.map(c => `<div class="w"><span class="rt">+${c.m} Ɱ</span><img src="${img(c.id)}" alt=""></div>`).join('')}</div>` : ''}
    <div class="bars">${unis.map(u => { const t = total(u), n = tengo(u), col = UNI[u]?.c || '#E4007C'; return `<div class="bar"><div class="l">${esc(u)}<span>${n} / ${t}${nuevasU(u) ? ` · <em>+${nuevasU(u)}</em>` : ''}</span></div><div class="trk"><i style="width:${t ? n / t * 100 : 0}%;background:${col}"></i></div></div>`; }).join('')}</div>
   </div>
   <div class="pie"><button class="cta" id="ok">SIGUIENTE</button><button class="lnk" id="va">Ver en mi álbum ›</button></div>`;
  const fin = dest => { el.remove(); if (dest) { location.hash = dest; } render(); setTimeout(banner, 400); };
  $('.x', el).onclick = () => fin();
  $('#ok', el).onclick = () => fin();
  $('#va', el).onclick = () => { const u = S.byId[cartas[0].id]?.universe; fin(u ? 'album/u/' + encodeURIComponent(u) : 'album'); };
}

// ---------- ficha «Descúbrelo» ----------
function ficha(id) {
  const k = S.byId[id]; if (!k) return;
  if (!S.descubrio) { S.descubrio = true; sb.rpc('marcar_descubrelo').then(() => cargarEstado()).then(() => banner()).catch(() => {}); }
  capa(`<div class="dim" data-cerrar></div><div class="sheet"><div class="grab"></div>
    <h3>${esc(k.name)}</h3><div class="sub">${esc(RAREZA[k.rarity])} · ${esc(k.universe)} › ${esc(k.theme)} · N.º ${esc(k.num)}</div>
    ${k.story ? `<p>${esc(k.story)}</p>` : ''}
    ${k.fact ? `<div class="dato"><b>DATO</b>${esc(k.fact)}</div>` : ''}
    <button class="cta sec" data-cerrar>Cerrar</button></div>`, 40);
}
function capa(html, z) { const l = $('#layer'); l.innerHTML = html; l.style.position = 'relative'; l.style.zIndex = z || 30; l.querySelectorAll('[data-cerrar]').forEach(b => b.onclick = cerrarCapa); }
function cerrarCapa() { $('#layer').innerHTML = ''; }

// ---------- álbum ----------
function universosActivos() {
  const us = [...new Set(S.cards.map(c => c.universe))];
  return UNIVERSOS.filter(u => us.includes(u.n));
}
function cuenta(f) { const cs = S.cards.filter(f); return { t: cs.length, n: cs.filter(c => S.own[c.id]).length }; }
const pct = (n, t) => t ? (n / t * 100).toFixed(1).replace('.0', '') + ' %' : '0 %';

function vistaAlbum() {
  const us = universosActivos();
  $('#view').innerHTML = `<div class="pad"><h1 class="t">Mi álbum</h1>
    <div class="pills"><button class="on">COLECCIÓN</button><button id="temp">TEMPORADAS</button></div>
    <label class="buscar">${ic('buscar', 16)}<input id="q" placeholder="Busca entre tus cartas" autocomplete="off"></label>
    <div id="lista">${us.map(u => { const { t, n } = cuenta(c => c.universe === u.n); return `<button class="uni" data-u="${esc(u.n)}" style="background:linear-gradient(100deg,#2a2523 18%,${u.c})"><h3>${esc(u.n)}</h3><div class="trk"><i style="width:${t ? n / t * 100 : 0}%;background:${u.c}"></i></div><div class="nums"><span>${fmt(n)} / ${fmt(t)}</span><b>${pct(n, t)}</b></div>${picto(u)}</button>`; }).join('') || '<div class="vacio">Aún no hay cartas publicadas.</div>'}</div></div>`;
  $('#lista').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) location.hash = 'album/u/' + encodeURIComponent(b.dataset.u); });
  $('#temp').onclick = () => toast('Las temporadas llegan con la primera campaña.');
  $('#q').addEventListener('input', e => buscar(e.target.value.trim(), us));
}
function buscar(q, us) {
  const L = $('#lista');
  if (!q) return vistaAlbum();
  const n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const r = S.cards.filter(c => S.own[c.id] && n(c.name).includes(n(q)));
  L.innerHTML = r.length ? `<div class="grid">${r.map(slot).join('')}</div>` : `<div class="vacio">No tienes cartas con «${esc(q)}».</div>`;
  ligarSlots(L);
}
function cabecera(u, kicker, titulo, n, t, atras, atrasTxt) {
  return `<button class="back" data-back="${esc(atras)}">${ic('atras', 14)}${esc(atrasTxt)}</button>
   <div class="uh">${picto(u, u.c)}<div><div class="k" style="color:${u.c}">${esc(kicker)}</div><h2>${esc(titulo)}</h2></div><span class="c">${n} / ${t}</span></div>
   <div class="prog"><div class="trk"><i style="width:${t ? n / t * 100 : 0}%;background:${u.c}"></i></div><div class="l"><span>${esc(titulo)} completo al</span><b>${pct(n, t)}</b></div></div>`;
}
function vistaUniverso(un) {
  const u = UNI[un]; if (!u) return vistaAlbum();
  const temas = [...new Set(S.cards.filter(c => c.universe === un).map(c => c.theme))];
  const { t, n } = cuenta(c => c.universe === un);
  $('#view').innerHTML = `<div class="pad">${cabecera(u, 'UNIVERSO', un, n, t, 'album', 'Mi álbum')}
    ${temas.map(tm => { const k = cuenta(c => c.universe === un && c.theme === tm); return `<button class="tema" data-t="${esc(tm)}"><div class="l">${esc(tm)}<span>${k.n} / ${k.t} ›</span></div><div class="trk"><i style="width:${k.t ? k.n / k.t * 100 : 0}%;background:${u.c}"></i></div></button>`; }).join('')}</div>`;
  ligarBack();
  $('#view').querySelectorAll('[data-t]').forEach(b => b.onclick = () => location.hash = `album/t/${encodeURIComponent(un)}/${encodeURIComponent(b.dataset.t)}`);
}
function slot(c) { const q = S.own[c.id]; return q ? `<button class="slot own" data-c="${esc(c.id)}"><img src="${esc(c.img)}" alt="${esc(c.name)}" loading="lazy">${q > 1 ? `<span class="q">×${q}</span>` : ''}</button>` : `<div class="slot">${esc(c.num)}</div>`; }
function vistaTema(un, tm) {
  const u = UNI[un]; if (!u) return vistaAlbum();
  const cs = S.cards.filter(c => c.universe === un && c.theme === tm).sort((a, b) => a.num.localeCompare(b.num));
  const n = cs.filter(c => S.own[c.id]).length;
  $('#view').innerHTML = `<div class="pad">${cabecera(u, un.toUpperCase(), tm, n, cs.length, 'album/u/' + encodeURIComponent(un), un)}<div class="grid">${cs.map(slot).join('')}</div></div>`;
  ligarBack(); ligarSlots($('#view'));
}
function ligarBack() { $('#view').querySelectorAll('[data-back]').forEach(b => b.onclick = () => location.hash = b.dataset.back); }
function ligarSlots(root) { root.querySelectorAll('[data-c]').forEach(b => b.onclick = () => visor(b.dataset.c)); }
function visor(id) {
  const k = S.byId[id];
  capa(`<div class="visor"><button class="x" data-cerrar>✕</button><img src="${esc(k.img)}" alt="${esc(k.name)}">
    <div class="info" style="min-height:0;padding-top:0"><div class="ra">${esc(RAREZA[k.rarity]).toUpperCase()}${S.own[id] > 1 ? ` · ×${S.own[id]}` : ''}</div><div class="ut">${esc(k.universe)} • ${esc(k.theme)}</div>
    ${k.story ? `<button class="desc" id="vd">DESCÚBRELO</button>` : ''}</div></div>`);
  $('#vd')?.addEventListener('click', () => ficha(id));
}

// ---------- menú y avisos ----------
function menu() {
  const { t, n } = cuenta(() => true);
  capa(`<div class="dim" data-cerrar></div><div class="drw">
    <div class="prf"><img src="cartas/avatar.webp" alt=""><div><b>${esc(S.st?.username ? '@' + S.st.username : S.user?.email || '')}</b><i>Colección ${fmt(n)} / ${fmt(t)}</i></div></div>
    <a data-ir="sobres">${ic('sobres', 19)}<span>Sobres</span></a>
    <a data-ir="album">${ic('album', 19)}<span>Álbum</span></a>
    <a data-ir="retos">${ic('retos', 19)}<span>Retos</span><small>pronto</small></a>
    <a data-ir="mercado">${ic('mercado', 19)}<span>Mercado</span><small>pronto</small></a>
    <a data-pr>${ic('tienda', 19)}<span>Tienda</span><small>pronto</small></a>
    <a data-pr>${ic('ranking', 19)}<span>Ranking</span><small>pronto</small></a>
    <hr>
    <a data-pr>${ic('cuenta', 19)}<span>Cuenta</span><small>pronto</small></a>
    <a href="prob-app.html" style="text-decoration:none">${ic('ayuda', 19)}<span>Probabilidades</span></a>
    <a class="out" id="salir">${ic('salir', 19)}<span>Cerrar sesión</span></a></div>`);
  $('#layer').querySelectorAll('[data-ir]').forEach(a => a.onclick = () => { cerrarCapa(); ir(a.dataset.ir); });
  $('#layer').querySelectorAll('[data-pr]').forEach(a => a.onclick = () => toast('Esta sección llega muy pronto.'));
  $('#salir').onclick = async () => { await sb.auth.signOut(); location.replace('index.html'); };
}
function filasAvisos() {
  const st = S.st, r = []; if (!st) return r;
  if (st.mision) {
    const [t, p, go] = MISIONES[st.mision - 1];
    if (st.mision_ok) r.push({ c: '#3DF5A0', t: `¡Misión ${st.mision} de 10 cumplida!`, p: `${t}. Tu premio: ${p}.`, b: 'RECLAMAR', accion: 'reclamar' });
    else r.push({ c: '#8a807a', t: `Misión ${st.mision} de 10`, p: `${t}. Premio: ${p}.`, b: 'VER', go });
  }
  if (st.reserve >= 6) r.push({ c: '#E8C272', t: 'Tu reserva está llena', p: 'Abre un sobre para que el reloj vuelva a correr.', b: 'ABRIR', go: 'sobres', accion: 'ver' });
  return r;
}
function avisos() {
  const r = filasAvisos();
  capa(`<div class="dim" data-cerrar></div><div class="sheet"><div class="grab"></div><h3>Notificaciones</h3>
    ${r.length ? r.map((f, i) => `<div class="fila"><i style="background:${f.c}"></i><div><b>${esc(f.t)}</b><span>${esc(f.p)}</span></div><button data-f="${i}" class="${f.accion === 'reclamar' ? 'on' : ''}">${f.b}</button></div>`).join('') : '<p class="sub" style="margin:8px 0 16px">No tienes avisos nuevos.</p>'}
    <button class="cta sec" data-cerrar style="margin-top:14px">Cerrar</button></div>`);
  $('#layer').querySelectorAll('[data-f]').forEach(b => b.onclick = () => accionFila(r[+b.dataset.f], b));
}
async function accionFila(f, b) {
  if (f.accion === 'reclamar') {
    b.disabled = true;
    const m = S.st.mision;
    const { error } = await sb.rpc('reclamar_mision');
    if (error) { toast('No se pudo reclamar. Intenta de nuevo.'); b.disabled = false; return; }
    await cargarEstado();
    document.querySelectorAll('.shb').forEach(e => e.remove());
    toast(`Premio recibido: ${MISIONES[m - 1][1]}`);
    cerrarCapa(); if (S.tab === 'sobres') render();
    return;
  }
  cerrarCapa();
  if (f.go === 'tienda') return toast('La tienda abre muy pronto.');
  ir(f.go);
}
function banner() {
  const st = S.st; if (!st || !st.mision || !st.mision_ok || $('.full') || banner.visto === st.mision) return;
  banner.visto = st.mision;
  const el = document.createElement('button');
  el.className = 'shb';
  el.innerHTML = `<i></i><div><b>¡Misión ${st.mision} de 10 cumplida!</b><span>Toca para reclamar tu premio</span></div>`;
  el.onclick = () => { el.remove(); avisos(); };
  $('#app').appendChild(el);
  setTimeout(() => el.classList.add('fuera'), 3800);
  setTimeout(() => el.remove(), 4300);
}

// ---------- arranque ----------
(async function () {
  $('#view').innerHTML = '<div class="cargando">Cargando…</div>';
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { location.replace('index.html'); return; }
  S.user = session.user;
  try {
    await Promise.all([cargarEstado(), cargarCartas(), cargarColeccion()]);
  } catch (e) {
    console.error(e);
    $('#view').innerHTML = '<div class="vacio">No pudimos cargar tu partida. Revisa tu conexión y vuelve a intentar.</div>';
    return;
  }
  render();
  setTimeout(banner, 800);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) cargarEstado().catch(() => {}); });
})();
