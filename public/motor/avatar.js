/* Foto de perfil (Luis 22/12: «Solo las de Mexiclopedia», ninguna de carta L/UL).
   Se carga en el shell y en todas las pantallas r-*.html. El shell guarda la foto propia en window.MXAV
   (servidor: mi_avatar, guardar_avatar, avatares_de; migr. 28).
   - Tu foto reemplaza a cartas/avatar.webp en todas partes.
   - Ranking, Amigos y el perfil de un amigo: la foto de cada persona en lugar de su inicial.
   - Mi perfil: tocar tu foto abre «Tu foto de perfil» (pestañas Fotos y Pictos). */
(function () {
  var FOTOS = 'chihuahueno lobo guajolote venado tortuga orca zopilote pezvela tordo manati jamaica tabachin calabaza flautas donas velas'.split(' ');
  var PICTOS = 'arte cine deportes genio historia mitos musica naturaleza oficios patrimonio popcultura sabores television'.split(' ').map(function (p) { return 'p-' + p; });
  var TOP = window.top;
  function url(a) { return a ? 'avatar/' + a + (/^p-/.test(a) ? '.svg' : '.webp') : ''; }
  function mine() { try { return TOP.MXAV || ''; } catch (e) { return ''; } }

  // fotos de otros jugadores: una sola consulta por @, compartida entre pantallas (caché en el shell)
  function cache() { try { return TOP.MXAVC || (TOP.MXAVC = {}); } catch (e) { return window.MXAVC || (window.MXAVC = {}); } }
  var pend = {}, timer = 0;
  function pedir(u) {
    var C = cache(); if (u in C || pend[u]) return; pend[u] = 1;
    clearTimeout(timer); timer = setTimeout(function () {
      var us = Object.keys(pend); pend = {}; var sb; try { sb = TOP.MXSB; } catch (e) {} if (!sb) return;
      sb.rpc('avatares_de', { us: us }).then(function (r) { var C = cache(); us.forEach(function (u) { C[u] = (r.data && r.data[u]) || null; }); pintar(); });
    }, 120);
  }
  function handle(el) {
    for (var p = el.parentElement, k = 0; p && k < 4; p = p.parentElement, k++) {
      var m = (p.textContent || '').match(/@([a-z0-9._]{3,20})/g);
      if (m) { var u = m.filter(function (x, i) { return m.indexOf(x) === i; }); return u.length === 1 ? u[0].slice(1) : null; }
    }
    return null;
  }
  // Imágenes que SIEMPRE son tuyas (encabezado, menú, Mi perfil, Ajustes, tarjeta de compartir, tu fila del Ranking).
  // No se les busca un @ alrededor: un aviso como «@luis confía en ti» en la misma pantalla hacía que el encabezado
  // se tomara por la foto de esa persona y se quedara con el ajolote (Luis 23/12, Álbum).
  var MIAS = 'img.hav,img.av2,img.xav,img.pf-av,.prf img,.aj-me img';
  function mias() {
    var my = url(mine()); if (!my) return;
    document.querySelectorAll(MIAS).forEach(function (i) {
      if (i.getAttribute('src') !== my) i.setAttribute('src', my);
      i.dataset.mxav = '1';
    });
  }
  function pintar() {
    var a = mine(), my = url(a);
    mias();
    var C = cache(), yo = ''; try { yo = TOP.MXUN || ''; } catch (e) {}
    document.querySelectorAll('img').forEach(function (i) {
      var s = i.getAttribute('src') || '';
      if (!(/(^|\/)cartas\/avatar\.webp$|rt\/avatar\.png$/.test(s) || i.dataset.mxav)) return;
      if (!yo || i.matches(MIAS)) return;
      // la demo usa la misma imagen para otros jugadores (solicitudes, «Te falta… para pasar a @x»): ahí va la foto de esa persona
      var u = i.dataset.mxav && i.dataset.mxav !== '1' ? i.dataset.mxav : (i.dataset.mxav === '1' ? null : handle(i));
      if (u && yo && u !== yo) { i.dataset.mxav = u; if (!(u in C)) return pedir(u); if (C[u] && s !== url(C[u])) i.setAttribute('src', url(C[u])); return; }
      if (my) { if (s !== my) i.setAttribute('src', my); i.dataset.mxav = '1'; }
    });
    document.querySelectorAll('.av, .ag-av, .pf-av.pf-l').forEach(function (el) {
      if (!el.dataset.mxa && el.querySelector('img')) return;
      var u = el.dataset.mxu || handle(el); if (!u) return; el.dataset.mxu = u;
      if (!(u in C)) return pedir(u);
      if (!C[u] || el.dataset.mxa === C[u]) return;
      el.dataset.mxa = C[u];
      el.innerHTML = '<img src="' + url(C[u]) + '" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">';
      el.style.background = 'none'; el.style.padding = '0'; el.style.overflow = 'hidden';
    });
  }

  // ---------- hoja «Tu foto de perfil» (Mi perfil) ----------
  var CSS = '.mxa-dim{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:80;opacity:0;transition:opacity .25s}.mxa-dim.on{opacity:1}' +
    '.mxa{position:fixed;left:0;right:0;bottom:0;z-index:81;background:#fff;color:#1B1817;border-radius:26px 26px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));max-height:88vh;overflow:auto;transform:translateY(100%);transition:transform .3s;font-family:Rubik,sans-serif;max-width:480px;margin:0 auto;box-sizing:border-box}.mxa.on{transform:none}' +
    '.mxa h3{margin:0;text-align:center;font:800 21px Rubik}.mxa .ft{display:flex;gap:6px;background:rgba(0,0,0,.06);border-radius:14px;padding:4px;margin-top:14px}' +
    '.mxa .ft b{flex:1;text-align:center;padding:9px 0;border-radius:11px;font:700 13px Rubik;color:#6b625c;cursor:pointer}.mxa .ft .a{background:#fff;color:#1B1817;box-shadow:0 1px 4px rgba(0,0,0,.15)}' +
    '.mxa .fg{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:14px}.mxa .fg span{position:relative;aspect-ratio:1;border-radius:50%;cursor:pointer;display:block}' +
    '.mxa .fg img{width:100%;height:100%;border-radius:50%;display:block;object-fit:cover}.mxa .fg .on{box-shadow:0 0 0 3px #fff,0 0 0 6px #E4007C}' +
    '.mxa .fg .on:after{content:"✓";position:absolute;right:-3px;bottom:-3px;width:22px;height:22px;border-radius:50%;background:#E4007C;color:#fff;font:800 13px/22px Rubik;text-align:center}' +
    '.mxa .go{display:block;width:100%;border:0;border-radius:99px;padding:15px;margin-top:18px;background:#E4007C;color:#fff;font:800 13px Rubik;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}.mxa .go:disabled{opacity:.6}' +
    'img.pf-av.mxa-t{cursor:pointer}.mxa-cam{position:absolute;width:22px;height:22px;border-radius:50%;background:#E4007C;display:grid;place-items:center;pointer-events:none;box-shadow:0 0 0 2px #1B1817}';
  function hoja() {
    if (document.querySelector('.mxa')) return;
    if (!document.getElementById('mxa-css')) { var st = document.createElement('style'); st.id = 'mxa-css'; st.textContent = CSS; document.head.appendChild(st); }
    var sel = mine() || FOTOS[0], tab = /^p-/.test(sel) ? 1 : 0;
    var dim = document.createElement('div'); dim.className = 'mxa-dim';
    var sh = document.createElement('div'); sh.className = 'mxa';
    function ren() {
      var L = tab ? PICTOS : FOTOS;
      sh.innerHTML = '<h3>Tu foto de perfil</h3><div class="ft"><b data-t="0" class="' + (tab ? '' : 'a') + '">Fotos</b><b data-t="1" class="' + (tab ? 'a' : '') + '">Pictos</b></div>' +
        '<div class="fg">' + L.map(function (a) { return '<span data-a="' + a + '" class="' + (a === sel ? 'on' : '') + '"><img src="' + url(a) + '" alt=""></span>'; }).join('') + '</div>' +
        '<button class="go">' + (/^p-/.test(sel) ? 'Usar este picto' : 'Usar esta foto') + '</button>';
    }
    function close() { sh.classList.remove('on'); dim.classList.remove('on'); setTimeout(function () { sh.remove(); dim.remove(); }, 300); }
    sh.onclick = function (e) {
      var t = e.target.closest('[data-t]'); if (t) { tab = +t.dataset.t; ren(); return; }
      var s = e.target.closest('[data-a]'); if (s) { sel = s.dataset.a; ren(); return; }
      var g = e.target.closest('.go'); if (!g) return;
      if (sel === mine()) return close();
      g.disabled = true;
      TOP.MXSB.rpc('guardar_avatar', { a: sel }).then(function (r) {
        if (r.error) { g.disabled = false; g.textContent = 'No se pudo guardar · otra vez'; return; }
        TOP.MXAV = sel; try { if (TOP.MXUN) cache()[TOP.MXUN] = sel; } catch (e) {} try { TOP.MXAVUP && TOP.MXAVUP(); } catch (e) {} pintar(); close();
      });
    };
    dim.onclick = close; ren(); document.body.appendChild(dim); document.body.appendChild(sh);
    requestAnimationFrame(function () { requestAnimationFrame(function () { dim.classList.add('on'); sh.classList.add('on'); }); });
  }
  function perfil() {
    if (!/r-perfil\b|perfil-app/.test(location.pathname) || /-f/.test(location.hash)) return;
    var i = document.querySelector('img.pf-av'); if (!i || i.classList.contains('mxa-t')) return;
    i.classList.add('mxa-t'); i.title = 'Cambiar mi foto'; i.addEventListener('click', hoja);
    if (!document.getElementById('mxa-css')) { var st = document.createElement('style'); st.id = 'mxa-css'; st.textContent = CSS; document.head.appendChild(st); }
    var p = i.parentElement; if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
    var c = document.createElement('span'); c.className = 'mxa-cam';
    c.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><path d="M3 8h4l1.6-2.5h6.8L17 8h4v11H3Z"/><circle cx="12" cy="13" r="3.4"/></svg>';
    c.style.left = (i.offsetLeft + i.offsetWidth - 20) + 'px'; c.style.top = (i.offsetTop + i.offsetHeight - 20) + 'px';
    p.appendChild(c);
  }
  window.MXAVOPEN = hoja;
  function tick() { try { pintar(); perfil(); } catch (e) {} }
  setInterval(tick, 400); setTimeout(tick, 30);
  // al redibujarse una pantalla, tu foto entra antes de que se vea el ajolote
  try { new MutationObserver(mias).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
