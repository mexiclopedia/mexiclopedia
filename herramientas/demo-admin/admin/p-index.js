/* Inicio: + CREAR, búsqueda, pendientes con cifras reales y calendario con lo programado. */
(function(){var m=$('main');
 var DSL=['do','lu','ma','mi','ju','vi','sá'],DSN=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
 $('.sub',m).textContent=DSN[T0.getDay()].charAt(0).toUpperCase()+DSN[T0.getDay()].slice(1)+' '+T0.getDate()+' de '+MESL[T0.getMonth()]+' de '+T0.getFullYear()+' · cifras de ejemplo, pendientes reales de la demo';
 /* + CREAR */
 var btn=[].filter.call(m.children,function(e){return e.textContent.trim()=='+ CREAR'})[0],dd=btn&&btn.nextElementSibling;
 var GO=['campanas.html#nuevo','sobres.html#nuevo','cartas.html#nuevo','avisos.html#nuevo','regalos.html#nuevo','codigos.html#nuevo'];
 if(btn&&dd){btn.style.cursor='pointer';dd.style.display='none';[].forEach.call(dd.children,function(it,i){it.style.cursor='pointer';it.style.background='';it.onmouseenter=function(){it.style.background='#F4F0E8'};it.onmouseleave=function(){it.style.background=''};it.onclick=function(){location.href=GO[i]}});
  btn.onclick=function(e){e.stopPropagation();dd.style.display=dd.style.display=='none'?'block':'none'};document.addEventListener('click',function(e){if(!dd.contains(e.target))dd.style.display='none'})}
 /* Búsqueda */
 var sr=$('.srch',m);if(sr){sr.innerHTML='<input id="gs" placeholder="Buscar carta, jugador, código o pago…" style="border:0;outline:0;background:none;font:500 14px Rubik;width:100%;color:#1B1817"><span>/</span>';var box=document.createElement('div');box.style.cssText='position:absolute;right:34px;top:76px;width:330px;max-height:420px;overflow:auto;background:#fff;border:1px solid #e2dbcf;border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.15);padding:6px;z-index:30;display:none';m.appendChild(box);var gs=$('#gs');
  document.addEventListener('keydown',function(e){if(e.key=='/'&&document.activeElement!=gs&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();gs.focus()}if(e.key=='Escape')box.style.display='none'});
  gs.oninput=function(){var q=gs.value.trim().toLowerCase();if(q.length<2){box.style.display='none';return}var R=[];
   (D.cartas||[]).forEach(function(k){if((k.n+' '+k.num).toLowerCase().indexOf(q)>=0)R.push(['Carta',k.n,(k.uniN||'')+' · '+k.st,'cartas.html#'+k.id])});
   if(window.VP)Object.keys(VP).forEach(function(id){var v=VP[id];if(R.length<40&&!v.bo&&v.u!='Temporada'&&(v.t+' '+v.n).toLowerCase().indexOf(q)>=0)R.push(['Carta',v.t,v.u+' · N.º '+v.n,'cartas.html#'+id])});
   var J=(D.jug||[]).concat([{id:'demo',u:'@tu_jugador'}]);J.forEach(function(j){if((j.u+' '+(j.n||'')).toLowerCase().indexOf(q)>=0)R.push(['Jugador',j.u,j.n?'N.º '+fmt(j.n):'tu cuenta de la demo','jugadores.html#'+j.id])});
   (D.cd||[]).forEach(function(c){if((c.code+' '+(c.who||'')).toLowerCase().indexOf(q)>=0)R.push(['Código',c.code,c.label+' · '+c.st,'codigos.html#'+c.code])});
   (D.pagos||[]).forEach(function(p){if(((p.id||'')+' '+(p.u||'')+' '+(p.t||'')).toLowerCase().indexOf(q)>=0)R.push(['Pago',p.t||p.id,(p.u||'')+' · '+(p.st||''),'pagos.html#'+p.id])});
   box.innerHTML=R.length?R.slice(0,30).map(function(r){return '<div data-h="'+r[3]+'" style="display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:9px;cursor:pointer"><span style="font:700 10px Rubik;letter-spacing:.08em;color:#8a817a;width:58px;text-transform:uppercase">'+r[0]+'</span><div style="flex:1;min-width:0"><b style="font:700 13.5px Rubik;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(r[1])+'</b><small style="font:500 11.5px Rubik;color:#7a716a">'+esc(r[2])+'</small></div></div>'}).join(''):'<div class="nota" style="padding:10px">Nada encontrado con «'+esc(gs.value)+'».</div>';box.style.display='block';
   $$('[data-h]',box).forEach(function(x){x.onmouseenter=function(){x.style.background='#F4F0E8'};x.onmouseleave=function(){x.style.background=''};x.onclick=function(){location.href=x.dataset.h}})};
  document.addEventListener('click',function(e){if(!box.contains(e.target)&&e.target!=gs)box.style.display='none'})}
 /* Pendientes reales */
 var pr=$$('.pr',m),so=(D.sol||[]).filter(function(s){return s.st=='abierta'}),si=so.filter(function(s){return s.k=='img'}),cv=(D.cartas||[]).filter(function(k){return k.st=='Por validar'}).length,np=4560+Object.keys(D.pq||{}).filter(function(k){return D.pq[k]&&D.pq[k].nuevo}).length;
 var mn=si.reduce(function(a,s){return Math.min(a,s.h||72)},72);
 var rows=[['solicitudes.html',si.length,si.length?'la más antigua: hace '+(72-mn)+' h de 72 h':'ninguna abierta'],['cartas.html',cv,cv?'por revisar y publicar':'nada por validar'],['mercado.html',null,null],['preguntas.html',null,'9 preguntas · banco: '+fmt(np)]];
 pr.forEach(function(r,i){var x=rows[i];if(!x)return;r.style.cursor='pointer';r.onclick=function(){location.href=x[0]};if(x[1]!==null){$('.pv0',r).textContent=x[1];if(!x[1])$('.dot',r).style.background='#5E7D4C'}if(x[2])$('small',r).textContent=x[2]});
 [].forEach.call(m.querySelectorAll('span'),function(s){var t=s.textContent.trim();if(t=='Ver reportes ›'||t=='Ver calendario completo ›'){s.style.cursor='pointer';s.onclick=function(){location.href=t=='Ver reportes ›'?'reportes.html':'calendario.html'}}});
 /* Calendario: próximas 3 semanas con lo programado */
 var cal=[].filter.call($$('.card',m),function(c){return /próximas 3 semanas/.test(c.textContent)})[0];
 if(cal){var area=cal.children[1],E=events(),N=21,W=100/N,h='',lanes=[];
  for(var i=0;i<N;i++){var d=new Date(T0);d.setDate(d.getDate()+i);h+='<div style="position:absolute;left:'+(i*W).toFixed(2)+'%;top:0;width:'+W.toFixed(2)+'%;text-align:center;font:600 10.5px Rubik;color:'+(i?'#8a817a':'#1B1817')+';border-left:1px solid #eee7dc;height:100%">'+DSL[d.getDay()]+'<br><b style="font:800 12px Rubik">'+d.getDate()+'</b></div>'}
  var end=new Date(T0);end.setDate(end.getDate()+N-1);
  E.filter(function(e){return e.b>=T0&&e.a<=end}).sort(function(a,b){return a.a-b.a}).forEach(function(e){var s=Math.max(0,Math.round((e.a-T0)/864e5)),f=Math.min(N-1,Math.round((e.b-T0)/864e5));var L=0;while(lanes[L]!==undefined&&lanes[L]>=s)L++;if(L>4)return;lanes[L]=f;
   h+='<div data-go="'+e.go+'" title="'+esc(e.n)+'" style="position:absolute;cursor:pointer;left:'+(s*W+.2).toFixed(2)+'%;width:'+((f-s+1)*W-.4).toFixed(2)+'%;top:'+(36+L*25)+'px;height:21px;border-radius:7px;background:'+TY[e.t][1]+';color:#fff;font:700 11px/21px Rubik;padding:0 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box">'+esc(TY[e.t][0]+' · '+e.n)+'</div>'});
  area.style.height=Math.max(150,40+lanes.length*25)+'px';area.innerHTML=h;$$('[data-go]',area).forEach(function(x){x.onclick=function(){location.href=x.dataset.go}})}
})();
