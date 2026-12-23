/* Vibración al abrir el sobre y al revelar cartas con efecto (Luis 23/12).
   Android: navigator.vibrate con patrones. iPhone (Safari no tiene vibrate): toque háptico del
   interruptor nativo <input type=checkbox switch> (iOS 18+), solo funciona cerca de un toque del jugador. */
(function () {
  var lab = null;
  function tick() {
    try {
      if (!lab) {
        lab = document.createElement('label'); lab.setAttribute('aria-hidden', 'true');
        lab.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
        var i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
        lab.appendChild(i); document.body.appendChild(lab);
      }
      lab.click();
    } catch (e) {}
  }
  var P = { hold: [30], open: [90, 40, 160], m: [60], l: [70, 50, 120], ul: [90, 60, 90, 60, 220] };
  var T = { hold: 1, tk: 1, open: 2, m: 1, l: 2, ul: 3 };
  window.MXHAP = function (k) {
    if (navigator.vibrate) { if (k === 'tk') return; try { navigator.vibrate(P[k] || [30]); } catch (e) {} return; }
    for (var n = 0; n < (T[k] || 1); n++) setTimeout(tick, n * 130);
  };
})();
