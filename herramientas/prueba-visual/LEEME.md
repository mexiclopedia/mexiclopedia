# Prueba visual demo vs juego

Recorre la misma secuencia de toques en la demo (`juego.html`) y en el juego real (`app.html`, con el servidor
simulado por `mock-servidor.js`) y guarda una captura por etapa.

    cd public && python3 -m http.server 8822 &
    P=r M=mock-servidor.js node herramientas/prueba-visual/recorrido.js '<pasos JSON>'
    U=http://localhost:8822/juego.html P=d node herramientas/prueba-visual/recorrido.js '<pasos JSON>'

Pasos: ["c",x,y] toque · ["h",x,y,ms] mantener · ["w",ms] esperar · ["s"] captura (/tmp/<P>NN.png) ·
["x","texto"] toca el elemento con ese texto · ["e","js"] evalúa en la pantalla activa.
Necesita puppeteer (ruta en la primera línea) y Chrome.
