/* Escala la maqueta de 1440×900 al tamaño de la ventana */
(function(){function f(){var s=Math.min(innerWidth/1440,innerHeight/900);document.documentElement.style.transformOrigin='0 0';document.documentElement.style.transform='scale('+s+')';document.body.parentNode.style.width='1440px'}f();addEventListener('resize',f)})();
