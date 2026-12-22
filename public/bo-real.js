/* generado por herramientas/build-real.py desde bo-game.js: sin datos simulados */
/* Puente back office → juego (demo). El back office guarda en localStorage 'mxbo';
   el juego lee de ahí avisos, regalos, códigos y textos automáticos.
   Lo que hace el jugador se guarda en 'mxpl'. */
(function(){
var W=window;
function J(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function S(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
W.BOdata=function(){return null};
W.BOpl=function(){var p=J('mxpl',{});p.seen=p.seen||{};p.got=p.got||{};p.ban=p.ban||{};p.used=p.used||{};return p};
W.BOplSave=function(p){S('mxpl',p)};
var ICB='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
var ICG='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M3.5 13h17M12 9v11.5"/><path d="M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9c2 0 5.5 0 5.5-1.5S13.5 5.5 12 9Z"/></svg>';
function live(x){return x.st=='enviado'||x.st=='activo'}
/* filas extra de la campana */
var MSN=[['Abre tu primer sobre','1 sobre con una Mística segura','home'],['Abre tu 3.er sobre','1 sobre','home'],['Abre tu 5.º sobre','1 sobre y 12 M','home'],['Descubre una carta: toca «Descúbrelo» en cualquier carta','1 sobre','album'],['Juega tu primer Reto del día','1 sobre','retos'],['Gasta tu primer ámbar','1 sobre','tienda'],['Abre un sobre de universo','1 sobre con una Legendaria segura','tienda'],['Comparte tu resultado del Reto','1 sobre','retos'],['Compra tu primer avance en el Mercado','1 sobre','mercado'],['Llena 50 casillas de tu álbum','1 sobre con una Ultra Legendaria segura','album']];
var CALN=['12 M','1 sobre sorpresa','20 ámbar','1 sobre con al menos una Legendaria','1 sobre de universo a elegir','12 M','Pack de 10 sobres con al menos una Ultra Legendaria'];
var ICM='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>';
W.BOMSROWS=function(ST){var m=ST&&ST.ms,r=[];if(!m)return r;
 if(m.i){var x=(m.am&&{7:['Confía en un amigo: en Retos o en Amigos','1 sobre con una Legendaria segura','amigos'],8:['Envía tu enlace de invitación desde Amigos','1 sobre','amigos']}[m.i])||MSN[m.i-1];if(m.ok)r.push({i:ICM,c:'#3DF5A0',t:'¡Misión '+m.i+' de 10 cumplida!',p:x[0]+'. Tu premio: '+x[1]+'.',b:'RECLAMAR',a:1,bo:{k:'ms'}});else r.push({i:ICM,c:'#8a807a',t:'Misión '+m.i+' de 10',p:x[0]+'. Premio: '+x[1]+'.',b:'VER',go:x[2],a:0,bo:{k:'msgo',go:x[2]}})}
 else if(m.kok)r.push({i:ICM,c:'#3DF5A0',t:'Calendario de bienvenida · día '+(m.k+1)+' de 7',p:'Tu regalo de hoy: '+CALN[m.k]+'.',b:'RECLAMAR',a:1,bo:{k:'ms'}});
 return r};
W.BOROWS=function(ST){var r0=W.BOMSROWS(ST),d=W.BOdata();if(!d)return r0;var p=W.BOpl(),r=r0;
 (d.rg||[]).forEach(function(g){if(g.st!='activo'||p.got[g.id])return;r.push({i:ICG,c:'#7A4FA0',t:g.mt||g.name,p:g.mp||'Tienes un regalo de Mexiclopedia.',b:'RECLAMAR',a:1,bo:{k:'rg',id:g.id}})});
 (d.av&&d.av.sent||[]).forEach(function(a){if(!live(a)||p.seen[a.id]||!a.demo)return;r.push({i:ICB,c:a.col||'#E4007C',t:a.t,p:a.p,b:a.b||'VER',go:a.go||'home',a:1,bo:{k:'av',id:a.id}})});
 var au=d.av&&d.av.auto||[];au.forEach(function(x){if(x.id=='racha'&&x.on&&ST&&ST.rd!==undefined&&ST.rd.length==0)r.push({i:ICB,c:'#E4007C',t:x.t,p:x.p,b:'JUGAR',go:'retos',a:1})});
 return r};
/* textos y apagados de los automáticos */
W.BOFIX=function(rows){var d=W.BOdata();if(!d||!d.av)return rows;var A={};(d.av.auto||[]).forEach(function(x){A[x.id]=x});
 function m(x){var t=x.t||'';if(t=='Tu reto del día te espera')return 'reto';if(t=='Tu reserva está llena')return 'llena';if(t=='La carta del día ya está en el Mercado')return 'mk';if(/^¡Ganaste/.test(t))return 'gan';if(t=='El Mercado cierra en 30 min')return 'cierre';return ''}
 return rows.filter(function(x){var k=m(x),a=A[k];if(!a)return true;if(k=='mk'&&/^Tu avance vale/.test(x.p||'')&&A.avance&&!A.avance.on){x.p='Revisa su cotización. Cierra a las 19:00.'}return a.on!==false}).map(function(x){var k=m(x),a=A[k];if(!a)return x;if(a.t&&a.t!=a.t0)x.t=a.t;if(a.p&&a.p!=a.p0&&!(k=='mk'&&/^Tu avance/.test(x.p)))x.p=a.p;return x})};
/* tocar una fila del back office */
W.BOCLICK=function(x){var d=W.BOdata()||{},p=W.BOpl(),send=W.SHSEND||function(){};
 if(x.bo.k=='ms'){BOtoast('Premio recibido');try{parent.postMessage('ms:c','*')}catch(e){}return}if(x.bo.k=='msgo'){setTimeout(function(){send(x.bo.go)},50);return}
 if(x.bo.k=='av'){p.seen[x.bo.id]=Date.now();W.BOplSave(p);setTimeout(function(){send(x.go||'home')},50);return}
 if(x.bo.k=='rg'){var g=(d.rg||[]).filter(function(y){return y.id==x.bo.id})[0];if(!g)return;p.got[g.id]=Date.now();W.BOplSave(p);
  var n=+g.n||1,tg=W.SHCAP?W.SHCAP():null;
  if(g.kind=='ambar'&&W.rwShow)W.rwShow({ama:false,n:n,sub:g.mt||g.name,tgt:tg,done:function(){send('earn:'+n);W.SHPAINT&&W.SHPAINT()}});
  else if(g.kind=='amt'&&W.rwShow)W.rwShow({ama:true,n:n,sub:g.mt||g.name,tgt:tg,done:function(){send('cd:amt:'+n);W.SHPAINT&&W.SHPAINT()}});
  else if(g.kind=='sorpresa'){send('bo:res:'+n);BOtoast(n+(n>1?' sobres sorpresa nuevos':' sobre sorpresa nuevo')+' en tu reserva');setTimeout(function(){send('home')},900)}
  else if(g.kind=='universo'){for(var i=0;i<n;i++)send('cd:pend:u'+(g.u||'3'));BOtoast('Guardado en «Por abrir»');setTimeout(function(){send('home')},900)}
  else if(g.kind=='carta'){send('cd:gift:'+(g.card||'c5')+':Mexiclopedia')}
 }};
function BOtoast(t){var e=document.createElement('div');e.style.cssText='position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:9999;background:#1B1817;color:#fff;border-radius:99px;padding:9px 16px;font:600 13px Rubik,sans-serif;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.3)';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},2400)}
W.BOtoast=BOtoast;
/* banner una sola vez por aviso o regalo nuevo */
W.BObanner=function(){if(!W.SHBAN)return;var d=W.BOdata();if(!d)return;var p=W.BOpl(),it=null;
 (d.rg||[]).forEach(function(g){if(!it&&g.st=='activo'&&!p.got[g.id]&&!p.ban[g.id])it={id:g.id,t:g.mt||g.name,p:g.mp||'',i:ICG}});
 (d.av&&d.av.sent||[]).forEach(function(a){if(!it&&live(a)&&a.demo&&!p.seen[a.id]&&!p.ban[a.id])it={id:a.id,t:a.t,p:a.p,i:ICB}});
 if(!it)return;p.ban[it.id]=1;W.BOplSave(p);W.SHBAN(it.t,it.p,it.i.replace('stroke="#fff"','stroke="currentColor"'))};
/* códigos creados en el back office */
W.BOCODES=function(){var d=W.BOdata();if(!d||!d.cd)return null;var o={};d.cd.forEach(function(c){var k=c.code.replace(/[^A-Z0-9]/g,'');
  if(c.st=='vencido')o[k]={who:c.who,expired:c.hasta||'su fecha de fin'};
  else if(c.st=='pausado'||c.st=='programado'){/* no existe todavía para el jugador */}
  else o[k]={who:c.who,kind:c.kind,label:c.label,sub:c.sub||'',col:c.col||'#E4007C',card:c.card||'c5',u:c.u||'3',n:+c.n||0,type:c.uni?'uni':'pub',bo:c.code}});return o};
W.BOcodeUsed=function(code){var p=W.BOpl();p.used[code]=(p.used[code]||0)+1;W.BOplSave(p)};
/* si el back office está abierto en otra pestaña, refrescar */
W.addEventListener('storage',function(e){if(e.key=='mxbo'){W.SHPAINT&&W.SHPAINT();setTimeout(W.BObanner,300)}});
})();
/* ---- Mercado: calendario de cartas del día del back office ---- */
(function(){var W=window;
var EXTRA={c5:['Ajolote','Ultra Legendaria','Naturaleza','cartas/c5.webp',190,'0.006 %'],c1:['Oso negro','Rara','Naturaleza','cartas/c1.webp',8,'0.4 %']};
var NM={c5:'el Ajolote',c1:'el Oso negro'};
W.BOMKIDX=function(days,ap,nm,cds){var d=W.BOdata();if(cds)for(var k in EXTRA)if(!cds[k])cds[k]=EXTRA[k].slice();if(nm)for(var k2 in NM)nm[k2]=nm[k2]||NM[k2];
 if(!d||!d.mk||!d.mk.days||!d.mk.days.length){if(ap){ap.c5=ap.c5||190;ap.c1=ap.c1||8}return}
 days.length=0;d.mk.days.forEach(function(x){days.push(x.c)});
 var pr=d.mk.pr||{};for(var c in pr){if(ap)ap[c]=+pr[c];if(cds&&cds[c])cds[c][4]=+pr[c]}if(ap){ap.c5=ap.c5||190;ap.c1=ap.c1||8}};
/* ---- Campaña activa desde el back office ---- */
W.BOCAMPON=function(){var d=W.BOdata();return !!(d&&d.camp&&d.camp.some(function(c){return c.st=='activa'}))};
/* ---- Tienda: precios del back office ---- */
W.BOPK4=function(pk){var d=W.BOdata();if(!d||!d.ti)return pk;var r=[];d.ti.filter(function(p){return p.cat=='ama'&&p.on!==false}).forEach(function(p,i){r.push([Math.min(4,i+1),+p.q,+p.q+(+p.x||0),+p.pr,p.tag||''])});return r.length?r:pk};
function money(n){return '$'+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
W.BOPRICEFIX=function(){var d=W.BOdata();if(!d||!d.ti)return;var g=function(id){var p=d.ti.filter(function(x){return x.id==id})[0];return p?+p.pr:null};
 var sm=g('socm'),sa=g('soca'),pc=g('prim');var map=[];if(sa!=null){map.push([/\$990\b/g,money(sa)]);map.push([/\$82\b/g,money(sa/12)])}if(sm!=null)map.push([/\$99\b/g,money(sm)]);if(pc!=null)map.push([/\$49\b/g,money(pc)]);
 if(!map.length)return;var fix=function(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;while(n=w.nextNode()){var t=n.nodeValue,o=t;if(t.indexOf('$')<0)continue;
   /* marca para no volver a reemplazar */ if(n.__bo===t)continue;map.forEach(function(m){t=t.replace(m[0],'\u0000'+m[1])});t=t.replace(/\u0000/g,'');if(t!=o)n.nodeValue=t;n.__bo=t}};
 fix(document.body);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(x){if(x.nodeType==1)fix(x);else if(x.nodeType==3&&x.parentNode)fix(x.parentNode)})})}).observe(document.body,{childList:true,subtree:true})};
