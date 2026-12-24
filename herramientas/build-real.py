# Copias «r-*.html» de las pantallas de la demo para el juego real:
# - vpool.js → vpool-real.js (cartas reales)   - bloque CIFRAS → cifras-real.js (cifras reales)
# - bo-game.js → bo-real.js (mismo puente de avisos/misiones, sin leer los datos simulados del back office)
import re, sys
ROOT = '/home/user/repo/public/'
PAGES = sys.argv[1:] or ['escena.html', 'album.html', 'mialbum.html', 'wrapped.html', 'retos-app.html', 'tienda-app.html', 'mercado-app.html',
                         'como-app.html', 'prob-app.html', 'legal-app.html', 'perfil-app.html', 'ranking-app.html', 'ajustes-app.html', 'codigos-app.html', 'carta.html', 'amigos-app.html', 'insignias-app.html']
SIN_CARTAS = {'retos-app.html', 'mercado-app.html', 'como-app.html', 'prob-app.html', 'legal-app.html', 'ajustes-app.html', 'codigos-app.html', 'carta.html', 'amigos-app.html', 'insignias-app.html'}  # páginas sin vpool.js ni bloque CIFRAS
# Cambios por página: datos reales en lugar de los de ejemplo
UN = "((location.hash.match(/-un[A-Za-z0-9_.%]*/)||[''])[0])+((location.hash.match(/-rk\\d+-pop\\d+(-dt[^-&/]*)?/)||[''])[0])"
PATCH = {
  'escena.html': [
    # Mística con plasma (Luis 23/12, maqueta «Mística: 4 ideas», opción Plasma validada)
    ("<div class=\"gl\"></div>'+(c.r>=5?'<div class=\"veil\"></div>':'')", "<div class=\"gl\"></div>'+(c.r>=5?'<div class=\"veil\"></div>':'')+(c.r==3?'<canvas class=\"plz\" width=\"96\" height=\"134\"></canvas>':'')"),
    ('<div class="cd" style="transform:rotateY(180deg)"><div class="fc fr">', "<div class=\"cd\" style=\"transform:rotateY(180deg)\"><div class=\"fc fr'+(c.r==3?' plzon':'')+'\">"),
    ("c.el=e;DK.appendChild(e);", "c.el=e;DK.appendChild(e);if(c.r==3){var _pz=e.querySelector('.plz');if(_pz)plzDraw(_pz,Math.random()*5,0)}"),
    ("function ring1(p){", "/* Mística (Luis 23/12, maqueta validada): plasma rosa neón en ondas que suben tapa la carta; la carta tiembla de emoción cada vez más, se contiene, el plasma se enciende desde el centro y estalla: destello, chispas, dos ondas de neón, halo y brillo */\nfunction plzDraw(cv,t,heat){var GW=cv.width,GH=cv.height,g=cv.getContext('2d'),im=cv._im||(cv._im=g.createImageData(GW,GH)),d=im.data,tt=t*(1+heat*1.5);\n for(var y=0;y<GH;y++)for(var x=0;x<GW;x++){var u=x/GW*4.2,v=y/GH*5.6,w=Math.sin(u*1.3+tt*.9)*.55+Math.sin(u*2.7-tt*1.4)*.25;\n  var q=Math.sin(v*2.2+tt*3.2+w*2.2)*1.6+Math.sin(v*1.1+tt*2.1-u*.6)*1.1+Math.sin(v*3.6+tt*4.4+w*3)*.6+Math.sin(u*.9-tt*.5)*.4;q=Math.max(0,Math.min(1,q/4*.9+.5));\n  var q2=q*q*(3-2*q),r=110+q2*145,G=q2*q2*90,B=55+q2*90,hot=Math.pow(q,7);G+=hot*150;B+=hot*90;\n  if(heat>0){var dx=x/GW-.5,dy=y/GH-.45,core=Math.exp(-(dx*dx+dy*dy)*(14-heat*11)),h=Math.min(1,Math.pow(heat,1.2)*.55+core*heat*1.1);r+=(255-r)*h;G+=(225-G)*h;B+=(240-B)*h}\n  var k=(y*GW+x)*4;d[k]=r;d[k+1]=Math.min(255,G);d[k+2]=Math.min(255,B);d[k+3]=255}\n g.putImageData(im,0,0)}\nfunction mistPlasma(c){busy=true;var cd=c.el.querySelector('.cd'),fr=c.el.querySelector('.fr'),pz=c.el.querySelector('.plz');if(!pz){fire(c,3);busy=false;return}\n var M3=M[3];if(M3){M3.style.filter='brightness(.5) saturate(.9)';M3.classList.add('on')}\n var t0=performance.now(),open=false,tOpen=0,heat=0,cd0=(cd.style.transform||'').replace('none','');\n (function step(){if(deck[pos]!==c&&!open){return}var t=(performance.now()-t0)/1000;\n  if(t>2.05&&!open)heat=Math.min(1,(t-2.05)/.38);if(!open)plzDraw(pz,t,heat);\n  var ty=0,rz=0,ry=0,sc=1,tx=0;\n  if(t<2.05){var k=Math.min(1,t/1.8),amp=.35+k*k*2.6,f=t*60;tx=(Math.sin(f*1.7)+Math.sin(f*2.9))*.5*amp*1.4;ty=(Math.sin(f*2.3)*.5+Math.sin(f*1.3)*.5)*amp*.9;rz=Math.sin(f*2.1)*amp*.55;sc=1+k*.05}\n  else if(!open){var u=Math.min(1,(t-2.05)/.38),f2=t*90;sc=1.05-.12*u*u;tx=Math.sin(f2*2.3)*.6*u;rz=Math.sin(f2*1.9)*.3*u;ty=-2*u}\n  else{var u2=t-tOpen;ry=Math.sin(u2*1.4)*4*Math.min(1,u2);rz=Math.sin(u2*1.1)*1;ty=Math.sin(u2*1.9)*2;sc=1+.2*Math.exp(-u2*3.4)*Math.cos(u2*9)}\n  cd.style.transform=(cd0||'')+' translate('+tx+'px,'+ty+'px) rotateY('+ry+'deg) rotateZ('+rz+'deg) scale('+sc+')';\n  if(open&&t-tOpen>2.4){cd.style.transform=cd0;return}\n  requestAnimationFrame(step)})();\n setTimeout(function(){if(deck[pos]!==c)return;open=true;tOpen=(performance.now()-t0)/1000;pz.remove();fr.classList.remove('plzon');if(window.MXHAP)MXHAP('m');\n  if(M3)M3.style.filter='';var cfg=CFG[3];rays.style.background=cfg.rays;rays.style.setProperty('--rd','3.2s');rays.classList.remove('on');void rays.offsetWidth;rays.classList.add('on');\n  flash.animate([{opacity:.95},{opacity:0}],{duration:900,easing:'cubic-bezier(.2,.8,.3,1)'});\n  var im=fr.querySelector('img');if(im)im.animate([{filter:'brightness(2.4) saturate(1.4)'},{filter:'brightness(1)'}],{duration:1000,easing:'ease-out'});\n  var o=cen(),w=o[2],rb=R.getBoundingClientRect(),bx=w.left-rb.left,by=w.top-rb.top,kk=Math.max(1,Math.min(R.clientWidth,R.clientHeight*1.4)/(w.width*2.2));\n  [0,160].forEach(function(dl,n){var rg=document.createElement('div');rg.style.cssText='position:absolute;left:'+bx+'px;top:'+by+'px;width:'+w.width+'px;height:'+w.height+'px;border-radius:6%;box-shadow:0 0 0 '+(3-n)+'px #ffb3d6,0 0 30px 8px rgba(255,40,150,.85);pointer-events:none;z-index:30';R.appendChild(rg);\n   rg.animate([{transform:'scale(1)',opacity:1},{transform:'scale('+(1.7+n*.4)*kk+')',opacity:0}],{duration:900+n*200,delay:dl,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}).onfinish=function(){rg.remove()}});\n  var mt=R.querySelector('.mats'),ha=document.createElement('div');ha.style.cssText='position:absolute;left:'+o[0]+'px;top:'+o[1]+'px;width:'+(R.clientWidth*1.5)+'px;height:'+(R.clientWidth*1.5)+'px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,60,160,.5),rgba(255,180,220,.12) 35%,transparent 60%);pointer-events:none';\n  if(mt&&mt.nextSibling)R.insertBefore(ha,mt.nextSibling);else R.appendChild(ha);\n  ha.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.4)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.25},{opacity:.6,transform:'translate(-50%,-50%) scale(1)'}],{duration:2400,fill:'forwards'});var hk=setInterval(function(){if(deck[pos]!==c||!ha.isConnected){clearInterval(hk);ha.animate([{opacity:.6},{opacity:0}],{duration:300,fill:'forwards'}).onfinish=function(){ha.remove()}}},150);\n  sizeFx();var C=['#ff3fa4','#ff8fc4','#ffd1e6','#ffffff','#F5C400'];for(var n=0;n<60*kk;n++)parts.push({x:bx+Math.random()*w.width,y:by+w.height*(.2+Math.random()*.8),vx:(Math.random()-.5)*2.2,vy:-3-Math.random()*6,s:2+Math.random()*4,life:1,dec:.012+Math.random()*.012,c:C[n%5],rot:Math.random()*3});\n  burst(cfg.col,Math.round(30*kk),3);if(!raf)loop();\n  setTimeout(function(){var sw=document.createElement('div');sw.style.cssText='position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 30%,rgba(255,240,248,.9) 50%,transparent 70%) -150% 0/200% 100% no-repeat';fr.appendChild(sw);sw.animate([{backgroundPosition:'-150% 0'},{backgroundPosition:'250% 0'}],{duration:850,fill:'forwards'}).onfinish=function(){sw.remove()}},350);\n  setTimeout(function(){busy=false},700)},2450)}\n"+"function ring1(p){"),
    ("if(L==2||L==3){fire(c,L);return}", "if(L==2){fire(c,L);return}\n if(L==3){mistPlasma(c);return}"),
    # Legendaria (Luis 23/12, maqueta «Legendaria: cortar la pantalla» validada)
    ("if(L==4){busy=true;c.el.classList.add('shake');setTimeout(function(){c.el.classList.remove('shake');fire(c,4);busy=false},500);return}", "if(L==4){legLinea(c);return}"),
    ('function ulOff(){', '/* Legendaria (Luis 23/12, maqueta validada «Legendaria: cortar la pantalla»): pantalla en penumbra, línea tornasol al centro;\n   el jugador desliza de lado a lado («Desliza para abrir»), la línea se vuelve el eje de un grabado circular de barro negro,\n   se enciende, la penumbra se levanta, la carta aparece boca abajo y se voltea. */\nvar LGIRI=[\'#ffffff\',\'#8fe6ff\',\'#e8f7ff\',\'#c3a8ff\',\'#ffffff\',\'#ffadd8\',\'#fff2e0\',\'#9dffd0\',\'#ffffff\'];\nfunction lgEase(u){return u<0?0:u>1?1:u*u*(3-2*u)}\nfunction lgGrad(G,x0,x1,y,t){var g=G.createLinearGradient(x0,y,x1||x0+1,y),sh=(t*.25)%1;for(var i=0;i<=16;i++){var u=i/16;g.addColorStop(u,LGIRI[Math.floor(((u+sh)*8)%8)])}return g}\nfunction lgLine(G,x0,y0,x1,y1,t,w){G.save();G.lineCap=\'round\';G.shadowColor=\'rgba(200,230,255,.9)\';G.shadowBlur=14;G.strokeStyle=lgGrad(G,Math.min(x0,x1),Math.max(x0,x1),y0,t);G.lineWidth=w;G.beginPath();G.moveTo(x0,y0);G.lineTo(x1,y1);G.stroke();G.shadowBlur=0;G.strokeStyle=\'rgba(255,255,255,.95)\';G.lineWidth=w*.22;G.beginPath();G.moveTo(x0,y0);G.lineTo(x1,y1);G.stroke();G.restore()}\nfunction lgDot(G,x,y,r){var g=G.createRadialGradient(x,y,0,x,y,r*5);g.addColorStop(0,\'rgba(255,255,255,1)\');g.addColorStop(.2,\'rgba(240,244,250,.7)\');g.addColorStop(1,\'rgba(230,236,245,0)\');G.fillStyle=g;G.beginPath();G.arc(x,y,r*5,0,7);G.fill()}\nfunction lgClay(w,h){var o=document.createElement(\'canvas\');o.className=\'lgbk\';o.width=Math.round(w*2);o.height=Math.round(h*2);var g=o.getContext(\'2d\');g.scale(2,2);g.fillStyle=\'#211d1a\';g.fillRect(0,0,w,h);\n var im=g.getImageData(0,0,o.width,o.height),d=im.data;for(var i=0;i<d.length;i+=4){var n=(Math.random()-.5)*16;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0);\n var lg=g.createLinearGradient(0,0,0,h);lg.addColorStop(0,\'rgba(255,250,240,.2)\');lg.addColorStop(.35,\'rgba(255,250,240,.05)\');lg.addColorStop(1,\'rgba(0,0,0,.35)\');g.fillStyle=lg;g.fillRect(0,0,w,h);\n var rg=g.createRadialGradient(w*.3,h*.12,0,w*.3,h*.12,w*.9);rg.addColorStop(0,\'rgba(255,255,255,.14)\');rg.addColorStop(1,\'rgba(255,255,255,0)\');g.fillStyle=rg;g.fillRect(0,0,w,h);\n g.strokeStyle=\'rgba(230,234,240,.22)\';g.lineWidth=.6;[.30,.22].forEach(function(r){g.beginPath();g.arc(w/2,h*.44,w*r,0,7);g.stroke()});\n g.setLineDash([.5,4]);g.lineCap=\'round\';g.lineWidth=1.3;g.strokeStyle=\'rgba(230,234,240,.35)\';g.beginPath();g.arc(w/2,h*.44,w*.37,0,7);g.stroke();g.setLineDash([]);\n g.strokeStyle=\'rgba(238,241,246,.95)\';g.lineWidth=1.3;g.beginPath();g.roundRect(1,1,w-2,h-2,w*.04);g.stroke();g.strokeStyle=\'rgba(235,238,244,.3)\';g.lineWidth=.6;g.beginPath();g.roundRect(7,7,w-14,h-14,w*.03);g.stroke();\n g.strokeStyle=\'rgba(235,238,244,.6)\';g.lineWidth=.7;g.beginPath();g.moveTo(w*.3,h*.82);g.lineTo(w*.7,h*.82);g.stroke();g.fillStyle=\'rgba(240,243,248,.9)\';\n for(var k=0;k<5;k++){var x=w/2+(k-2)*w*.075,y=h*.865,r=w*.018;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.7,y);g.lineTo(x,y+r);g.lineTo(x-r*.7,y);g.closePath();g.fill()}return o}\nfunction legLinea(c){busy=true;var W=R.clientWidth,H=R.clientHeight,o=cen(),oy=o[1],ox=W/2,Mt=M[4];\n var cd=c.el.querySelector(\'.cd\');lgBoca(c);var cd0=c._cd0||\'\';R.classList.add(\'lgv\');DK.style.transition=\'none\';deck.forEach(function(d){d.el.style.opacity=\'\'});var lit=false,tl=null,fz=R.querySelector(\'.lgfz\'),nw=c.el.querySelector(\'.new\');if(nw)nw.style.visibility=\'hidden\';var pc=document.documentElement.classList.contains(\'pc\')||W>H*1.15,U0=Math.min(W*.485,H*.46)/.97,XL=pc?Math.max(0,ox-U0*1.08):0,XR=pc?Math.min(W,ox+U0*1.08):W,LW=XR-XL,ready=false;\n var pen=document.createElement(\'div\');pen.className=\'lgpen\';pen.style.opacity=\'0\';R.insertBefore(pen,SW);\n var dpr=Math.min(2,devicePixelRatio||1),cvl=document.createElement(\'canvas\');cvl.className=\'lgcv\';cvl.width=W*dpr;cvl.height=H*dpr;R.appendChild(cvl);cvl.style.opacity=\'0\';var G=cvl.getContext(\'2d\');G.scale(dpr,dpr);if(fz){lit=true;DK.style.opacity=\'0\';pen.style.opacity=\'1\';fz.remove();setTimeout(function(){if(deck[pos]!==c)return;tl=performance.now();cvl.style.opacity=\'1\';setTimeout(function(){ready=true},2000);hint.style.opacity=\'\';hint.animate([{opacity:0},{opacity:1}],{duration:900,delay:1900,easing:\'ease-out\',fill:\'backwards\'})},1300)}else setTimeout(function(){if(deck[pos]===c)apaga()},500);function apaga(){if(lit)return;lit=true;if(window.MXHAP)MXHAP(\'tk\');var ov=document.createElement(\'div\');ov.className=\'lgflk\';R.appendChild(ov);ov.animate([{opacity:0},{opacity:.8,offset:.08},{opacity:.05,offset:.14},{opacity:.9,offset:.24},{opacity:.25,offset:.3},{opacity:.95,offset:.42},{opacity:.55,offset:.47},{opacity:1,offset:.6},{opacity:.86}],{duration:1000,easing:\'linear\',fill:\'forwards\'});DK.animate([{translate:\'0 0\'},{translate:\'-4px 0\',offset:.1},{translate:\'3px 1px\',offset:.2},{translate:\'0 0\',offset:.3},{translate:\'5px 0\',offset:.4},{translate:\'0 0\'}],{duration:500,easing:\'linear\'});setTimeout(function(){if(deck[pos]!==c){ov.remove();return}DK.style.opacity=\'0\';pen.style.opacity=\'1\';ov.remove();tl=performance.now()+300;cvl.style.opacity=\'1\';setTimeout(function(){ready=true},2300);hint.style.opacity=\'\';hint.animate([{opacity:0},{opacity:1}],{duration:900,delay:2200,easing:\'ease-out\',fill:\'backwards\'})},1050)}\n var hint=document.createElement(\'div\');hint.className=\'lght\';hint.textContent=\'Desliza para abrir\';hint.style.top=(oy+38)+\'px\';hint.style.opacity=\'0\';R.appendChild(hint);\n var st=null,cur=null,done=false,need=Math.min(LW*.55,Math.max(260,H*.6));\n function gp(e){var b=R.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}\n cvl.onpointerdown=function(e){if(!lit){e.preventDefault();e.stopPropagation();return}if(done||!ready)return;e.preventDefault();e.stopPropagation();try{cvl.setPointerCapture(e.pointerId)}catch(_){}st=gp(e);cur=st};\n cvl.onpointermove=function(e){if(!st||done)return;cur=gp(e);if(Math.abs(cur[0]-st[0])>need){done=true;var a=st,b=cur;st=null;hint.style.opacity=\'0\';if(window.MXHAP)MXHAP(\'l\');setTimeout(function(){cvl.remove();hint.remove();lgGrabado(c,a[0],b[0],oy,ox,oy,pen,cd,cd0,Mt,XL,XR)},60)}};\n cvl.onpointerup=cvl.onpointercancel=function(){st=null};\n cvl.onclick=function(e){e.stopPropagation()};\n (function dr(){if(done||deck[pos]!==c){if(!done){cvl.remove();hint.remove();pen.remove();R.classList.remove(\'lgv\');DK.style.opacity=\'\';if(nw)nw.style.visibility=\'\'}return}var now=performance.now();G.clearRect(0,0,W,H);\n  if(!st&&(tl===null||now<tl)){}else if(!st&&now-tl<2000){var e=now-tl;if(e<700){var a=e/700;G.globalAlpha=a;lgDot(G,ox,oy,1+2.6*a);G.globalAlpha=1}else{var k=lgEase(Math.min(1,(e-700)/1300)),x0=ox-(ox-XL)*k,x1=ox+(XR-ox)*k;G.globalAlpha=.55+.45*(1-k);lgLine(G,x0,oy,x1,oy,now/1000,4);G.globalAlpha=1;lgDot(G,x0,oy,3.2*(1-k*.4));lgDot(G,x1,oy,3.2*(1-k*.4))}}\n  else if(!st){var t=now/1000,u=(now/1700)%1,x=XL+LW*(-.1+1.2*lgEase(u)),pu=.55+.25*Math.sin(now/450);G.globalAlpha=pu;lgLine(G,XL,oy,XR,oy,t,4);G.globalAlpha=1;\n   var gr=G.createLinearGradient(x-LW*.22,0,x+LW*.06,0);gr.addColorStop(0,\'rgba(255,255,255,0)\');gr.addColorStop(1,\'rgba(255,255,255,1)\');G.save();G.strokeStyle=gr;G.lineWidth=5;G.lineCap=\'round\';G.shadowColor=\'#fff\';G.shadowBlur=16;G.beginPath();G.moveTo(Math.max(XL,x-LW*.22),oy);G.lineTo(Math.min(XR,x+LW*.06),oy);G.stroke();G.restore();if(x>XL&&x<XR)lgDot(G,Math.min(XR,x+LW*.06),oy,3.2)}\n  else{var x0=Math.max(XL,Math.min(XR,st[0])),x1=Math.max(XL,Math.min(XR,cur[0]));G.globalAlpha=.5;lgLine(G,XL,oy,XR,oy,now/1000,4);G.globalAlpha=1;lgLine(G,x0,oy,x1,oy,now/1000,5);lgDot(G,x1,oy,3.5)}\n  requestAnimationFrame(dr)})()}\nfunction lgGrabado(c,x0,x1,yU,ox,oy,pen,cd,cd0,Mt,XL,XR){var W=R.clientWidth,H=R.clientHeight;if(XL==null){XL=0;XR=W}x0=Math.max(XL,Math.min(XR,x0));x1=Math.max(XL,Math.min(XR,x1));var U=Math.min(W*.485,H*.46)/.97,ns=\'http://www.w3.org/2000/svg\';\n var sv=document.createElementNS(ns,\'svg\');sv.setAttribute(\'class\',\'lgsv\');sv.setAttribute(\'viewBox\',\'0 0 \'+W+\' \'+H);R.insertBefore(sv,SW);\n var Gg=document.createElementNS(ns,\'g\');sv.appendChild(Gg);var Gl=document.createElementNS(ns,\'g\');sv.appendChild(Gl);function ml(d,w,c){var e=mk(d,w,null,c);if(e._h)Gl.appendChild(e._h);Gl.appendChild(e);return e}var df=document.createElementNS(ns,\'defs\');\n df.innerHTML=\'<linearGradient id="lgiri" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="\'+W+\'" y2="0" spreadMethod="repeat">\'+LGIRI.map(function(cc,i){return \'<stop offset="\'+(i/8)+\'" stop-color="\'+cc+\'"/>\'}).join(\'\')+\'</linearGradient>\';sv.appendChild(df);\n var ig=df.firstChild,t0=performance.now();(function iri(){if(!sv.isConnected)return;ig.setAttribute(\'gradientTransform\',\'translate(\'+(((performance.now()-t0)/1000*W*.25)%W)+\' 0)\');requestAnimationFrame(iri)})();\n function mk(d,w,dash,col){var e=document.createElementNS(ns,\'path\');e.setAttribute(\'d\',d);e.setAttribute(\'fill\',\'none\');e.setAttribute(\'stroke\',col||\'#f2f5fa\');e.setAttribute(\'stroke-width\',w||1);e.setAttribute(\'stroke-linecap\',\'round\');if(dash)e.setAttribute(\'stroke-dasharray\',dash);if(!dash){var h=e.cloneNode();h.setAttribute(\'class\',\'lgh\');h.setAttribute(\'stroke-width\',(w||1)*3.2+2.4);h.setAttribute(\'stroke\',\'#e4eaf4\');Gg.appendChild(h);e._h=h}Gg.appendChild(e);return e}\n function grow(e,s0,du,ez){var L=e.getTotalLength();[e,e._h].forEach(function(x){if(!x)return;if(e.getAttribute(\'stroke-dasharray\')){x.animate([{opacity:0},{opacity:1}],{duration:du,delay:s0,fill:\'both\'});return}x.style.strokeDasharray=L;x.style.strokeDashoffset=L;x.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:du,delay:s0,easing:ez||\'cubic-bezier(.4,0,.2,1)\',fill:\'both\'})})}\n var ln=ml(\'M\'+x0+\' \'+yU+\' L\'+x1+\' \'+yU,4,\'url(#lgiri)\');ln.animate([{transform:\'translateY(0)\'},{transform:\'translateY(\'+(oy-yU)+\'px)\'}],{duration:260,easing:\'ease-out\',fill:\'forwards\'});\n var a0=Math.min(x0,x1),a1=Math.max(x0,x1);grow(ml(\'M\'+a0+\' \'+oy+\' L\'+XL+\' \'+oy,4,\'url(#lgiri)\'),200,350,\'ease-out\');grow(ml(\'M\'+a1+\' \'+oy+\' L\'+XR+\' \'+oy,4,\'url(#lgiri)\'),200,350,\'ease-out\');\n [[x0,x1],[a0,XL],[a1,XR]].forEach(function(q,k){var e=ml(\'M\'+q[0]+\' \'+oy+\' L\'+q[1]+\' \'+oy,1.3,\'#fff\');if(k)grow(e,200,350,\'ease-out\');else{e.setAttribute(\'d\',\'M\'+q[0]+\' \'+yU+\' L\'+q[1]+\' \'+yU);e.animate([{transform:\'translateY(0)\'},{transform:\'translateY(\'+(oy-yU)+\'px)\'}],{duration:260,easing:\'ease-out\',fill:\'forwards\'})}});\n function P(r,a){return [ox+Math.cos(a)*r,oy+Math.sin(a)*r]}\n function half(r,w,s0,du,dash){[0,1].forEach(function(k){grow(mk(\'M\'+P(r,Math.PI)+\' A\'+r+\' \'+r+\' 0 0 \'+k+\' \'+P(r,0),w,dash),s0,du)})}\n half(U*.6,1.4,450,900);half(U*.635,.7,550,900);half(U*.5,.7,620,800);half(U*.92,1.8,1000,700,\'.1 \'+(U*.035));half(U*.97,.6,1050,800);half(U*1.08,.5,1150,900);half(U*1.15,.9,1200,800,\'.1 \'+(U*.03));half(U*1.27,.45,1250,1000);half(U*1.31,.45,1300,1000);half(U*1.48,.6,1350,1000,\'.1 \'+(U*.045));half(U*1.66,.4,1400,1100);half(U*1.9,.35,1450,1100);\n var N=16;[0,1].forEach(function(k){var d=\'\';for(var i=0;i<=N/2;i++){var a=Math.PI+(k?-1:1)*i*2*Math.PI/N,q=Math.PI/N*.8,A1=P(U*.635,a-q),T=P(U*.84,a),A2=P(U*.635,a+q),C1=P(U*.79,a-q*.9),C2=P(U*.79,a+q*.9);d+=\'M\'+A1+\' Q\'+C1+\' \'+T+\' Q\'+C2+\' \'+A2+\' \'}grow(mk(d,1),750,1000)});\n for(var i=0;i<N;i++){var a=(i+.5)*2*Math.PI/N,cc=P(U*.74,a),r=U*.018,e=mk(\'M\'+cc[0]+\' \'+(cc[1]-r)+\' L\'+(cc[0]+r*.7)+\' \'+cc[1]+\' L\'+cc[0]+\' \'+(cc[1]+r)+\' L\'+(cc[0]-r*.7)+\' \'+cc[1]+\' Z\',.8);e.setAttribute(\'fill\',\'#f2f5fa\');e.animate([{opacity:0},{opacity:1}],{duration:300,delay:1100+Math.abs(Math.sin(a/2))*400,fill:\'both\'})}\n [-1,1].forEach(function(s){[.5,.6,.92].forEach(function(rr,i){var q=P(U*rr,s>0?0:Math.PI),e=mk(\'M\'+(q[0]-4)+\' \'+q[1]+\' a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0\',1);e.setAttribute(\'fill\',\'#0e0c0b\');e.animate([{opacity:0},{opacity:1}],{duration:250,delay:450+i*200,fill:\'both\'})})});\n setTimeout(function(){if(deck[pos]!==c)return;\n  sv.classList.add(\'lgon\');\n  Gg.style.transformOrigin=ox+\'px \'+oy+\'px\';Gg.animate([{transform:\'rotate(0deg)\'},{transform:\'rotate(6deg)\'}],{duration:3200,easing:\'ease-out\',fill:\'forwards\'});\n  /* la penumbra se levanta y la carta aparece boca abajo */\n  pen.animate([{opacity:1},{opacity:0}],{duration:1400,fill:\'forwards\'});\n  var bk=c.el.querySelector(\'.bk\'),cl=c._cl||(bk?lgClay(bk.clientWidth,bk.clientHeight):null);if(cl&&bk&&!cl.isConnected)bk.appendChild(cl);cd.style.transform=cd0+\' rotateY(180deg)\';DK.style.opacity=\'\';DK.animate([{opacity:0,transform:\'scale(.86)\'},{opacity:1,transform:\'scale(1)\'}],{duration:1000,easing:\'cubic-bezier(.2,.7,.2,1)\'});\n  setTimeout(function(){if(deck[pos]!==c)return;\n   cd.animate([{transform:cd0+\' rotateY(180deg) scale(1)\'},{transform:cd0+\' rotateY(90deg) scale(1.06)\',offset:.5},{transform:cd0+\' scale(1)\'}],{duration:1000,easing:\'cubic-bezier(.5,0,.3,1)\'}).onfinish=function(){\n    cd.style.transform=cd0;R.classList.remove(\'lgv\');if(cl)cl.remove();fire(c,4);var nw2=c.el.querySelector(\'.new\');if(nw2){nw2.style.visibility=\'\';nw2.style.animation=\'none\';void nw2.offsetWidth;nw2.style.animation=\'\'}setTimeout(function(){busy=false},600)};\n   setTimeout(function(){cd.style.transform=cd0},990)},1700)},2000);\n setTimeout(function(){sv.animate([{opacity:1},{opacity:0}],{duration:2000,easing:\'ease-in\',fill:\'forwards\'}).onfinish=function(){sv.remove();pen.remove()}},3000)}\n' + 'function ulOff(){'),
    ("#R .rc.pulse .cd{animation:pulse .5s ease-out}", "#R .rc.pulse .cd{animation:pulse .5s ease-out}"+'#R .lgpen{position:absolute;inset:0;z-index:2;background:rgba(10,9,8,.86);pointer-events:none}#R .lgsv{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;overflow:visible}#R .lgsv .lgh{opacity:.24;transition:opacity .4s}#R .lgsv.lgon .lgh{opacity:.5}#R .lgcv{position:absolute;inset:0;width:100%;height:100%;z-index:40;touch-action:none;cursor:grab}#R .lght{position:absolute;left:0;right:0;z-index:41;text-align:center;font:600 14px Rubik,system-ui,sans-serif;color:#E8ECF2;pointer-events:none;transition:opacity .3s;text-shadow:0 1px 10px rgba(0,0,0,.8)}#R .lgbk{position:absolute;inset:0;width:100%;height:100%;z-index:5}#R.lgv .meta,#R.lgv .top2 .cnt{opacity:0!important}#R.lgv .meta{transition:none!important}#R .fr.plzon{box-shadow:0 0 0 1.5px #ff8fc4,0 0 18px 3px rgba(255,40,150,.75)}#R .plz{position:absolute;inset:0;width:100%;height:100%;z-index:3;-webkit-backface-visibility:hidden;backface-visibility:hidden;transform:translateZ(.1px)}#R .fc canvas,#R .fc .veil{-webkit-backface-visibility:hidden;backface-visibility:hidden}'),
    # Vibración (Luis 23/12): al reventar el sobre y al revelar Mística (L=3), Legendaria (4) y UL (5)
    ('<script src="lib.js"></script>', '<script src="motor/haptic.js"></script><script src="lib.js"></script>'),
    ("function doBurst(){", "function doBurst(){if(window.MXHAP)MXHAP('open');"),
    # mientras mantienes el sobre: en iPhone toques que se aceleran (Android ya vibra en el bucle)
    ("rg.onpointerdown=function(ev){ev.preventDefault();holding=true;if(navigator.vibrate)navigator.vibrate(30)};", "rg.onpointerdown=function(ev){ev.preventDefault();holding=true;if(window.MXHAP)MXHAP('hold')};"),
    ("if(holding&&navigator.vibrate&&ts-(window._vb||0)>200-140*T){window._vb=ts;navigator.vibrate(15+35*T)}", "if(holding&&ts-(window._vb||0)>(navigator.vibrate?200-140*T:380-260*T)){window._vb=ts;if(navigator.vibrate)navigator.vibrate(15+35*T);else if(window.MXHAP)MXHAP('tk')}"),
    ("function reveal(){var c=deck[pos];if(!c)return;var L=c.r;", "function reveal(){var c=deck[pos];if(!c)return;var L=c.r;if(window.MXHAP&&L>=4)MXHAP(L>=5?'ul':'l');"),
    ("cfg.col,cfg.n,L);if(navigator.vibrate)navigator.vibrate(L*12)}", "cfg.col,cfg.n,L)}"),
    # demo de primera entrada: el resumen del sobre no avanza solo mientras la guía está activa
    ("var tk=setTimeout(toAlbum,window.P10?2600:1700)", "var tk=parent.GUIA&&!parent.GUIA.fin?0:setTimeout(toAlbum,window.P10?2600:1700)"),
    # UL: el dedo que se levanta tras mantener no debe caer en «Descúbrelo», que aparece debajo (prueba del 22/12)
    ("if(p>=1){done=true;window.removeEventListener('pointerup',up);", "if(p>=1){done=true;window.removeEventListener('pointerup',up);if(on){var _sw=function(e){e.stopPropagation();e.preventDefault()};document.addEventListener('click',_sw,true);window.addEventListener('pointerup',function _u(){window.removeEventListener('pointerup',_u);setTimeout(function(){document.removeEventListener('click',_sw,true)},350)})}"),
    # frase menos robótica (Luis 22/12)
    ("'Reserva vacía · el próximo gratis en <b>01:12</b>'", "'Ya abriste todos tus sobres. El siguiente llega en <b>01:12</b>'"),
    ("<small>Gratis en</small>", "<small>Próximo sobre en</small>"),
    # sin sobres ni ámbar: el enlace lleva a la Tienda con una frase clara (Luis 22/12: «Abrir uno ya · 1 amatista no tiene sentido»)
    ("if(lk&&r<1&&AM<20)lk.textContent='Abrir uno ya · 1 amatista ›';", "if(lk&&r<1&&AM<20)lk.textContent='¿No quieres esperar? Consigue sobres en la Tienda ›';"),
    ("lk0.textContent='Abrir uno ya · 1 amatista ›';", "lk0.textContent='¿No quieres esperar? Consigue sobres en la Tienda ›';"),
                 # «X te regala una carta» se cortaba en computadora y con nombres largos (Luis 22/12): baja de línea, centrado
                 ("letter-spacing:-.2px;text-shadow:0 2px 14px rgba(0,0,0,.6);white-space:nowrap}'",
                  "letter-spacing:-.2px;text-shadow:0 2px 14px rgba(0,0,0,.6);white-space:normal;text-align:center;justify-content:center;max-width:calc(100% - 44px);box-sizing:border-box;font-size:clamp(17px,5.4vw,23px);line-height:1.22}.gfb .gi{flex:none}.gfb .gl>span:last-child{min-width:0}'"),
                 # regalo de código = la misma apertura de los sobres, con la carta real (Luis 22/12: «similar a la de UL y FA, adaptada a la rareza»)
                 ("window.GFC=[T[m[1]]||T.c5];", "window.GFC=[window.VP&&VP[m[1]]?[m[1],VP[m[1]].r,VP[m[1]].l,/-gr(?![a-z])/.test(h)?0:1,m[1]]:(T[m[1]]||T.c5)];"),
                 # el lienzo de la apertura (360×780) se estiraba al ancho del marco en computadora: el sobre se veía más ancho (Luis 22/12)
                 ("return {draw:sdraw,ring:RING,ready:function(){return RDY},CW:CW,CH:CH}",
                  "return {draw:sdraw,ring:RING,ready:function(){return RDY},get CW(){return CW},get CH(){return CH},fit:function(w,h){var a=w/h;if(!(a>0))return;if(a>360/780){CW=780*a;CH=780}else{CW=360;CH=360/a}PX.x=CW/2;PX.y=330*CH/780}}"),
                 ("pc.width=ENG.CW*dpr;pc.height=ENG.CH*dpr;",
                  "ENG.fit(RR.offsetWidth,RR.offsetHeight);pc.width=ENG.CW*dpr;pc.height=ENG.CH*dpr;"),
                 # el marco cambia de ancho en computadora (columna ↔ ventana completa): los lienzos se ajustan en cada cuadro,
                 # si no, el sobre y las partículas de la explosión salían aplastados o estirados (23/12)
                 (" function loop(ts){var dt=last", " var fw=RR.offsetWidth,fh=RR.offsetHeight;function refit(){var w=RR.offsetWidth,h=RR.offsetHeight;if(!w||!h||(w===fw&&h===fh))return;fw=w;fh=h;ENG.fit(w,h);pc.width=ENG.CW*dpr;pc.height=ENG.CH*dpr}\n function loop(ts){refit();var dt=last"),
                 ("function loop(t){t=t||performance.now();", "function loop(t){var w0=cv.width/Math.min(2,devicePixelRatio||1);sizeFx();var dw=(R.clientWidth-w0)/2;if(Math.abs(dw)>1)parts.forEach(function(p){p.x+=dw});t=t||performance.now();"),
                 ("var tw=262/360*W,tcx", "var tw=262*Math.min(W/360,H/780),tcx"),
                 # computadora: los fondos y efectos de las cartas especiales llenan toda la ventana (Luis 22/12), dibujados a ese tamaño sin estirarse
                 ("s0=(262*.74*1.12*kx)/SW.offsetWidth", "s0=(262*.74*1.12*Math.min(kx,ky))/SW.offsetWidth"),
                 ("s=Math.max(14,w/26);", "s=Math.max(14,Math.min(w,520)/26);"),
                 ("fw=Math.max(70,w/5)", "fw=Math.max(70,Math.min(w,520)/5)"),
                 ("function setMat(L){", "window.addEventListener('resize',function(){if(!M.w||M.w===R.clientWidth)return;var on=[3,4,5,6].filter(function(k){return M[k]&&M[k].classList.contains('on')})[0];M.w=0;drawMats();if(on){M[on].style.transition='none';setMat(on);M[on].offsetWidth;M[on].style.transition=''}});function setMat(L){"),
                 # pista de rareza en el canto: Mística, Legendaria y Ultra Legendaria se reconocen por su borde al inclinar el mazo (regla 03/12, colores vigentes; Luis 22/12)
                 ('</head>', '<style>#R .rc[data-r="3"]::before,#R .rc[data-r="4"]::before,#R .rc[data-r="5"]::before{content:"";position:absolute;inset:-4px;border-radius:6.5%;transform:translateZ(-1px);pointer-events:none;transition:opacity .3s}#R .rc[data-r="3"]::before{background:linear-gradient(135deg,#F0B23A,#E4007C 55%,#F0B23A);box-shadow:0 0 22px rgba(228,0,124,.75)}#R .rc[data-r="4"]::before{display:none}#R .rc[data-r="5"]::before{background:linear-gradient(135deg,#3FB8B0,#d9b36a 50%,#3FB8B0);box-shadow:0 0 24px rgba(63,184,176,.8)}#R .rc.top::before{opacity:0}</style></head>'),
    # UL «más rara» (Luis 23/12 «Ok para la UL», maqueta «Ultra Legendaria: más rara»): luces fuera de foco detrás, mosaico desenfocado, efectos más grandes
    ("function ulOff(){blk.classList.remove('on','gold');", "/* UL «más rara» (propuesta 23/12): luces turquesa, coral y oro fuera de foco detrás de la carta; el mosaico del fondo queda fuera de foco */\nvar ULZ={c:null,I:0,S:1,on:false,B:[],t0:0};\nfunction ulzGo(){if(!ULZ.c){var c=document.createElement('canvas');c.className='ulz';c.width=90;c.height=180;var bk=R.querySelector('.blk');R.insertBefore(c,bk.nextSibling);ULZ.c=c}\n ULZ.B=[];var C=['#19d3c5','#0a7f86','#ff6f59','#ffd56b','#1a5f9c','#5ff2dc','#2B9C9A'];for(var i=0;i<9;i++)ULZ.B.push({a:Math.random()*6.28,r:.1+Math.random()*.26,s:(Math.random()<.5?-1:1)*(.12+Math.random()*.22),z:.35+Math.random()*.5,c:C[i%7],ph:Math.random()*6.28,yy:(Math.random()-.5)*.5});\n if(ULZ.on)return;ULZ.on=true;ULZ.t0=performance.now();ULZ.c.style.opacity='1';(function st(){if(!ULZ.on)return;var g=ULZ.c.getContext('2d'),W=90,H=180,t=(performance.now()-ULZ.t0)/1000,o=cen(),rb=R.getBoundingClientRect(),cy=H*(.15/1.3+o[1]/rb.height/1.3);\n  g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';ULZ.B.forEach(function(b){var a=b.a+t*b.s*ULZ.S,rr=b.r*(1+.18*Math.sin(t*.8+b.ph)),x=W/2+Math.cos(a)*rr*W*1.15,y=cy+Math.sin(a)*rr*H*.6+b.yy*H*.55,Rr=W*(.26+b.z*.5)*(.5+ULZ.I*.85);\n  var gr=g.createRadialGradient(x,y,0,x,y,Rr);gr.addColorStop(0,b.c);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=Math.min(.72,.2+ULZ.I*.45);g.fillStyle=gr;g.beginPath();g.arc(x,y,Rr,0,7);g.fill()});g.globalAlpha=1;requestAnimationFrame(st)})()}\nfunction ulzOff(){ULZ.on=false;if(ULZ.c)ULZ.c.style.opacity='0';if(M[5])M[5].classList.remove('ulsoft')}\nfunction ulSuck(){sizeFx();var o=cen(),w=o[2],a=Math.random()*6.28,d=Math.max(R.clientWidth,R.clientHeight)*(.35+Math.random()*.25),x=o[0]+Math.cos(a)*d,y=o[1]+Math.sin(a)*d,n=26+Math.random()*12,C=['#3FB8B0','#2B9C9A','#62CFC4','#1F7F80','#C0392B','#ffd56b'];\n parts.push({sq:1,amb:1,x:x,y:y,vx:(o[0]-x)/n,vy:(o[1]-y)/n,s:3+Math.random()*5,life:1,dec:1/n,c:C[Math.floor(Math.random()*6)],rot:Math.random()*3,vr:.15});if(!raf)loop()}\nfunction ulOff(){ulzOff();blk.classList.remove('on','gold');"),
    ("hold.style.display='block';hold.innerHTML=ring1(0);var D=fa?1.9:1.5,", "if(!fa)ulzGo();hold.style.display='block';hold.innerHTML=ring1(0);var D=fa?1.9:2,"),
    ("var j=on?p:0;cd.style.transform='translate('+((Math.random()-.5)*7*j*j)+'px,'+((Math.random()-.5)*5*j*j-8*p)+'px) rotate('+((Math.random()-.5)*3*j*j)+'deg) scale('+(1+.06*p)+')';", "var j=on?p:0,ka=fa?1:1.6;cd.style.transform='translate('+((Math.random()-.5)*7*ka*j*j)+'px,'+((Math.random()-.5)*5*ka*j*j-8*ka*p)+'px) rotate('+((Math.random()-.5)*3*ka*j*j)+'deg) scale('+(1+.06*ka*p)+')';if(!fa){ULZ.I=.15+p*p*1.2;ULZ.S=1+p*4;if(on&&Math.random()<.25+p*.9)ulSuck()}"),
    ("v.style.filter='brightness('+(1+p*.9)+')", "v.style.filter='brightness('+(1+p*(fa?.9:1.4))+')"),
    ("function ultraBurst(c,fa,Mt){flash.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.16},{opacity:0}],{duration:1150,easing:'ease-out'});", "function ultraBurst(c,fa,Mt){flash.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:fa?.16:.22},{opacity:0}],{duration:fa?1150:1450,easing:'ease-out'});if(!fa){if(Mt)Mt.classList.add('ulsoft');var st0=performance.now();(function dk(){var k=Math.min(1,(performance.now()-st0)/1800);ULZ.I=1.35-.5*(1-Math.pow(1-k,3));ULZ.S=1+3*(1-k);if(k<1&&ULZ.on)requestAnimationFrame(dk)})()}"),
    ("c.el.classList.add('top','ulspin')},125);", "c.el.classList.add('top',fa?'ulspin':'ulspin2')},125);"),
    ("setTimeout(function(){ring.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.8},{transform:'translate(-50%,-50%) scale(2.6)',opacity:0}],{duration:1000,easing:'ease-out'})},260);", "setTimeout(function(){ring.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.8},{transform:'translate(-50%,-50%) scale('+(fa?2.6:3.6)+')',opacity:0}],{duration:1000,easing:'ease-out'})},260);if(!fa){setTimeout(function(){ring.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.9},{transform:'translate(-50%,-50%) scale(5)',opacity:0}],{duration:1400,easing:'cubic-bezier(.1,.7,.3,1)'})},560)}"),
    ("{transform:'translate(-50%,-50%) scale(3.2)',opacity:0}],{duration:1100,", "{transform:'translate(-50%,-50%) scale('+(fa?3.2:4.2)+')',opacity:0}],{duration:1100,"),
    ("else{tesserae(90);burst(['#40e0d0','#7ff5e6','#ffd56b','#ffffff'],120,5)}", "else{tesserae(170);burst(['#40e0d0','#7ff5e6','#ffd56b','#ffffff'],170,5);setTimeout(function(){tesserae(60);if(window.MXHAP)MXHAP('ul')},950)}"),
    ("var gone=c.el;setTimeout(function(){gone.style.visibility='hidden'},430);pos++;", "var gone=c.el;setTimeout(function(){gone.style.visibility='hidden'},430);pos++;if(deck[pos]&&deck[pos].r==3){var _q=deck[pos].el.querySelector('.plz');if(_q)_q.style.visibility=''}if(deck[pos]&&deck[pos].r==4){R.classList.add('lgv');gone.style.transition='none';gone.style.visibility='hidden';for(var q=pos;q<deck.length;q++)deck[q].el.style.opacity='0'}"),
    ('function reveal(){var c=deck[pos];if(!c)return;var L=c.r;', "function reveal(){var c=deck[pos];if(!c)return;var L=c.r;R.classList.toggle('fxsolo',L>=3);"),
    ("function next(dir){if(busy||phase!='cards')return;var c=deck[pos];if(!c)return;busy=true;", "function next(dir){if(busy||phase!='cards')return;var c=deck[pos];if(!c)return;var _n=deck[pos+1];if(_n&&_n.r==4&&!c._fz){c._fz=1;busy=true;lgCongela(function(){busy=false;next(dir)});return}busy=true;R.classList.remove('fxsolo');var _f=R.querySelector('.lgflk');if(_f)_f.remove();"),
    ('#R .blk{', '#R.fxsolo .rc:not(.top){visibility:hidden}#R .blk{'),
    ("if(c.r==3){var _pz=e.querySelector('.plz');if(_pz)plzDraw(_pz,Math.random()*5,0)}", "if(c.r==3){var _pz=e.querySelector('.plz');if(_pz){plzDraw(_pz,Math.random()*5,0);_pz.style.visibility='hidden'}}"),
    ("pz=c.el.querySelector('.plz');if(!pz){fire(c,3);busy=false;return}", "pz=c.el.querySelector('.plz');if(!pz){fire(c,3);busy=false;return}pz.style.visibility='';"),
    ("R.classList.toggle('fxsolo',L>=3);", "R.classList.toggle('fxsolo',L>=3);if(L<3&&((deck[pos+1]&&deck[pos+1].r==4)||(pos==0&&deck.some(function(d){return d.r==4}))))lgParpa(c);"),
    ('function ulOff(){', "function lgParpa(c){[1300+Math.random()*500,3400+Math.random()*900].forEach(function(d,i){setTimeout(function(){if(deck[pos]!==c||busy)return;var ov=document.createElement(\'div\');ov.className=\'lgflk\';R.appendChild(ov);ov.animate([{opacity:0},{opacity:i?.32:.22,offset:.25},{opacity:.04,offset:.5},{opacity:i?.26:0,offset:.7},{opacity:0}],{duration:i?260:180,easing:\'linear\'}).onfinish=function(){ov.remove()}},d)})}function lgCongela(fin){var ov=document.createElement(\'div\');ov.className=\'lgfz\';R.appendChild(ov);if(window.MXHAP)MXHAP(\'tk\');ov.animate([{opacity:0},{opacity:.8,offset:.1},{opacity:.05,offset:.17},{opacity:.9,offset:.28},{opacity:.25,offset:.34},{opacity:.95,offset:.48},{opacity:.6,offset:.54},{opacity:1,offset:.7},{opacity:.86}],{duration:1100,easing:\'linear\',fill:\'forwards\'});setTimeout(fin,1150)}function lgBoca(c){if(c._lgb)return;var cd=c.el.querySelector(\'.cd\'),bk=c.el.querySelector(\'.bk\');c._cd0=(cd.style.transform||\'\').replace(\'none\',\'\').replace(/rotateY\\(180deg\\)/,\'\').trim();cd.style.transform=c._cd0+\' rotateY(180deg)\';if(bk&&!c._cl){c._cl=lgClay(bk.clientWidth,bk.clientHeight);if(c._cl)bk.appendChild(c._cl)}c._lgb=1}function lgApagon(){var ov=document.createElement('div');ov.className='lgflk';R.appendChild(ov);ov.animate([{opacity:0},{opacity:.8,offset:.08},{opacity:.05,offset:.14},{opacity:.9,offset:.24},{opacity:.25,offset:.3},{opacity:.95,offset:.42},{opacity:.55,offset:.47},{opacity:1,offset:.6},{opacity:.86}],{duration:1000,easing:'linear',fill:'forwards'});DK.animate([{translate:'0 0'},{translate:'-4px 0',offset:.1},{translate:'3px 1px',offset:.2},{translate:'0 0',offset:.3},{translate:'5px 0',offset:.4},{translate:'0 0'}],{duration:500,easing:'linear'});if(window.MXHAP)MXHAP('tk');setTimeout(function(){ov.remove()},1300)}function lgFalla(c){var ov=document.createElement('div');ov.className='lgflk';R.appendChild(ov);var t0=performance.now(),n=0;function off(){ov.remove()}function hit(){if(deck[pos]!==c||phase!='cards'){off();return}n++;var k=Math.min(1,(performance.now()-t0)/6000),a=.55+.4*k;ov.animate([{opacity:0},{opacity:a,offset:.12},{opacity:.08,offset:.3},{opacity:a*.9,offset:.5},{opacity:.2,offset:.7},{opacity:0}],{duration:240+Math.random()*160,easing:'linear'});var sh=(2+4*k)*(Math.random()<.5?-1:1);DK.animate([{translate:'0 0'},{translate:sh+'px 0',offset:.2},{translate:(-sh*.6)+'px 1px',offset:.45},{translate:'0 0'}],{duration:220,easing:'linear'});if(Math.random()<.35)setTimeout(function(){if(deck[pos]===c)ov.animate([{opacity:0},{opacity:a*.7,offset:.3},{opacity:0}],{duration:120,easing:'linear'})},300+Math.random()*200);setTimeout(hit,(1500-700*k)+Math.random()*900)}setTimeout(hit,650)}\n"+'function ulOff(){'),
    ('#R .blk{', '#R .lgflk,#R .lgfz{position:absolute;inset:0;background:#050404;opacity:0;pointer-events:none;z-index:60}#R .blk{'),
    ("phase='cards';meta.style.opacity=1;", "phase='cards';R.classList.add('fup');meta.style.opacity=1;"),
    ('#R .blk{', '#R:not(.fup) .rc[data-r="5"]::before,#R:not(.fup) .rc[data-r="6"]::before{opacity:0}#R .blk{'),
    ('#R .blk{', '#R .ulz{position:absolute;inset:-15%;width:130%;height:130%;filter:blur(30px) saturate(1.25);opacity:0;pointer-events:none;mix-blend-mode:screen;transition:opacity .4s}#R .mats canvas.ulsoft{filter:blur(9px) brightness(.42) saturate(.95)}@keyframes ulspin2{0%{transform:translateZ(0) scale(.55) rotateY(0)}55%{transform:translateZ(90px) scale(1.22) rotateY(540deg)}100%{transform:translateZ(0) scale(1) rotateY(720deg)}}.ulspin2 .cd{animation:ulspin2 1.7s cubic-bezier(.2,.9,.25,1)}#R .blk{'),
    # FA con el estilo de la UL (Luis 23/12 «Ok»): mismos efectos en oro, flores xóchitl atraídas al mantener, fondo dorado fuera de foco
    ('function ulzGo(){', 'function ulzGo(pal){'),
    ("var C=['#19d3c5','#0a7f86','#ff6f59','#ffd56b','#1a5f9c','#5ff2dc','#2B9C9A'];for(var i=0;i<9;i++)", "var C=pal||['#19d3c5','#0a7f86','#ff6f59','#ffd56b','#1a5f9c','#5ff2dc','#2B9C9A'];for(var i=0;i<9;i++)"),
    ("function ulzOff(){ULZ.on=false;if(ULZ.c)ULZ.c.style.opacity='0';if(M[5])M[5].classList.remove('ulsoft')}", "function ulzOff(){ULZ.on=false;if(ULZ.c)ULZ.c.style.opacity='0';[5,6].forEach(function(k){var m=M[k],cl=k==5?'ulsoft':'fasoft';if(!m||!m.classList.contains(cl))return;m.classList.remove('on');setTimeout(function(){m.classList.remove(cl)},900)})}"),
    ('function ulSuck(){', 'function ulSuck(fa){'),
    ('parts.push({sq:1,amb:1,x:x,y:y,vx:(o[0]-x)/n,vy:(o[1]-y)/n,s:3+Math.random()*5,', 'parts.push({sq:fa?0:1,fl:fa?1:0,amb:1,x:x,y:y,vx:(o[0]-x)/n,vy:(o[1]-y)/n,s:fa?5+Math.random()*6:3+Math.random()*5,'),
    ("if(!fa)ulzGo();hold.style.display='block';hold.innerHTML=ring1(0);var D=fa?1.9:2,", "ulzGo(fa?['#ffcf6b','#ff9a3c','#ff6f8f','#fff1c1','#7b3fa0','#ffb36b','#e8a33a']:null);hold.style.display='block';hold.innerHTML=ring1(0);var D=fa?2.3:2,"),
    ('var j=on?p:0,ka=fa?1:1.6;', 'var j=on?p:0,ka=1.6;'),
    ('if(!fa){ULZ.I=.15+p*p*1.2;ULZ.S=1+p*4;if(on&&Math.random()<.25+p*.9)ulSuck()}', 'ULZ.I=.15+p*p*1.2;ULZ.S=1+p*4;if(on&&Math.random()<.25+p*.9)ulSuck(fa);'),
    ("v.style.filter='brightness('+(1+p*(fa?.9:1.4))+')", "v.style.filter='brightness('+(1+p*1.4)+')"),
    ('{opacity:1,offset:fa?.16:.22},{opacity:0}],{duration:fa?1150:1450,', '{opacity:1,offset:.22},{opacity:0}],{duration:1450,'),
    ("if(!fa){if(Mt)Mt.classList.add('ulsoft');", "{if(Mt)Mt.classList.add(fa?'fasoft':'ulsoft');"),
    ("c.el.classList.add('top',fa?'ulspin':'ulspin2')},125);", "c.el.classList.add('top','ulspin2')},125);"),
    ("scale('+(fa?2.6:3.6)+')',opacity:0}],{duration:1000,easing:'ease-out'})},260);if(!fa){setTimeout(", "scale(3.6)',opacity:0}],{duration:1000,easing:'ease-out'})},260);{setTimeout("),
    ("scale('+(fa?3.2:4.2)+')',opacity:0}],{duration:1100,", "scale(4.2)',opacity:0}],{duration:1100,"),
    ("if(fa){flowers(70);burst(['#ffd56b','#fff1c1','#ffffff'],110,5)}", "if(fa){flowers(130);burst(['#ffd56b','#fff1c1','#ffffff'],170,5);setTimeout(function(){flowers(50);if(window.MXHAP)MXHAP('ul')},950)}"),
    ('#R .blk{', '#R .mats canvas.fasoft{filter:blur(8px) brightness(.5) saturate(1.05)}#R .blk{'),
  # Primer sobre sin cuenta (23/12): sobre centrado al tocar, reversos casi del tamaño de la carta y que nacen del ancho del sobre
  ('dx=tcx-(rc.left+rc.width/2)+5*W/375,dy=tcy-(rc.top+rc.height/2)',
   'q0=pk.offsetParent.getBoundingClientRect(),dx=tcx-(q0.left+pk.offsetLeft+pk.offsetWidth/2),dy=tcy-(q0.top+pk.offsetTop+pk.offsetHeight/2)'),
  ('s0=(262*.74*1.12*Math.min(kx,ky))/SW.offsetWidth*1.015,',
   's0=.94,'),
  # Computadora (Luis 24/12): la escena usa la ventana entera desde el inicio; el sobre viaja al centro mientras el menú se va, y la explosión se abre a lo ancho (KX = 1 en teléfono)
  ("var W=P.clientWidth,H=P.clientHeight,pk=P.querySelector('.stage .pk')", "var PB=P.getBoundingClientRect(),RW=document.getElementById('R').clientWidth,W=PB.width,H=PB.height,pk=P.querySelector('.stage .pk')"),
  ("var tw=262*Math.min(W/360,H/780),tcx=180/360*W,", "var tw=262*Math.min(RW/360,H/780),tcx=PB.left+W/2,"),
  ("setTimeout(enterOpen,window.P10?1250:860)}", "document.documentElement.classList.add('abre');try{if(parent.PCABRE)parent.PCABRE()}catch(_){}\n setTimeout(enterOpen,window.P10?1250:860)}"),
  ("kx=W/360,ky=H/780,s0=.94,dx=180*kx-W/2,", "ky=H/780,kx=Math.min(W/360,ky*1.4),s0=.94,dx=0,"),
  ("(pos<deck.length-1?'Toca o desliza hacia arriba · inclina el mazo':", "(document.documentElement.classList.contains('pcm')?(pos<deck.length-1?'Haz clic en la carta para seguir':'Haz clic para ver tu sobre'):pos<deck.length-1?'Toca o desliza hacia arriba · inclina el mazo':"),
  ("lay();drawMats();build();", "lay();if(document.documentElement.classList.contains('pcm'))setTimeout(drawMats,700);else drawMats();build();"),
  ("c.clearRect(0,0,CW,CH);if(!RDY)return;", "c.clearRect(0,0,CW,CH);if(!RDY)return;var KX=Math.max(1,Math.min(2.4,1+(CW/360-1.4)*.45)),KY=1+(KX-1)*.3,KS=1+(KX-1)*.35;"),
  ("PX.y,10,PX.x,PX.y,240)", "PX.y,10,PX.x,PX.y,240*KS)"),
  ("window.P10?520:260)", "(window.P10?520:260)*KX)"),
  ("createRadialGradient(PX.x,PX.y,0,PX.x,PX.y,200)", "createRadialGradient(PX.x,PX.y,0,PX.x,PX.y,200*KX)"),
  ("var q=pos(p,ep);var flip", "var q=pos(p,ep);q[0]=p.x+(q[0]-p.x)*KX;q[1]=p.y+(q[1]-p.y)*KY;var flip"),
  ("rr=p.s*p.v[m]", "rr=p.s*KS*p.v[m]"),
  ("var q=pos(p,ep*.85);var tw", "var q=pos(p,ep*.85);q[0]=p.x+(q[0]-p.x)*KX;q[1]=p.y+(q[1]-p.y)*KY;var tw"),
  ("N=window.P10?2500:1500;", "N=window.P10?2500:innerWidth>=1100?2200:1500;"),
  ("position:absolute;left:78%;top:64px;", "position:absolute;left:'+(SX*100)+'%;top:64px;"),
  ("sbp={x:W*.78,", "sbp={x:W*SX,"),
  ("gone=true;var W=R.clientWidth,ico", "gone=true;var W=R.clientWidth,SX=W>700?.5+130/W:.78,ico"),
  # Premio de insignia con N sobres (Luis 24/12, maqueta escena-n validada): el pack de 10 adaptado a N (-pN, 2 a 10)
  ("var P10=/-p10/.test(location.hash)", "var NP=+((location.hash.match(/-p([0-9]+)/)||[])[1]||0);if(/-p10/.test(location.hash))NP=10;window.NP=NP;var P10=NP>1;if(P10&&NP<10){window.P10L=window.P10L||Array(NP).fill(null);window.P10C=window.P10C||[[null,NP]]}"),
  ("for(var k=9;k>=0;k--){var e=document.createElement('div');e.className='p10g'", "var SP=NP>=8?29:NP>=5?36:46;for(var k=NP-1;k>=0;k--){var e=document.createElement('div');e.className='p10g'"),
  ("var a=k-4.5", "var a=k-(NP-1)/2"),
  ("e._f='translate('+(a*29)+'px,'+(-70+a*a*1.6)+'px) rotate('+(a*4.2)+'deg) scale('+s+')'", "e._f='translate('+(a*SP)+'px,'+(-70+a*a*1.6*(SP/29))+'px) rotate('+(a*4.2*(SP/29))+'deg) scale('+s+')'"),
  ("<span>Tu pack de 10</span>", "<span>'+(NP==10?'Tu pack de 10':'Tus '+NP+' sobres')+'</span>"),
  (">Pack de 10 sobres</div>", ">'+(NP==10?'Pack de 10 sobres':'Premio de tu insignia')+'</div>"),
  ("vis=Math.min(k,4),a=k-4.5", "vis=Math.min(k,4),a=k-(NP-1)/2"),
  ("[1,2,3,4].forEach(function(k){var im=new Image()", "[1,2,3,4].filter(function(k){return k<NP}).forEach(function(k){var im=new Image()"),
  ("'Toca para ver tu pack'", "(NP==10?'Toca para ver tu pack':'Toca para ver tus sobres')"),
  ("window.P10?'Pack de 10'", "window.P10?(NP==10?'Pack de 10':NP+' sobres')"),
  ("'Tu pack de 10':'Tu sobre'", "(NP==10?'Tu pack de 10':'Tus '+NP+' sobres'):'Tu sobre'"),
  ("'Mantén para abrir los 10'", "'Mantén para abrir los '+NP"),
  (">Abrir los 10<", ">Abrir los '+NP+'<"),
  # Sobres regalados (Luis 24/12): el regalo se cobra al abrir; la ✕ antes de abrir pide confirmar y avisa que el regalo no se abre
  ("send('stage:cartas');", "window.XBURST=1;send('stage:cartas');"),
  ("var x=e.target.closest&&e.target.closest('#R .top2 .x');if(!x||ok)return;", "var REG=/-rg/.test(location.hash),x=e.target.closest&&e.target.closest(REG?'#R .top2 .x,.p10t .x':'#R .top2 .x');if(!x||ok)return;"),
  ("<h4>¿Salir ahora?</h4><p>Tus cartas ya están guardadas en tu álbum. Puedes verlas cuando quieras.</p><button class=\"xc1\">Seguir viendo</button>", "'+(/-rg/.test(location.hash)&&!window.XBURST?'<h4>¿Salir sin abrir?</h4><p>Si sales ahora, tu regalo no se abre. Para recibirlo tendrás que volver a canjear el código o tocar la insignia.</p><button class=\"xc1\">Seguir abriendo</button>':'<h4>¿Salir ahora?</h4><p>Tus cartas ya están guardadas en tu álbum. Puedes verlas cuando quieras.</p><button class=\"xc1\">Seguir viendo</button>')+'"),
  # Entrada rápida (Luis 24/12): bienvenida.html carga la escena mientras el servidor sortea y le entrega aquí las cartas, antes de abrir
  ('Object.assign(F,window.VF||{});var CARDS=', 'Object.assign(F,window.VF||{});window.MXCARTAS=function(v){CARDS=v;if(phase=="intro")intro()};var CARDS='),
  ("SW.animate([{transform:T0+' translateY(34px) scale(.42)',opacity:0},{transform:T0+' translateY(-8px) scale(1.08)',opacity:1,offset:.5},{transform:T0+' scale(.97)',offset:.78},{transform:T0}]",
   "var a0=Math.min(.86,240*Math.min(INTRO.kx,INTRO.ky)/(SW.offsetWidth*INTRO.s0));SW.animate([{transform:T0+' translateY(10px) scale('+a0+')',opacity:0},{transform:T0+' scale('+(a0+.06)+')',opacity:1,offset:.16},{transform:T0+' translateY(-6px) scale(1.05)',offset:.56},{transform:T0+' scale(.985)',offset:.8},{transform:T0}]"),
  ],
  'album.html': [
    # sobres que quedan (Luis 24/12): la reserva aparte de los sobres regalados sin abrir (-rx), como el encabezado
    ("var RS=+((location.hash.match(/r(\\d)/)||[0,3])[1]);", "var RS=+((location.hash.match(/r(\\d)/)||[0,3])[1]),RX=+((location.hash.match(/-rx(\\d+)/)||[0,0])[1]);"),
    ("RS?(' Te quedan '+RS+(RS==1?' sobre':' sobres')):' Reserva vacía · el próximo en 01:12'", "(RS||RX)?(RS==1?' Te queda 1 sobre':RS?' Te quedan '+RS+' sobres':' Reserva vacía')+(RX?' · '+RX+(RX==1?' regalado':' regalados'):''):' Reserva vacía · el próximo en 01:12'"),
    ("qb.textContent=RS?'Abrir otro sobre':'Volver al inicio';qb.onclick=function(){send(RS?'again':'home')};", "qb.textContent=(RS||RX)?'Abrir otro sobre':'Volver al inicio';qb.onclick=function(){send((RS||RX)?'again':'home')};"),
    ("if(!RS){var PR=", "if(!RS&&!RX){var PR="),
    # Mercado (Luis 24/12): la carta ganada se coloca en el álbum con la animación normal y luego sale «Mi mercado de hoy»
    ("MKA?[({c7:", "MKA&&window.VP&&VP[(location.hash.match(/-mkc([a-z0-9]+)/)||[])[1]]?(function(i){return [{img:i,u:0,s:0,n:+VP[i].n,pos:5,rz:VP[i].rz}]})((location.hash.match(/-mkc([a-z0-9]+)/)||[])[1]):MKA?[({c7:"),
    ("var UO=GFM?[CD[0].u]:MKA?[2]", "var UO=GFM?[CD[0].u]:MKA?[CD[0].u]"),
                 # computadora (Luis 24/12): colocar las cartas usa el ancho de la pantalla (10 casillas por fila en pc-css.js); la carta en grande no pasa de media altura y las medidas se rehacen al cambiar el ancho
                 ("NS=28;", "PCA=(function(){try{return parent!==window&&parent.document.body.classList.contains('pc')}catch(e){return false}})(),NS=PCA?30:28;"),
                 ("var bw=W*.66,", "var bw=PCA?Math.min(W*.66,H*.46):W*.66,"),
                 ("(function loop(now){/*UNTOQUE*/", "if(PCA)window.addEventListener('resize',function(){var vp=LIVE.querySelector('.vp'),R=vp.getBoundingClientRect();if(!R.width)return;LIVE._g={vp:{w:R.width,h:R.height},pn:CD.map(function(c,i){var pe=LIVE.querySelector('.pgx'+i),a=pe.getBoundingClientRect(),b=LIVE.querySelector('.tg'+i).getBoundingClientRect();return {p:{x:a.left-R.left,y:a.top-R.top,w:a.width,h:a.height},t:{x:b.left-a.left,y:b.top-a.top+pe.scrollTop,w:b.width}}})}});\n(function loop(now){/*UNTOQUE*/"),
                 ("var CD=GFM?[", "var CD=GFM&&window.VP&&VP[GFM[1]]?[{img:GFM[1],u:0,s:0,n:+VP[GFM[1]].n,pos:5,rz:VP[GFM[1]].rz}]:GFM?["),
                 ("src=\"wrapped.html#inapp'", "src=\"r-wrapped.html#inapp'"),
                 ("' Reserva vacía · el próximo en 01:12'", "' Tu próximo sobre llega en 01:12'"),
                 ("' Reserva vacía · el próximo gratis en 01:12'", "' Tu próximo sobre llega en 01:12'"),
                 ("' El próximo gratis llega en 01:12'", "' Tu próximo sobre llega en 01:12'"),
                 ("'<span class=\"plk\">Abrir uno ya · 1 amatista</span>'", "'<span class=\"plk\">Consigue sobres en la Tienda ›</span>'"),
                 # regalo de código y Mercado: «Lo nuevo» mostraba Arte (universo 0) porque UO se calculaba antes de ubicar la carta real (Luis 22/12, XOCH-2026)
                 ("c.sec=SECS[c.u][c.s][0]});", "c.sec=SECS[c.u][c.s][0]});if(CD.length){var _u0=[];CD.forEach(function(c){if(_u0.indexOf(c.u)<0)_u0.push(c.u)});UO=_u0}"),
                 # casillas de la página del tema = cartas reales del tema (orden N.º); las que ya tienes muestran su foto (Luis 21/12)
                 ('<head>', '<head><script>function RSLOTS(c,i){var H=location.hash,ow={},nw=((H.match(/-nw([a-z0-9!~]*)/)||[0,""])[1]).split("~"),v=VP[c.img];'
                  '((H.match(/-ow([v0-9~]+)/)||[0,""])[1]).split("~").forEach(function(x){if(x&&nw.indexOf(x)<0)ow[x]=1});'
                  'var L=Object.keys(VP).filter(function(id){var x=VP[id];return x.u==v.u&&x.s==v.s&&x.r<6}).sort(function(a,b){return +VP[a].n-VP[b].n}),'
                  'p=L.indexOf(c.img),a=Math.max(0,Math.min(p-c.pos,L.length-NS)),o="";'
                  'L.slice(a,a+NS).forEach(function(id){var n=VP[id].n;if(id==c.img)o+=\'<div class="s e tg\'+i+\'">\'+n+"</div>";'
                  'else if(ow[id]||CD.some(function(x,j){return j<i&&x.img==id}))o+=\'<div class="s o"><img src="cartas/\'+id+\'.webp" alt=""></div>\';'
                  'else o+=\'<div class="s e">\'+n+"</div>"});return o}</script>'),
                 # con el Reto del día ya hecho, el botón ya no manda a Retos: vuelve al inicio (Luis 22/12)
                 ("qc.lastChild.textContent=' Gana ámbar en Retos o abre uno ya con 1 amatista';qb.textContent='Gana ámbar en Retos';qb.onclick=function(){send('retos')};",
                  "var RH=/-rh/.test(location.hash);qc.lastChild.textContent=RH?' Mañana hay un Reto del día nuevo, o consigue sobres en la Tienda':' Gana ámbar en Retos o consigue sobres en la Tienda';qb.textContent=RH?'Volver al inicio':'Gana ámbar en Retos';qb.onclick=function(){send(RH?'home':'retos')};"),
                 # mientras la carta vuela, la página baja hasta su casilla si queda abajo (Luis 22/12: «deberíamos ver cada vez dónde se posiciona»)
                 ("if(k==2*i&&pe.scrollTop)pe.scrollTop=0;", "if(k==2*i&&pe.scrollTop)pe.scrollTop=0;if(k==2*i+1&&f<=700){var ty=Math.max(0,G.t.y+G.t.w*88/63-(H-150));if(ty>0){var want=Math.round(ez(Math.min(1,f/550))*ty);if(Math.abs(pe.scrollTop-want)>1)pe.scrollTop=want}}"),
                 ("var U=D.U[c.u],r=rnd(31+i*7),o='';for(var k=0;k<NS;k++){", "var U=D.U[c.u],r=rnd(31+i*7),o='';if(window.VP&&VP[c.img]&&c.u!=TPA)o=RSLOTS(c,i);else for(var k=0;k<NS;k++){"),
                 ("((location.hash.match(/-dw[v0-9~]+/)||[''])[0])+'/*RSALDO*/", "((location.hash.match(/-dw[v0-9~]+/)||[''])[0])+" + UN + "+'/*RSALDO*/")],
  'wrapped.html': [
    # «Mi mercado de hoy» con la carta real ganada (nombre, rareza, universo y probabilidad del día)
    ("})[MKW0]||['c4','Jaguar','Legendaria','Naturaleza','0.03 %','el jaguar'];", "})[MKW0]||['c4','Jaguar','Legendaria','Naturaleza','0.03 %','el jaguar'];if(MKW0&&window.VP&&VP[MKW0]){var _v=VP[MKW0],_pr='';try{_pr=top.MKD&&top.MKD.prob||''}catch(e){}MKC0=[MKW0,_v.t,{C:'Común',R:'Rara',UR:'Ultra Rara',M:'Mística',L:'Legendaria',UL:'Ultra Legendaria',FA:'Full art'}[_v.rz]||'',_v.u,_pr,_v.t]}"),
    # computadora: la caja de «Donde más destaco» entraba vacía antes que su texto (Luis 24/12)
    ("E(q('.xsub .xl'),3500);", "if(q('.xsub'))E(q('.xsub'),3400);E(q('.xsub .xl'),3500);"),
    ('<head>', '<head><script>function WUN(){return decodeURIComponent((location.hash.match(/-un([A-Za-z0-9_.%]*)/)||[0,"jugador"])[1])}'
                    # probabilidad real de que salga UNA carta concreta en un sobre (hoja: cartas 1-3 C, carta 4 R80/UR20, carta 5 UR37 M36.5 L21 UL4.5)
                    'function WDT(){var L=["Arte","Deportes","Naturaleza","Internet y cultura pop","Sabores y hogar","Genio mexicano","Música","Patrimonio y cultura","Cine","Oficios","Televisión","Historia","Mitos y leyendas"],m=location.hash.match(/-dt([^-&/]*)/);'
                    'return m&&m[1]?m[1].split("~").map(function(x){var q=x.split("!").map(decodeURIComponent);return [L.indexOf(q[0]),q[1],q[0],"Top "+q[2]+" %"]}):[]}'
                    'function WPRF(){var n=[0,0,0,0,0,0];for(var k in VP)if(VP[k].r<6)n[VP[k].r]++;var e=[3,.8,.57,.365,.21,.045];'
                    'return e.map(function(x,i){var v=n[i]?x/n[i]*100:0;return (v>=1?v.toFixed(1):v.toFixed(2)).replace(".0",".0")+" %"})}</script>'),
                   ("var PR=['0.15 %','0.08 %','0.06 %','0.05 %','0.03 %','0.01 %']", "var PR=WPRF()"),
                   ('@ajolote_viajero', "@'+WUN()+'"),
                   ("'<div class=\"xsub\"><span class=\"xl\">Donde más destaco</span>'+[[6,'Pop y balada','Música','Top 3 %'],[2,'Mamíferos','Naturaleza','Top 8 %'],[4,'Platillos','Sabores y hogar','Top 15 %']].map(",
                    "(WDT().length?'<div class=\"xsub\"><span class=\"xl\">Donde más destaco</span>':'<div>')+WDT().map(")],
  'tienda-app.html': [
    # aún no hay Full art: se muestran las probabilidades reales (el 1 % de FA repartido entre UR/M/L, migr. 05)
    ('<span><b>37 %</b>Ultra Rara</span><span><b>36.5 %</b>Mística</span><span><b>21 %</b>Legendaria</span><span><b>4.5 %</b>Ultra Leg.</span><span><b>1 %</b>Full art</span>',
     '<span><b>37.4 %</b>Ultra Rara</span><span><b>36.9 %</b>Mística</span><span><b>21.2 %</b>Legendaria</span><span><b>4.5 %</b>Ultra Leg.</span>'),
    # el crédito gratis también llega con la misión 7 (Luis 22/12)
    ("<div class=\"hnt2\">Regalo del día 5 de tu calendario</div>", "<div class=\"hnt2\">'+(/-fm/.test(location.hash)?'Regalo de tu misión 7':'Regalo del día 5 de tu calendario')+'</div>"),
    # las nuevas aseguradas son solo para lo pagado con amatista (hoja sec. 3); con ámbar es regalo
    ("(o.t?'Al menos 4 de 5 · 1 por semana':'Al menos 4 de 5')", "(o.t?'Al menos 4 de 5 con amatista · 1 por semana':'Al menos 4 de 5 con amatista')"),
    # solo los universos que ya tienen cartas activas (orden de lib.js; lanzamiento 22/12: Naturaleza, Arte, Sabores y hogar, Patrimonio y cultura, Historia, Mitos y leyendas)
    ("var UNIV=[2,0,3,4,7,11,12];", "var UNIV=[2,0,4,7,11,12];"),
    # la estantería de sobres de universo también solo con los universos activos (salía Arte, Historia…)
    ("'<div class=\"ssec\">Sobres de universo<i>Ver los 7 ›</i></div><div class=\"shelf\">'+[2,0,3,4,7,11].map", "'<div class=\"ssec\">Sobres de universo</div><div class=\"shelf\">'+UNIV.map"),
    # sobres de tema: solo universos y temas que ya tienen cartas (salían Deportes, Cine… y «Portada» vacíos, como «Completo»)
    ("function temasPage(){var U=CIF.U;", "function temasPage(){var U=CIF.U.map(function(u){return [u[0],u[1].filter(function(t){return t[1]>0})]}).filter(function(u){return u[1].length});"),
    ("Los 7 universos · 5 cartas", "Los '+UNIV.length+' universos · 5 cartas"),
    # pack de 10: los 6 universos activos caben todos; sin «Ver los 7 universos»
    ("PL.filter(function(k,i){return i<6||COMP[k]})", "PL.filter(function(k,i){return i<7||COMP[k]})"),
    ("'<div class=\"cr x13\" style=\"justify-content", "'<div class=\"cr x13\" style=\"'+(PL.length<8?'display:none;':'')+'justify-content"),
    # pagos aún no conectados (amatista y Socio): no se simula ningún cobro
    ("function buyAma(n,tot,price,first,lvl){", "function buyAma(n,tot,price,first,lvl){toast('Los pagos llegan muy pronto · aún no se cobra nada');return;"),
    ("function confirmAma(art,q,unit,price,btn,onOk,label,retry){", "function confirmAma(art,q,unit,price,btn,onOk,label,retry){toast('Los pagos con amatista llegan muy pronto');return;"),
    ("var g=app.querySelector('.gold');if(g)g.onclick=function(){", "var g=app.querySelector('.gold');if(g)g.onclick=function(){toast('Socio llega muy pronto · aún no se cobra nada');return;"),
  ],
  'amigos-app.html': [
    # Amigos real (hoja: Invitar, Confiar; Luis 22/12): lista, solicitudes, enlace y regalos secretos del servidor (amigos_estado)
    ('<script src="bo-real.js"></script>', '<script src="bo-real.js"></script><script src="amigos-real.js"></script>'),
    ("var AG={i:0,o:[],p:[],f:['Ana','Diego'],r:1,c:[]};", "var AG={i:0,o:[],p:[],f:[],r:0,c:[]};"),
    ("function us(n){if(n=='Rocío')return '@rocio.pv';return '@'+n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')+['.mx','_tcg','.flores','xochi','.qro'][hs(n)%5]}", "function us(n){return '@'+n}"),
    ("var p=pctOf(n);return", "var p=(AG.k&&AG.k[n])||0;return"),
    ("col(n))+'\">'+n[0]+'</div>'", "col(n))+'\">'+n.charAt(0).toUpperCase()+'</div>'"),
    ("<div class=\"ag-pc\">'+nf(p/100*2552)+'<small>cartas</small>", "<div class=\"ag-pc\">'+nf(p)+'<small>'+(p==1?'carta':'cartas')+'</small>"),
    ('<div class="ag-av" style="background:#B07A1E;width:32px;height:32px;font-size:13px">R</div><div class="ag-nm"><b>@rocio.pv</b>quiere ser tu amiga</div>',
     '<div class="ag-av" style="background:#B07A1E;width:32px;height:32px;font-size:13px">\'+String(AG.ru||\'?\').charAt(0).toUpperCase()+\'</div><div class="ag-nm"><b>@\'+AG.ru+\'</b>te mandó una solicitud de amistad</div>'),
    ("y.onclick=function(){AG.r=0;AG.f.push('Rocío');save();render();toast('Ahora @rocio.pv es tu amiga')};", "y.onclick=function(){send('am:ac:'+AG.ru)};"),
    ("n.onclick=function(){AG.r=0;save();render()};", "n.onclick=function(){send('am:no:'+AG.ru)};"),
    ("toast('Buscar por @usuario: simulado en la demo')", "AGADD(sheet,send,toast)"),
    ("b.textContent='Enviado';b.classList.add('ag-dn');toast('Le recordamos a '+b.dataset.n+' que abra su sobre')", "toast('Mándale otra vez tu enlace desde «Invitar a un amigo»')"),
    ('<div class="ag-lnk">mexiclopedia.mx/i/<span>@ajolote_viajero</span></div>', '<div class="ag-lnk">\'+AGLINK(AG.inv).replace(/^https?:\\/\\//,\'\')+\'</div>'),
    ('<p class="ag-sm">En la demo, al compartir se simula que un amigo crea su cuenta con tu enlace.</p>', '<p class="ag-sm">Cuando tu amigo abra su primer sobre, tú ganas un regalo secreto.</p>'),
    ("s.querySelectorAll('.ag-shr div').forEach(function(b){b.onclick=function(){var nm=POOL", "s.querySelectorAll('.ag-shr div').forEach(function(b){b.onclick=function(){AGSHARE(b.textContent,AG.inv,toast);s.cls()};b.onclick0=function(){var nm=POOL"),
    ("app.querySelectorAll('.ag-pk').forEach(function(b){b.onclick=function(){var nm=b.dataset.n;", "app.querySelectorAll('.ag-pk').forEach(function(b){b.onclick=function(){var nm=b.dataset.n;send('am:esc:'+(AG.gs||{})[nm]);"),
    ("var UNI=[['Arte','#3FA7C9'],['Deportes','#C2462E'],['Naturaleza','#5E7D4C'],", "var UNI=[['Naturaleza','#5E7D4C'],['Sabores y hogar','#E07B22'],['Patrimonio y cultura','#C98A72'],['Historia','#8C5A2B'],['Arte','#3FA7C9'],['Mitos y leyendas','#8E2340']],UNI0=[['Arte','#3FA7C9'],['Deportes','#C2462E'],['Naturaleza','#5E7D4C'],"),
    ("setTimeout(function(){send('buy:u'+sel)},300)", "setTimeout(function(){send('buy:fu'+['Arte','Deportes','Naturaleza','Internet y cultura pop','Sabores y hogar','Genio mexicano','Música','Patrimonio y cultura','Cine','Oficios','Televisión','Historia','Mitos y leyendas'].indexOf(UNI[sel][0]))},300)"),
    ("send('cd:pend:u'+sel);toast('Sobre de '+UNI[sel][0]+' guardado en «Por abrir»')", "toast('Tu sobre de universo te espera en la Tienda')"),
    ("P.textContent='10 sobres sorpresa para abrir de un jalón.';B.innerHTML='<button class=\"ag-btn\" id=\"pzO\">Abrir los 10</button>", "P.textContent='Ya están en tu reserva, listos para abrir.';B.innerHTML='<button class=\"ag-btn\" id=\"pzO\">Ir a mis sobres</button>"),
    ("send('buy:pkSx10')", "send('home')"),
    ("send('cd:pend:pSx10');toast('Pack de 10 guardado en «Por abrir»')", "toast('Tus 10 sobres ya están en tu reserva')"),
  ],
  'retos-app.html': [
    # Computadora (Luis 24/12): Retos ocupa toda la ventana; el contenido va al centro y se escala por el alto, no por el ancho
    ("function fit(){var s=innerWidth/390;", "function S390(){try{if(parent!==window&&parent.document.body.classList.contains('pc'))return Math.max(.8,Math.min(1.23,innerHeight/745))}catch(e){}return innerWidth/390}function fit(){var s=S390();document.documentElement.style.setProperty('--sc',s);"),
    ("function sc(){return innerWidth/390}", "function sc(){return S390()}"),
    ("function fly(from,to,done){if(!from||!to){done&&done();return}var s=innerWidth/390,", "function fly(from,to,done){if(!from||!to){done&&done();return}var s=S390(),"),
    # Computadora (Luis 24/12): la foto ocupa todo el alto de su columna; si la pregunta es larga se achica la letra, no la foto
    ('if(!pb||!ti||!qb.getBoundingClientRect().height)return;', 'if(!pb||!ti||!qb.getBoundingClientRect().height)return;if(document.documentElement.classList.contains("pc")){pb.style.removeProperty("height");qb.style.removeProperty("top");var tq=qb.querySelector(".q"),fs=46;if(tq&&document.documentElement.classList.contains("rplay")&&tq._w!=innerWidth+"x"+innerHeight){tq._w=innerWidth+"x"+innerHeight;tq.style.removeProperty("font-size");while(fs>20&&qb.offsetTop+qb.offsetHeight+18>ti.offsetTop){fs-=2;tq.style.setProperty("font-size",fs+"px","important")}}return}'),
    # Fotos de Wikimedia Commons para preguntas sin carta (Luis 23/12): crédito del autor y licencia sobre la foto
    ("background-size:cover;background-repeat:no-repeat\"></div></div>'}", "background-size:cover;background-repeat:no-repeat\"></div>'+(window.QCRED&&QCRED[im.bg]?'<div style=\"position:absolute;right:12px;bottom:9px;max-width:78%;font:500 9px/1.25 system-ui,sans-serif;color:#fff;opacity:.85;text-shadow:0 1px 3px rgba(0,0,0,.8);text-align:right\">Foto: '+QCRED[im.bg]+'</div>':'')+'</div>'}"),
    # «Confían en ti» en pantallas bajas (iPhone con barras de Safari): la tarjeta tapaba «JUGAR POR LOS DOS» (Luis 22/12)
    ('var ug=ph.querySelector(".ug");', 'var rc=ph.querySelector(".rcE"),ta=ph.querySelector(".tmA");if(rc&&cb){var cv=ph.querySelector(".cv");[rc,cv].forEach(function(e){if(e){e.style.translate="";e.style.scale=""}});var lim=Math.min(cb.getBoundingClientRect().top,ta?ta.getBoundingClientRect().top:1e4),rr=rc.getBoundingClientRect(),d3=rr.bottom+10-lim;if(d3>0){var u3=Math.min(d3,Math.max(0,rr.top-(cv?cv.getBoundingClientRect().top+40:130))),q3=d3-u3,s3=Math.max(.72,(rr.height-q3)/rr.height);rc.style.transformOrigin="50% 0";rc.style.translate="0 "+(-u3)+"px";rc.style.scale=String(s3);if(cv){cv.style.transformOrigin="50% 0";cv.style.translate="0 "+(-u3*.5)+"px";cv.style.scale=String(Math.max(.6,1-u3/300))}}}var ug=ph.querySelector(".ug");'),
    ('<script src="bo-real.js"></script>', '<script src="bo-real.js"></script><script src="fotos-pos.js"></script>'),
    ('<script src="bo-real.js"></script>', '<script src="bo-real.js"></script><script src="retos-real.js"></script>'),
    # Tocar la carta de al lado: el puntero solo se captura al arrastrar (si se captura al pulsar, el clic se pierde)
    ("dx=0;DRAG=false;try{c.setPointerCapture(e.pointerId)}catch(_){}});", "dx=0;DRAG=false});"),
    ("if(Math.abs(dx)>8)DRAG=true;if(DRAG)set(dx)", "if(!DRAG&&Math.abs(dx)>8){DRAG=true;try{c.setPointerCapture(e.pointerId)}catch(_){}}if(DRAG)set(dx)"),
    # Mitos y leyendas aún no tiene 5 preguntas (el servidor responde «sin_preguntas»): no se ofrece al confiar en un amigo
    ("function amU(){render(SCR.amU,'amU');app.querySelectorAll('.ut').forEach(function(t){", "function amU(){render(SCR.amU,'amU');app.querySelectorAll('.ut').forEach(function(t){if(/^Mitos/.test(t.textContent.trim())){t.remove();return}"),
    # Computadora: los textos se cruzan con fundido (no salen de la pantalla como en el teléfono)
    ("var tx=xx*PW/D;txt.forEach(function(t){t.style.translate=tx+'px 0'});", "var pc=document.documentElement.classList.contains('pc');if(pc)PW=130;var tx=xx*PW/D;txt.forEach(function(t){t.style.translate=tx+'px 0';if(pc)t.style.opacity=Math.max(0,1-1.7*p)});if(pc&&ok){mk();nx.forEach(function(t){t.style.opacity=Math.max(0,1.7*p-.7)})}"),
    # Confiar (Amigos, hoja): amigos reales, confianza en el servidor, enlace real, confianza recibida y su ámbar
    ("function sent(){", "function sent(){if(FN!='tu amigo')send('am:conf:'+FN+':'+UA);else send('am:link');"),
    ("/*RETADO*/var f=FN,u=UA;setTimeout(function(){notify(f,u)},3500)}", "}"),
    ("if(V=='amL'){if(c('.shr span')){toast(c('.shr span').textContent=='Copiar enlace'?'Enlace copiado':'Se abriría '+c('.shr span').textContent);FN='tu amigo';setTimeout(function(){T('sheetout');amS('tu amigo')},900);return}",
     "if(V=='amL'){if(c('.shr span')){var _sl=c('.shr span').textContent;if(window.__rcl)return;window.__rcl=1;RCL(UA,_sl,function(ok,msg){window.__rcl=0;if(msg)toast(msg);if(!ok)return;FN='tu amigo';setTimeout(function(){T('sheetout');amS('tu amigo')},700)});return}"),
    ("if(V=='amU'){var u=c('.ut');if(u){", "if(V=='amU'){var u=c('.ut');if(u&&false/*desde 23/12 todas las preguntas tienen foto*/){toast('Todavía no hay preguntas con foto de '+u.textContent.trim());return}if(u){"),
    ("if(/-fr/.test(H)){render(SCR.amR,'fr');var _cl=app.querySelector('.tmA b');}", "if(/-fr/.test(H)){render(SCR.amR,'fr');var _cl=app.querySelector('.tmA b');if(window.RCFR)RCFR(app);}"),
    ("'Perderás esta confianza de @luis y no ganarán ámbar.'", "'Perderás esta confianza de @'+(window.RCU||'tu amigo')+' y no ganarán ámbar.'"),
    ("'@luis confía en lo que sabes de '", "'@'+decodeURIComponent((location.hash.match(/-un([^-&]*)/)||[0,'jugador'])[1])+' confía en lo que sabes de '"),
    ("if(n>=3)earn([5,8,10][n-3])}", "if(n>=3){var _t=window.RCAMB!=null?RCAMB:[5,8,10][n-3];var _cp=document.querySelector('.caps'),_bb=_cp&&_cp.querySelectorAll('b')[1];if(_t&&window.rwShow&&_bb){setTimeout(function(){window.rwShow({ama:false,n:_t,a:AM,sub:'En equipo',tgt:_bb,done:function(){earn(_t);_bb.textContent=AM}})},1600)}else earn(_t)}if(window.RCFIN)RCFIN();var _s=r.querySelector('small');if(_s)_s.textContent='EN EQUIPO CON @'+String(window.RCU||'tu amigo').toUpperCase()+' · '+String(AMI[0]&&AMI[0].u||'Naturaleza').toUpperCase()}"),
    ("if(V=='amR2'){if(c('.cbt')){if(AG>=3){toast('Ya confiaste en 3 amigos hoy');return}FN='Ana';", "if(V=='amR2'){if(c('.cbt')){if(AG>=3){toast('Ya confiaste en 3 amigos hoy');return}FN=window.RCU||FN;"),
    ("var nm=name.charAt(0).toUpperCase()+name.slice(1);", "var nm=name=='tu amigo'?'Tu amigo':'@'+name;"),
    ("s.textContent='CONFIASTE EN '+name.toUpperCase()", "s.textContent='CONFIASTE EN '+(name=='tu amigo'?'TU AMIGO':'@'+name.toUpperCase())"),
    ("mexiclopedia.mx/r/k7Q2", "Tu enlace personal · vale 24 h"),
    ("nm+' tiene 48 h'", "nm+' tiene 24 h'"),
    # un mismo amigo, una vez cada 24 h (Luis 22/12): el amigo en quien ya confiaste sale marcado y no se puede elegir
    ("if(V=='amF'){var f=c('.fr');if(f){FN=f.querySelector('b').textContent;", "if(V=='amF'){var f=c('.fr');if(f&&_yc(f.querySelector('b').textContent)){toast('Ya confiaste en @'+f.querySelector('b').textContent+'. Podrás otra vez en 24 h');return}if(f){FN=f.querySelector('b').textContent;"),
    ("if(c('.cbt')){T('push');amS(FN);return}", "if(c('.cbt')){if(_yc(FN)){toast('Elige un amigo en quien no hayas confiado en las últimas 24 h');return}T('push');amS(FN);return}"),
    ("function amF(){", "function _yc(n){try{var a=JSON.parse(window.__AGS||'null');return !!(a&&a.c&&a.c.indexOf(n)>=0)}catch(e){return false}}function amF(){"),
    ("'CON @LUIS · '+(QI+1)+' DE 5'", "'CON @'+String(window.RCU||'tu amigo').toUpperCase()+' · '+(QI+1)+' DE 5'"),
    ('var f=["Ana","Diego"];try{var a=JSON.parse(window.__AGS||"null");if(a&&a.f&&a.f.length)f=a.f}catch(e){}return f', 'var f=[];try{var a=JSON.parse(window.__AGS||"null");if(a)f=a.fc||a.f||[]}catch(e){}return f'),
    # con un solo amigo: «Buscar entre tus 1 amigo» → «Busca a tu amigo»
    ('s.textContent="Buscar entre tus "+L.length+(L.length==1?" amigo":" amigos")', 's.textContent=L.length==1?"Busca a tu amigo":L.length?"Buscar entre tus "+L.length+" amigos":"Aún no tienes amigos en tu lista"'),
    ('r.querySelector("small").textContent="Jugó hoy"', 'r.querySelector("small").textContent="@"+n+((function(){try{var a=JSON.parse(window.__AGS||"null");return a&&a.c&&a.c.indexOf(n)>=0}catch(e){}})()?" · ya confiaste hoy":"");if(/ya confiaste/.test(r.querySelector("small").textContent))r.style.opacity=".45"'),
    # el reloj de la pantalla sigue al del servidor (cuenta desde que el servidor dio la pregunta, también al volver a media pregunta)
    ("render(h,'q');T0=performance.now()+600;", "render(h,'q');T0=q._rest!=null?q._t-(15-q._rest)*1000:performance.now()+600;"),
    ("function startQ(mode,i){MODE=mode;", "function startQ(mode,i){if(mode=='dia'&&window.RTQ&&!(DIA[i]&&DIA[i]._ok)){RTQ(DIA,i,function(){startQ(mode,i)});return}if(mode=='ami'&&window.RCQ&&!(AMI[i]&&AMI[i]._ok)){RCQ(AMI,i,function(){startQ(mode,i)});return}MODE=mode;"),
    ("function answer(ch){window.__rtFresh=1;stopT();", "function answer(ch){stopT();if(MODE=='dia'&&window.RTA&&!DIA[QI]._r){RTA(DIA,QI,ch,function(c){answer(c)});return}if(MODE=='ami'&&window.RCA&&!AMI[QI]._r){RCA(AMI,QI,ch,function(c){answer(c)});return}window.__rtFresh=1;"),
    ("function quitGo(){stopT();", "function quitGo(){stopT();if(MODE=='dia'&&window.RTX)RTX();if(MODE=='ami'&&window.RCX)RCX();"),
    ("<div class=\"dato\" style=\"border-color:'+a[0]+'\"><small>DATO</small>'+q.dato+'</div>", "'+(q.dato?'<div class=\"dato\" style=\"border-color:'+a[0]+'\"><small>DATO</small>'+q.dato+'</div>':'')+'"),
    # ámbar por pregunta según la hoja (2·2·3·3·4·5·6·7·8) y racha real de los 6 días anteriores (-wk: 0 sin jugar, 1 jugado, 2 perfecto)
    ("var WK=[['M',2],['J',0],['V',0],['S',2],['D',1],['L',2]];", "var WK=[['M',2],['J',0],['V',0],['S',2],['D',1],['L',2]];(function(){var w=(location.hash.match(/-wk([012]{6})/)||[])[1]||'000000';WK.forEach(function(x,k){x[1]=+w.charAt(k)})})();DIA.forEach(function(q,k){q.v=[2,2,3,3,4,5,6,7,8][k]});"),
  ],
  'como-app.html': [
    # Luis 24/12: los premios por completar tema/universo/álbum los reemplazan las insignias
    ("Completa un <b>tema</b> y ganas un sobre de ese universo. Completa un <b>universo</b> y ganas un pack de 10 sobres. Completa el <b>álbum</b> y ganas la carta secreta y tu nombre en el Salón de la fama.", "Cuando completas un tema o un universo ganas una <b>insignia</b>, y cada insignia trae su premio. Las encuentras en el Menú, en Insignias."),
    # ya no hay sorteo: al cierre, lo que no llega al 100 % pasa a mañana (regla actual del Mercado)
    ("Al 100 % es tuya; si no, tu parte es tu probabilidad en el sorteo de las 19:00.", "Al llegar al 100 % es tuya. Si no llegas, a las 19:00 tu avance se guarda y pasa a mañana."),
    (" Los sobres gratis suman hasta 30 M al día.", ""),
    # catálogo real (lo escribe el shell en localStorage mxst: tot cartas activas, nu universos con cartas)
    ("México en <b>2,552 cartas</b> y <b>7 universos</b>,", "México en <b>más de mil cartas</b> y <b>'+MXN('nu')+(MXN('nu')=='1'?' universo':' universos')+'</b>,"),
    ('<head>', '<head><script>function MXN(k){try{return String(JSON.parse(localStorage.getItem("mxst"))[k]||0).replace(/\\B(?=(\\d{3})+(?!\\d))/g,",")}catch(e){return "0"}}</script>'),
  ],
  'perfil-app.html': [
    # Insignias (Luis 24/12): en Mi perfil, una fila con las últimas insignias ganadas que abre la página
    ("'<div class=\"pf-sbh\"><span class=\"pf-lbl\">'+(me?'Mi vitrina':'Su vitrina')", "(me?INSROW():'')+'<div class=\"pf-sbh\"><span class=\"pf-lbl\">'+(me?'Mi vitrina':'Su vitrina')"),
    ("app.querySelectorAll('.pf-st div').forEach(", "var _ir=document.getElementById('insr');if(_ir)_ir.onclick=function(){send('insignias')};app.querySelectorAll('.pf-st div').forEach("),
    ('</head>', '<script src="motor/insignias.js"></script><script>function INSROW(){var D=window.INSDEF,S=null;try{S=parent.INSD}catch(e){}if(!D)return "";'
                'var g=((S&&S.ganadas)||[]).slice(0,5),p=((S&&S.ganadas)||[]).filter(function(x){return !x.cobrada}).length;'
                'return \'<div class="pf-insw"><div class="pf-sbh"><span class="pf-lbl">Mis insignias</span><span id="insr" style="cursor:pointer">\'+(p?\'<b style="color:#E8C272">\'+p+\' por recoger</b> ›\':\'Ver todas ›\')+\'</span></div>\'+'
                '(g.length?\'<div class="pf-ins" onclick="parent.postMessage(\\\'insignias\\\',\\\'*\\\')">\'+g.map(function(x){var l=D.look(x.k,x.nivel);return \'<div title="\'+D.nombre(x.k,x.nivel)+\'">\'+D.md(l[0],l[1],l[2],18)+\'</div>\'}).join("")+\'</div>\':\'<div class="pf-ins0">Abre sobres, juega Retos e invita amigos para ganar tus primeras insignias.</div>\')+\'</div>\'}</script>'
                '<style>.pf-ins{display:flex;gap:10px;margin-top:10px;cursor:pointer}.pf-ins .md{width:46px;height:46px;border-radius:50%;padding:3px;background:var(--t) center/cover;box-sizing:border-box}.pf-ins .md .c{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,var(--k1),var(--k2) 70%),#1d1917}.pf-ins0{font:500 12.5px Rubik;color:#a39a93;margin-top:8px}</style></head>'),
    ('<head>', '<head><script>function PUN(){return decodeURIComponent((location.hash.match(/-un([A-Za-z0-9_.%]*)/)||[0,"jugador"])[1])}'
               'function PDS(){return decodeURIComponent((location.hash.match(/-ds([A-Za-z0-9_.%]*)/)||[0,""])[1])}</script>'),
    # vitrina y selector con TUS cartas reales (de la más rara a la más común); la vitrina se guarda en el servidor
    ("var CN={c0:'Mapache',c6:'Discada norteña',c1:'Oso negro',c2:'Monstruo de Gila','d-leydy':'Leydy Pech','d-villa':'Villa y Zapata',c7:'Juan Gabriel',c3:'Coyote',c4:'Jaguar','d-frida':'Frida',c5:'Ajolote','d-fua':'El «fua»',c8:'El gigante de Xochimilco','e-dm':'Xólotl'};\nvar ORD=['d-fua','c5','c4','d-frida','c8','e-dm','c7','c3','d-villa','d-leydy','c2','c1','c6','c0'];\nvar VIT=hv('v','d-fua~c4~c5').replace(/!/g,'-').split('~').filter(function(x){return CN[x]});while(VIT.length<3)VIT.push(['d-fua','c4','c5'].filter(function(x){return VIT.indexOf(x)<0})[0]);",
     "var CN={},ORD=CIF.uniq(CIF.ids()).filter(function(i){return window.VP&&VP[i]}).sort(function(a,b){return VP[b].r-VP[a].r||(+VP[a].n)-(+VP[b].n)});ORD.forEach(function(i){CN[i]=VP[i].t});\nvar VIT=hv('v','').replace(/!/g,'-').split('~').filter(function(x){return CN[x]});ORD.forEach(function(i){if(VIT.length<3&&VIT.indexOf(i)<0)VIT.push(i)});"),
    ("(me?'@ajolote_viajero':f[0])", "(me?'@'+PUN():f[0])"),
    # Editar perfil: elegir tu @usuario (se guarda en el servidor: cambiar_usuario)
    ("var e=document.getElementById('ed');if(e)e.onclick=function(){sheet('<h4>Editar perfil</h4><p>En la versión final: cambiar tu foto y tu @usuario. Correo, contraseña y pagos están en Ajustes.</p><button class=\"pf-btn\" id=\"cv2\">Cambiar mi vitrina</button>').querySelector('#cv2').onclick=function(){this.closest('.pf-sh').cls();setTimeout(edit,350)}};",
     "var e=document.getElementById('ed');if(e)e.onclick=function(){var s=sheet('<h4>Editar perfil</h4><p>Tu @usuario se ve en tu perfil y en el Ranking: de 3 a 20 letras, números, punto o guion bajo.</p><div class=\"pf-un\"><b>@</b><input id=\"unin\" maxlength=\"20\" autocapitalize=\"none\" autocomplete=\"off\" spellcheck=\"false\" value=\"'+PUN()+'\"></div><button class=\"pf-btn\" id=\"svu\">Guardar @usuario</button><button class=\"pf-btn pf-sec\" id=\"cv2\">Cambiar mi vitrina</button>');"
     "s.querySelector('#cv2').onclick=function(){s.cls();setTimeout(edit,350)};s.querySelector('#svu').onclick=function(){var v=s.querySelector('#unin').value.trim().replace(/^@/,'').toLowerCase();if(!/^[a-z0-9_.]{3,20}$/.test(v)){toast('Usa de 3 a 20 letras, números, punto o guion bajo');return}send('pf:un:'+v);s.cls()}};"),
    ('</head>', '<style>.pf-un{display:flex;align-items:center;gap:6px;margin-top:12px;padding:0 14px;border-radius:14px;background:rgba(0,0,0,.06);border:1.5px solid rgba(0,0,0,.12)}.pf-un b{font:800 18px Rubik;opacity:.6}.pf-un input{flex:1;border:0;background:none;font:700 17px Rubik;padding:13px 0;outline:none;color:inherit;min-width:0}.pf-btn.pf-sec{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.2);margin-top:10px}</style></head>'),
    ("<small>Coleccionista desde '+(me?'diciembre':f[4])+' 2026</small>", "<small>Coleccionista desde '+(me?PDS():f[4]+(PJ?'':' 2026'))+'</small>"),
    ("pct=(n/2552*100)", "pct=(n/CIF.TOT*100)"),
    ("stat(nf(n),'de '+nf(2552)+' cartas'", "stat(nf(n),'cartas'"),
    ("'Ver los 7 ›'", "'Ver todos ›'"),
    # perfil de un amigo con datos reales (perfil_amigo, migr. 23; el shell manda -f<usuario>-pj<json>)
    ("function hs(t){", "var PJ=(function(){try{return JSON.parse(decodeURIComponent((location.hash.match(/-pj([^-&]*)/)||[0,''])[1]))}catch(e){return null}})();if(PJ&&PJ.conf)RT=true;"
     "function PFR(n){if(!PJ)return fr(n);var d=new Date(PJ.creado),ms=isNaN(d)?'':d.toLocaleDateString('es-MX',{month:'long',year:'numeric',timeZone:'America/Mexico_City'}).replace(' de ',' ');"
     "return ['@'+PJ.u,COL[hs(PJ.u)%COL.length],(PJ.vit||[]).filter(function(x){return window.VP&&VP[x]}),PJ.n,ms]}function hs(t){"),
    ("f=me?null:fr(FN)", "f=me?null:PFR(FN)"),
    ("var uu=me?U:U.map(function(u){return [u[0],u[1],Math.max(3,Math.min(80,Math.round(u[2]*n/N+hs(FN+u[0])%9-4)))]});",
     "var uu=me?U:U.map(function(u){var x=PJ&&(PJ.uni||[]).filter(function(z){return z.u==u[0]})[0];return [u[0],u[1],x?x.pct:0]});"),
    ("stat('#'+nf(CIF.rank(n)),'ranking','ranking')", "stat('#'+nf(me||!PJ?CIF.rank(n):PJ.pos),'ranking','ranking')"),
    ("stat(me?G:3+hs(FN)%14,'amigos',me?'amigos':'')", "stat(me?G:(PJ?PJ.amigos:0),'amigos',me?'amigos':'')"),
    ("vit.map(card).join('')", "(vit.length?vit.map(card).join(''):'<small style=\"opacity:.6\">Aún no elige su vitrina</small>')"),
  ],
  'ranking-app.html': [
    # Luis 24/12: fuera del álbum, nunca el número exacto de cartas del juego
    ("</b> de '+nf(TOT)+' cartas</span>", "</b> cartas</span>"),
    ('<head>', '<head><script>function RKD(){try{return parent.RKL||null}catch(e){return null}}</script>'),
    # lugar, vecinos y los 3 primeros reales (ranking_lista en el servidor)
    ("var TOT=2552,POP=38600;", "var RK=RKD()||{pos:1,pop:1,cartas:N,vecinos:[],top:[],siguiente:null},TOT=CIF.TOT,POP=RK.pop;"),
    ("var R=rankOf(N),PR=rankOf(PN),TP=topOf(N);", "var R=RK.pos,PR=Math.max(R,+hv('pr',R)),TP=Math.max(1,Math.ceil(R/Math.max(1,POP)*100));"),
    ("var NB=[[R-2,nm(0),N+2],[R-1,nm(1),N+1],[R,'@ajolote_viajero',N,1],[R+1,nm(2),Math.max(0,N)],[R+2,nm(3),Math.max(0,N-1)]];",
     "var NB=RK.vecinos.map(function(v){return [v.pos,'@'+v.u,v.n,v.me?1:0]});"),
    ("var TOP=[['@coleccionista_mx',5702],['@lalo.tcg',5688],['@marifer_album',5655]];", "var TOP=RK.top.map(function(t){return ['@'+t.u,t.n]});"),
    ("+'<div class=\"next\">'+av(nm(1),1)+'<span>Te falta <b>1 carta</b> para pasar a '+nm(1)+'</span><span class=\"go\" id=\"goSob\">Abrir sobre</span></div>'",
     "+(RK.siguiente?'<div class=\"next\">'+av('@'+RK.siguiente.u,1)+'<span>Te falta <b>'+RK.siguiente.falta+(RK.siguiente.falta==1?' carta':' cartas')+'</b> para pasar a @'+RK.siguiente.u+'</span><span class=\"go\" id=\"goSob\">Abrir sobre</span></div>':'')"),
    (">Los 3 primeros</div>", ">'+(TOP.length<3?'Los primeros':'Los 3 primeros')+'</div>"),
    ("document.getElementById('goSob').onclick=function(){send('home')};", "var gs=document.getElementById('goSob');if(gs)gs.onclick=function(){send('home')};"),
  ],
  'ajustes-app.html': [
    ('<head>', '<head><script>function AJH(k){return decodeURIComponent((location.hash.match(new RegExp("-"+k+"([A-Za-z0-9_.%]*)"))||[0,""])[1])}</script>'),
    # cuenta real: @usuario y correo; se entra con enlace al correo (sin contraseña)
    ("<div><b>@ajolote_viajero</b><small>tu@correo.mx</small></div>", "<div><b>@'+AJH('un')+'</b><small>'+AJH('em')+'</small></div>"),
    ("<div class=\"aj-f\"><label>Correo</label><div>tu@correo.mx</div></div>", "<div class=\"aj-f\"><label>Correo</label><div>'+AJH('em')+'</div></div>"),
    ("<div class=\"aj-f\"><label>Contraseña</label><div>••••••••••</div></div>", ""),
    ("<p>En la versión final aquí cambias tu correo y tu contraseña.</p>", "<p>No usas contraseña: cada vez que entras te mandamos un enlace a este correo. Para cambiar de correo, escríbenos.</p>"),
    ("En la demo los pagos son simulados.", "Los pagos llegan muy pronto: por ahora no hay compras."),
    ("toast('En la demo la sesión sigue abierta')", "send('aj:out')"),
    ("<p>Se borran para siempre tu colección, tu ámbar, tu amatista y tus amigos. No se puede deshacer.</p>", "<p>Se borran para siempre tu colección, tu ámbar, tu amatista y tus amigos. Tu cuenta se cierra ahora y se borra por completo en un plazo de 30 días. No se puede deshacer.</p>"),
    ("toast('En la demo no se borra nada')", "send('aj:del')"),
    ("Versión demo 0.9", "Versión 1.0 · prueba privada"),
    ("row('Correo y contraseña'", "row('Correo'"),
    ("<h4>Correo y contraseña</h4>", "<h4>Tu correo</h4>"),
    ("<div class=\"aj-f\"><label>Correo de ayuda</label><div>ayuda@mexiclopedia.mx</div></div>", "<div class=\"aj-f\"><label>Correo de ayuda</label><div>Llega con el dominio oficial, muy pronto</div></div>"),
  ],
  'codigos-app.html': [
    # sobres de código (Luis 24/12): pop-up del sobre y se abren en ese momento; el código se cobra al abrir (regalo_preparar/confirmar)
    ('<button class="btn gh" id="lt">Guardar para después</button>', ''),
    # códigos de M (Luis 24/12, para probar): el mismo pop-up de M que las insignias (motor/rw.js)
    ("else{send('cd:amt:'+c.n);celebrate(c,'hM',AT,AT+c.n);AT+=c.n}", "else if(c.kind=='m'){send('cd:card:');var cp=document.querySelector('.caps'),el=cp&&(cp.querySelector('.cvm b')||cp.querySelectorAll(':scope>b')[1]),sv=el&&el.parentNode.querySelector('svg');if(window.rwShow2&&el){var a0=parseInt((el.textContent||'').replace(/\\D/g,''))||0;rwShow2({k:'x',n:c.n,a:a0,sub:'Código de '+c.who,tgt:el,fly:sv||el,ico:sv?sv.outerHTML:null,land:function(){el.textContent=String(a0+c.n)}})}else toast('¡Recibiste '+c.n+' M!')}else{send('cd:amt:'+c.n);celebrate(c,'hM',AT,AT+c.n);AT+=c.n}"),
    ('</body>', '<script src="motor/rw.js"></script></body>'),
    # regalo de código: el paquete y el botón se acomodan al alto de la pantalla, la carta sale del paquete y se voltea en 3D
    # con el color de su rareza, sin el marco negro de la imagen (Luis 22/12: «mal centrado», «no me gustó la animación»)
    ('</head>', "<style>.gft{--ph:min(330px,52vh);--ch:min(307px,40vh)}.gft .glb{top:calc(50% - var(--ph)*.62 - 40px)}.gft .pack.pack{top:50%;height:var(--ph);width:auto;aspect-ratio:214/330;transform:translate(-50%,-62%) rotate(-2deg)}.gft.bst .pack{transform:translate(-50%,-62%) scale(1.3)!important;opacity:0;transition:transform .45s ease-out,opacity .35s}.gft .ghd{top:calc(50% + var(--ph)*.38 + 26px);bottom:auto}.gft .pt{top:calc(50% - var(--ph)*.12)}.gft .fl{top:calc(50% - var(--ch)*.75);perspective:1100px}.gft .cd{height:var(--ch);width:calc(var(--ch)*220/307);transform-style:preserve-3d;transform:rotateY(180deg);animation:gcup .55s cubic-bezier(.2,.8,.3,1) both}@keyframes gcup{from{translate:0 calc(var(--ch)*.4);scale:.55;opacity:0}}.gft .fc.fc{display:block;background:none}.gft .fc.bk{transform:rotateY(180deg)}.gft .fc.fr img{position:absolute;width:106.667%;height:106.68%;left:-3.333%;top:-1.432%;max-width:none;object-fit:fill}.gft.fl2 .cd{transform:rotateY(0);animation:gflip .8s ease-in-out both}@keyframes gflip{0%{transform:rotateY(180deg)}50%{transform:rotateY(90deg)}80%{transform:rotateY(-14deg) scale(1.06)}100%{transform:rotateY(0)}}.gft .fc.fr{visibility:hidden}.gft.fl2 .fc.fr{animation:gshw .8s both}.gft.fl2 .fc.bk{animation:ghid .8s both}@keyframes gshw{0%,49%{visibility:hidden}50%,100%{visibility:visible}}@keyframes ghid{0%,49%{visibility:visible}50%,100%{visibility:hidden}}.gft.rev .glb{opacity:0;transition:opacity .3s}.gft.fl2 .fc.fr{box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 70px color-mix(in srgb,var(--gc) 60%,transparent)}.gft .rv::before{content:'';position:absolute;left:50%;top:calc(50% - var(--ch)*.25);width:620px;height:620px;translate:-50% -50%;border-radius:50%;opacity:0;pointer-events:none;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--gc) 38%,transparent) 0 5deg,transparent 5deg 15deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 62%);mask:radial-gradient(circle,#000 18%,transparent 62%)}.gft.fl2 .rv::before{animation:gray 3s ease-out forwards}@keyframes gray{0%{opacity:0;rotate:0deg;scale:.6}25%{opacity:1}100%{opacity:.35;rotate:50deg;scale:1}}.gft .rt{top:calc(50% + var(--ch)*.25 + 18px)}</style></head>"),
    ("o.className='gft';", "o.className='gft';o.style.setProperty('--gc',cd.rc||'#E8C272');"),
    ("o.querySelector('#gp').style.transform='translateX(-50%) rotate(-2deg) translate('", "o.querySelector('#gp').style.transform='translate(-50%,-62%) rotate(-2deg) translate('"),
    ("setTimeout(function(){o.classList.add('rev')},650);setTimeout(function(){o.classList.add('flp')},1250);setTimeout(function(){o.classList.add('fl2')},1520);setTimeout(function(){o.classList.add('txt')},1900)",
     "setTimeout(function(){o.classList.add('rev')},420);setTimeout(function(){o.classList.add('fl2')},1050);setTimeout(function(){o.classList.add('txt')},1650)"),
    ('<script src="bo-real.js"></script>', '<script src="bo-real.js"></script><script src="codigos-real.js"></script>'),
    # sin códigos de ejemplo: los revisa el servidor; el historial viene de mis_codigos
    ("if(window.BOCODES){var _bc=BOCODES();if(_bc)CODES=_bc}", "CODES={};if(window.CDINIT)CDINIT(CODES,USED);"),
    ("+'<div class=\"tip\">Códigos para probar: '", "+'<div class=\"tip\" style=\"display:none\">Códigos para probar: '"),
    ("function redeem(code){cin.blur();var c=CODES[code];", "function redeem(code){cin.blur();var c;"),
    ("setTimeout(function(){bt.classList.remove('ld');bt.textContent='Canjear';",
     "CDVER(code,CODES,function(){c=CODES[code];bt.classList.remove('ld');bt.textContent='Canjear';"),
    ("valid(code,c)},650)}", "valid(code,c)},function(){bt.classList.remove('ld');bt.textContent='Canjear';toast('Sin conexión · intenta de nuevo')})}"),
    ("por ejemplo XOCH-2026.", "por ejemplo ABCD-1234."),
    ("var u=USED.filter(function(x){return x.c==code})[0];", "var u=c.used||USED.filter(function(x){return x.c==code})[0];"),
    # el premio lo da el servidor; la carta que sale se revela con el sobre de regalo de la demo
    ("s.querySelector('#op').onclick=function(){use(code);closeSheet();\n"
     "  if(c.kind=='carta')setTimeout(function(){send('cd:gift:'+c.card+':'+c.who)},250);\n"
     "  else if(c.kind=='sobre')setTimeout(function(){send('buy:u'+c.u)},250);",
     "function srv(fn){var b=s.querySelector('#op'),b2=s.querySelector('#lt');if(b.disabled)return;b.disabled=true;if(b2)b2.disabled=true;"
     "CDUSE(code,function(r){use(code);closeSheet();fn(r)},function(){b.disabled=false;if(b2)b2.disabled=false;toast('No se pudo canjear · intenta de nuevo')})}\n"
     " s.querySelector('#op').onclick=function(){srv(function(r){\n"
     "  if(c.kind=='carta'){var k=r.carta;CARD[k.id]={n:k.nombre,r:CDRN[k.rareza]||'',v:r.valor,rc:CDRC[k.rareza]||'#fff'};if(r.repetida)OWN[k.id]=1;c.card=k.id;setTimeout(function(){send('cd:gift:'+k.id+':'+(r.repetida?0:1)+':'+(r.valor||0)+':'+c.who)},250)}\n"
     "  else if(c.kind=='sobre')setTimeout(function(){send('open:s')},250);"),
    ("else{send('cd:amt:'+c.n);celebrate(c,'hM',AT,AT+c.n);AT+=c.n}};", "else{send('cd:amt:'+c.n);celebrate(c,'hM',AT,AT+c.n);AT+=c.n}})};"),
    ("if(lt)lt.onclick=function(){use(code);send('cd:pend:u'+c.u);closeSheet();toast('Guardado en «Por abrir»')}}",
     "if(lt)lt.onclick=function(){srv(function(){send('cd:card:');toast('Guardado · lo abres desde el inicio')})}}"),
    ("<p class=\"sm\">Queda en «Por abrir», en el inicio.</p>", "<p class=\"sm\">Se abre en este momento.</p>"),
    # el escáner de QR (cámara) llega después
    ("$('#scan').onclick=function(){var v=", "$('#scan').onclick=function(){toast('El escáner de QR llega muy pronto')};$('#scan').onclick0=function(){var v="),
  ],
  'mialbum.html': [
    # Temporadas ocultas hasta lanzar la primera (Luis 22/12)
    ('<div class="mtab"><span data-tb="col" class="on">Colección</span><span data-tb="tmp">Temporadas</span></div>', ''),
    # número de casilla = N.º real de la carta (el mismo que en la colocación y en la carta), no un conteo seguido
    ("function vTema(i,j,hl){", "var RN=null;function RNUM(i,j,k){if(!RN){RN={};if(window.VC&&window.VP)for(var id in VC){var c=VC[id];if(VP[id])RN[c[0]+'_'+c[1]+'_'+c[2]]=VP[id].n}}return RN[i+'_'+j+'_'+k]}function vTema(i,j,hl){"),
    ("var n=t.n0+k,o=t.slots[k],x=spK(t,k);", "var n=RNUM(i,j,k)||t.n0+k,o=t.slots[k],x=spK(t,k);"),
    ("d.t=t;d.num=t.n0+d[5];", "d.t=t;d.num=(window.VP&&VP[d[0]]&&VP[d[0]].n)||t.n0+d[5];"),
    ("o.innerHTML='<iframe src=\"carta.html#v='+KEYS[d[0]]+'-al\"", "o.innerHTML='<iframe src=\"r-carta.html#v='+(KEYS[d[0]]||d[0])+'-al\""),
  ],
  'carta.html': [
    # ficha de cualquier carta real (antes siempre el Ajolote de la demo)
    ('<script src="lib.js"></script>', '<script src="lib.js"></script><script src="vpool-real.js"></script>'),
    ("var VW=(location.hash.match(/v=([a-z]+)/)||[])[1];if(!VIEW[VW])VW='ajolote';",
     "var VW=(location.hash.match(/v=([a-z0-9]+)/)||[])[1];if(window.VP&&VP[VW]){VIEW[VW]=[VW,VP[VW].r,VP[VW].l];F[VW]=VF[VW]}if(!VIEW[VW])VW='ajolote';"),
    # computadora: ficha de carta = diseño A (ventana con la carta a la izquierda y su ficha a la derecha, ‹ › entre tus cartas del tema, Esc cierra)
    ('<!--CATALOGO14--></body>', '<!--CATALOGO14--><script>(function(){var PC=false;try{PC=top.document.body.classList.contains(\'pc\')&&innerWidth>=900}catch(e){}if(!PC)return;var h=document.documentElement;h.classList.add(\'pcf\');var st=document.createElement(\'style\');st.textContent="html.pcf{--W:min(1140px,92vw);--H:min(700px,86vh)}html.pcf #R{background:transparent!important}html.pcf #R:before{content:\'\';position:fixed;left:50%;top:50%;width:var(--W);height:var(--H);transform:translate(-50%,-50%);border-radius:28px;background:radial-gradient(60% 50% at 20% 46%,#2f2926,#171413 70%);box-shadow:0 30px 80px rgba(0,0,0,.6)}html.pcf .mats,html.pcf .blk{clip-path:inset(calc(50% - var(--H)/2) calc(50% + var(--W)*.1) calc(50% - var(--H)/2) calc(50% - var(--W)/2) round 28px 0 0 28px)}html.pcf #R .sw{left:calc(50% - var(--W)*.3)!important;top:46%!important;width:min(calc(var(--W)*.26),calc(var(--H)*.5))!important}html.pcf #R .meta{left:calc(50% - var(--W)/2)!important;right:auto!important;width:calc(var(--W)*.4)}html.pcf #R .meta .dbtn{display:none!important}html.pcf #R .top2{position:fixed!important;top:calc(50% - var(--H)/2 + 16px)!important;right:calc(50% - var(--W)/2 + 16px)!important;left:auto!important;width:auto!important;z-index:40}html.pcf #R .top2 .cnt,html.pcf #R .top2>span:last-child{display:none}html.pcf #R .fiche{display:block!important;background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;pointer-events:none}html.pcf #R .fiche .sh{position:fixed!important;left:calc(50% - var(--W)*.1);top:calc(50% - var(--H)/2);width:calc(var(--W)*.6)!important;height:var(--H);max-height:none!important;border-radius:0 28px 28px 0!important;animation:none!important;pointer-events:auto;box-shadow:none!important;padding-bottom:64px;box-sizing:border-box}html.pcf #R .fiche .sh>.x{display:none}html.pcf #R .fiche .hero{height:auto!important;background:none!important;overflow:visible;padding:44px 40px 0}html.pcf #R .fiche .hero .bg,html.pcf #R .fiche .hero .fg,html.pcf #R .fiche .hero:after,html.pcf #R .fiche .band{display:none!important}html.pcf #R .fiche .ttl{position:static!important}html.pcf #R .fiche .ttl h3{font-size:44px!important;line-height:1.02!important;color:var(--ink)!important;text-shadow:none!important;margin-top:10px}html.pcf #R .fiche .bd{padding-left:40px!important;padding-right:40px!important}#pcnv{display:none}html.pcf #pcnv{display:flex;position:fixed;left:calc(50% - var(--W)*.1 + 40px);width:calc(var(--W)*.6 - 80px);bottom:calc(50% - var(--H)/2 + 20px);z-index:30;justify-content:space-between;align-items:center;border-top:1px solid color-mix(in srgb,var(--ink) 14%,transparent);padding-top:12px;font:700 12.5px Rubik,sans-serif;color:var(--mut)}#pcnv a{cursor:pointer;color:inherit}#pcnv a:hover{color:var(--ink)}#pcnv b{letter-spacing:.12em;font-size:11px;text-transform:uppercase}#pcnv i{visibility:hidden}html.pcf .pcar{display:grid}.pcar{display:none;position:fixed;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;background:#2a2523;color:#F2EEE7;place-items:center;font:700 20px Rubik;cursor:pointer;z-index:40;box-shadow:0 8px 20px rgba(0,0,0,.4)}.pcar.l{left:calc(50% - var(--W)/2 - 23px)}.pcar.r{right:calc(50% - var(--W)/2 - 23px)}.pcar.off{display:none!important}";document.head.appendChild(st);var id=(location.hash.match(/v=([a-z0-9]+)/)||[])[1],v=window.VP&&VP[id];var own={};try{(top.MXOWN?top.MXOWN():[]).forEach(function(k){own[k]=1})}catch(e){}var L=v?Object.keys(VP).filter(function(k){var x=VP[k];return x.u==v.u&&x.s==v.s&&x.r<6}).sort(function(a,b){return +VP[a].n-VP[b].n}):[],p=L.indexOf(id);function nb(d){for(var i=p+d;i>=0&&i<L.length;i+=d)if(own[L[i]])return L[i];return null}var pv=nb(-1),nx=nb(1);function go(k){if(!k)return;location.hash=\'v=\'+k+\'-al\';location.reload()}var R=document.getElementById(\'R\'),nv=document.createElement(\'div\');nv.id=\'pcnv\';var nm=function(k){return k?\'N.º \'+VP[k].n+\' \'+(VP[k].t||VP[k].nm||\'\'):\'\'};nv.innerHTML=(pv?\'<a data-d=\\"-1\\">‹ \'+nm(pv)+\'</a>\':\'<i>·</i>\')+\'<b>\'+(v?v.s+\' · \'+(p+1)+\' de \'+L.length:\'\')+\'</b>\'+(nx?\'<a data-d=\\"1\\">\'+nm(nx)+\' ›</a>\':\'<i>·</i>\');R.appendChild(nv);[\'l\',\'r\'].forEach(function(c){var a=document.createElement(\'span\');a.className=\'pcar \'+c+((c==\'l\'?pv:nx)?\'\':\' off\');a.textContent=c==\'l\'?\'‹\':\'›\';a.onclick=function(){go(c==\'l\'?pv:nx)};R.appendChild(a)});nv.addEventListener(\'click\',function(e){var a=e.target.closest(\'a\');if(a)go(+a.dataset.d<0?pv:nx)});document.addEventListener(\'keydown\',function(e){if(e.key==\'ArrowLeft\')go(pv);else if(e.key==\'ArrowRight\')go(nx);else if(e.key==\'Escape\'){var x=R.querySelector(\'.top2 .x\');x&&x.click()}});R.addEventListener(\'click\',function(e){if(e.target===R){var x=R.querySelector(\'.top2 .x\');x&&x.click()}});var t=0,iv=setInterval(function(){var f=R.querySelector(\'.fiche\');if(f&&f.classList.contains(\'on\')){clearInterval(iv);var s=f.querySelector(\'.sh\');s&&s.appendChild(nv);return}var b=R.querySelector(\'.dbtn\');if(b)b.click();if(++t>40)clearInterval(iv)},150)})();</script></body>'),
  ],
  'prob-app.html': [
    # aún no hay Full art: probabilidades reales (carta 5: el 1 % se reparte entre UR/M/L; Mercado: pesos sin FA, migr. 05 y 11)
    ("var C5=[['Ultra Rara',37],['Mística',36.5],['Legendaria',21],['Ultra Legendaria',4.5],['Full art',1]];",
     "var C5=[['Ultra Rara',37.4],['Mística',36.9],['Legendaria',21.2],['Ultra Legendaria',4.5]];"),
    ("+h('Carta 6 · carta de saldo')", "+'<p class=\"pb-n\">Las Full art llegan más adelante. Mientras no haya, su parte se reparte entre las demás rarezas.</p>'+h('Carta 6 · carta de saldo')"),
    (" La Full art sale <b>a más tardar en el sobre 250</b>.", " Cuando lleguen las Full art, la Full art saldrá <b>a más tardar en el sobre 250</b>."),
    ("r([['Común',25],['Rara',25],['Ultra Rara',20],['Mística',15],['Legendaria',10],['Ultra Legendaria',4],['Full art',1]])",
     "r([['Común',25.3],['Rara',25.3],['Ultra Rara',20.2],['Mística',15.2],['Legendaria',10.1],['Ultra Legendaria',4]])"),
    ("r([['Legendaria',60],['Ultra Legendaria',30],['Full art',10]])",
     "r([['Legendaria',66.7],['Ultra Legendaria',33.3]])+'<p class=\"pb-n\">Las Full art llegan más adelante. Mientras no haya, su parte se reparte entre las demás rarezas.</p>'"),
  ],
  'mercado-app.html': [
    # Luis 24/12: el avance guardado nunca gana la carta solo; llega como máximo al 99 % y el jugador decide el último %
    ("Si vale <b>100 % o más</b>, ganas la carta y el sobrante vuelve a tu saldo. Nunca se cierra sobre una carta que ya tienes.", "Nunca pasa del <b>99 %</b>: el último % siempre lo compras tú, si quieres. Si tu avance valía más, lo que sobra se guarda y vuelve a tu saldo cuando ganas la carta."),
    # Computadora (Luis 24/12): la gráfica usa todo el ancho de su columna (antes la curva se quedaba en el ancho del teléfono y no coincidía con las horas)
    ("function chart(){var d='',m='';", "addEventListener('resize',function(){var c=document.getElementById('ch');if(c)c.innerHTML=chart()});function chart(){var d='',m='';if(document.documentElement.classList.contains('pc')){CW=Math.max(260,Math.min(innerWidth,1400)-560);CH=innerHeight>800?220:140}"),
    # Luis 24/12: «Cómo funciona» abre la guía interactiva (mercado-guia.html) y ya no se abre sola la primera vez
    ("if(h)h.onclick=function(){demo(0)};", "if(h)h.onclick=function(){send('mk:guia')};"),
    ("\nif(!SEEN&&!CLO)setTimeout(function(){demo(0)},700);", "\n"),
    # campañas/temporadas ocultas en «Cómo funciona» hasta lanzar la primera (22/12)
    ("'+'<div><i style=\"background:#F28C28\"></i><b>Temporadas</b><span>Durante una campaña hay 2 cartas al día: la del día y una de la temporada. Las dos comparten un mismo avance.</span></div>", ""),
    ("'Lo que cambia según tu cuenta y la época del año.'", "'Lo que cambia según tu cuenta.'"),
    # sin tope diario de M (Luis 22/12, migración 20)
    (",key('Sobres gratis: hasta 30 de saldo al día'));", ",key('Tu saldo crece con cada sobre'));"),
    # «abre a las 9:00» chocaba con «Cómo funciona»: el texto puede bajar de línea y dice que es hora de México (Luis 22/12)
    ('<div class="top"><span style="white-space:nowrap"><span class="k">', '<div class="top" style="gap:10px"><span style="min-width:0;flex:1;line-height:1.4"><span class="k" style="white-space:nowrap">'),
    ('<span class="hw" id="how">', '<span class="hw" id="how" style="flex:none">'),
    ('<script src="bo-real.js"></script>', '<script src="bo-real.js"></script><script src="mercado-real.js"></script>'),
    # carta del día real (y la carta que te falta) en lugar de Jaguar/Coyote/Gila
    ("if(window.BOMKIDX)BOMKIDX(DAYS,null,null,CDS);", "MKSET(CDS,DAYS);"),
    # cotización real del servidor: puntos cada 5 min desde las 9:00, apertura, media histórica y previsión de la misma rareza
    ("var NOW=15+(ORD.length?ORD.length*0.25:0);if(NOW>18.5)NOW=18.5;", "var NOW=MKNOW();"),
    ("var HIST=[];for(var t=9;t<=NOW+1e-6;t+=1/12)HIST.push([t,t<=15?lerp(RT,t):80+(t-15)*6+Math.sin(t*7)*3]);", "var HIST=MKHIST();"),
    ("HIST=HIST.map(function(p){return [p[0],p[1]*K]});MD=MD.map(function(p){return [p[0],p[1]*K]});var COT=HIST[HIST.length-1][1];",
     "MD=MKMD();var COT=+MKDAT().cot;"),
    ("var CW=339,CH=120,MX=160*K;", "var CW=339,CH=120,MX=160*K;function mxR(){var v=MKDAT().apertura*1.3;HIST.forEach(function(p){v=Math.max(v,p[1]*1.2)});if(MDOK)MD.forEach(function(p){v=Math.max(v,p[1]*1.2)});return v}MX=mxR();"),
    ("var OPEN=HIST[0][1];", "var OPEN=+MKDAT().apertura;"),
    ("[[9,10.5],[15,17]].forEach", "MKWIN().forEach"),
    ("g+='<path d=\"'+m+'\" fill=\"none\" stroke=\"#E8C272\" stroke-width=\"2\" stroke-dasharray=\"0.1 4.5\" stroke-linecap=\"round\"/>",
     "g+=(MDOK?'<path d=\"'+m+'\" fill=\"none\" stroke=\"#E8C272\" stroke-width=\"2\" stroke-dasharray=\"0.1 4.5\" stroke-linecap=\"round\"/>':'')+'"),
    ("var fy=Y(Math.min(MX,fc(19)));g+=", "var fy=Y(Math.min(MX,fc(19)));if(MDOK)g+="),
    ("<i class=\"p\"></i>previsión", "'+(MDOK?'<i class=\"p\"></i>previsión':'')+'"),
    # sin historia de la misma rareza no hay media: no se inventa una señal
    ("function signal(){", "function signal(){if(!MDOK)return '';"),
    # precio bloqueado por el servidor 1 minuto; la orden la ejecuta el servidor
    ("function confirmOrder(){var lock=COT,", "function confirmOrder(){var LK=window.__lk;window.__lk=0;if(!LK){MKLOCK(function(c){window.__lk=c;confirmOrder()});return}var lock=LK,"),
    ("Jaguar · carta del día", "'+CN()+' · carta del día"),
    ("$('#ok').onclick=function(){if(V<=0)return;var m=[V,0,0,0,0,0,0];execute(m,pcOf(V))}",
     "$('#ok').onclick=function(){if(V<=0)return;var ok=$('#ok');if(ok.dataset.busy)return;ok.dataset.busy=1;MKBUY(V,function(r){AVM=r.gano?0:+r.avance_m;REP[0]=+r.saldo_m+r.m;execute([r.m,0,0,0,0,0,0],r.gano?100-P:+r.pct)},function(){delete ok.dataset.busy})}"),
    ("COT*=1.012;HIST[HIST.length-1][1]=COT;", ""),
    ("toast('¡Carta completa! Es tuya al cierre')", "setTimeout(claim,900)"),
    ("Es tuya: la recibes al cierre (19:00).", "Ya está en tu álbum."),
    # la carta que te falta: la compra el servidor
    ("b.onclick=function(){closeSheet();REP[0]-=pz;", "b.onclick=function(){if(b.dataset.busy)return;b.dataset.busy=1;MKTF(function(){closeSheet();REP[0]-=pz;"),
    ("$('#rva').onclick=function(){closeOv(o);TFB=true;render()}}}", "$('#rva').onclick=function(){closeOv(o);TFB=true;render()}},function(){delete b.dataset.busy})}}"),
    # juego real: sin «Simular el día siguiente»; textos de horario según la hora real
    ("<button class=\"lk\" id=\"nxt\">Simular el día siguiente</button>", ""),
    ("Mañana a las 9:00", "'+MKMAN()+'"),
    ("(closed?'19:00':cdTxt())", "(closed?MKCL():cdTxt())"),
  ],
}
# Menú (capa común de la demo): usuario y colección reales que manda el shell (un, own, tot)
MENU = [("<div><b>@ajolote_viajero</b><i>Colección '+String(ST&&ST.own!=null?ST.own:662)", "<div><b>@'+(ST&&ST.un||'')+'</b><i>Colección '+String(ST&&ST.own!=null?ST.own:0)"),
        ("' / 2,552</i>", "' / '+String(ST&&ST.tot||0).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')+'</i>"),
        ("b.textContent='@ajolote_viajero'", "b.textContent='@'+(ST&&ST.un||'jugador')"),
        # sin @usuario el texto quedaba igual y el observador del menú se volvía a disparar sin fin (página congelada)
        ("if(b.textContent=='@jugador')b.textContent='@'+(ST&&ST.un||'jugador')", "if(b.textContent=='@jugador'&&ST&&ST.un)b.textContent='@'+ST.un"),
        # con 0 cartas también (cuentas nuevas veían «312 / 2,552» de la demo)
        ("if(pfi&&ST&&ST.own){", "if(pfi&&ST&&ST.own!=null){"),
        ("+' / 2,552';if(pfi.textContent!=ptx)", "+' / '+String(ST.tot||0).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');if(pfi.textContent!=ptx)")]
