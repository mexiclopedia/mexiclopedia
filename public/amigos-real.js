/* Amigos real: enlace de invitación y búsqueda por @usuario (la pantalla es la de la demo, r-amigos.html).
   Los datos llegan del shell en el hash (-st, formato de la demo) y las acciones vuelven al shell (am:*). */
(function () {
  function origen() { try { return parent.location.origin; } catch (e) { return location.origin; } }
  window.AGLINK = function (inv) { return origen() + '/?i=' + (inv || ''); };
  var TXT = 'Colecciona conmigo las cartas de Mexiclopedia. Con mi enlace recibes 20 ámbar para tu primer sobre: ';
  function copiar(t, toast) {
    var ok = function () { toast('Enlace copiado'); }, no = function () { toast(t); };
    try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); }
  }
  window.AGSHARE = function (canal, inv, toast) {
    var link = window.AGLINK(inv), t = TXT + link;
    try { parent.postMessage('am:enl', '*'); } catch (e) {}
    if (/WhatsApp/i.test(canal)) { window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); return; }
    if (/Mensajes/i.test(canal)) { window.open('sms:?&body=' + encodeURIComponent(t), '_blank'); return; }
    if (/Más/i.test(canal) && navigator.share) { navigator.share({ title: 'Mexiclopedia', text: TXT, url: link }).catch(function () {}); return; }
    copiar(link, toast);
  };
  window.AGADD = function (sheet, send, toast) {
    var s = sheet('<h4>Agregar por @usuario</h4><p>Le llega tu solicitud y, cuando la acepte, aparecen en la lista de los dos.</p>' +
      '<div class="ag-un"><b>@</b><input id="agu" maxlength="20" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="usuario"></div>' +
      '<button class="ag-btn" id="ags">Mandar solicitud</button>');
    var i = s.querySelector('#agu'); setTimeout(function () { try { i.focus(); } catch (e) {} }, 400);
    function go() {
      var v = i.value.trim().replace(/^@/, '').toLowerCase();
      if (!/^[a-z0-9_.]{3,20}$/.test(v)) { toast('Escribe un @usuario de 3 a 20 letras o números'); return; }
      s.cls(); send('am:sol:' + v);
    }
    s.querySelector('#ags').onclick = go; i.onkeydown = function (e) { if (e.key === 'Enter') go(); };
  };
  var st = document.createElement('style');
  st.textContent = '.ag-un{display:flex;align-items:center;gap:6px;margin:14px 0 4px;padding:0 14px;border-radius:14px;background:rgba(0,0,0,.06);border:1.5px solid rgba(0,0,0,.14)}' +
    '.ag-un b{font:800 18px Rubik,sans-serif;opacity:.55}.ag-un input{flex:1;min-width:0;border:0;background:none;font:700 17px Rubik,sans-serif;padding:13px 0;outline:none;color:inherit}' +
    '.ag-lnk{word-break:break-all}';
  document.head.appendChild(st);
})();