if(/tienda-app/.test(location.pathname))document.addEventListener('DOMContentLoaded',function(){W.BOPRICEFIX()});
})();
/* ---- Correcciones de saldo hechas en el back office (Jugadores) ---- */
window.BOADJ=function(apply){var d=window.BOdata();if(!d||!d.adj||!d.adj.length)return;var p=window.BOpl();p.adj=p.adj||{};var a=0,m=0,r=0;d.adj.forEach(function(x){if(p.adj[x.id])return;p.adj[x.id]=1;a+=+x.a||0;m+=+x.m||0;r+=+x.r||0});window.BOplSave(p);if(a||m||r)apply(a,m,r)};
/* Cartas publicadas desde el back office: entran a los sobres y al álbum de la demo */
var BOUN=['Arte','Deportes','Naturaleza','Internet y cultura pop','Sabores y hogar','Genio mexicano','Música','Patrimonio y cultura','Cine','Oficios','Televisión','Historia','Mitos y leyendas'];
function BOVPADD(){try{var D=BOdata();if(!D||!D.cartas||!window.VP)return;var RN=['Común','Rara','Ultra Rara','Mística','Legendaria','Ultra Legendaria'],RZ=['C','R','UR','M','L','UL'];
 D.cartas.forEach(function(k){if(k.st!='Publicada'||!k.img)return;var id='b'+k.id,r=Math.max(0,RN.indexOf(k.rar)),un=k.uniN||BOUN[+k.uni]||'Naturaleza',n=String(k.num||9000);
  VP[id]={r:r,rz:RZ[r],l:un+' · '+k.tema,u:un,s:k.tema,n:n,t:k.n,bg:k.img.indexOf('data:')==0?k.img:(k.img.indexOf('img/')==0?'admin/'+k.img:k.img),pos:k.pos||'50% 45%',p:[k.de||k.ga||''],d:k.da||'',bo:1};
  if(window.VC){var base=null,mx=-1;Object.keys(VC).forEach(function(x){var v=VP[x];if(v&&v.u==un&&!v.bo){if(v.s==k.tema){base=VC[x];}}});if(!base)Object.keys(VC).forEach(function(x){var v=VP[x];if(!base&&v&&v.u==un&&!v.bo)base=VC[x]});
   if(base){Object.keys(VC).forEach(function(x){var c=VC[x];if(c[0]==base[0]&&c[1]==base[1])mx=Math.max(mx,c[2])});VC[id]=[base[0],base[1],mx+1]}}
  if(window.VCRR)VCRR[id]=[0,2,4,6,10,20][r];
  if(window.VCR&&k.cred){var p=k.cred.split(' · ');VCR[n]=[p[0]||'-',p[1]||'',k.credu||'']}});}catch(e){}}
