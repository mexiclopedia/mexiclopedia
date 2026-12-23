/* El álbum como un muro de casillas numeradas: cada carta se deshace en pedacitos con los colores de su foto
   y se vuelve a armar en su casilla. La última (la más rara) va al centro, con el color de su rareza. */
/* cartas: [{el, img, n}] en el orden en que se guardan. Devuelve {guarda(i), aleja(), junta()}: al salir, la vista se aleja y todas las casillas se juntan en un punto */
function muro(cv,cartas,quieto,tono=[95,224,214]){
  const TONO=`rgb(${tono})`;
  const c=cv.getContext('2d'),R=Math.random,cl=x=>x<0?0:x>1?1:x,suave=x=>x*x*(3-2*x),NX=20,NY=28,ult=cartas.length-1;
  let W,H,k,pw,ph,sw,sh,ox,oy,fondo,sitio,ta=0,tz=0,t0=performance.now();
  const halo=(r,g,b)=>{const d=document.createElement('canvas');d.width=d.height=64;const x=d.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,`rgba(${r},${g},${b},.9)`);q.addColorStop(.3,`rgba(${r},${g},${b},.35)`);q.addColorStop(1,`rgba(${r},${g},${b},0)`);x.fillStyle=q;x.fillRect(0,0,64,64);return d};
  const ROSA=halo(228,0,124),AGUA=halo(...tono);
  /* Columna y fila de cada carta, contadas desde el centro */
  const caja=(x,a,b,w,h)=>{x.beginPath();x.roundRect(a-w/2,b-h/2,w,h,w*.07)};
  const num=(o,f)=>{let j=0,q=1e9;sitio.forEach((s,i)=>{const z=Math.abs(s[0]-o)+Math.abs(s[1]-f)*1.4;if(z<q){q=z;j=i}});return Math.max(1,cartas[j].n+(o-sitio[j][0])+(f-sitio[j][1])*4)};
  function mide(){
    const w=cv.clientWidth,h=cv.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;k=Math.min(2,devicePixelRatio||1);cv.width=W*k;cv.height=H*k;
    const an=W/H>1.1,d=an?2:1;sitio=[[-d,-1],[d,-1],[-d,1],[d,1],[0,0]];
    ph=Math.min(H*(H<520?.165:.195),W*.27*88/63);pw=ph*63/88;sw=pw*.9;sh=sw*88/63;ox=W/2;oy=H*.05+ph*1.5;
    /* Las casillas vacías se dibujan una sola vez: borde punteado y número, como en el álbum */
    const m=1.35;fondo=document.createElement('canvas');fondo.width=W*m*k;fondo.height=H*m*k;const x=fondo.getContext('2d');x.scale(k,k);x.translate(ox*m,oy*m);
    x.strokeStyle='#5B534E';x.lineWidth=1;x.setLineDash([4,3]);x.fillStyle='#857B74';x.textAlign='center';x.textBaseline='middle';x.font=`${Math.max(9,sw*.13)}px ui-monospace,Menlo,monospace`;
    const C=Math.ceil(W*m/pw/2)+1,F=Math.ceil(H*m/ph)+1;
    for(let f=-F;f<=F;f++)for(let o=-C;o<=C;o++){caja(x,o*pw,f*ph,sw,sh);x.stroke();
      x.fillText(num(o,f),o*pw,f*ph)}
    fondo.m=m;
  }
  mide();
  const cam=t=>{const u=quieto?1:suave(cl((t-t0)/5600));return 1.3-.3*u};
  function guarda(i){
    const q=cartas[i],r=q.el.getBoundingClientRect(),b=cv.getBoundingClientRect(),n=i===ult,t=performance.now(),z=cam(t);let d=null;
    q.im=q.el.querySelector('img');
    try{const e=document.createElement('canvas');e.width=NX;e.height=NY;const x=e.getContext('2d',{willReadFrequently:true}),I=q.im;x.drawImage(I,I.naturalWidth*.033,I.naturalHeight*.0145,I.naturalWidth*.934,I.naturalHeight*.93,0,0,NX,NY);d=x.getImageData(0,0,NX,NY).data}catch(e){}
    q.t0=quieto?t-9e3:t;q.dur=n?1500:1000;q.pa=[];
    if(!quieto)for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const o=(y*NX+x)*4,u=(x+.5)/NX,w=(y+.5)/NY,a=R()*6.283,f=(n?90:55)*(.3+R());
      q.pa.push({x:(r.left-b.left+u*r.width-ox)/z,y:(r.top-b.top+w*r.height-oy)/z,u:u-.5,w:w-.5,c:d?`rgb(${d[o]},${d[o+1]},${d[o+2]})`:'#5FE0D6',de:w*(n?420:260)+R()*170,du:q.dur*(.7+R()*.3),bx:Math.cos(a)*f,by:Math.sin(a)*f,g:R()*6.283,z:r.width/NX/z,v:R()<.5?-1:1})}
  }
  function cuadro(t){
    if(!cv.isConnected)return;mide();if(ta)return salida(t);
    const z=cam(t),sale=1,ent=quieto?1:cl((t-t0-1900)/900);
    c.setTransform(k,0,0,k,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);
    c.translate(ox,oy);c.scale(z,z);
    c.globalAlpha=ent*sale*.8;c.drawImage(fondo,-ox*fondo.m,-oy*fondo.m,W*fondo.m,H*fondo.m);
    /* Al caer una carta, una ola recorre las casillas vacías */
    cartas.forEach((q,i)=>{if(!q.t0||quieto)return;const n=i===ult,T=t-q.t0-q.dur*1.15,al=n?1900:650;if(T<0||T>al)return;const[a,b]=sitio[i],rad=T*(n?.62:.42)/pw,tope=n?99:2.4;
      const C=Math.ceil(W/pw/2)+1,F=Math.ceil(H/ph)+1;c.lineWidth=1.6;c.strokeStyle=n?TONO:'#E4007C';
      for(let f=-F;f<=F;f++)for(let o=-C;o<=C;o++){const D=Math.hypot(o-a,(f-b)*1.4);if(!D||D>tope)continue;const e=1-Math.abs(rad-D)/1.1;if(e<=0)continue;c.globalAlpha=e*(1-T/al)*sale*.95;caja(c,o*pw,f*ph,sw*(1+e*.05),sh*(1+e*.05));c.stroke();if(n){c.globalAlpha*=.16;c.fillStyle='#5FE0D6';c.fill()}}});
    cartas.forEach((q,i)=>{if(!q.t0)return;const n=i===ult,T=t-q.t0,x=sitio[i][0]*pw,y=sitio[i][1]*ph,arm=cl((T-q.dur*1.12)/380),bri=quieto?0:cl(1-Math.abs(T-q.dur*1.25)/(n?620:420)),e=(n?1.16:1)*(1+bri*.07),w=sw*e,h=sh*e;
      const g=w*(n?1.55:1.05)*(1+bri*.7);c.globalAlpha=((n?.42+.08*Math.sin(t/900):.16)*arm+bri*.5)*sale;c.drawImage(n?AGUA:ROSA,x-g,y-g*1.2,g*2,g*2.4);
      {c.globalAlpha=cl(T/300)*Math.sqrt(sale);caja(c,x,y,w,h);c.fillStyle='#1B1817';c.fill()}
      if(arm){c.save();c.globalAlpha=arm*sale;caja(c,x,y,w,h);c.clip();const I=q.im,iw=w*1.0702,ih=iw*I.naturalHeight/I.naturalWidth;c.drawImage(I,x-w/2-w*.0351,y-h/2-h*.0155,iw,ih);
        if(n&&!quieto){const u=((t-q.t0)%4200)/1300;if(u<1&&T>2600){const s=x-w+u*w*2.2,G=c.createLinearGradient(s-w*.3,y,s+w*.3,y+w*.2);G.addColorStop(0,'rgba(255,255,255,0)');G.addColorStop(.5,'rgba(214,255,250,.42)');G.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=G;c.fillRect(x-w/2,y-h/2,w,h)}}
        if(bri){c.globalAlpha=bri*.45*sale;c.fillStyle='#fff';c.fillRect(x-w/2,y-h/2,w,h)}c.restore();
        c.globalAlpha=arm*sale*(n?1:.55+.45*bri);c.lineWidth=n?2:1.5;c.strokeStyle=n?TONO:'#E4007C';caja(c,x,y,w+3,h+3);c.stroke()}
      if(arm<1)for(const p of q.pa){const u=cl((T-p.de)/p.du);if(T<p.de)continue;const v=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,s=Math.sin(Math.PI*Math.min(1,u*1.15)),X=x+p.u*w,Y=y+p.w*h,m=p.z*(1-v)+(w/NX*1.06)*v,a=p.v*s*2.2;
        c.globalAlpha=(1-arm)*sale;c.fillStyle=p.c;const px=p.x+(X-p.x)*v+p.bx*s,py=p.y+(Y-p.y)*v+p.by*s-s*16,l=m*(1-.35*s);
        if(s>.05){const C=Math.cos(a),S=Math.sin(a);c.save();c.transform(C,S,-S,C,px,py);c.fillRect(-l/2,-l/2,l,l);c.restore()}else c.fillRect(px-l/2,py-l/2,l,l)}
    });
    requestAnimationFrame(cuadro)}
  /* Salida: el muro entero se ve por un momento y luego gira hacia el centro, primero lo de cerca */
  let S=null;
  function salida(t){
    const lejos=W/H>1.1?.5:.44,u=suave(cl((t-ta)/1700)),z0=cam(ta),z=z0+(lejos-z0)*u,X=ox,Y=oy+(H*.46-oy)*u;
    if(!S){S=[];const C=Math.ceil(W/pw/lejos/2)+1,F=Math.ceil(H/ph/lejos/2)+2,D=Math.hypot(C,F*1.4);
      for(let f=-F;f<=F;f++)for(let o=-C;o<=C;o++){const i=sitio.findIndex(s=>s[0]===o&&s[1]===f),d=Math.hypot(o,f*1.4)/D;S.push({x:o*pw,y:f*ph,i,d,n:num(o,f),de:d*420+R()*90,g:1.5+R()*1.6,b:R()})}
      S.sort((a,b)=>b.d-a.d)}
    c.setTransform(k,0,0,k,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.translate(X,Y);c.scale(z,z);
    c.textAlign='center';c.textBaseline='middle';c.font=`${Math.max(9,sw*.13)}px ui-monospace,Menlo,monospace`;
    const T=tz?t-tz:-1,ola=(t-ta-250)/900,todo=tz?cl(T/1150):0;
    if(todo){const g=pw*(.6+todo*todo*4.6)/z*.5;c.globalAlpha=Math.min(1,todo*1.3);c.drawImage(AGUA,-g,-g,g*2,g*2)}
    for(const s of S){
      const v=T<0?0:Math.pow(cl((T-s.de)/620),2.4);if(v>=1)continue;
      const a=v*s.g,e=1-v,C=Math.cos(a),N=Math.sin(a),x=(s.x*C-s.y*N)*e,y=(s.x*N+s.y*C)*e,m=1-.75*v,l=Math.max(0,1-Math.abs(ola-s.d*1.25)/.2),luz=Math.max(l,Math.min(1,v*2.5));
      c.save();c.translate(x,y);c.rotate(a*1.4);c.scale(m,m);
      if(s.i>=0){const q=cartas[s.i],n=s.i===ult,f=n?1.16:1,w=sw*f,h=sh*f,I=q.im,iw=w*1.0702;caja(c,0,0,w,h);c.save();c.clip();c.drawImage(I,-w/2-w*.0351,-h/2-h*.0155,iw,iw*I.naturalHeight/I.naturalWidth);c.restore();c.lineWidth=2;c.strokeStyle=n?TONO:'#E4007C';c.stroke()}
      else{caja(c,0,0,sw,sh);c.globalAlpha=.8;c.lineWidth=1.2+luz*1.6;c.strokeStyle='#5B534E';if(luz<.5)c.setLineDash([4,3]);c.stroke();
        if(luz){c.setLineDash([]);c.globalAlpha=luz;c.strokeStyle=s.b<.3?'#FFE3A0':s.b<.45?'#FF6BB5':'#5FE0D6';c.stroke();c.globalAlpha=luz*.2;c.fillStyle=c.strokeStyle;c.fill()}
        if(v<.05){c.globalAlpha=.8;c.fillStyle='#857B74';c.fillText(s.n,0,0)}}
      c.restore()}
    requestAnimationFrame(cuadro)}
  requestAnimationFrame(cuadro);
  return{guarda,aleja(){ta=performance.now()},junta(){tz=performance.now()}};
}
