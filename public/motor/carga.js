/* Pantalla de carga (Luis 24/12, opción C «Los universos»): el símbolo del logo encima de «Cargando tu partida…».
   Sus cartas se voltean una tras otra y enseñan los pictos de los 13 universos; el papel picado se mueve con la brisa.
   Solo se ve si la carga tarda más de .3 s (estilos de app.html) y no retrasa nada: se quita con el texto cuando el juego está listo, o cuando el texto cambia por un aviso de error.
   Maqueta: juego-cartas/pantalla-carga/ */
import { UNIVERSOS } from './universos.js';

const NS = 'http://www.w3.org/2000/svg', ROSA = '#E4007C', CAL = '#F2EEE7', OBS = '#1B1817';
const TEXTO = 'Cargando tu partida…';
const W = 29.33, G = 6, H = 47, M = 20.5, PX = 2 * (W + G);
// Las seis cartas lisas del símbolo: x, y, alto, color
const CARTAS = [[0, 0, H, '#E07B22'], [0, H + G, H, '#B07A1E'], [W + G, 0, M, '#3A6EA5'], [W + G, 26.5, H, '#2E6F73'], [W + G, 79.5, M, '#3FA7C9'], [PX, H + G, H, '#7A4FA0']];
const ORDEN = [3, 0, 5, 2, 1, 4], ESPERA = .6, PASO = .34, GIRO = .36; // segundos

const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

// El papel picado del logo como puntos, para que ondule: contorno y calados
function papel() {
  const s = W / 6, b = H - s * .45, o = [], h = [];
  const elipse = (cx, cy, rx, ry, r) => { const p = [], c = Math.cos(r), q = Math.sin(r); for (let k = 0; k < 14; k++) { const a = k / 7 * Math.PI, x = Math.cos(a) * rx, y = Math.sin(a) * ry; p.push([cx + x * c - y * q, cy + x * q + y * c]); } return p; };
  for (let i = 0; i <= 8; i++) o.push([W * i / 8, 0]);
  for (let i = 1; i <= 14; i++) o.push([W, b * i / 14]);
  for (let i = 6; i > 0; i--) for (let k = 1; k <= 6; k++) { const a = Math.PI * k / 6; o.push([(i - .5) * s + Math.cos(a) * s / 2, b + Math.sin(a) * s * .55]); }
  for (let i = 13; i > 0; i--) o.push([0, b * i / 14]);
  const cx = W / 2, cy = H * .43, R = W * .2;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; h.push(elipse(cx + Math.cos(a) * R * .62, cy + Math.sin(a) * R * .62, R * .42, R * .16, a)); }
  h.push(elipse(cx, cy, R * .18, R * .18, 0));
  [[.18, .12], [.82, .12], [.18, .74], [.82, .74]].forEach(p => h.push(elipse(W * p[0], H * p[1], W * .045, W * .045, 0)));
  for (let k = 0; k < 5; k++) { const x = W * (.2 + k * .15), y = H * .86, r = W * .045; h.push([[x, y], [x + r, y + r], [x, y + 2 * r], [x - r, y + r]]); }
  return [[o], h];
}
const [ORILLA, CALADOS] = papel();
const ruta = (L, t, f) => L.map(P => 'M' + P.map(([x, y]) => {
  const v = y / H, a = f * v * v;
  return (PX + x + a * (3.4 * Math.sin(t * 3.1 - v * 2.6) + 1.3 * Math.sin(t * 5.3 - v * 4 + x / W))).toFixed(2) + ' ' +
    (y + a * (1.7 * Math.sin(t * 3.7 - x / W * 4.2) - 1.1 * Math.abs(Math.sin(t * 3.1 - 2.6)))).toFixed(2);
}).join('L') + 'Z').join('');

function cara(k, u) { // u = universo que enseña la carta; -1 = la carta lisa del logo
  if (k.u === u) return;
  k.u = u; k.p.textContent = '';
  if (u < 0) { k.r.setAttribute('fill', k.c[3]); return; }
  const U = UNIVERSOS[u], cine = U.n === 'Cine', z = k.c[2] > 30 ? 21 : 15, id = 'cgp' + k.i; // sobre oscuro, Cine va en cal
  k.r.setAttribute('fill', cine ? CAL : U.c);
  mk('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 24, height: 24 }, k.p).innerHTML = U.p;
  const g = mk('g', { transform: `translate(${k.c[0] + W / 2 - z / 2} ${k.c[1] + k.c[2] / 2 - z / 2}) scale(${z / 24})` }, k.p);
  mk('rect', { width: 24, height: 24, fill: cine ? OBS : '#fff', mask: `url(#${id})` }, g);
}

export function simbolo(caja) {
  if (!caja || caja.dataset.sobre || caja.querySelector('svg') || caja.textContent !== TEXTO) return;
  const s = mk('svg', { viewBox: '0 0 100 100', width: 92, height: 92, 'aria-hidden': 'true', style: 'display:block;overflow:visible;margin-bottom:34px' });
  const cartas = CARTAS.map((c, i) => { const q = mk('g', {}, s); return { c, i, q, u: -1, r: mk('rect', { x: c[0], y: c[1], width: W, height: c[2], rx: W * .08, fill: c[3] }, q), p: mk('g', {}, q) }; });
  const o = mk('path', { fill: CAL, stroke: ROSA, 'stroke-width': W * .045, 'stroke-linejoin': 'round' }, s), h = mk('path', { fill: ROSA }, s);
  const pinta = (t, f) => {
    ORDEN.forEach((i, n) => {
      const z = t - ESPERA - n * PASO, k = cartas[i];
      if (z < 0) return;
      const v = Math.floor(z / (ORDEN.length * PASO)), a = Math.min(1, (z - v * ORDEN.length * PASO) / GIRO), cx = k.c[0] + W / 2;
      cara(k, a < .5 ? (v ? ((v - 1) * 6 + n) % 13 : -1) : (v * 6 + n) % 13);
      k.q.setAttribute('transform', `translate(${cx} 0) scale(${Math.max(.03, Math.abs(Math.cos(a * Math.PI)))} 1) translate(${-cx} 0)`);
    });
    o.setAttribute('d', ruta(ORILLA, t, f)); h.setAttribute('d', ruta(CALADOS, t, f));
  };
  caja.style.flexDirection = 'column';
  caja.prepend(s);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { pinta(0, 0); return; }
  // Al entrar desde el registro hay dos páginas seguidas con esta pantalla: la segunda continúa donde iba la primera
  let t0 = Date.now();
  try { const g = +sessionStorage.getItem('mxcarga'); if (g && t0 - g < 8000) t0 = g; else sessionStorage.setItem('mxcarga', t0); } catch (e) {}
  (function cuadro() {
    if (!s.isConnected) return;
    if (caja.classList.contains('fuera')) { try { sessionStorage.removeItem('mxcarga'); } catch (e) {} return; }
    pinta((Date.now() - t0) / 1000, .35);
    requestAnimationFrame(cuadro);
  })();
}

window.MXCARGA = simbolo;
simbolo(document.getElementById('carga'));