# campana: confianza recibida y solicitud de amistad reales (Amigos, 22/12)
MENU.append(("if(ST.rfp)r.push({i:IC.retos,c:'#9B2C8E',t:'@luis confía en ti',p:'Naturaleza · 5 preguntas. Si aciertas 3, los dos ganan ámbar.',b:'JUGAR',go:'retos:fr',a:1});",
             "if(ST.rfp)r.push({i:IC.retos,c:'#9B2C8E',t:'@'+ST.rfp.u+' confía en ti',p:ST.rfp.uni+' · 5 preguntas. Si aciertas 3, los dos ganan ámbar.',b:'JUGAR',go:'retos:fr:'+ST.rfp.id,a:1});"))
MENU.append(("if(ag.r)r.push({l:'R',c:'#B07A1E',t:'@rocio.pv quiere ser tu amiga',p:'Acepta su solicitud en Amigos.',",
             "if(ag.r)r.push({l:String(ag.ru||'?').charAt(0).toUpperCase(),c:'#B07A1E',t:'@'+ag.ru+' te mandó una solicitud de amistad',p:'Acéptala en Amigos.',"))
MENU.append(("t:n.fn.charAt(0).toUpperCase()+n.fn.slice(1)+' acertó en '+n.uni", "t:(n.fn=='tu amigo'?'Tu amigo':'@'+n.fn)+' acertó en '+n.uni"))
MENU.append(("t:n+' abrió su primer sobre'", "t:'@'+n+' abrió su primer sobre'"))
MENU.append(("t:n+' aceptó tu invitación'", "t:'@'+n+' aceptó tu invitación'"))
# «Cerrar sesión» del menú no hacía nada («Próximamente en la demo»): ahora manda aj:out al shell (Luis 22/12)
MENU.append(("x=='Ajustes'?'ajustes':'')+'\"'+((x=='Mi perfil'", "x=='Ajustes'?'ajustes':'aj:out')+'\"'+((x=='Mi perfil'"))
# el menú propio de Sobres y Mi álbum (.drw) seguía diciendo «Próximamente en la demo» (Luis 24/12)
MENU.append(("if(/Cerrar sesión/.test(tx)){stop();toast('Próximamente en la demo');return}", "if(/Cerrar sesión/.test(tx)){stop();closeDrw();send('aj:out');return}"))
# reserva sin tope diario, 1 sobre cada 2 h (Luis 22/12: «No pongas límites, son cada 2h»; migr. 29)
MENU.append(("Ganas uno cada 3 horas, hasta '+(ST.soc?4:3)+' al día.", "Ganas uno cada 2 horas, sin límite al día."))
MENU.append(("gana un sobre gratis <b>cada 3 horas</b>, hasta <b>3 al día</b>, y guarda", "gana un sobre gratis <b>cada 2 horas</b>, sin límite al día, y guarda"))
# reloj de la reserva con segundos (Luis 22/12): HH:MM:SS
# Probabilidades no estaba en la lista de pantallas con botón Menú en la 5.ª pestaña
MENU.append(('if(RET||MER||RKP||CDP||AMP||PFP||CJP||AJP){var tb', 'if(RET||MER||RKP||CDP||AMP||PFP||CJP||AJP||/prob-app|\\/r-prob\\b/.test(location.pathname)){var tb'))
# el reloj arranca con el dato real del shell (antes corría el 01:12 de relleno hasta el siguiente aviso del shell)
MENU.append(('var D=Date.now()+72*60000,full=false;', 'var D=Date.now()+72*60000,full=false;try{var _c=parent.MXCLK&&parent.MXCLK();if(_c!=null){full=_c<0;if(!full)D=Date.now()+_c*1000}}catch(x){}'))
MENU.append(('if(s>0&&s<60)m=1;return (h<10?"0":"")+h+":"+(m<10?"0":"")+m}', 'var z=s%60;return (h<10?"0":"")+h+":"+(m<10?"0":"")+m+":"+(z<10?"0":"")+z}'))
# Insignias de la temporada 1 (Luis 24/12; insignias-maqueta/LEEME.md): línea «Insignias» en el menú, aviso en la campana y banner
INSIC = '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.6 10.2L6 3h4l2 4.2L14 3h4l-2.6 7.2"/><path d="M12 12.2l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"/>'
MENU.append(("['Ranking','ranking',RKP],", "['Ranking','ranking',RKP],['Insignias','insignias',INP],"))
MENU.append(("MIP={'Amigos'", "MIP={'Insignias':'" + INSIC + "','Amigos'"))
MENU.append(("RKP=/ranking-app/.test(location.pathname),", "RKP=/ranking-app/.test(location.pathname),INP=/insignias-app/.test(location.pathname),"))
MENU.append(("AJP||/prob-app", "AJP||INP||/prob-app"))
MENU.append(("if(window.BOROWS)BOROWS(ST).forEach(function(x){r.push(x)});",
             "if(window.BOROWS)BOROWS(ST).forEach(function(x){r.push(x)});"
             "if(ST.ins&&ST.ins.n)r.push({i:'<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">" + INSIC + "</svg>',c:'#B8892E',t:'¡Ganaste una insignia!',p:ST.ins.t+(ST.ins.n>1?' y '+(ST.ins.n-1)+(ST.ins.n>2?' más':' más')+'. Recoge tus premios.':'. Recoge tu premio.'),b:'VER',go:'ins:ver',a:1});"))
MENU.append(("var old=ST;ST=JSON.parse(m.slice(6));paint();",
             "var old=ST;ST=JSON.parse(m.slice(6));paint();"
             "if(ST.ins&&ST.ins.k&&!INP&&!/^(abrir|cartas)$/.test(ST.step||'')){var _ik='';try{_ik=localStorage.getItem('mxinsb')||''}catch(x){}if(_ik!=ST.ins.k){try{localStorage.setItem('mxinsb',ST.ins.k)}catch(x){}var _it=ST.ins.t;setTimeout(function(){banner('¡Ganaste una insignia!',_it+' · recoge tu premio en Insignias',IC.gift);var _b=document.querySelector('.shb');if(_b)_b.onclick=function(){_b.remove();send('ins:ver')}},old?300:1200)}}"))
# Luis 24/12: en las animaciones de premio los íconos vuelan al PICTO del saldo (gota, cristal), no al número
MENU.append(("T=tg.getBoundingClientRect()", "T=((tg.previousElementSibling&&tg.previousElementSibling.tagName.toLowerCase()=='svg')?tg.previousElementSibling:tg).getBoundingClientRect()"))
# Luis 24/12: el menú propio de Sobres y Mi álbum (.drw) tampoco tenía «Insignias»
MENU.append(("rk.parentNode.insertBefore(nf2,na)}}", "rk.parentNode.insertBefore(nf2,na);var ni=document.createElement('a');ni.className='inx';ni.innerHTML=MI('Insignias').replace('<svg ','<svg width=\"19\" height=\"19\" ')+'<span>Insignias</span>';rk.parentNode.insertBefore(ni,nf2)}}"))
MENU.append(("if(/Canjear/.test(tx)){stop();if(CDP){closeDrw();return}send('codigos');return}", "if(/Canjear/.test(tx)){stop();if(CDP){closeDrw();return}send('codigos');return}\n  if(/Insignias/.test(tx)){stop();closeDrw();send('insignias');return}"))
LIVE = ("function live(){if(CLO)return;MKPOLL(function(d){if(!d.abierto){parent.postMessage('mercado','*');return}NOW=MKNOW();window.__cdx=0;HIST=MKHIST();COT=+d.cot;MX=mxR();"
        "var qv=$('#qv');if(qv){qv.innerHTML=am(th(COT));qv.animate([{color:'#FF5FA8'},{color:'#fff'}],{duration:700})}"
        "var tr=$('#trd');if(tr)tr.outerHTML=trendPill();var sg=$('#sig');if(sg)sg.outerHTML=signal();var ch=$('#ch');if(ch)ch.innerHTML=chart();"
        "var bq=$('#bq');if(bq)bq.innerHTML=am(th(COT));if(P<100&&!$('.mk-sh'))refreshBar()})}\nsetInterval(live,30000);")
# Puntito discreto (Luis 24/12): en el menú y la barra de abajo, solo cuando hay algo IMPORTANTE que hacer
# (Reto del día por jugar o un amigo que te confió uno, insignia por recoger, solicitud o regalo de amigo); no por cada notificación
NDJS = "function IMP(S){var o={};if(!S)return o;var rd=String(S.rd==null?'a':S.rd);o.Retos=!!((rd.length<9&&rd.charAt(0)!='a')||S.rfp);var i=S.ins;if(typeof i=='string')try{i=JSON.parse(i)}catch(e){i=null}o.Insignias=!!(i&&i.n>0);var g=S.ag;if(typeof g=='string')try{g=JSON.parse(g)}catch(e){g=null}o.Amigos=!!(g&&(g.r||(g.o&&g.o.length)));return o}\nfunction dots(){if(!document.getElementById('ndcss')){var c=document.createElement('style');c.id='ndcss';c.textContent='.tab2>*>b:empty,.tbar2>*>b:empty{display:none!important}i.nd2{position:absolute;top:-1px;right:24%;width:8px;height:8px;border-radius:50%;background:#E4007C;pointer-events:none}i.nd{width:7px;height:7px;border-radius:50%;background:#E4007C;margin-left:auto;margin-right:6px;flex:none;align-self:center;display:inline-block}';document.head.appendChild(c)}\n var o=IMP(ST);document.querySelectorAll('.tab2,.tbar2').forEach(function(bar){[].slice.call(bar.children).forEach(function(x){var t=x.textContent,on=/Retos/.test(t)?o.Retos:/Menú/.test(t)?(o.Insignias||o.Amigos):false,d=x.querySelector('i.nd2');if(on&&!d){d=document.createElement('i');d.className='nd2';if(getComputedStyle(x).position=='static')x.style.position='relative';x.appendChild(d)}if(d)d.style.display=on?'':'none'})});\n document.querySelectorAll('.drw a,.shm a').forEach(function(a){var t=a.textContent.trim(),k=/^Retos/.test(t)?'Retos':/^Insignias/.test(t)?'Insignias':/^Amigos/.test(t)?'Amigos':'',on=!!(k&&o[k]),d=a.querySelector('i.nd');if(on&&!d){d=document.createElement('i');d.className='nd';a.appendChild(d)}if(d)d.style.display=on?'':'none'})}\n"
MENU.append(("function paint(){if(!ST)return;badge();pips();nums()}", NDJS + "setInterval(function(){if(ST)dots()},1500);" + "function paint(){if(!ST)return;badge();pips();nums();dots()}"))
MENU.append(("document.body.appendChild(m);requestAnimationFrame(function(){requestAnimationFrame(function(){m.classList.add('on')})});", "document.body.appendChild(m);dots();requestAnimationFrame(function(){requestAnimationFrame(function(){m.classList.add('on')})});"))

PATCH['codigos-app.html'].append(("s.querySelector('#op').onclick=function(){srv(function(r){", "s.querySelector('#op').onclick=function(){if(c.kind=='sobre'){closeSheet();setTimeout(function(){CDPOPS(code,c)},260);return}srv(function(r){"))  # va después de los parches que arman #op

for p in PAGES:
    s = open(ROOT + p, encoding='utf8').read()
    n0 = len(s)
    assert s.count('<script src="vpool.js"></script>') == (0 if p in SIN_CARTAS else 1), p
    s = s.replace('<script src="vpool.js"></script>', '<script src="vpool-real.js"></script>')
    s = s.replace('<script src="bo-game.js"></script>', '<script src="bo-real.js"></script>')
    m = re.search(r'<script id="CIFRAS">(.*?)</script>', s, flags=re.S)
    assert m or p in SIN_CARTAS, p
    if m:
      tail = m.group(1)[m.group(1).rfind('nf:nf}})();') + 11:]  # código propio de la página que va después de CIF
      s = s[:m.start()] + '<script src="cifras-real.js"></script>' + ('<script>' + tail + '</script>' if tail.strip() else '') + s[m.end():]
    s = s.replace('<head>', '<head><!-- copia generada por herramientas/build-real.py: no editar a mano -->', 1)
    for a, b in MENU:
        s = s.replace(a, b)
    # foto de perfil (Luis 22/12): motor/avatar.js en todas las pantallas
    s = s.replace('<script src="bo-real.js"></script>', '<script src="bo-real.js"></script><script src="motor/avatar.js"></script>', 1)
    if 'motor/avatar.js' not in s:
        k = s.find('</head>'); s = s[:k] + '<script src="motor/avatar.js"></script>' + s[k:]
    # la capa común reconoce cada pantalla por su nombre de archivo de la demo (mercado-app…); aquí se llaman r-mercado
    # (y el sitio quita el .html): sin esto el botón Menú no abría desde Mercado, Retos, Ranking… (Luis 22/12)
    s = re.sub(r"/([a-z]+)-app/\.test\(location\.pathname\)", r"/\1-app|\\/r-\1\\b/.test(location.pathname)", s)
    s = s.replace("/tienda-app|mialbum|album\\.html/.test(location.pathname)", "/tienda-app|mialbum|album\\.html|\\/r-(tienda|mialbum|album)\\b/.test(location.pathname)")
    for a, b in PATCH.get(p, []):
        assert a in s, (p, a)
        s = s.replace(a, b)
    if p == 'mercado-app.html':
        # cotización en vivo: se vuelve a pedir al servidor cada 30 s (en vez del precio simulado)
        i, j = s.index('function live(){'), s.index('setInterval(live,2600);') + len('setInterval(live,2600);')
        s = s[:i] + LIVE + s[j:]
    open(ROOT + 'r-' + p.replace('-app', ''), 'w', encoding='utf8').write(s)
    print(p, n0, '→', len(s))

b = open(ROOT + 'bo-game.js', encoding='utf8').read()
assert "W.BOdata=function(){return J('mxbo',null)}" in b
b = b.replace("W.BOdata=function(){return J('mxbo',null)}", "W.BOdata=function(){return null}")
# misiones 7 y 8 de Amigos para las cuentas nuevas (hoja; Luis 22/12): el shell manda ms.am
assert "if(m.i){var x=MSN[m.i-1];" in b
b = b.replace("if(m.i){var x=MSN[m.i-1];", "if(m.i){var x=(m.am&&{7:['Confía en un amigo: en Retos o en Amigos','1 sobre con una Legendaria segura','amigos'],8:['Envía tu enlace de invitación desde Amigos','1 sobre','amigos']}[m.i])||MSN[m.i-1];")
open(ROOT + 'bo-real.js', 'w', encoding='utf8').write('/* generado por herramientas/build-real.py desde bo-game.js: sin datos simulados */\n' + b)

# encuadre de cada foto (para el Reto, que no carga vpool-real.js)
import json
v = open(ROOT + 'vpool-real.js', encoding='utf8').read()
VPJ = json.JSONDecoder().raw_decode(v[v.index('window.VP=') + 10:])[0]
FP = {x['n']: x['pos'] for x in VPJ.values() if x.get('pos') and x.get('n')}
open(ROOT + 'fotos-pos.js', 'w', encoding='utf8').write('/* generado por herramientas/build-real.py */\nwindow.FPOS=' + json.dumps(FP, separators=(',', ':')) + ';\n')
