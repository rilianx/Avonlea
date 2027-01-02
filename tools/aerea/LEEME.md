# La escena, como en el juego

(El playground principal es el 3D, `tools/cuerpo/jugar.html`; este recibe solo los gestos y las acciones nuevas, y no se pule aparte.)

`aerea.html?escena=te` muestra una escena grabada por el motor (`tools/cuerpo/escenas/<escena>.js`, la misma que
`tools/cuerpo/escena.html`) vista como el juego: de arriba y de frente, pero con las personas y los muebles del 3D.

- **Las personas** (`personas.js`, compartido con `jugar.html`): fotos del esqueleto 3D con la cámara del juego, cada una
  hecha una vez. Los gestos son los mismos que en la escena 3D: del motor al gesto, por `DEL_MOTOR` (`gestos.js`), que usan
  las dos. También las transiciones (sentarse, levantarse), el andar mareado y lo que hace el cuerpo al hablar y escuchar.
- **Las piezas** (`piezas.js`): los muebles del 3D; ver «Adentro», más abajo.
- **Una pieza a la vez**, como en el juego: la de quien habla, o la de quien acaba de hacer algo; al cambiar, la vista se desliza hacia
  ella por el lado de la puerta (`deslizar`, piezas.js), y al salir afuera se disuelve. Solo corta, o se va a
  negro, donde el guion lo dice (`#corte`, `#corte:fundido`).
- **Cada pieza tiene su tamaño** (`w`, `h` en `PIEZAS`), parecido al del plano de la casa; `W` y `H` son lo más grande.
  Se pasa de una pieza a otra por sus puertas: la de afuera (en la cocina y en el vestíbulo), la de la cocina al vestíbulo
  y la del vestíbulo al cuarto de estar. 🏠: las tres piezas juntas.
- **Qué hace cada una lo dice el motor**: adónde va, junto a qué (la estufa, la mesa, el sofá, el armario, la ventana,
  la puerta), sentada o de pie, qué tiene en la mano, con qué gesto, qué deja en la mesa. Aquí solo se decide dónde se
  para en cada pieza (las sillas de la mesa, delante de la estufa…) y por dónde camina (rodeando los muebles).
- **Un gesto que no se repite** (servir, buscar en el armario) se ve entero antes de seguir. Si el gesto ya dejó lo que
  tenía en la mano, eso está en la mesa.
- **De frente**: en la cocina se sientan en las cabeceras de la mesa, una frente a la otra; de pie, quien no tiene nada
  entre manos mira a quien habla con ella. Quien llega de visita espera afuera, en el umbral (`esperar_en_el_umbral`): la
  puerta de adelante, cerrada, la deja ver por el vidrio, y se abre con el gesto de quien la abre (`abrir_la_puerta`: la hoja gira hacia adentro, con la mano en la manilla); después
  esa persona se corre a un lado (`atender_la_puerta`).
- **El tiempo**: lo que el motor hace en el mismo instante va junto. Los mensajes no detienen la acción: una línea espera a
  la anterior; lo que se hace, solo a que la última empiece a decirse (si en el motor pasa más de 12 s después, a que
  termine). Lo que alguien hace se ve un rato desde que llega (hasta 3 s; lo que no se repite, entero), y nadie parte
  antes de haber llegado. La narración va arriba, por su cuenta. Un salto largo sin nadie que hable es una elipsis: pasa el tiempo,
  pero nadie cambia de lugar de golpe.
  Quien va con `correr_a`, corre.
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
  - con la otra, llevarla del brazo (mareada, despacio) o hasta el sofá;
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

## De dónde salen las cosas, y servir

- La botella **está en el armario, en la repisa de arriba**: Ana la busca en las otras y no está; arrima el banquito, se sube y la
  saca (`ir_a_sacar`). Las puertas quedan abiertas y el banquito donde lo dejó (`ESTADO_PIEZAS.armario`).
- Quien espera una respuesta parte **cuando la otra termina de darla** (`puedeSeguir`).
- El vaso y las tazas **se sacan de la alacena** (`sacar_de_la_alacena`) y **se ponen en la mesa** (`poner_en_la_mesa`):
  juntas, `llevar_a_la_mesa(quien, lugar, 'vaso' | 'tazas')`, en `comun/verbos.ts`. Lo que está en la mesa se queda ahí;
  mientras alguien lo tiene en la mano no se dibuja en la mesa.
- **Dónde queda cada cosa** (`tools/cuerpo/agarres.js`, el mismo para la escena 2D y la 3D): cada vaso, taza, botella y
  tetera está en un punto de un mueble o en una mano. Para tomarla, la mano va hasta donde está (se inclina si hace falta,
  y si no llega del todo la arrastra hacia sí); al dejarla, queda donde la suelta. `HACE` dice qué toma y qué deja cada
  gesto, con qué mano y cuándo; un gesto nuevo que tome o deje algo se agrega ahí. Al principio la loza está sobre la
  alacena (`LOZA`): lo que se saca, falta. En el playground, lo que se deja en la mesa queda delante de quien lo dejó.
