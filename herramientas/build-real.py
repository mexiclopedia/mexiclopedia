# Copias «r-*.html» de las pantallas de la demo para el juego real:
# - vpool.js → vpool-real.js (cartas reales)   - bloque CIFRAS → cifras-real.js (cifras reales)
# - bo-game.js → bo-real.js (mismo puente de avisos/misiones, sin leer los datos simulados del back office)
import re, sys
ROOT = '/home/user/repo/public/'
PAGES = sys.argv[1:] or ['escena.html', 'album.html', 'mialbum.html', 'wrapped.html', 'retos-app.html', 'tienda-app.html', 'mercado-app.html',
                         'como-app.html', 'prob-app.html', 'legal-app.html', 'perfil-app.html', 'ranking-app.html']
SIN_CARTAS = {'retos-app.html', 'mercado-app.html', 'como-app.html', 'prob-app.html', 'legal-app.html'}  # páginas sin vpool.js ni bloque CIFRAS
# Cambios por página: datos reales en lugar de los de ejemplo
UN = "((location.hash.match(/-un[A-Za-z0-9_.%]*/)||[''])[0])+((location.hash.match(/-rk\\d+-pop\\d+(-dt[^-&/]*)?/)||[''])[0])"
PATCH = {
  'album.html': [("src=\"wrapped.html#inapp'", "src=\"r-wrapped.html#inapp'"),
                 ("((location.hash.match(/-dw[v0-9~]+/)||[''])[0])+'/*RSALDO*/", "((location.hash.match(/-dw[v0-9~]+/)||[''])[0])+" + UN + "+'/*RSALDO*/")],
  'wrapped.html': [('<head>', '<head><script>function WUN(){return decodeURIComponent((location.hash.match(/-un([A-Za-z0-9_.%]*)/)||[0,"jugador"])[1])}'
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
    # solo los universos que ya tienen cartas activas (orden de lib.js: 2 = Naturaleza)
    ("var UNIV=[2,0,3,4,7,11,12];", "var UNIV=[2];"),
    # pagos aún no conectados (amatista y Socio): no se simula ningún cobro
    ("function buyAma(n,tot,price,first,lvl){", "function buyAma(n,tot,price,first,lvl){toast('Los pagos llegan muy pronto · aún no se cobra nada');return;"),
    ("function confirmAma(art,q,unit,price,btn,onOk,label,retry){", "function confirmAma(art,q,unit,price,btn,onOk,label,retry){toast('Los pagos con amatista llegan muy pronto');return;"),
    ("var g=app.querySelector('.gold');if(g)g.onclick=function(){", "var g=app.querySelector('.gold');if(g)g.onclick=function(){toast('Socio llega muy pronto · aún no se cobra nada');return;"),
  ],
  'retos-app.html': [
    ('<script src="bo-real.js"></script>', '<script src="bo-real.js"></script><script src="retos-real.js"></script>'),
    ("function startQ(mode,i){MODE=mode;", "function startQ(mode,i){if(mode=='dia'&&window.RTQ&&!(DIA[i]&&DIA[i]._ok)){RTQ(DIA,i,function(){startQ(mode,i)});return}MODE=mode;"),
    ("function answer(ch){window.__rtFresh=1;stopT();", "function answer(ch){stopT();if(MODE=='dia'&&window.RTA&&!DIA[QI]._r){RTA(DIA,QI,ch,function(c){answer(c)});return}window.__rtFresh=1;"),
    ("function quitGo(){stopT();", "function quitGo(){stopT();if(MODE=='dia'&&window.RTX)RTX();"),
    ("<div class=\"dato\" style=\"border-color:'+a[0]+'\"><small>DATO</small>'+q.dato+'</div>", "'+(q.dato?'<div class=\"dato\" style=\"border-color:'+a[0]+'\"><small>DATO</small>'+q.dato+'</div>':'')+'"),
    # ámbar por pregunta según la hoja (2·2·3·3·4·5·6·7·8) y racha real de los 6 días anteriores (-wk: 0 sin jugar, 1 jugado, 2 perfecto)
    ("var WK=[['M',2],['J',0],['V',0],['S',2],['D',1],['L',2]];", "var WK=[['M',2],['J',0],['V',0],['S',2],['D',1],['L',2]];(function(){var w=(location.hash.match(/-wk([012]{6})/)||[])[1]||'000000';WK.forEach(function(x,k){x[1]=+w.charAt(k)})})();DIA.forEach(function(q,k){q.v=[2,2,3,3,4,5,6,7,8][k]});"),
  ],
  'como-app.html': [
    # catálogo real (lo escribe el shell en localStorage mxst: tot cartas activas, nu universos con cartas)
    ("México en <b>2,552 cartas</b> y <b>7 universos</b>,", "México en <b>'+MXN('tot')+' cartas</b> y <b>'+MXN('nu')+(MXN('nu')=='1'?' universo':' universos')+'</b>,"),
    ('<head>', '<head><script>function MXN(k){try{return String(JSON.parse(localStorage.getItem("mxst"))[k]||0).replace(/\\B(?=(\\d{3})+(?!\\d))/g,",")}catch(e){return "0"}}</script>'),
  ],
  'perfil-app.html': [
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
    ("<small>Coleccionista desde '+(me?'diciembre':f[4])+' 2026</small>", "<small>Coleccionista desde '+(me?PDS():f[4]+' 2026')+'</small>"),
    ("pct=(n/2552*100)", "pct=(n/CIF.TOT*100)"),
    ("stat(nf(n),'de '+nf(2552)+' cartas'", "stat(nf(n),'de '+nf(CIF.TOT)+' cartas'"),
    ("'Ver los 7 ›'", "'Ver todos ›'"),
  ],
  'ranking-app.html': [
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
  'mercado-app.html': [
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
        ("+' / 2,552';if(pfi.textContent!=ptx)", "+' / '+String(ST.tot||0).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');if(pfi.textContent!=ptx)")]
LIVE = ("function live(){if(CLO)return;MKPOLL(function(d){if(!d.abierto){parent.postMessage('mercado','*');return}NOW=MKNOW();window.__cdx=0;HIST=MKHIST();COT=+d.cot;MX=mxR();"
        "var qv=$('#qv');if(qv){qv.innerHTML=am(th(COT));qv.animate([{color:'#FF5FA8'},{color:'#fff'}],{duration:700})}"
        "var tr=$('#trd');if(tr)tr.outerHTML=trendPill();var sg=$('#sig');if(sg)sg.outerHTML=signal();var ch=$('#ch');if(ch)ch.innerHTML=chart();"
        "var bq=$('#bq');if(bq)bq.innerHTML=am(th(COT));if(P<100&&!$('.mk-sh'))refreshBar()})}\nsetInterval(live,30000);")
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
open(ROOT + 'bo-real.js', 'w', encoding='utf8').write('/* generado por herramientas/build-real.py desde bo-game.js: sin datos simulados */\n' + b)
