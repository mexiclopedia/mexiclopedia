/* nav.js · demo de computadora: quita etiquetas de maqueta, escala a la ventana y une las páginas */
(function(){
var PG=(location.pathname.split('/').pop()||'s1.html').replace('.html','');
var R={ /* texto exacto (o expresión) → página */
 s1:[[/^ABRIR SOBRE$/,'o2.html'],[/^Ver tienda/,'t2.html']],
 o2:[[/^×$/,'s1.html'],[/^Ya salieron$/,'w3.html'],[/^Quedan 3/,'w3.html']],
 w3:[[/^×$/,'s1.html'],[/^VER EN MI ÁLBUM$/,'a3.html'],[/^ABRIR OTRO SOBRE$/,'o2.html']],
 rl1:[[/^EMPEZAR$/,'r1.html']],
 r1:[[/^×$/,'rl1.html'],[/^FALSO$/,'rl1.html'],[/^VERDADERO$/,'rl1.html']],
 a3:[[/^\d{4}$/,'fc1.html']],
 fc1:[[/^×$/,'a3.html']],
 n1:[[/^VER TODAS/,'n2.html'],[/^JUGAR$/,'rl1.html'],[/^VER$/,'m2.html']],
 m2:[],t2:[],k2:[],f2:[],q3:[],n2:[],p1:[],j1:[],cj1:[]
};
function go(h){location.href=h}
function init(){var st=document.createElement('style');st.textContent='.shm a{text-decoration:none;cursor:pointer}html,body{background:#1B1817}';document.head.appendChild(st);
 // etiquetas de maqueta
 document.querySelectorAll('body *').forEach(function(e){if(e.children.length)return;var t=(e.textContent||'').trim();
  if(/IDEA [A-C] ·|· Idea [A-C]$|^A · VENTANA CON LO ÚLTIMO/.test(t)){e.style.display='none'}});
 // campana del encabezado
 document.querySelectorAll('.bell').forEach(function(b){b.style.cursor='pointer';b.onclick=function(){go('n1.html')}});
 // logo = inicio
 document.querySelectorAll('.shm .lg').forEach(function(b){b.style.cursor='pointer';b.onclick=function(){go('s1.html')}});
 var rules=R[PG]||[];
 document.querySelectorAll('body *').forEach(function(e){var t=(e.textContent||'').trim();if(!t||t.length>60)return;
  for(var i=0;i<rules.length;i++){if(rules[i][0].test(t)){var h=rules[i][1];
   // elegir el elemento más pequeño que tenga ese texto
   if([].some.call(e.children,function(c){return rules[i][0].test((c.textContent||'').trim())}))return;
   e.style.cursor='pointer';e.addEventListener('click',function(ev){ev.stopPropagation();go(h)});return}}});
 // teclas
 addEventListener('keydown',function(k){if(PG=='s1'&&k.code=='Space'){k.preventDefault();go('o2.html')}
  if(PG=='rl1'&&k.key=='Enter')go('r1.html');if(PG=='r1'&&/^[fFvV]$/.test(k.key))go('rl1.html');
  if(k.key=='Escape'&&/^(o2|w3|r1|fc1|n1)$/.test(PG))go(PG=='r1'?'rl1.html':PG=='fc1'?'a3.html':'s1.html')});
 // volver al teléfono
 var a=document.createElement('a');a.href='../index.html';a.textContent='Ver en teléfono ›';
 a.style.cssText='position:fixed;right:18px;bottom:16px;z-index:99;background:#E8C272;color:#1B1817;font:800 12px Rubik,sans-serif;letter-spacing:.06em;padding:8px 12px;border-radius:99px;text-decoration:none';
 document.body.appendChild(a);
 fit();addEventListener('resize',fit);
}
function fit(){var s=Math.min(innerWidth/1440,innerHeight/900);var h=document.documentElement;h.style.transformOrigin='0 0';h.style.transform=s<1?'scale('+s+')':'none'}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',init);else setTimeout(init,0);
})();