function BOVPWRAP(){if(!window.VDRAW||VDRAW.bo)return;var o=VDRAW;window.VDRAW=function(p){var q=o(p);try{var P=BOpl();if(P.force&&VP[P.force]){var r=VP[P.force].r,i=r==0?0:r==1?3:4;if(q.indexOf(P.force)<0)q[i]=P.force;delete P.force;BOplSave(P)}}catch(e){}return q};VDRAW.bo=1}
/* Imagen de las cartas del back office: cartas/b<id>.webp no existe, se usa la que dibujó el back office */
function BOCIMG(src){var m=/cartas\/b([a-z0-9]+)\.webp/.exec(src||'');if(!m)return '';var D=BOdata();var k=D&&D.cartas&&D.cartas.filter(function(x){return x.id==m[1]})[0];return k&&k.cimg||''}
try{document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName=='IMG'&&!t._bo){var d=BOCIMG(t.getAttribute('src'));if(d){t._bo=1;t.src=d}}},true);
 var _ds=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:function(){return _ds.get.call(this)},set:function(v){var d=BOCIMG(v);_ds.set.call(this,d||v)},configurable:true})}catch(e){}
/* Computadora: si la demo está en modo computadora, esta pantalla se reacomoda (CSS por página en pc-css.js) */
(function(){var pc=false;try{pc=window.parent!==window&&parent.document.body.classList.contains('pc')}catch(e){}if(!pc)return;document.documentElement.classList.add('pc');var s=document.createElement('script');s.src='pc-css.js';(document.head||document.documentElement).appendChild(s)})();

