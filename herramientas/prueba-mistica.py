# Genera public/prueba-mistica.html: copia de r-escena con la propuesta nueva de la Mística (solo prueba, no enlazada)
import re
s=open('/home/user/repo/public/r-escena.html').read()
tile=("<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'><path fill='#000' fill-rule='evenodd' d='"
 "M0 0H44V44H0Z M22 9L28 22L22 35L16 22Z M22 15.5L24.6 22L22 28.5L19.4 22Z "
 "M5 5m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0Z M39 5m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0Z "
 "M5 39m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0Z M39 39m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0Z "
 "M8 22a3 1.4 0 1 0 6 0a3 1.4 0 1 0-6 0Z M30 22a3 1.4 0 1 0 6 0a3 1.4 0 1 0-6 0Z'/></svg>")
import urllib.parse
uri="url(\"data:image/svg+xml,"+urllib.parse.quote(tile)+"\")"
css=("#R .pp-veil{position:absolute;inset:-2%;z-index:5;pointer-events:none;border-radius:6px;transform-origin:50% 0;"
 "background:linear-gradient(170deg,rgba(255,140,196,.97),rgba(228,0,124,.97) 55%,rgba(190,0,100,.97));"
 "-webkit-mask:"+uri+" center/30% auto;mask:"+uri+" center/30% auto;"
 "box-shadow:inset 0 0 0 3px #F5C400;filter:drop-shadow(0 6px 14px rgba(120,0,60,.5))}"
 "#R .pp-veil::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(95deg,rgba(255,255,255,.10) 0 2px,transparent 2px 7px);mix-blend-mode:screen}"
 "#R .rc.msway .cd{animation:msway .9s ease-in-out}"
 "@keyframes msway{0%{transform:rotate(0) translateY(0)}20%{transform:rotate(-3deg) translateY(-10px)}40%{transform:rotate(0) translateY(0)}60%{transform:rotate(3deg) translateY(-10px)}80%{transform:rotate(0) translateY(0)}100%{transform:rotate(0)}}"
 "#R .rc.mpop .cd{animation:mpop .75s cubic-bezier(.3,1.6,.5,1)}"
 "@keyframes mpop{0%{transform:scale(.92) rotate(-2deg)}45%{transform:scale(1.09) rotate(1.5deg)}75%{transform:scale(.99) rotate(-.6deg)}100%{transform:scale(1) rotate(0)}}"
 "#R .rc .mshine{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:4}"
 "#R .rc .mshine::after{content:'';position:absolute;top:-30%;bottom:-30%;width:40%;left:-70%;background:linear-gradient(100deg,transparent,rgba(255,235,245,.8),transparent);transform:skewX(-14deg);animation:msh 1s .1s ease-in-out forwards}"
 "@keyframes msh{to{left:140%}}")
js=r"""
/* PRUEBA Mística v3: tapada con una hoja de papel picado (se asoma la carta por los calados), la hoja se mece al ritmo, la carta baila, y la hoja sale volando y deja ver la carta */
function mist3(c){busy=true;var fr=c.el.querySelector('.fr'),v=document.createElement('div');v.className='pp-veil';fr.appendChild(v);
 v.animate([{opacity:0,transform:'translateY(-40%) rotate(-6deg)'},{opacity:1,transform:'translateY(0) rotate(0)'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'forwards'});
 setTimeout(function(){setMat(3)},250);
 setTimeout(function(){c.el.classList.remove('msway','pulse','boom');void c.el.offsetWidth;c.el.classList.add('msway');
  v.animate([{transform:'skewX(0) rotateX(0)'},{transform:'skewX(-4deg) rotateX(14deg)'},{transform:'skewX(3deg) rotateX(-6deg)'},{transform:'skewX(-2deg) rotateX(10deg)'},{transform:'skewX(0) rotateX(0)'}],{duration:900,easing:'ease-in-out'});
  },450);
 setTimeout(function(){var o=v.animate([{transform:'translate(0,0) rotate(0) rotateX(0)',opacity:1},{transform:'translate(8%,-18%) rotate(8deg) rotateX(35deg)',opacity:1,offset:.3},{transform:'translate(-30%,-150%) rotate(-28deg) rotateX(70deg)',opacity:0}],{duration:750,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'});o.onfinish=function(){v.remove()};
  var cfg=CFG[3];rays.style.background=cfg.rays;rays.style.setProperty('--rd','2.6s');rays.classList.remove('on');void rays.offsetWidth;rays.classList.add('on');
  flash.animate([{opacity:.4},{opacity:0}],{duration:650,easing:'ease-out'});
  setTimeout(function(){c.el.classList.remove('msway');void c.el.offsetWidth;c.el.classList.add('mpop');var sh=document.createElement('div');sh.className='mshine';fr.appendChild(sh);setTimeout(function(){sh.remove()},1300);
   sizeFx();var o2=cen(),w=o2[2],C=['#E4007C','#F5C400','#ff8fc4','#ffffff'];for(var i=0;i<34;i++){var a=-Math.PI/2+(Math.random()-.5)*2.4,sp=3+Math.random()*5;parts.push({x:o2[0]+(Math.random()-.5)*w.width*.7,y:o2[1]-w.height*.25,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,s:7+Math.random()*7,life:1,dec:.006+Math.random()*.006,c:C[i%4],rot:Math.random()*3,vr:(Math.random()-.5)*.2,sq:1})}
   burst(['#ff7fb4','#ffd56b','#ffffff'],26,3);if(!raf)loop()},180);
  setTimeout(function(){c.el.classList.remove('mpop');busy=false},1100)},1400)}
"""
a="if(L==2||L==3){fire(c,L);return}"
assert s.count(a)==1
s=s.replace(a,"if(L==2){fire(c,L);return}\n if(L==3){mist3(c);return}")
s=s.replace("function reveal(){",js+"function reveal(){",1)
# setMat(3) lo pone mist3 un poco después
s=s.replace("setMat(L>=3?L:0);ulOff();","setMat(L>=4?L:0);ulOff();",1)
s=s.replace("</style>",css+"</style>",1)
s=s.replace("<title>","<meta name=\"robots\" content=\"noindex\"><title>",1)
open('/home/user/repo/public/prueba-mistica-escena.html','w').write(s)
print('ok')