- **Servir** (`verter`, en `tools/cuerpo/gestos.js`): la mano va adonde la boca de la botella —o el pico de la tetera—
  queda justo sobre el vaso; `pose.botella` (cuánto se inclina), `pose.vuelca` (hacia dónde), `pose.vierte` (el chorro) y
  `pose.vaso` (lo lleno). `Esqueleto.mezclar` las conserva al pasar de una pose a otra.
- **Al lado de la visita** (`ALADO`, en `gestos.js`): para ponerle el vaso y servirle, camina hasta su lado de la mesa.
- **Sentarla** (`acomodar`, con `GE.DEL_MOTOR.sentarla`; en la escena y en jugar.html): las dos se mueven juntas —la que ayuda la
  toma de las manos, la otra retrocede hasta el asiento y se sienta—, y lo mismo al revés para pararla. `V.ay` tiene el asiento,
  quién ayuda y desde cuándo; mientras dura, ninguna hace otra cosa.
- **Las manos sobre la mesa** (`soloBrazos`, dibujo.js): quien está de pie detrás de la mesa se pinta dos veces: entera, detrás; y
  después de la mesa, solo los brazos con la mano a la altura de la tabla, y lo que tienen. Así se ve poner y servir. Al servir se inclina poco (24°): deja
  cada taza hasta donde alcanza. Y quien va a tomar algo que está en la mesa camina con las manos vacías (`solto`).
- **Afuera** (`afuera.js`, `PIEZAS.campo` en aerea.js): el mapa del juego original, el mismo de jugar.html. Quien sale por la puerta de la
  cocina aparece delante de Tejas Verdes, y los lugares del mapa (el puente) están donde están. Si va lejos, va por el camino del pueblo
  (`Afuera.porCamino`); se ve entero, y lo que se dicen al llegar se cuenta hacia atrás desde el puente. El puente se pinta debajo de quien lo cruza.
- **Beber** (`sorbo`): el vaso va de la mesa a los labios, se inclina hacia la cara (`pose.bebe`) y vuelve a descansar.
- **De espaldas**, lo que el brazo hace por delante del cuerpo queda detrás de él (`delante`, en `dibujo.js`).

## Marilla y Matthew, y el menú al tocar

- **Tocar algo** (una cosa, un animal, alguien): se acerca y sale un menú con lo que puede hacer con eso; con las personas,
  conversar, saludar, darle o pedirle lo que llevan, pedir perdón, perdonar. Las preguntas que le hacen a Ana salen abajo, y
  si acepta un recado (🧺) lo puede hacer desde el menú o la barra.
- **Marilla y Matthew viven su día** (`vivos.js`): lo decide el mundo lógico (`tools/mundo/vivo.js`; ver `tools/mundo/LEEME.md`) y
  aquí cada orden se vuelve caminar y un gesto. Si la jugadora elige a uno de los dos, su vida espera.
- **🕰**: la hora, pausa, ×1/×4/×15, saltar a las 6, 12, 18 o 22, qué hace cada uno y 👀 para seguirlo con la cámara.
- El menú, los globos, el reloj y la luz de la noche son `tools/cuerpo/vivos_ui.js`, el mismo en 2D y 3D.

**Las cosas se aprietan** (`vivos_ui.js`, `Apretar`): con el dedo encima, la cosa se hunde y se enciende un aro a sus
pies; al soltar rebota, y queda marcada mientras se va hasta ella y su menú está abierto. El menú es una rueda de fichas
que salen de la cosa misma y la siguen en la pantalla (`abrir({ …, donde })`; más de nueve: «⋯ más»). Tocarse a sí misma
abre lo que no necesita ninguna cosa (sentarse, bailar, dejar lo que lleva, los recados). La barra de lo que hay cerca ya
no se ve, salvo en el carrito.

## Cada cosa en su lugar (`lugares.js`)

- Las cosas de trabajo tienen un sitio y ahí se ven: los baldes en la cerca, el banquito al lado del poste, la escoba en
  el rincón de la cocina, la regadera y la azada en la huerta, el hacha al lado del tronco, la leña junto a la estufa.
  Cuántas hay lo dice el mundo lógico (`V.cosas`); la tabla `SITIOS2` dice dónde quedan.
- **Primero se busca, después se usa, y se devuelve.** Qué necesita cada gesto está en `UTILES` (`tools/cuerpo/gestos.js`):
  ordeñar, los baldes y el banquito; barrer, la escoba; regar, la regadera; hachar, el hacha… `conUtiles2` devuelve
  lo que sobra, trae lo que falta y recién ahí empieza. Vale para quien se maneja y para Marilla y Matthew.
- **La leche**: ordeñar deja los baldes llenos en las manos (`ordeñar`, en `docs/lenguaje/vidas/tejas_verdes.ts`). Se le pasan
  a Marilla (tocándola: «darle la leche»), que la cuela y le pide a Ana colgar los baldes en el corral; o Ana los deja en la
  cocina. Con la leña, los huevos o la ropa en la mano, Marilla dice dónde van (las charlas `…_en_la_mano`).
