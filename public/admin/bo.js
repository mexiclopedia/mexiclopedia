/* Back office · demo funcional. Todo se guarda en localStorage 'mxbo' y el juego del teléfono lo lee (bo-game.js). */
var UNIS=['Arte','Deportes','Naturaleza','Internet y cultura pop','Sabores y hogar','Genio mexicano','Música','Patrimonio y cultura','Cine','Oficios','Televisión','Historia'];
var CARTAS={c1:'Oso negro · Rara',c2:'Monstruo de Gila · Ultra Rara',c3:'Coyote · Mística',c4:'Jaguar · Legendaria',c5:'Ajolote · Ultra Legendaria'};
var GOS={home:'Sobres (inicio)',retos:'Retos',mercado:'Mercado',tienda:'Tienda',album:'Mi álbum',amigos:'Amigos'};
var SEGS={todos:'Todos',inactivos:'Sin jugar 7 días',socios:'Socios',nuevos:'Cuentas nuevas'};
var SEGN={todos:31400,inactivos:4210,socios:2380,nuevos:1250};
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function SEED(){return {v:1,
 av:{auto:[
  {id:'reto',t:'Tu reto del día te espera',p:'9 preguntas, de la más fácil a la más difícil.',w:'9:00 · cada día · Reto',col:'#E4007C',on:true},
  {id:'llena',t:'Tu reserva está llena',p:'Abre un sobre para que el reloj vuelva a correr.',w:'cuando la reserva llega a 6 · Sobres',col:'#C9A227',on:true},
  {id:'mk',t:'La carta del día ya está en el Mercado',p:'Revisa su cotización. Cierra a las 19:00.',w:'9:00 · cada día · Mercado',col:'#1B1817',on:true},
  {id:'gan',t:'¡Ganaste…! Te regresaron N M',p:'Tu avance se cerró al abrir el Mercado.',w:'9:00 · si tu avance se cerró · Mercado',col:'#2BB673',on:true},
  {id:'avance',t:'Tu avance vale hoy X %',p:'Tu avance vale hoy X % de esta carta. Cierra a las 19:00.',w:'9:00 · si guardas avance · Mercado',col:'#2BB673',on:true},
  {id:'cierre',t:'El Mercado cierra en 30 min',p:'Compraste hoy: a las 19:00 tu avance pasa a mañana.',w:'18:30 · solo si compraste hoy · Mercado',col:'#1B1817',on:true},
  {id:'racha',t:'Te falta 1 día para tu sobre de racha',p:'Juega el Reto de hoy y mañana te llevas 1 sobre.',w:'20:00 · si no has jugado el Reto · Reto',col:'#E4007C',on:false}],
  sent:[
  {id:'a1',t:'Cartas nuevas de Mitos y leyendas',p:'Ya están en los sobres. ¿Cuál te sale primero?',b:'ABRIR',go:'home',seg:'todos',f:'15 dic',rec:31020,op:42,st:'enviado'},
  {id:'a2',t:'Fin de semana de ámbar doble',p:'Todo el ámbar que ganes vale el doble hasta el domingo.',b:'VER',go:'retos',seg:'todos',f:'12 dic',rec:30880,op:38,st:'enviado'},
  {id:'a3',t:'Te extrañamos: 2 sobres de regalo',p:'Vuelve hoy y recógelos en la campana.',b:'VER',go:'home',seg:'inactivos',f:'10 dic',rec:4210,op:21,st:'enviado'},
  {id:'a4',t:'Día de Muertos · último día',p:'Hoy se acaba el sobre de temporada.',b:'VER',go:'tienda',seg:'todos',f:'2 nov',rec:9540,op:47,st:'enviado'},
  {id:'a5',t:'Feliz Navidad',p:'Hoy te espera un sobre extra en la campana.',b:'VER',go:'home',seg:'todos',f:'25 dic · 9:00',st:'programado'},
  {id:'a6',t:'Último día del año',p:'Abre tus sobres antes de las 12.',b:'ABRIR',go:'home',seg:'todos',f:'31 dic · 18:00',st:'programado'},
  {id:'a7',t:'Cartas nuevas de Mitos y leyendas: 2.ª tanda',p:'Llegaron 20 cartas más.',b:'ABRIR',go:'home',seg:'todos',f:'8 ene · 9:00',st:'programado'}]},
 cd:[
  {code:'XOCH-2026',kind:'carta',card:'c5',label:'1 carta',sub:'sorpresa',who:'Xochimilco',tipo:'Lugar',desde:'1 dic',hasta:'31 ene',usos:3120,max:0,nuevas:410,st:'activo',col:'#2E6F73'},
  {code:'AJLT-ARTE',kind:'sobre',u:'3',label:'1 sobre',sub:'Internet y cultura pop',who:'@ajolotito_art',tipo:'Creador',desde:'1 dic',hasta:'15 ene',usos:1480,max:2000,nuevas:640,st:'activo',col:'#E4007C'},
  {code:'MXCL-AMBR',kind:'ambar',n:50,label:'50 ámbar',sub:'al instante',who:'Mexiclopedia',tipo:'Campaña',desde:'1 dic',hasta:'',usos:8940,max:0,nuevas:1210,st:'activo',col:'#B07A1E'},
  {code:'MUSE-0001',kind:'sobre',u:'7',label:'1 sobre',sub:'Patrimonio y cultura',who:'Museo Nacional de Antropología',tipo:'Lugar',desde:'1 dic',hasta:'30 jun',usos:212,max:500,nuevas:96,uni:true,st:'activo',col:'#2E6F73',lote:500},
  {code:'RGLO-AMTS',kind:'amt',n:5,label:'5 amatistas',sub:'al instante',who:'Un amigo',tipo:'Campaña',desde:'1 dic',hasta:'7 ene',usos:0,max:0,nuevas:0,uni:true,st:'activo',col:'#7A4FA0'},
  {code:'MUER-2025',kind:'sobre',u:'7',label:'1 sobre',sub:'Día de Muertos',who:'Día de Muertos 2025',tipo:'Campaña',desde:'30 oct',hasta:'2 de noviembre de 2025',usos:6200,max:0,nuevas:380,st:'vencido',col:'#7A4FA0'}],
 rg:[
  {id:'g1',name:'Año Nuevo · 2 sobres sorpresa',kind:'sorpresa',n:2,seg:'todos',desde:'1 ene',hasta:'8 ene',mt:'¡Feliz Año Nuevo!',mp:'Te dejamos 2 sobres sorpresa. Reclámalos antes del 8 de enero.',st:'programado',rec:0,tot:0},
  {id:'g2',name:'Nochebuena · 1 sobre sorpresa',kind:'sorpresa',n:1,seg:'todos',desde:'24 dic',hasta:'31 dic',mt:'¡Feliz Nochebuena!',mp:'Un sobre sorpresa para abrir en familia.',st:'programado',rec:0,tot:0},
  {id:'g3',name:'Te extrañamos · 2 sobres',kind:'sorpresa',n:2,seg:'inactivos',desde:'10 dic',hasta:'17 dic',mt:'Te extrañamos',mp:'Vuelve: te esperan 2 sobres.',st:'terminado',rec:1180,tot:4210},
  {id:'g4',name:'Perdón por la falla · 50 ámbar',kind:'ambar',n:50,seg:'todos',desde:'3 dic',hasta:'3 dic',mt:'Perdón por la falla',mp:'Te regalamos 50 de ámbar.',st:'terminado',rec:6020,tot:6480},
  {id:'g5',name:'Día de Muertos · sobre de temporada',kind:'universo',u:'7',n:1,seg:'todos',desde:'30 oct',hasta:'2 nov',mt:'Día de Muertos',mp:'Un sobre de temporada para ti.',st:'terminado',rec:21300,tot:29800}]
}}
function SEED2(){return {
 ti:[{id:'socm',cat:'mxn',name:'Socio · mensual',trae:'+2 sobres al día y más',pr:99,v:212},
  {id:'soca',cat:'mxn',name:'Socio · anual',trae:'',pr:990,v:8},
  {id:'a1',cat:'ama',name:'Amatista 1',q:1,x:0,pr:10,tag:'',v:117},
  {id:'a5',cat:'ama',name:'Amatista 5',q:5,x:0,pr:50,tag:'',v:64},
  {id:'a10',cat:'ama',name:'Amatista 10',q:10,x:1,pr:100,tag:'Más popular',v:58},
  {id:'a25',cat:'ama',name:'Amatista 25',q:25,x:3,pr:250,tag:'Mejor valor',v:12},
  {id:'prim',cat:'mxn',name:'Primera compra',trae:'100 amatista · 1 vez',pr:49,tag:'1 vez',v:128},
  {id:'su',cat:'amt',name:'Sobre de universo',trae:'1 sobre',pr:1,v:8920,fijo:1},
  {id:'p10',cat:'amt',name:'Pack de 10 sobres',trae:'sorpresa y universos',pr:8,v:1240,fijo:1},
  {id:'pos',cat:'camp',name:'Sobre de Posadas',trae:'5 de temporada + 1 de saldo',pr:2,tag:'Campaña · provisional',v:3615,fijo:1}],
 tisch:[{id:'s1',pid:'a10',x:2,desde:'24 dic',hasta:'27 dic'}],
 mk:{days:[],pr:{c4:80,c7:26,c3:26,c2:20,c5:190,c1:8},esp:{}},
 sb:[{id:'sp',name:'Sobre sorpresa',tipo:'Especial',sub:'Gratis · reserva',st:'activo',img:'img/sb_sp.png',band:'SOBRE SORPRESA'},
  {id:'jd',name:'Sobre de jade',tipo:'Especial',sub:'Al azar tras el 1er sobre',st:'activo',img:'img/sb_jd.png',band:'SOBRE DE JADE'},
  {id:'dm',name:'Día de Muertos 2026',tipo:'Temporada',sub:'Temporada · 1 amatista',st:'terminado',img:'img/sb_tp.png',band:'DÍA DE MUERTOS',col:'#7A4FA0'}],
 camp:[{id:'dm27',name:'Día de Muertos 2027',tipo:'Temporada',desde:'20 oct 2027',hasta:'2 nov 2027',col:'#7A4FA0',picto:'Cempasúchil',st:'borrador',paso:3,band:'DÍA DE MUERTOS',cartas:8,precio:1,pack:5,av1:'¡Llegó Día de Muertos!',av2:'Último día de Día de Muertos',mk:true}]
}}
function SEED3(){return {
 jug:[{id:'j1',u:'@ajolote_jugador',n:104233,reg:'2 nov 2026',soc:'Socio anual hasta el 2 de nov de 2027',act:'Activo hoy',amb:1240,amt:8,sal:53,pend:2,alb:612,racha:5,st:'Activa',
   log:[['hoy 9:14','Abrió 1 sobre sorpresa','Coyote (Mística) nueva · 3 repetidas → +3 M'],['hoy 9:02','Jugó el Reto del día','7 de 9 · +32 ámbar'],['ayer 18:40','Compró avance en el Mercado','Jaguar · 20 % a 77 M'],['ayer 9:00','Cierre automático','¡Ganó el Monstruo de Gila! · regresaron 4 M'],['17 dic','Compró 10 amatista','$100 MXN · Stripe']]},
  {id:'j2',u:'@ajolote.mx',n:118402,reg:'14 dic 2026',soc:'',act:'Hace 3 días',amb:180,amt:0,sal:12,pend:0,alb:96,racha:0,st:'Activa',log:[['hace 3 días','Abrió 2 sobres sorpresa','6 cartas nuevas'],['14 dic','Creó su cuenta','con Google']]},
  {id:'j3',u:'@ajolotito22',n:120977,reg:'18 dic 2026',soc:'13-17 años · permiso de padres',act:'Activo hoy',amb:40,amt:96,sal:4,pend:0,alb:61,racha:2,st:'Activa',log:[['hoy 9:30','Primera compra · 100 amatista','$49 MXN · Stripe · aprobada por su representante']]}],
 pagos:[{id:'P-20261220-0144',h:'hoy 10:12',p:'10 amatista',u:'@ajolote_jugador',m:'Stripe',v:100,st:'Pagado',ent:'11 amatista',usar:'3 amatista'},
  {id:'P-20261220-0143',h:'hoy 9:48',p:'Socio mensual',u:'@cuenta_ejemplo_4',m:'Mercado Pago',v:99,st:'Renovado',ent:'Socio 1 mes',usar:'–'},
  {id:'P-20261220-0142',h:'hoy 9:30',p:'Primera compra · 100 amatista',u:'@ajolotito22',m:'Stripe',v:49,st:'Pagado',ent:'100 amatista',usar:'96 amatista',menor:1},
  {id:'P-20261220-0141',h:'hoy 8:55',p:'Socio anual',u:'@cuenta_ejemplo_5',m:'Stripe',v:990,st:'Pagado',ent:'Socio 12 meses',usar:'–'},
  {id:'P-20261219-0140',h:'ayer 22:10',p:'25 + 3 amatista',u:'@cuenta_ejemplo_6',m:'Mercado Pago',v:250,st:'En disputa',ent:'28 amatista',usar:'28 amatista'},
  {id:'P-20261219-0139',h:'ayer 21:03',p:'Socio mensual',u:'@cuenta_ejemplo_7',m:'Stripe',v:99,st:'Fallido',ent:'–',usar:'–'},
  {id:'P-20261219-0138',h:'ayer 19:40',p:'5 amatista',u:'@cuenta_ejemplo_8',m:'Stripe',v:50,st:'Reembolsado',ent:'5 amatista',usar:'0'},
  {id:'P-20261219-0137',h:'ayer 18:02',p:'10 amatista',u:'@cuenta_ejemplo_9',m:'Mercado Pago',v:100,st:'Pagado',ent:'11 amatista',usar:'11 amatista'}],
 sol:[{id:'s1',k:'img',t:'Carta N.º 0000 · persona de ejemplo',de:'correo de su representante',h:31,msg:'«Represento a la persona de la carta N.º 0000. No autorizó el uso de su imagen y pide que la quiten del juego.»',adj:'carta poder (PDF)',st:'abierta',log:[]},
  {id:'s2',k:'img',t:'Carta N.º 0001 · persona de ejemplo',de:'correo de la persona',h:52,msg:'«Soy la persona de la carta N.º 0001 y pido que quiten mi foto.»',adj:'identificación (foto)',st:'abierta',log:[]},
  {id:'s3',k:'img',t:'Carta N.º 0002 · persona de ejemplo',de:'formulario de la página de retiro',h:66,msg:'«Pido el retiro de la carta N.º 0002.»',adj:'–',st:'abierta',log:[]},
  {id:'s4',k:'dat',t:'@cuenta_ejemplo_18 pide borrar su cuenta',de:'desde Ajustes › Mi cuenta',d:17,msg:'«Quiero borrar mi cuenta y mis datos.»',st:'abierta',log:[]},
  {id:'s5',k:'dat',t:'@cuenta_ejemplo_19 pide copia de sus datos',de:'correo',d:9,msg:'«¿Me pueden mandar una copia de mis datos?»',st:'abierta',log:[]},
  {id:'s6',k:'sop',t:'@ajolote_jugador · «no me salió la carta nueva»',de:'desde Ayuda',w:'hoy 10:02',msg:'«Abrí un sobre de universo y no me salió ninguna carta nueva.»',st:'abierta',log:[]},
  {id:'s7',k:'sop',t:'@cuenta_ejemplo_20 · «no puedo entrar»',de:'correo',w:'ayer 21:40',msg:'«No puedo entrar a mi cuenta, dice contraseña incorrecta.»',st:'abierta',log:[]}],
 team:[{id:'t0',n:'Luis',ini:'L',r:'Administrador',w:'activo ahora',mail:'(tú)'},{id:'t1',n:'Persona de ejemplo 1',ini:'P1',r:'Contenido',w:'hace 2 h',mail:'correo@ejemplo.com'},{id:'t2',n:'Persona de ejemplo 2',ini:'P2',r:'Soporte',w:'invitación enviada · 18 dic',mail:'correo2@ejemplo.com'},{id:'t3',n:'Persona de ejemplo 3',ini:'P3',r:'Solo ver cifras',w:'hace 5 días',mail:'correo3@ejemplo.com'}],
 cartas:[{id:'k1',n:'Mapache',uni:2,tema:'Mamíferos',rar:'Común',num:1817,img:'img/mapache_ph.png',cred:'Autor · CC BY-SA 4.0 · Wikimedia Commons',ga:'Parece que lava su comida, pero en realidad la moja para sentirla mejor con las manos.',de:'Lo has visto meter la comida al agua y frotarla entre las manos, como si la lavara…',da:'Su nombre viene del náhuatl mapachtli…',st:'Por validar',ola:'Ola 1',fuente:1,viva:1}],
 arts:[{id:'r1',n:'La ofrenda',camp:'Día de Muertos 2027',col:'por',a:''},{id:'r2',n:'Pan de muerto',camp:'Día de Muertos 2027',col:'por',a:''},{id:'r3',n:'Rosca de Reyes',camp:'Día de Reyes',col:'enc',a:'@ejemplo4',f:'entrega 28 dic'},{id:'r4',n:'La Catrina',camp:'Día de Muertos 2027',col:'rev',a:'@ejemplo3',f:'llegó ayer'},{id:'r5',n:'Xólotl, guía al Mictlán',camp:'Día de Muertos',col:'apr',a:'@ejemplo1',img:'../cartas/v9001.webp'},{id:'r6',n:'El gigante de Xochimilco',camp:'Full art',col:'apr',a:'@ejemplo2',img:'../cartas/v9002.webp'}],
 artistas:['@ejemplo1','@ejemplo2','@ejemplo3','@ejemplo4'],
 adj:[],
 pq:{}
}}
var D;try{D=JSON.parse(localStorage.getItem('mxbo')||'null')}catch(e){D=null}
if(!D||D.v!==1)D=SEED();var _s2=SEED2(),_s3=SEED3();for(var _k in _s2)if(!D[_k])D[_k]=_s2[_k];for(var _k3 in _s3)if(!D[_k3])D[_k3]=_s3[_k3];
D.av.auto.forEach(function(a){var s=SEED().av.auto.filter(function(x){return x.id==a.id})[0];if(s){a.t0=s.t;a.p0=s.p}});
function save(){try{localStorage.setItem('mxbo',JSON.stringify(D))}catch(e){}}
save();
function $(q,r){return (r||document).querySelector(q)}
function $$(q,r){return [].slice.call((r||document).querySelectorAll(q))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function hoy(){var d=new Date();return d.getDate()+' '+MES[d.getMonth()]}
function hora(){var d=new Date();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')}
function uid(p){return p+Date.now().toString(36)+Math.floor(Math.random()*99)}
var M=document.querySelector('main');
(function(){var st=document.createElement('style');st.textContent=
 'main [data-a],main .chip,main .pb2,main .ob2,main .tg,.mo [data-a],.mo .pb2,.mo .ob2,.mo .chip{cursor:pointer;user-select:none}'+
 'input.in,select.in,textarea.in{width:100%;font:500 14px Rubik;color:#1B1817;outline:none}textarea.in{height:64px;padding:9px 12px;resize:none;line-height:1.35}select.in{appearance:auto}'+
 'input.in:focus,select.in:focus,textarea.in:focus{border-color:#1B1817}'+
 '.mo-d{position:fixed;inset:0;background:rgba(27,24,23,.45);z-index:50;display:flex;align-items:center;justify-content:center}'+
 '.mo{background:#fff;border-radius:22px;padding:24px 28px;width:760px;max-height:820px;overflow:auto;box-shadow:0 30px 70px rgba(0,0,0,.3);display:flex;gap:26px}.mo h3{font:800 22px Rubik;margin:0 0 4px}'+
 '.mo .f2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.mo .cl{flex:1}.mo .bt{display:flex;gap:10px;margin-top:18px}'+
 '.bo-t{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:60;background:#1B1817;color:#fff;border-radius:99px;padding:11px 20px;font:600 13px Rubik;box-shadow:0 10px 26px rgba(0,0,0,.3)}'+
 '.pv{width:230px;flex:none;background:#1B1817;border-radius:28px;padding:16px 12px;align-self:flex-start}.pv .cap{color:#a89f99;font-size:10px;margin:0 4px 10px}'+
 '.pvn{background:#fff;border-radius:14px;padding:10px 12px;display:flex;gap:9px;align-items:flex-start}.pvn i{flex:none;width:26px;height:26px;border-radius:50%;background:#E4007C}.pvn b{display:block;font:700 12.5px/1.25 Rubik}.pvn small{display:block;font:400 11px/1.3 Rubik;color:#7d746d;margin-top:2px}.pvn em{flex:none;font:800 9.5px Rubik;border:1.5px solid #1B1817;border-radius:99px;padding:3px 7px;font-style:normal;margin-top:2px}'+
 '.st{font:700 12px Rubik;border-radius:99px;padding:3px 10px;border:1.5px solid}.st.activo,.st.enviado{color:#5E7D4C;border-color:#5E7D4C}.st.programado{color:#E07A1E;border-color:#E07A1E}.st.vencido,.st.terminado,.st.cancelado{color:#9a9087;border-color:#cfc6b8}.st.pausado{color:#7A4FA0;border-color:#7A4FA0}'+
 '.rw{cursor:pointer;border-radius:12px;padding-left:10px!important;padding-right:10px!important;margin:0 -10px}.rw:hover{background:#faf7f2}.rw.sel{background:#F4F0E8}'+
 '.nota{font:400 12px/1.45 Rubik;color:#7a716a;margin-top:10px}.nota b{color:#1B1817}.nota b,.kv b{display:inline!important;font:inherit!important;font-weight:700!important;margin:0!important;color:#1B1817}';
 document.head.appendChild(st)})();
function toast(t){$$('.bo-t').forEach(function(x){x.remove()});var e=document.createElement('div');e.className='bo-t';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},2600)}
function modal(html,wire){var d=document.createElement('div');d.className='mo-d';d.innerHTML='<div class="mo">'+html+'</div>';document.body.appendChild(d);d.addEventListener('mousedown',function(e){if(e.target===d)d.remove()});var c=function(){d.remove()};$$('[data-a=cerrar]',d).forEach(function(b){b.onclick=c});wire&&wire(d,c);try{var mf=sessionStorage.getItem('mxfecha');if(mf){['nf','gd','fd','cd'].forEach(function(i){var e=$('#'+i,d);if(e){e.value=i=='nf'?mf+' · 9:00':mf;e.dispatchEvent(new Event('input'))}});sessionStorage.removeItem('mxfecha')}}catch(e){}var f=$('input,textarea',d);if(f)f.focus();return d}
function fld(lbl,id,val,ph){return '<span class="fl">'+lbl+'</span><input class="in" id="'+id+'" value="'+esc(val||'')+'" placeholder="'+esc(ph||'')+'">'}
function area(lbl,id,val){return '<span class="fl">'+lbl+'</span><textarea class="in" id="'+id+'">'+esc(val||'')+'</textarea>'}
function sel(lbl,id,opts,val){if(Array.isArray(opts)){var _o={};opts.forEach(function(x){_o[x[0]]=x[1]});opts=_o}return '<span class="fl">'+lbl+'</span><select class="in" id="'+id+'">'+Object.keys(opts).map(function(k){return '<option value="'+k+'"'+(k==val?' selected':'')+'>'+esc(opts[k])+'</option>'}).join('')+'</select>'}
function pvn(t,p,b,col){return '<div class="pvn"><i style="background:'+(col||'#E4007C')+'"></i><div style="flex:1"><b>'+esc(t||'Título')+'</b><small>'+esc(p||'Texto del aviso')+'</small></div>'+(b?'<em>'+esc(b)+'</em>':'')+'</div>'}
function chips(list,on){return '<div style="margin-top:16px">'+list.map(function(c){return '<span class="chip'+(c[0]==on?' on':'')+'" data-a="tab" data-k="'+c[0]+'">'+c[1]+'</span>'}).join('')+'</div>'}
function val(id,d){var e=$('#'+id,d);return e?e.value.trim():''}
document.addEventListener('keydown',function(e){if(e.key=='Escape'){var m=$('.mo-d');if(m)m.remove()}});
/* aviso de demo al pie del menú */
(function(){var me=$('nav .me');if(me){var b=document.createElement('div');b.style.cssText='font:500 11px/1.4 Rubik;color:#8a817a;margin-bottom:10px';b.innerHTML='Demo: lo que guardas aquí llega al juego del teléfono. <a href="#" id="boreset" style="color:#E8C272">Reiniciar datos</a>';me.insertBefore(b,me.firstChild);$('#boreset').onclick=function(e){e.preventDefault();localStorage.removeItem('mxbo');localStorage.removeItem('mxpl');location.reload()}}
 $$('nav .me').forEach(function(x){x.innerHTML=x.innerHTML.replace('equipo de 2','equipo de 4')});try{$$('nav a').forEach(function(a){var b=a.querySelector('b');if(!b)return;var h=a.getAttribute('href')||'',n=null;if(/cartas/.test(h))n=(D.cartas||[]).filter(function(k){return k.st=='Por validar'}).length;if(/solicitudes/.test(h))n=(D.sol||[]).filter(function(x){return x.st=='abierta'}).length;if(n!==null){b.textContent=n;b.style.display=n?'':'none'}})}catch(e){}})();
setTimeout(function(){if(location.hash=='#nuevo'){var b=document.querySelector('[data-a=nuevo]');if(b)b.click()}},60);
function navTo(p){location.href=p}
