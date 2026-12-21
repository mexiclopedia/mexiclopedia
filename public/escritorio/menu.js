var DLK={'Sobres':'s1.html','Álbum':'a3.html','Retos':'rl1.html','Mercado':'m2.html','Tienda':'t2.html','Ranking':'k2.html','Amigos':'f2.html','Canjear código':'q3.html','Notificaciones':'n2.html','Mi perfil':'p1.html','Cómo se juega':'cj1.html','Ajustes':'j1.html'};
function MI(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(MIP[n]||'')+'</svg>'}
function menu(on){var it=['Sobres','Álbum','Retos','Mercado','Tienda','Ranking','Amigos','Canjear código','Notificaciones'];
 return '<nav class="shm"><div class="lg">MEXI<br>CLOPEDIA</div><div class="pf"><img src="../cartas/avatar.webp"><div><b>@ajolote_viajero</b><i>Colección 312 / 4 924</i></div></div>'+
 it.map(function(x){return '<a href="'+(DLK[x]||'#')+'"'+(x==on?' class="on"':'')+'>'+MI(x)+x+(x=='Notificaciones'?'<b>4</b>':x=='Retos'?'<u></u>':'')+'</a>'}).join('')+'<hr>'+
 ['Mi perfil','Cómo se juega','Ajustes'].map(function(x){return '<a href="'+DLK[x]+'">'+MI(x=='Mi perfil'?'Cuenta':x)+x+'</a>'}).join('')+'<a class="out" href="../index.html">'+MI('Cerrar sesión')+'Cerrar sesión</a></nav>'}
