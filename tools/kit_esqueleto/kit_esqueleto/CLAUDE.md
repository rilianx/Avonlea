# Mejorar el esqueleto base

Este es el esqueleto de los personajes de un juego (Ana de las Tejas Verdes), sacado aparte para mejorarlo. Al terminar vuelve
al juego: se puede cambiar cómo se ve y cómo se mueve, pero no cómo se lo llama. La guía de uso está en `LEEME.md`.

## Qué tocar
- `esqueleto.js`: medidas (`TIPOS`), poses (`POSTURAS`), andar (`MARCHA`, `ESTILOS`, `andar`), transiciones, `armar`. No depende de nada.
- `dibujo.js`: cómo se ve el cuerpo es `dibujar` y lo que usa. Lo demás del archivo (`mueble`, `suelta`, `ordenar`, animales) es
  del juego y viaja con él: no borrarlo.
- `personajes.js`: solo para probar; no vuelve al juego, que tiene los suyos.
- `movimientos.js`: generado; no editarlo a mano.

## Lo que tiene que seguir igual
- Los nombres exportados, sus argumentos y lo que devuelven (`contrato.json`; lo comprueba `revisar.js`). Agregar está bien.
- Una pose son ángulos en grados, con el mismo significado y los mismos signos. Las del juego son cientos: si cambia lo que
  significa un ángulo, se rompen todas.
- Las unidades: una niña mide unas 47; los muebles del juego están a esa escala.
- Sin librerías; que ande abriendo el .html, y también con `require` en Node.
- Rápido: el juego dibuja hasta cinco personas por cuadro en un teléfono.

## Cómo trabajar
1. `node revisar.js` antes de empezar y después de cada cambio: sin ✘. Los ≈ dicen qué poses se movieron.
2. Mirar siempre: `hoja.html` (todo de una vez; `?maniqui`, `?quien=mujer`) e `index.html` (el taller), de frente, de lado y de espaldas.
3. Comentarios y nombres en español, como el resto.

Al terminar: entregar la carpeta en un .zip.
