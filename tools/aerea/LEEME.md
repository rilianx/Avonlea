# La escena, como en el juego

`aerea.html?escena=te` muestra una escena grabada por el motor (`tools/cuerpo/escenas/<escena>.js`, la misma que
`tools/cuerpo/escena.html`) dibujada como el juego original: de arriba y de frente, a lápiz y acuarela.

- **El dibujo es el del juego**: `construir.js` junta los archivos de dibujo de `src/js` (el lápiz y la acuarela, las
  personas, la cocina de Tejas Verdes con su estufa, su mesa, su aparador, su fregadero y su escalera) en
  `dibujo_original.js`. Si el juego cambia su dibujo: `node tools/aerea/construir.js`. (Sin los títeres trazados de
  `08-titeres.js`, que el dibujo de siempre no usa.)
- **Las piezas**: la cocina es la del juego (más un sofá, que la escena necesita). El vestíbulo, al pie de la escalera,
  y el cuarto de estar —con su ventana, su armario con la botella de cordial arriba, la mesita y el sofá— están
  dibujados en `aerea.js` con el mismo lápiz.
- **Una pieza a la vez**, como en el juego: la de quien habla, o la de quien acaba de hacer algo; al cambiar, un fundido.
  Se pasa de una pieza a otra por sus puertas: la de afuera (en la cocina y en el vestíbulo), la escalera de la cocina
  (que baja al vestíbulo) y la puerta del vestíbulo al cuarto de estar. 🏠: las tres piezas juntas.
- **Qué hace cada una lo dice el motor**: adónde va, junto a qué (la estufa, la mesa, el sofá, el armario, la ventana,
  la puerta), sentada o de pie, qué tiene en la mano, con qué gesto, qué deja en la mesa. Aquí solo se decide dónde se
  para en cada pieza (las sillas de la mesa, delante de la estufa…) y por dónde camina (rodeando los muebles).
- **Gestos**: beber (la mano sube a la boca, salvo mientras habla), servir (un chorrito), buscar arriba (en puntas de
  pie), pasearse (de la ventana al medio y de vuelta), mareada (se balancea, con un remolino sobre la cabeza).
- **El tiempo**: lo que el motor hace en el mismo instante va junto; lo siguiente empieza cuando se terminaron de
  decir las líneas, llegaron las que caminaban y pasó un poco (lo que pasa en el motor, hasta 3 s). Un salto largo
  sin nadie que hable es una elipsis (fundido).
- **Botones**: ⏸/▶, ×1/×2/×4, 🏠 una pieza / las tres, 📝 lo que hace cada una, y la barra para saltar.
- Parámetros: `?escena=te`, `&casa` (las tres piezas), `&pausa`. Para probar: `AEREA.irA(segundos)`, `AEREA.estado()`.

## Fotos del 3D (playground)

`fotos.html`: cada persona de la animación 3D (`tools/cuerpo`: el esqueleto, los avatares y los gestos de las acciones
del motor) «fotografiada» con la cámara del juego, al tamaño del juego (Ana, unos 50 px), en cada dirección y en cada
cuadro de su pose o gesto. Para ver si así se puede tener, en la vista del juego, a las personas con todos sus gestos y
en ocho direcciones, sin dibujar cada gesto a mano.

- Arriba, la cocina original con dos fotos: una que hace la pose elegida (en una silla, si es sentada) y otra que
  camina alrededor de la alfombra (con la foto de la dirección en que va); a la derecha, el dibujo del juego.
- Abajo, la hoja de fotos (una fila por dirección, una columna por cuadro), como se guardaría en un PNG, con su peso.
  ⬇ la baja.
- Se elige: el personaje, la pose o el gesto (los de la escena del té primero), qué tiene en la mano, la cara, la
  altura de la cámara, el tamaño de la foto (×1 a ×4 de los px del juego), cuántos cuadros por pose, 8 o 4
  direcciones, la sombra, y si van los muebles del gesto (la mesa y la silla del 3D; por omisión no: la pieza ya
  tiene los suyos).

## Probar en la vista del juego (`jugar.html`)

Como `tools/cuerpo/jugar.html`, pero en las piezas de Tejas Verdes como en el juego, con las personas hechas de fotos
del 3D (sacadas al momento con la cámara del juego y guardadas: cada pose, dirección y cuadro, una vez).

- Caminar: tocar el suelo (va rodeando los muebles) o las flechas / WASD. Por las puertas se pasa a la pieza de al
  lado; la escalera de la cocina baja al vestíbulo.
- Encima de la barra de abajo, lo que se puede hacer en la pieza: sentarse a la mesa o en el sofá, tomar té o cordial,
  servir, avivar la estufa, lavar la loza, buscar la botella en el armario (queda en la mano; se deja en la mesa y se
  vuelve a tomar), esperar junto a la ventana o en la puerta…: va hasta el mueble y hace el gesto del motor.
- Abajo, gestos de siempre (hablar, sí, no, marearse, preocupada) y qué tiene en la mano.
- Arriba: quién juega (Ana, Diana, Marilla…; las que ya entraron se quedan en la casa), 🔁 cambiar a la otra,
  🎨 el dibujo del juego en vez de las fotos (para comparar), ⚙ la altura de la cámara y la nitidez de las fotos.

Las piezas (dibujo, puertas, sitios, por dónde no se camina, el camino) están ahora en `piezas.js`, compartidas con
`aerea.html`.