- Tocarse a sí misma: guardar en su lugar lo que lleva.
- **Si no está** (`buscar2`): va adonde se supone que está. Si quedó cerca de ahí, o a sus pies, la recoge sola; si no se ve,
  se pregunta «¿Dónde estará la regadera?», y hay que ir a buscarla. Al encontrarla, su menú ofrece tomarla y seguir con lo que
  iba a hacer. Si la tiene alguien a la vista, lo dice. Las cosas se pueden dejar en cualquier parte («⬇ dejar … aquí»: `SUELTAS2`).
- **El maíz**: el saco y su balde, junto al granero. Echarles maíz a las gallinas es ir por el balde, tirar tres puñados y devolverlo.
- **Saltar corriendo** (`brinco`, en `tools/cuerpo/gestos.js`): se impulsa con el pie de atrás, vuela con las piernas abiertas y
  cae en el paso en que sigue corriendo. El botón ⤴ aparece mientras corre (con el otro dedo); la barra espaciadora, siempre.
- **Leer sin silla** (`leer_apoyada`, `leer_de_guata`): afuera, si está al lado de un árbol, sentada con la espalda en el tronco; si no,
  Ana y Diana leen echadas de guata, moviendo las piernas. Tocando un árbol: leer, soñar despierta o sentarse a la sombra.
- **Pantallas grandes** (`tools/cuerpo/nitidez.js`): el lienzo tiene un tope de puntos; si va a menos de 40 cuadros por segundo,
  baja la nitidez de a poco, y si eso no ayuda la vuelve a subir.
- **Divertirse sola** (✨ arriba; `tools/cuerpo/diversiones.js`, con los adaptadores `tools/cuerpo/diversiones3d.js` y
  `tools/aerea/diversiones2d.js`): cien juegos escritos en el lenguaje (`docs/lenguaje/vidas/diversiones.ts`, la lista en
  `docs/DIVERSIONES.md`). Se juegan en ratos largos (`ratos`, ahí mismo), de 5 a 10 minutos:
  uno vuelve a sus juegos preferidos y entremedio hace otros, sin orden. En medio de cada juego pasan cosas
  (`ocurrencias`: por juego, por gesto o por manera de andar), y a las mariposas se las acecha (`al_posarse`, `al_volar`). «▶ a su aire» encadena ratos; quieta 25 segundos, Ana empieza sola; al tocar algo o moverla, para. También salen al tocar el arroyo, las flores, un árbol
  o una mariposa. `GANCHO.juegos(sitio, cuántos, cuál)` da las opciones. Dieciséis maneras de andar (`JUGANDO`, en `esqueleto.js`).
  **Lo que le pasa a uno, lo notan los demás** (`tools/cuerpo/reacciones.js` y `reacciones2d.js`; en el lenguaje, `docs/lenguaje/vidas/reacciones.ts`):
  si alguien quiere pasar, el que está parado se corre y después vuelve a su lugar; si alguien se cae —corriendo, un tropezón a veces termina
  en el suelo—, todos miran, el más cercano acude, le pregunta y vuelve a lo suyo; con un grito o un ruido se sobresaltan y se dan vuelta; también
  miran a quien llega, llama, tropieza o baila, y consuelan a quien llora. Quién nota qué, desde dónde, cada cuánto y qué dice, está en esa
  tabla. En el menú de uno mismo: 📣 gritar, 🤕 caerse. Las escenas grabadas no reaccionan solas: ahí manda el guion.
  **Nadie es un reloj** (`tools/cuerpo/humano.js`; en el lenguaje, `docs/lenguaje/vidas/descuidos.ts`): el paso y los gestos
  no llevan un ritmo parejo, y cada tanto alguien tropieza, resbala, pierde el paso, se tambalea, se equivoca o se distrae —
  Ana mucho, Marilla casi nunca (`torpeza`)—, y a veces se le escapa algo. No pasa en lo que se hace de a dos.
  En las escenas también se tropieza, siempre en el mismo momento (va con semilla), y el guion lo puede pedir con
  `#cuerpo:ana:tropezar` en una línea: tropieza la próxima vez que camine (`plan`, `guion`). La **rayuela** es imaginada (en el suelo no se ve nada): tira la piedra, avanza casilla por
  casilla, vuelve; a veces pisa la raya, pierde el equilibrio o se cae, y dice lo que corresponda (`al` en el paso del gesto).
- **Las mariposas** viven en sus rincones (`rincones`: las flores junto al arroyo y la huerta) y a veces pasa alguna.
- **Los árboles** no se transparentan: quien pasa por detrás queda detrás.

## La naturaleza (naturaleza2d.js)

- Lo mismo que en el 3D (`../cuerpo/naturaleza.js`), sobre el mapa del juego: el suelo y los árboles son los del juego en su estación; en
  noviembre, marzo y abril, que el juego no tiene, las copas ralas, desnudas o con brotes se dibujan aquí. Dolly sale por la tranquera, de la cuerda.
