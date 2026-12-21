// Mexiclopedia · cliente. Solo muestra y pide: las cartas y saldos los decide el servidor (supabase/schema.sql).
const { supabaseUrl, supabaseAnonKey } = window.MX_CONFIG;
const app = document.getElementById('app');
const tabs = document.getElementById('tabs');
const saldo = document.getElementById('saldo');

if (!supabaseUrl) {
  app.innerHTML = '<h2>Mexiclopedia</h2><p class="muted">Sitio en preparación.</p>';
  throw new Error('Falta config.js');
}
const sb = supabase.createClient(supabaseUrl, supabaseAnonKey);
let CARDS = {};

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cardHtml = (id, qty) => {
  const c = CARDS[id];
  if (!c) return '';
  if (!qty) return `<div class="card no">${esc(c.num)}</div>`;
  return `<div class="card"><img loading="lazy" src="${esc(c.img)}" alt="${esc(c.name)}">${qty > 1 ? `<span class="q">×${qty}</span>` : ''}</div>`;
};

async function loadCards() {
  const { data, error } = await sb.from('cards').select('id,num,name,rarity,universe,theme,img').order('num');
  if (error) throw error;
  CARDS = Object.fromEntries(data.map(c => [c.id, c]));
}

async function state() {
  const { data, error } = await sb.rpc('my_state');
  if (error) throw error;
  saldo.textContent = `${data.reserve}/6 sobres`;
  return data;
}

function login() {
  tabs.hidden = true; saldo.textContent = '';
  app.innerHTML = `<h2>Entra a Mexiclopedia</h2>
    <p class="muted">Te mandamos un enlace a tu correo para entrar. Sin contraseña.</p>
    <form id="f1"><input type="email" id="em" required placeholder="tu@correo.com"><button>Recibir enlace</button></form>
    <form id="f2" hidden><p class="muted">Abre el enlace del correo en este mismo teléfono. Si en vez de enlace te llegó un código, escríbelo aquí:</p><input inputmode="numeric" id="cd" required placeholder="Código"><button>Entrar</button></form>
    <p id="msg" class="muted"></p>`;
  const msg = app.querySelector('#msg');
  app.querySelector('#f1').onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithOtp({ email: em.value.trim(), options: { emailRedirectTo: location.origin } });
    if (error) { msg.textContent = error.message; return; }
    e.target.hidden = true; app.querySelector('#f2').hidden = false; msg.textContent = 'Listo, revisa tu correo (y la carpeta de spam).';
  };
  app.querySelector('#f2').onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.auth.verifyOtp({ email: em.value.trim(), token: cd.value.trim(), type: 'email' });
    if (error) msg.textContent = 'Código incorrecto o vencido.';
  };
}

async function welcome() {
  app.innerHTML = `<h2>¡Bienvenido!</h2><p>Tu regalo: <b>10 sobres</b>, con una Ultra Legendaria y dos Legendarias seguras.</p>
    <button class="amar" id="go">Abrir mis 10 sobres</button>`;
  app.querySelector('#go').onclick = async e => {
    e.target.disabled = true;
    const { data, error } = await sb.rpc('open_welcome');
    if (error) { e.target.disabled = false; alertMsg(error.message); return; }
    showPack(data, 'Tus primeras 50 cartas');
  };
}

async function sobres() {
  const s = await state();
  if (!s.welcome_done) return welcome();
  const next = s.next_at ? new Date(s.next_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : null;
  app.innerHTML = `<h2>Sobres</h2><p>Tienes <b>${s.reserve}</b> de 6 sobres gratis.${next ? ` El siguiente llega a las ${next}.` : ''}</p>
    <button class="amar" id="open" ${s.reserve ? '' : 'disabled'}>Abrir un sobre</button>`;
  app.querySelector('#open').onclick = async e => {
    e.target.disabled = true;
    const { data, error } = await sb.rpc('open_free_pack');
    if (error) { e.target.disabled = false; alertMsg(error.message); return; }
    showPack(data, 'Tu sobre');
  };
}

function showPack(ids, title) {
  state();
  app.innerHTML = `<h2>${title}</h2><div class="reveal">${ids.map(id => cardHtml(id, 1)).join('')}</div>
    <button id="ok">Seguir</button>`;
  app.querySelector('#ok').onclick = () => go('sobres');
}

async function album() {
  const { data, error } = await sb.from('collection').select('card_id,qty');
  if (error) throw error;
  const mine = Object.fromEntries(data.map(r => [r.card_id, r.qty]));
  const ids = Object.keys(CARDS);
  const byTheme = {};
  ids.forEach(id => (byTheme[CARDS[id].universe + ' · ' + CARDS[id].theme] ||= []).push(id));
  app.innerHTML = `<h2>Mi álbum</h2><p class="muted">${data.length} de ${ids.length} cartas</p>` +
    Object.entries(byTheme).sort().map(([t, l]) => `<h3>${esc(t)}</h3><div class="grid">${l.map(id => cardHtml(id, mine[id] || 0)).join('')}</div>`).join('');
}

function alertMsg(m) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = m; app.append(p); }

const views = { sobres, album };
async function go(v) {
  try { await views[v](); } catch (e) { alertMsg('Algo salió mal: ' + e.message); }
}
tabs.onclick = e => { const v = e.target.dataset.go; if (v) go(v); };

sb.auth.onAuthStateChange(async (_ev, session) => {
  if (!session) return login();
  tabs.hidden = false;
  if (!Object.keys(CARDS).length) await loadCards();
  go('sobres');
});
