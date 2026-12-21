(function(){
let own={},st={ambar:50,amatista:0,saldo_m:0,reserve:3,extra:0,next_at:null,server_now:new Date().toISOString(),username:'luis',segura:null,mision:1,mision_ok:false,carga_hoy:0};let opened=0,pend=null,rt=null;
let cards=null;
const load=async()=>{if(!cards){cards=(await (await fetch('datos/cartas-naturaleza.json')).json())}return cards};
const pick=(r,ex)=>{const p=cards.filter(c=>c.rarity==r&&!ex.includes(c.id));return p[Math.floor(Math.random()*p.length)].id};
const src=()=>st.reserve>0?'reserva':st.extra>0?'regalo':st.ambar>=20?'ambar':null;
window.supabase={createClient:()=>({
 auth:{getSession:async()=>({data:{session:{user:{email:'test@ejemplo.com'}}}}),signOut:async()=>{}},
 rpc:async(n,a)=>{await load();st.server_now=new Date().toISOString();console.log('RPC '+n);
  if(n=='my_state')return{data:{...st}};
  if(n=='reclamar_mision'){if(!st.mision_ok)return{error:{message:'mision_pendiente'}};st.extra++;st.mision++;st.mision_ok=false;pend=null;return{data:{}}}
  if(n=='mi_ranking')return{data:{pos:1,pop:3,cartas:5,temas:[{u:'Naturaleza',t:'Mares, ríos y lagos',top:34},{u:'Naturaleza',t:'Paisajes',top:67}]}};if(n=='marcar_descubrelo'||n=='marcar_compartido'){return{data:null}}
  if(n=='preparar_sobre_uni'){if(st.ambar<40)return{data:{fuente:null}};const g=[];for(let i=0;i<3;i++)g.push(pick('C',g));g.push(pick('R',g));g.push(pick('UR',g));g.push(g[0]);pend=g;st._uni=1;return{data:{cartas:g,nf:'111110',mc:30,fuente:'uni_ambar',universo:a.univ}}}
  if(n=='preparar_sobre'){st._uni=0;const f=src();if(!f)return{data:{fuente:null}};if(!pend){const g=[];for(let i=0;i<3;i++)g.push(pick('C',g));g.push(pick('R',g));g.push(pick(Math.random()<.5?'UR':'M',g));const ow=Object.keys(own);g.push(ow.length?ow[0]:g[0]);pend=g}
    const seen=[];const nf=pend.map(id=>{const r=!own[id]&&!seen.includes(id);seen.push(id);return r?'1':'0'}).join('');return{data:{cartas:pend,nf,mc:30,fuente:f}}}
  if(n=='confirmar_sobre'){const f=src();if(!f||!pend)return{error:{message:'sin_sobres'}};if(st._uni){st.ambar-=40;st.uni_hoy=true;st._uni=0}else if(f=='reserva'){st.reserve--;st.next_at=new Date(Date.now()+3*3600e3).toISOString()}else if(f=='regalo')st.extra--;else st.ambar-=20;opened++;if(st.mision<=3&&opened>=[0,1,3,5][st.mision])st.mision_ok=true;
   const seen=[];let m=0;const out=pend.map((id,i)=>{const nueva=!own[id]&&!seen.includes(id);seen.push(id);const v=nueva?0:1;m+=v;return{id,nueva,m:v,tope:false,saldo:i==5}});
   pend.forEach(id=>own[id]=(own[id]||0)+1);st.saldo_m+=m;pend=null;return{data:{cartas:out,m,fuente:f}}}
  if(n=='reto_estado')return{data:{estado:rt?rt.estado:'nuevo',idx:rt?rt.idx:0,respuestas:rt?rt.resp:[],racha:0,dias:[{dia:'2026-12-19',aciertos:9,estado:'terminado'},{dia:'2026-12-20',aciertos:5,estado:'terminado'}],primero:true}};
  if(n=='reto_empezar'){if(rt&&rt.estado!='jugando')return{error:{message:'ya_jugado'}};rt=rt||{estado:'jugando',idx:0,resp:[]};return{data:{}}}
  if(n=='reto_pregunta'){const c=cards.filter(c=>c.universe=='Naturaleza')[rt.idx*7];return{data:{n:rt.idx+1,afirmacion:c.name+' vive en México.',universo:'Naturaleza',tema:c.theme,ambar:[2,2,3,3,4,5,6,7,8][rt.idx],restante:15,foto:'fi/v/'+c.num+'.jpg'}}}
  if(n=='reto_responder'){const ok=a&&a.resp===true;rt.resp.push({r:a.resp,ok});rt.idx++;if(rt.idx>=9){rt.estado='terminado';st.ambar+=20}return{data:{ok,tarde:false,respuesta:true,sabias:'Dato verificado de prueba.',gana:ok?2:0,fin:rt.idx>=9}}}
  if(n=='reto_salir'){rt.estado='salio';return{data:null}}
  return{error:{message:'?'+n}}
 },
 from:(t)=>({select:async()=>({data:Object.entries(own).map(([card_id,qty])=>({card_id,qty}))})})
})};
})();
