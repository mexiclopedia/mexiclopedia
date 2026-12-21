(function(){
let own={},st={ambar:30,amatista:0,saldo_m:0,reserve:3,extra:0,next_at:null,server_now:new Date().toISOString(),username:'luis',segura:null,mision:1,mision_ok:false,carga_hoy:0};let opened=0,pend=null;
let cards=null;
const load=async()=>{if(!cards){cards=(await (await fetch('datos/cartas-naturaleza.json')).json())}return cards};
const pick=(r,ex)=>{const p=cards.filter(c=>c.rarity==r&&!ex.includes(c.id));return p[Math.floor(Math.random()*p.length)].id};
const src=()=>st.reserve>0?'reserva':st.extra>0?'regalo':st.ambar>=20?'ambar':null;
window.supabase={createClient:()=>({
 auth:{getSession:async()=>({data:{session:{user:{email:'test@ejemplo.com'}}}}),signOut:async()=>{}},
 rpc:async(n)=>{await load();st.server_now=new Date().toISOString();console.log('RPC '+n);
  if(n=='my_state')return{data:{...st}};
  if(n=='reclamar_mision'){if(!st.mision_ok)return{error:{message:'mision_pendiente'}};st.extra++;st.mision++;st.mision_ok=false;pend=null;return{data:{}}}
  if(n=='mi_ranking')return{data:{pos:1,pop:3,cartas:5,temas:[{u:'Naturaleza',t:'Mares, ríos y lagos',top:34},{u:'Naturaleza',t:'Paisajes',top:67}]}};if(n=='marcar_descubrelo'||n=='marcar_compartido'){return{data:null}}
  if(n=='preparar_sobre'){const f=src();if(!f)return{data:{fuente:null}};if(!pend){const g=[];for(let i=0;i<3;i++)g.push(pick('C',g));g.push(pick('R',g));g.push(pick(Math.random()<.5?'UR':'M',g));const ow=Object.keys(own);g.push(ow.length?ow[0]:g[0]);pend=g}
    const seen=[];const nf=pend.map(id=>{const r=!own[id]&&!seen.includes(id);seen.push(id);return r?'1':'0'}).join('');return{data:{cartas:pend,nf,mc:30,fuente:f}}}
  if(n=='confirmar_sobre'){const f=src();if(!f||!pend)return{error:{message:'sin_sobres'}};if(f=='reserva'){st.reserve--;st.next_at=new Date(Date.now()+3*3600e3).toISOString()}else if(f=='regalo')st.extra--;else st.ambar-=20;opened++;if(st.mision<=3&&opened>=[0,1,3,5][st.mision])st.mision_ok=true;
   const seen=[];let m=0;const out=pend.map((id,i)=>{const nueva=!own[id]&&!seen.includes(id);seen.push(id);const v=nueva?0:1;m+=v;return{id,nueva,m:v,tope:false,saldo:i==5}});
   pend.forEach(id=>own[id]=(own[id]||0)+1);st.saldo_m+=m;pend=null;return{data:{cartas:out,m,fuente:f}}}
  return{error:{message:'?'+n}}
 },
 from:(t)=>({select:async()=>({data:Object.entries(own).map(([card_id,qty])=>({card_id,qty}))})})
})};
})();
