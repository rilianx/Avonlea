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

Como `tools/cuerpo/jugar.html`, pero visto como el juego, con las personas hechas de fotos del 3D (sacadas al momento
con la cámara del juego y guardadas: cada pose, dirección y cuadro, una vez).

- **Adentro** (`piezas.js`): los muebles son los del 3D (`tools/cuerpo/casa.js`, dibujados por `dibujo.js`), vistos por la
  cámara de las personas y guardados como fotos; las paredes, con el papel, el friso y el piso del 3D. Están las doce
  piezas del plano: la cocina, la despensa, el vestíbulo, la sala, el cuarto de estar, la pieza de Matthew y, por la
  escalera, el pasillo, la pieza de Ana, la de Marilla, la de huéspedes, el cuarto de arriba de la cocina y el de costura.
- **Afuera** es el campo del juego original (el mapa de Avonlea, el suelo pintado, los árboles, las casas, el granero,
  el corral, la huerta, la bomba: `src/js/02`, `03`, `04`, `10` enteros y los dibujos de los animales y del carrito de
  `30` y `57`, juntados por `construir.js`). Se puede ir por todo Avonlea; la cámara la sigue.
- Caminar: tocar el suelo (va rodeando lo que haya —A* sobre lo mismo que ataja a Ana en el juego: el agua, las casas,
  las cercas, los troncos—; dos toques: corre) o las flechas / WASD; espacio, salta. Por la puerta de Tejas Verdes, a la
  cocina; de ahí, al vestíbulo y al cuarto de estar.
- Encima de la barra de abajo, lo que se puede hacer ahí:
  - la vaca (en el corral): ordeñar —en el banquito, con el balde; al dejar, queda con el balde de leche—, acariciarla,
    darle heno;
  - el caballo y el carrito (delante del granero): enganchar el caballo (va solo hasta el carrito), subirse a manejar
    —y entonces tocar el suelo lleva el carrito, por un camino por donde quepa; o a la puerta de Tejas Verdes, al
    granero, a La Cuesta del Huerto—, que la otra suba al lado, bajarse, desenganchar;
  - las gallinas (echarles maíz), Pelusa (acariciarla), la huerta (cortar flores), la bomba (sacar agua);
  - lo que hay en el suelo (recogerlo: hay un libro delante de la casa), lo que se tiene en la mano (leer el libro,
    dejarlo, dárselo a la otra);
  - con la otra, si está cerca: hablarle (ella escucha), darle o pedirle lo que tiene, pedirle perdón, perdonarla;
  - adentro, lo de cada pieza: sentarse a la mesa o en el sofá, tomar té o cordial, servir, avivar la estufa, buscar la
    botella en el armario, esperar junto a la ventana…
- **La vaca, el caballo y el carrito** son los del 3D (`tools/cuerpo/dibujo.js`) con la misma cámara, pintados de nuevo
  unas 15 veces por segundo mientras se ven: la vaca camina, pasta, mira a quien la acaricia y se deja ordeñar (se pone
  de costado); el caballo va delante del carrito, se da vuelta y retrocede entre las varas, que suben. El carrito, el
  caballo enganchado y quienes van arriba se dibujan juntos, pieza por pieza, así que se tapan como corresponde en
  cualquier dirección; subirse y bajarse es con el pie al piso y sentándose en el banco, y quien maneja lleva las riendas.
- Abajo, siempre: las posturas (sentarse en el suelo, agacharse, acostarse, con sus transiciones), saltar, las acciones
  del 3D (`movimientos.js`: saludar, sí, no, tocar, arreglar, empujar, conversar, bailar, caerse, lanzar; 🎞 las de
  Bandai Namco: reverencia, adiós, llamar, ¡hurra!…), los gestos del motor y qué tiene en la mano.
- Arriba: quién juega (Ana, Diana, Marilla…, y «Prueba (jeans)»; las que entran se quedan), 🔁 cambiar a la otra, 🎨 el dibujo del juego
  en vez del 3D (para comparar), ⚙ la altura de la cámara, la nitidez de las fotos, el acercamiento y la estación.

Las piezas de adentro (dibujo, puertas, sitios, por dónde no se camina, el camino) están en `piezas.js`, compartidas con
`aerea.html`.
