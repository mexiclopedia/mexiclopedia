// Mexiclopedia · guardado en la nube. La partida (claves mx* del navegador) se guarda en la cuenta del jugador.
(function () {
  var KEYS = ['mxsave', 'mxpl', 'mxth1', 'mxst', 'mxz', 'mxpc'];
  var sb = window.supabase.createClient(MX_CONFIG.supabaseUrl, MX_CONFIG.supabaseAnonKey);
  window.MXSB = sb;
  function snap() { var o = {}; KEYS.forEach(function (k) { var v = localStorage.getItem(k); if (v !== null) o[k] = v; }); return o; }
  var last = null, uid = null, busy = false;
  function push(force) {
    if (!uid || busy) return;
    var s = JSON.stringify(snap());
    if (!force && s === last) return;
    busy = true;
    sb.from('player_state').upsert({ user_id: uid, data: JSON.parse(s), updated_at: new Date().toISOString() })
      .then(function (r) { busy = false; if (!r.error) last = s; });
  }
  sb.auth.getSession().then(function (r) {
    var ses = r.data && r.data.session;
    if (!ses) { location.replace('index.html'); return; }
    uid = ses.user.id; last = JSON.stringify(snap());
    setInterval(push, 4000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(true); });
    window.addEventListener('pagehide', function () { push(true); });
  });
  window.mxLogout = function () { push(true); setTimeout(function () { sb.auth.signOut().then(function () { KEYS.forEach(function (k) { localStorage.removeItem(k); }); location.replace('index.html'); }); }, 400); };
})();