/* Si el jugador sale de la pantalla antes de tocar «Recoger», el ámbar/amatista se acredita igual */
(function(){var P=null;function wrap(){var f=window.rwShow;if(!f||f._w)return;var g=function(o){if(o&&o.done){var d=o.done,called=false;o.done=function(){if(called)return;called=true;P=null;return d.apply(this,arguments)};P={o:o,run:o.done}}return f.apply(this,arguments)};g._w=1;window.rwShow=g}
 setInterval(wrap,400);wrap();
 window.addEventListener('pagehide',function(){if(!P||window.__noRwLeave)return;var o=P.o;P=null;if(!o.ama&&o.n){try{parent.postMessage('earnx:'+o.n,'*')}catch(e){}}})})();

/* ---- Misiones de bienvenida: avisar al índice y banner ---- */
(function(){var W=window;if(W.parent===W)return;
document.addEventListener('click',function(e){var el=e.target&&e.target.closest?e.target.closest('div,span,button,a'):null,t='';for(var k=0;el&&k<3;k++,el=el.parentElement){t=(el.textContent||'').trim();if(t.length<40)break}
 if(/^(Descúbrelo|DESCÚBRELO|Conoce al artista)/.test(t)){try{W.parent.postMessage('ms:d','*')}catch(x){}}
 if(/retos/.test(location.pathname)&&/Compartir|ENVIAR/.test(t)&&t.length<40){try{W.parent.postMessage('ms:s','*')}catch(x){}}},true);
W.addEventListener('message',function(e){var m=e.data;if(typeof m!='string'||m.indexOf('shell:')!=0)return;var ST;try{ST=JSON.parse(m.slice(6))}catch(x){return}var g=ST.ms;if(!g||!W.SHBAN)return;
 var key=g.i&&g.ok?'ms'+g.i:(!g.i&&g.kok?'cal'+g.k:'');if(!key)return;var p=W.BOpl();if(p.ban[key])return;p.ban[key]=1;W.BOplSave(p);
 setTimeout(function(){try{W.SHBAN(g.i?'¡Misión '+g.i+' de 10 cumplida!':'Calendario de bienvenida','Toca para reclamar tu premio.','<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>')}catch(x){}},400)});
})();
