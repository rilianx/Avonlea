# El esqueleto común (prueba de concepto)

Un solo esqueleto para todos los personajes; lo que cambia es el avatar.

**El 3D es el principal** (`jugar.html`): las acciones y los detalles nuevos se afinan aquí. El 2D (`tools/aerea/jugar.html`) usa el mismo
cuerpo, los mismos gestos y el mismo lenguaje, así que los recibe solo; no se pule aparte.

**El mundo** — los alrededores de Tejas Verdes, donde están en el juego original: `mapa_exportar.js` lee el mapa del 2D y escribe
`mapa_datos.js` (árboles, campos, caminos, el granero, las casas del Sr. Harrison, la Sra. Lynde y Peg Bowen; 10 KB en total); `mapa3d.js` lo carga por partes (en `COSAS`, lo del patio
y lo que queda a menos de 760, o hasta donde se vea) y pinta el suelo: el pasto, los sembrados, los caminos y las sombras, con los colores del 2D. Los árboles,
en `dibujo.js`; el granero y las casas, en `casa.js` (`VECINAS`: alto, colores), con la misma mano que Tejas Verdes. Su tamaño está en
`mapa_exportar.js`, y el de los árboles en `GRANDES` (`mapa3d.js`), a la escala de la casa. Los caminos son una lista de adyacencia: los cruces del grafo del mundo
lógico (`geografia.json`) y con cuáles se une cada uno. Para agrandarlo: `ZONA` y `VECINOS` en `mapa_exportar.js`.

- Los caminos se buscan marcando solo las casillas de cada cosa (`marcar`); si algo ancho no deja pasar, `camino()` busca más lejos y, si no
  hay por dónde, llega lo más cerca que puede. Los viajes largos (`viaje`) entran y salen de la casa por el frente del patio.
- Tejas Verdes por fuera (`fachada`, en `casa.js`): cada ala se pinta entera y en orden en su propia capa —muros, techo, chimenea—, y se pega en
  franjas de arriba abajo, cada una con la hondura del muro que se ve ahí: así la gente queda delante o detrás. Con la cámara quieta, la capa se
  reusa.
- Por dentro, la casa con la misma mano que por fuera (casa.js: `raya`, `aguada`, `tabla`): el papel con ramitos, el friso y el piso de tablas, los
  marcos con veta. El pulso de cada línea sale de dónde está en el mundo, así no tiembla al moverse la cámara; con la cámara quieta, el piso y las
  paredes se pintan una vez y se reusan (`hojaQuieta`). En el 2D, lo mismo (tools/aerea/piezas.js, `fondo`).
- La granja, como en el 2D: entre el granero y la casa, el corral —se entra por la esquina que da a la casa—; frente al granero, el caballo, la
  carreta y la leña; al lado, el gallinero, con las gallinas sueltas (`gallinas3d.js`: picotean, se corren si alguien les pasa por encima, y van al
  maíz). Los sitios de cada cosa: `COSAS` (jugar.html), `SITIOS3` (lugares3d.js) y `AFUERA3` (vivos3d.js).
- La cámara de afuera se aleja tanto como la del 2D (`zoomMin`). De lejos, los árboles son copias ya pintadas (`lejano`): se pinta uno por
  tipo y giro, y se pega donde está cada uno.
- Con la cámara detrás de ella no se dibuja lo que queda fuera de la pantalla, a más de 720 o entre el ojo y ella.
- `node tools/cuerpo/medir_mapa.js [telefono] [--lento 4]`: los ms por cuadro en cada lugar, y si los caminos llegan, no atraviesan nada
  y no demoran. Antes, con los 1.712 árboles, arbustos y cercas del mapa entero puestos de una vez, esa cámara tardaba unos 230 ms por
  cuadro, y un camino por el bosque, hasta 10 s.

- `esqueleto.js` — los huesos en 3D, vistos con la cámara del juego (desde el sur, 30° arriba): las 8 direcciones
  salen de girar el mismo cuerpo. Posturas (de pie, sentada, en el suelo, agachada, acostada, sosteniendo),
  caminar y correr (los pies se apoyan quietos y las piernas salen de ahí), transiciones con el ancla fija
  (sentarse, levantarse, agacharse, acostarse…), mirar (cabeza, luego tronco) y alcanzar con la mano.
- `avatares.js` — Ana, Diana, Marilla, la Sra. Lynde, Matthew, Gilbert: medidas, pelo, ropa, colores.
  Ana, Diana y Gilbert van a la manera del anime (`nina_anime` y `nino_anime` en `TIPOS` y `FORMAS`); `?ana=normal` los muestra con
  el cuerpo de antes. Matthew tiene su propia cabeza, calcada de una lámina de seis vistas (`look.lamina: 'bigote'` → `CLAVE.bigote` en
  dibujo.js: las cinco claves de giro con su cara, piel, pelo, nuca, bigote, nariz, ojos). También Marilla, Diana, Gilbert y Ana
  (`CLAVE.marilla`, `.diana`, `.gilbert`, `.ana`) y la Sra. Lynde (`.lynde`), cada quien de su lámina. Así se le hace una cara propia a cualquiera.
  Las medidas de cada cuerpo (`avatar.cuerpo` → `TIPOS.ana`, `.diana`, `.gilbert`, `.matthew`, `.marilla`, `.lynde` en esqueleto.js) salen de la
  lámina de los seis juntos; `ancas` es de dónde nacen las piernas. La ropa, en `look`: `delantal` ({ col, abre: grados abiertos atrás, peto,
  volantes, largo }), `faja`, `cuelloAlto`, `cuelloCamisa`, `encaje`, `ancha` (mangas con vuelo, 0 a 1), `hombrera`, `recogida` (arremangada),
  `camisa` y `chaleco`, `suspensores`, `bombacho`, `botones`, `botas`, `hatCinta` (el sombrero de paja de la lámina), `maletin`.
  Los trajes: `avatar.trajes.llegada` (el vestido café, con el maletín) cambia lo que dice del `look`; `Dibujo.vestir(av, 'llegada')` lo pone y
  `vestir(av, null)` vuelve al de siempre. En los dos jugar.html, el botón 👗 (queda guardado) o `?traje=llegada`. Cuál lleva lo sabe
  el mundo lógico (`traje('ana')`): cambiarse de verdad es la acción `cambiarse`, tocando la cama de su pieza (docs/LENGUAJE.md). El maletín va en la mano que
  cuelga; si hacen falta las dos, o se sienta, queda en el suelo, al lado; adentro de la casa no se lleva, como el sombrero.
- `dibujo.js` — el dibujo a mano (lápiz doble que tiembla, acuarela), como el de antes. El grosor del lápiz crece con el
  zoom sólo hasta ×1,4; de ahí en más, apenas (`trazo`): de cerca los trazos no se ven gruesos.
- `cc0.js` → `movimientos.js` — movimientos libres (CC0) pasados al esqueleto: la Universal Animation Library
  (Standard) de Quaternius (caminar, trotar, correr, agachada, tomar de la mesa, tocar algo, arreglar de rodillas,
  empujar, conversar, sentarse, rodar, nadar, llevar las riendas…; se baja sola de itch.io la primera vez) y el robot
  de los ejemplos de three.js (RobotExpressive, de Tomás Laulhé: saludar, sí, no, pulgar, saltar). Se copia hacia
  dónde apunta cada hueso, no las medidas, así sirven para cualquier avatar.
- avatares: `gordura` (0…1) ensancha el tronco y engruesa brazos y piernas (la Sra. Lynde); una falda larga cuelga y
  tapa las piernas al andar.
- medidas a mano: `avatar.medidas = { cadera: 6.5, busto: 2, cintura: 3.2, … }` (valen sobre el tipo, la escala y la
  gordura; ver `Esqueleto.MEDIDAS`). En jugar.html, 📏 abre un panel con un deslizador y el valor de cada una; se guardan
  en el navegador y «copiar valores» las da para avatares.js. «Prueba (jeans)»: una mujer con jeans y polera corta,
  para ver bien caderas, cintura y busto.
- la cámara se puede mover para mirar (`Esqueleto.ponerCamara(alto, giro)`: alto en grados sobre el horizonte, de -40,
  desde abajo, a 90, desde arriba; giro alrededor). En jugar.html: 🎥 → «ajustar altura y giro», o con dos dedos (de lado gira, arriba y abajo
  sube o baja). Al girarla, arrastrar hacia arriba sigue siendo «hacia el fondo».
- la cola (glúteos) es una medida más, como el busto. Los dos se dibujan como dos esferas cada uno (contorno
  redondo), con sombra abajo (difusa); la cola, vista de atrás o de lado, con cada glúteo como pieza propia (una gota: abajo redonda y llena, arriba se alarga y se funde con
  la espalda; encima de la cadera, con línea sólo en la curva de abajo). Son parte de la pierna: cada uno
  cuelga de su cadera y gira a medias con su muslo (al andar, sentarse o subir la pierna se van con ella) y la raya del medio hecha sólo de sombra.
- el libro (leer): apoyado en la falda, abierto en V desde el lomo; la mano izquierda lo sostiene por el borde. Se ven
  la tapa, el canto de las hojas y renglones en cada hoja. Al pasar la página, la derecha cruza y una hoja gira sobre
  el lomo. Si la cámara está detrás de las hojas, se ve la tapa. Cerrado en una mano: tapa, lomo y canto.
- si algo falla al dibujar un cuadro, jugar.html y escena.html lo anotan en la consola (una vez) y siguen con el
  siguiente: la animación ya no se queda pegada.
- **qué tapa a qué**: se dibuja con el método del pintor, pieza por pieza: brazos, piernas, falda, cabeza, la silla, cada
  pata de la mesa y su tabla, y la vaca en patas, cuerpo, cabeza y cola (`piezas()` en `dibujo.js`). Cada pieza se
  ordena por su propia profundidad.
  - En la escena y en jugar.html, las piezas de todas las personas y de todos los muebles van a una sola lista
    (`dibujar(..., {partes})`, `mueble(..., partes, d)`), así una pierna puede quedar entre dos patas de la mesa.
  - Piezas finas: la tabla de la mesa va en 8 baldosas (`TABLA`, 4 × 2) y el cuerpo de la vaca en 4 tramos a lo largo
    (`TRAMOS`). Cada baldosa o tramo se ordena por su centro: lo que se cruza con la mesa o la vaca queda tapado sólo
    por la parte que de verdad está delante (el brazo bajo un tramo de la vaca, sobre otro).
  - Sin costuras: la tabla entera (o el cuerpo entero) se pinta una vez por cuadro en una capa aparte (`enCapa`), y
    cada pieza pega su recorte de esa capa (`recortar`: lo que proyecta su caja), montado un pixel sobre la vecina.
  - Ordeñar sin meter la cabeza en la vaca: la cabeza es grande (radio 8) y está bajo la panza. `sitioOrdeñe` (gestos.js)
    busca, para cada cuerpo, la inclinación, la cabeza y la distancia a la vaca con que la cabeza queda apoyada contra
    el costado —hundida a lo más 2,5: la mejilla— y las manos igual llegan a los pezones (la vaca, como elipsoides).
  - Lo que está sobre la mesa (el libro, el florero) se ordena después de las baldosas que tiene debajo
    (`Dibujo.sobreMesa`).
  - El libro cerrado en la mano es una caja con grosor (tapas, lomo y canto de las hojas): se ve de frente y de canto.
    Se abre sólo con las dos manos delante del pecho (al leer); al caminar, aunque las manos se acerquen, sigue cerrado.
  - El límite que queda: dentro de una pieza, el orden sigue siendo todo o nada. Para que cualquier cosa tape sólo una
    parte de otra en cualquier caso, haría falta profundidad por pixel (z-buffer, como en WebGL).
  - El cuerpo de la vaca se ordena según de qué lado está quien la ordeña: detrás de ella si la cámara está de su lado,
    delante si está del otro.
- **lo que no se atraviesa** (escena.html: `HUELLA`, `afuera`, `manosAfuera`):
  - cada mueble sólido tiene una huella rectangular en el suelo y una altura sólida (de la mesa, sólo la tabla; de la
    vaca, el cuerpo);
  - las personas son círculos de radio 6 (por su escala): no entran en las huellas —salvo en la del mueble que están
    usando: la mantequera entre las rodillas, la cama— y se deslizan por el borde;
  - entre ellas no se pisan;
  - una mano que queda dentro de algo sólido sube y se apoya encima (se recalcula el brazo);
  - en jugar.html, quien se mueve no atraviesa a la otra persona.
  - **los caminos rodean los muebles** (`caminoEntre`). El A* del motor va entre lugares (cuadrantes, piezas, puertas)
    y no sabe de muebles. Dentro de cada lugar, la escena busca otro camino con su propio A*: una grilla de 4 alrededor
    del tramo, con las huellas agrandadas por el radio de una persona. Quedan fuera los muebles que usa al salir y al
    llegar. Después estira el camino: de cada punto va derecho al más lejano que se ve. Antes de cruzar una puerta,
    espera en su sitio y sale a tiempo para llegar a su hora.
  - **umbral de deformación** (`BLANDO`): tocar o apoyarse está permitido. Una mano puede hundirse en lo que toca
    hasta: el colchón 2,5, la vaca 1,2, la mesa 0,4, lo demás 0,3. Más adentro, vuelve hasta ahí. Las personas se
    pueden rozar (la ropa cede 1,5); si se tocan a propósito (dar, recibir, perdonar), bastante más. Contra un mueble,
    la falda puede rozarlo lo que cede ese mueble.
- **las maneras de andar** (`ESTILOS`, `MANERA` en esqueleto.js): la marcha es la misma (los pies quietos en el suelo,
  la pierna sale por cinemática inversa), pero cada estilo cambia sus números y unos detalles de la pose: los brazos
  separados (`abre`) y sueltos, abriéndose y cerrándose (`aleteo`); el talón que sube atrás al despegar (`patada`); la
  rodilla alta (`rodilla`); la pierna en el aire que se abre hacia afuera (`piernaAbre`); la torsión del tronco
  (`gira`); la cabeza gacha o alta (`mira`); los saltitos (`rebote`).
  - caminar: normal, saltarina, erguida, tímida, pesada, cansada, apurada; correr: normal, atolondrada (la de una
    niña apurada, como Chihiro: echada adelante, pasos cortos y rápidos, los brazos sueltos aleteando a los lados,
    los talones que patean atrás), deportiva, trotecito, a los saltos.
  - Cada persona tiene la suya: Ana camina a saltitos y corre atolondrada; Marilla, erguida y al trotecito; Matthew,
    tímido; la Sra. Lynde, pesada; Gilbert corre deportivo; Diana, a los saltos. Vale en la escena y en el juego
    (`E.andar(av, fase, modo)` la busca sola; `E.marcha(av, modo)` da sus números, `E.velocidad` su rapidez).
  - En el juego, arriba, dos selectores (🚶 y 🏃) fijan una manera para todas (`MANERA_FIJA`), para probarlas.
  - **Las capturas de Bandai Namco** (`bandai.js` → `estilos_bn.js`): del *Bandai Namco Research Motion Dataset*
    (© BANDAI NAMCO Research Inc., **CC BY-NC 4.0**: uso no comercial, citando la fuente;
    https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset) se toman caminar, correr y correr
    a toda velocidad (dash) en 15 estilos (normal, alegre, triste, enojada, orgullosa, insegura, masculina, femenina,
    infantil, vieja, cansada, enérgica, musical, gigante, matona). De cada BVH: la cinemática directa, un ciclo limpio
    (de un apoyo del pie izquierdo adelante al siguiente, donde la velocidad ya es pareja, con precisión de medio
    cuadro), 24 cuadros pasados al esqueleto común con el mismo ajuste de `cc0.js`, lo que avanza en un ciclo y la
    altura de la cadera en largos de pierna (así no patinan los pies en ningún avatar). Aparecen como maneras «🎞 …».
    La carrera normal sale del dataset 2 (la del 1 dura menos de un ciclo); el dash normal no está.
  - Las de cada persona: Ana camina 🎞 infantil y corre atolondrada; Diana, 🎞 alegre; Marilla camina 🎞 orgullosa;
    Matthew camina 🎞 inseguro y corre 🎞 viejo; Gilbert, 🎞 enérgico. Si `estilos_bn.js` no está cargado, cada una
    vuelve a la suya hecha a mano (`RESPALDO`).
  - **Las acciones de las capturas** (`node bandai.js acciones` → `acciones_bn.js`, global `AccionesBN`): reverencia,
    despedirse, adiós con las dos manos, indicar el camino, llamar y responder (dataset 1), y saludar con la mano y
    ¡hurra! (dataset 2), en 9 estilos —los de los avatares y el normal; llamar y responder sólo existen en normal—.
    Cada una entera a 15 cuadros por segundo, sin lo quieto del comienzo y del final (el movimiento respecto a la
    cadera, con 0,3 s de margen; a lo más 7 s), en el lugar y vuelta hacia adelante (el giro del primer cuadro se
    quita); la cabeza, limitada (±35° de lado, −25°…35° arriba y abajo: es grande y se nota); en grados enteros. El
    baile no se tomó: gira tanto que no queda bien. En jugar.html son los botones 🙇 reverencia, 👋 adiós, 🙌 adiós
    (dos manos), 👉 por ahí, 📣 llamar, 🙋 ¡yo!, 🖐 hola y 🎉 ¡hurra! (`accionBN`): en el estilo de la manera de caminar
    de quien la hace, o el más parecido (`BN_PARECIDO`), o el normal; se juegan como un clip más («… 🎞 estilo»).
- **el pie de las capturas**: en la fuente, la línea del tobillo a los dedos baja aunque el pie esté plano (40° en Bandai Namco, 31° en
  Quaternius); se descuenta al generarlas (`pie` en cc0.js, `PIE` en bandai.js). Sin eso andan como con tacos. Al andar, `andarBN` pone la
  cadera a la altura justa para que la suela toque el suelo.
- **el verificador de colisiones** (`colisiones.js`, en escena.html y jugar.html): en cada cuadro revisa si alguna parte
  de un cuerpo se mete en algo sólido o en otra persona más de lo que se permite.
  - Los cuerpos son esferas (cabeza, pecho, trasero, espalda, manos, codos, rodillas) y tramos de esferas (brazos,
    antebrazos, muslos, piernas). Las cosas son cajas (mesa, estufa, fregadero, alacena, mantequera, cama, pesebre) y
    elipsoides (el cuerpo de la vaca), en su marco (`FORMAS`), también las que trae un gesto (la vaca de quien ordeña).
  - Lo permitido: lo que cede cada cosa (`BLANDO`), más 0,5; la mano, 0,8 más (se apoya); la cabeza contra la vaca, 2,5
    (la mejilla). Entre personas, 1,5 (la ropa), o 5 si se tocan a propósito (dar, recibir, perdonar).
  - Cada choque se anota con el estado completo que lo provocó: quién, la parte, con qué, qué hacía, cuánto se mete, la
    hora, la posición, el gesto y en qué momento de él, la pose entera y la cámara. Se guarda uno por clase (quién,
    parte, con qué, haciendo qué), el más hondo, y cuántas veces pasó. Queda en el navegador (localStorage).
  - ⚠ arriba dice cuántos hay. Abre la lista, de más hondo a menos: «ir» vuelve a ese momento (en la escena: esa hora,
    en pausa, siguiendo a quien chocó; en el juego: la posición, el gesto y su momento). ⬇ JSON lo descarga; ⏸ pausa el
    registro; 🗑 lo borra.
  - El primer informe de la escena entera, recorrida a ×60, está en `trazas/colisiones_escena.json`.
  - **Cuánto cede cada parte** (`CEDE`): además de lo que cede la cosa (el colchón, la piel de la vaca), el cuerpo cede
    según la parte: el busto 1,5, el trasero 1,3, el muslo 0,8, la espalda 0,6, el pelo 0,4, las mangas 0,3–0,4. Contra
    una cosa se suma a lo de la cosa; entre dos personas, lo de las dos partes (y una holgura de 0,5, o 4 si se tocan a
    propósito). La cabeza en la cama cede 2,5 más: la almohada.
  - **Los arreglos de la primera lista** (de 38 choques, suma 100,6, el peor 10 → 24, suma 32,6, el peor 4):
    - los caminos ya no atraviesan el mueble que se usa al salir o al llegar (Matthew salía de ordeñar cruzando la
      vaca): todos los muebles cuentan; si el inicio o el final caen pegados a uno, primero sale derecho al borde de su
      huella agrandada y desde ahí rodea (`caminoEntre`, `librar`). El radio del camino deja lugar a los brazos (+2,5);
    - de la cama y de la silla de la mesa no se sale caminando a través: es un salto de 0,3 s al lado (sin
      interpolar); y una cama que no se usa empuja del todo hacia afuera (las rodillas quedaban adentro);
    - en un lugar sin mueble (el potrero), el sitio repartido no cae dentro de una vaca;
    - entre personas, además de los pies, se separan la cabeza y el pecho (con lo que se inclinan).
  - Quedan roces chicos: brazos en la alacena al pasar, la mano en la mesa al comer, Ana soñando junto a la cama.
  - **El empuje general** (`Colisiones.empuje`): además de la huella de los pies, en cada cuadro se mira el cuerpo
    entero como se dibujó (cabeza, pecho, brazos, manos, piernas): si una parte se mete en algo sólido más de lo que
    ceden la cosa y esa parte, la persona se corre en el suelo hacia afuera (la dirección: por dónde sale antes de esa
    forma). Sirve para todo lo que tenga forma, sin reglas por cosa ni por acción; lo que se mete de arriba (la mano
    apoyada en la mesa) no empuja de lado. En el juego, al andar o en una acción; en la escena, a quien camina
    (también contra lo que va a usar mientras todavía camina; ya llegando —a menos de 8—, ese mueble no la empuja: si no,
    se queda andando en el lugar frente al armario). Los ajustes chicos —menos de 2,5— se hacen deslizando, sin pasos
    ni giro. Con esto, el recorrido de la escena: 24 choques, suma 26,9.
  - **Más formas sólidas**: la vaca entera (el cuello, la cabeza y las patas, no sólo el cuerpo), el caballo (barril,
    pecho, anca, cuello, cabeza, patas) y el carrito (la caja, el banco, las ruedas).
  - **El caballo en piezas** (como la vaca): cada pata, cuatro tramos del cuerpo (pintados una vez en su capa y
    recortados), la cabeza con el cuello, la cola y la sombra; quien pasa cerca queda tapado sólo por lo que de verdad
    está delante.
- **las colisiones como restricciones** (`Colisiones.ajustar`, en jugar.html; ⛓ arriba lo apaga para comparar): después
  de armar la pose, si alguna parte de arriba —cabeza, pecho, espalda, brazos, antebrazos, codos, manos— se mete en
  algo sólido más de lo que cede (la misma cuenta del verificador), se busca el cambio más chico de la pose que la
  saca: el tronco (inclinar, girar), la cabeza (de lado y arriba/abajo) y cada brazo en sus tres ángulos. Se minimiza lo
  que se mete (al cuadrado, ×100) más lo que se aparta de la pose pedida (poco: el tronco pesa más que la cabeza, y
  ésta más que los brazos), bajando de a un ángulo con pasos de 16°, 8°, 4° y 2° (a lo más ±70°, unas 160 pruebas: ~8
  ms, y sólo cuando algo choca). Se parte del ajuste del cuadro anterior, aflojado (×0,85): no salta de un cuadro al
  otro y, cuando ya no choca, vuelve sola a la pose pedida. Las piernas y el trasero no cuentan: los ponen el suelo,
  la silla o el carrito. Vale para quien juega y para la otra; sin reglas por cosa ni por acción.
- **el probador de acciones** (`node tools/cuerpo/probar_acciones.js [personas]`, con Playwright): para cada persona
  (Ana, Matthew y la Sra. Lynde, si no se dice otra cosa) y cada cosa (la mesa, la vaca, el carrito, el caballo), la
  pone pegada a la cosa, mirándola, y prueba lo que el juego ofrece ahí (comer, ordeñar, enganchar…) y las acciones
  sueltas (reverencia, ¡hurra!, tocar, empujar, arreglar, saltar…). Corre el juego cuadro por cuadro sin esperar al
  reloj, de a varias pruebas a la vez, hasta que la acción termina, y anota lo más hondo que se metió algo antes del
  ajuste y después, y el ángulo más grande que movió: ✔ libre · 🔧 se corrige · ⚠ a la fuerza (lo saca, pero moviendo
  más de 40°: ya es otra acción; mejor hacerla más lejos) · ✘ no se puede (aun ajustada, se mete) · 💥 error. Escribe
  `trazas/acciones_probadas.json` y `.md`.
- **el verificador de movimientos bruscos** (`bruscos.js`, en jugar.html: ⚡ arriba, con su lista y «ir», como ⚠): en
  cada cuadro, la aceleración de cada parte —la cadera en el mundo; la cabeza, el pecho, las manos, los codos, las
  rodillas, los tobillos y los pies, respecto a la cadera pero en los ejes del mundo, así un giro del cuerpo entero
  también cuenta—, en largos de pierna/s² (vale igual para Ana que para Matthew). Brusco: el tronco y la cabeza, más
  de 250; los brazos y las piernas, más de 500 (al correr derecho, en todas las maneras, se llega a ~150 y ~280); y
  girar andando a más de 420°/s. Si la cadera salta más de dos piernas en un cuadro, la pusieron ahí a propósito: no
  cuenta.
  - **el probador** (`node tools/cuerpo/probar_bruscos.js`): cada persona con su manera, y Ana con todas las de
    correr, hace un guion con el teclado —arranca, corre derecho, dobla, se da vuelta corriendo, frena, salta
    corriendo, pasa a caminar, se da vuelta caminando—; escribe `trazas/bruscos.json` y `.md`.
  - Lo que encontró y se arregló: (1) los clips (las acciones, los gestos, el salto, las riendas) vienen a 15 cuadros
    por segundo y se tomaba el cuadro entero anterior: a 30 o 60 por segundo iban a saltitos. Ahora `E.cuadroEn(C, t)`
    interpola entre dos cuadros. (2) Darse vuelta corriendo: el cuerpo giraba hasta ~1600°/s. Ahora el giro tiene
    tope —caminando 400°/s, corriendo 240°/s— y, si lo pedido queda muy de lado o atrás, frena mientras gira. (3) El
    salto: subía casi una pierna en un tercio de segundo y caía de golpe; ahora va en parábola, a 0,6 de pierna.
    Con eso, de 600 bruscos en el guion se pasó a 32 —y 0 con la manera de cada persona—. (4) La cabeza de los ciclos de las capturas temblaba: `bandai.js` la
    suaviza en el ciclo. Lo que queda: la cabeza de algunas capturas forzadas en Ana (masculina, cansada, matona…) al
    arrancar, frenar o doblar, entre 300 y 360.
- **el sombrero que choca** (`Colisiones.sombrero`, `pose.sombrero`): si el ala o la copa se meten en algo (la panza de
  la vaca al ordeñar, la mesa), el sombrero se ladea hacia el otro lado, como empujado: se prueban giros sobre la cabeza
  y se queda el menor que lo saca. Se acerca a ese giro de a poco, y vuelve cuando deja de chocar.
- buscar una acción (jugar.html): 🔍, al comienzo de la barra de abajo, abre un campo. Lo que se escribe deja sólo los
  botones que lo contienen, sin importar tildes ni mayúsculas; también busca por el nombre del gesto en el motor
  y por sinónimos (`SINONIMOS` en jugar.html: «café» → beber, «pan» → amasar, «fuego» → avivar…). Compara desde el
  comienzo de cada palabra: «dar» no encuentra «merendar». Enter
  hace la primera que queda; Esc, o 🔍 otra vez, cierra y vuelven todas.
- expresiones (`cara` en la pose o al dibujar; botón 🙂 en jugar.html, que las va cambiando): neutra, feliz, triste,
  llorando, enojada, sorprendida, asustada, pensativa, avergonzada, dormida (ojos, cejas, boca, rubor, lágrimas;
  pestañea solo). Están en `Dibujo.CARAS`.
- sombras (botón ☀; `sombras: false` al dibujar las quita), con fórmulas simples y una sola luz (arriba, al oeste):
  la sombra que el cuerpo echa en el suelo (cada parte llevada al suelo en la dirección de la luz); en cada parte,
  el lado contrario a la luz más oscuro; en los dobleces (rodilla, codo) el lado de adentro, más cuanto más se
  doblan; una media luna bajo el busto.
- los contornos son curvas (pasan por el medio de cada lado de los puntos), no polígonos: todo sale redondeado.
- piernas y brazos de una pieza (sin costura en la rodilla ni en el codo); con pantalones o sin ropa, cadera y
  piernas también: sólo se marca la pierna de adelante donde tapa a la otra.
- manos con dedos cuando se ven grandes (🎥 → acercar): relajada, abierta, puño, señala, agarra (con algo en la
  mano), pulgar (`pose.manos = [izq, der]`); abierta y en alto (saludando), la palma mira hacia adelante y los dedos
  se abren en abanico; en jugar.html cambian según la acción (saludar: abierta, 👍: pulgar…).
, botón 🦴 en jugar.html): un maniquí con los huesos, las articulaciones, hacia dónde
  mira y lo que se apoya en el suelo.
- `gestos.js` — los gestos básicos de las acciones del motor (los de `docs/lenguaje/comun/verbos.ts`: se_ve y
  gestos_comunes), armados sobre el esqueleto común para cualquier avatar: una postura de base, cabeza y tronco con
  claves, y las manos que van a un punto (el suelo delante, la boca, el plato, las manos de la otra) con `alcanzar`.
  Salen como clips (`Gestos.clip(avatar, nombre)`, 20 cuadros por segundo), con lo que tiene en la mano, la forma de
  las manos y la cara. Por ahora: hablar, asentir, negar, recoger (tomar), dejar (poner), entregar, recibir, comer,
  beber, leer, pedir perdón, perdonar. En jugar.html, en la barra de abajo después de «motor:»; los que van sentada
  (comer, beber, leer) primero la sientan; los que se repiten siguen hasta tocarlos otra vez o arrastrar.
  Cada uno mira dónde está (`hacerAqui`, aquí y en tools/aerea/jugar.js): leer, coser, soñar, comer y beber, en la silla o
  el sofá de la pieza —comer y beber, a la mesa— y, si no hay, en el suelo; si ya está sentada, así como está. Cocinar,
  lavar, batir, amasar, dormir u ordeñar: va hasta la estufa, el fregadero, la mantequera, la mesa, la cama o la vaca. En gestos.js,
  `enPostura(gesto, postura)`: `leer_en_el_suelo`, `leer_de_pie`, `hablar_sentada`…, el mismo gesto con otras piernas.
  Con otra persona (botón 👥: aparece al lado, Diana o Ana): entregar, recibir, hablar, pedir perdón y perdonar se
  hacen con ella. Primero camina hasta quedar de frente, a 25 de distancia; las dos se miran (la que es más baja levanta
  la cabeza) y la otra hace lo suyo a la vez —recibe, entrega, escucha (asiente de vez en cuando), perdona, pide
  perdón—; al entregar, las manos se juntan a medio camino, a la altura de las dos, y la manzana pasa de una a otra a
  la mitad. `Gestos.clip(av, nombre, { lejos, dz, mira })` arma el gesto para esa distancia y esas alturas.
  Tareas de la casa: ordeñar (sentada en un banquito al lado de una vaca, las dos manos tirando por turnos; el balde
  se va llenando y hay otro ya lleno al lado), barrer (con escoba, de un lado a otro; se puede caminar barriendo: el
  gesto pone sólo los brazos y la cabeza sobre lo que hagan las piernas) y revolver la olla (en la estufa, la cuchara
  de palo en círculos y la otra mano en el asa; de vez en cuando prueba). Las cosas sueltas del gesto (vaca, baldes,
  estufa con olla, fuego y vapor) van en `pose.objetos` ({cosa, en, giro, antes, …}, con `en` medido desde el suelo
  bajo la cadera) y las dibuja `dibujo.js`; la vaca es de dibujo, entera (patas, ubre, cuernos, rumia, cola que se
  mueve). Al empezar a ordeñar queda de espaldas a la cámara, con la vaca de costado al fondo; si se gira la cámara y
  la vaca queda delante, se dibuja translúcida para que se vea a la que ordeña.
  Avivar el fuego: se agacha frente a la estufa, saca un tronco de la pila de al lado, la puerta se abre, lo mete y
  el fuego sube (queda de lado a la cámara para que se vea la puerta). Coser: sentada de frente, la tela en la falda
  tomada con la izquierda; la aguja sube con el hilo y vuelve a entrar un poco más allá.
  Comer y tomar té, en la mesa: el plato servido delante, la otra mano apoyada.
  Fregar (en el fregadero: el plato sobre el agua, la otra mano lo friega en círculos, y cada tanto lo enjuaga; al
  lado, la loza lavada), amasar (de pie a la mesa: las dos manos empujan la masa y la recogen, con harina alrededor) y
  batir mantequilla (sentada, la mantequera entre las rodillas, el palo arriba y abajo).
  Dar de comer a los animales (en el corral, con la horqueta: saca heno del montón de al lado, lo levanta y lo tira al
  pesebre, y las briznas caen; el motor solo dice que anda por el corral con heno, la escena lo pone junto al pesebre).
  Dormir (acostada en la cama —la cadera a la altura del colchón, con `alto`—, la cabeza en la almohada, tapada con la
  frazada de retazos que sube y baja con la respiración; de vez en cuando gira la cabeza; las z suben) y soñar despierta
  (sentada frente a la ventana, el mentón en la mano, mirando afuera; suspira y ladea la cabeza; una nube con lo que
  imagina).
- `agarres.js` — lo que se toma y se deja: dónde está cada vaso, taza, botella y tetera, y cómo llega la mano hasta ahí
  (ver `tools/aerea/LEEME.md`).
- `casa.js` · `plano.html` — **la casa en el mapa real**. El plano de Tejas Verdes (`docs/lenguaje/comun/mundo.ts`,
  `planos`) es la casa del mapa a escala: sus piezas llenan el rectángulo de la casa en el mapa del juego (224×130 px →
  el plano 410×240). De ahí una sola escala: el plano × 1.4 = el mundo (la cocina, 350×224; una persona mide unos 60); el mapa × 2.56 = el mundo (un cuadrante, 307). El tablero sabe sus metros (`mundo.ts`: `metro` 14.7 px del mapa por metro, `paso` 78 m por minuto): el motor cruza los cuadrantes y las piezas a paso de verdad —no al del mapa de Avonlea, que está apretado— y la escena camina a ese mismo paso (`VJ`, unas 49 unidades por segundo).
  El granero, el cerco del corral, los caminos y la puerta de la casa quedan donde están en el mapa (`exportar.js` los
  deja en `tablero.cosas` y `tablero.caminos`; `escena.js` los pasa a la escena). Del plano se arma todo solo: los muros
  (los bordes de las piezas, unidos; los de afuera, más gruesos), las puertas (las de entre piezas y la del patio), las
  ventanas (en lo que da afuera, una o dos por pieza, lejos de las puertas), la escalera (recta, pegada al muro del
  vestíbulo, del muro de enfrente hasta la puerta del pasillo; quien va por ella sube de escalón en escalón: `zEscalera`) y el techo a dos aguas. La
  escalera está en el vestíbulo, entre la puerta de adelante y la cocina (ver «El plano», más abajo). `plano.html` dibuja el sitio y los dos
  pisos en planta (con los muebles de `Casa.AMUEBLADO`, que es también lo que usa la escena).
  En la escena, los dos pisos van uno encima del otro (arriba, a `ALTO` = 80). Adentro, la cámara está DENTRO de la
  pieza: un ojo a la altura de los ojos (62), con perspectiva (`E.perspectiva`: los muros, el suelo y el cielo,
  recortados por el plano del ojo; cada persona y cada mueble, a la escala de su distancia, dibujado en su lugar). Se ve
  la pieza entera alrededor, con los muros completos, las ventanas y las puertas como vanos oscuros; lo de las otras
  piezas, no. Dos maneras (🎥): «fija» —el ojo en la esquina de la pieza que mejor le ve la cara a quien se filma, quieto
  mientras siga ahí— o «sigue» —de frente y un poco de lado, sin salir de la pieza—. Con ✋ libre, la vista de siempre
  (desde lejos: los muros del fondo). Desde afuera la casa está cerrada (muros, ventanas, puerta, chimenea) y quien está
  adentro no se ve; la casa nunca se vuelve transparente: si taparía a quien se sigue, la cámara gira lo menos posible
  (y si hace falta sube un poco) hasta un ángulo libre (`giroLibre`). La puerta de afuera sale hacia el lado del muro
  donde está (la de adelante, al norte; la de la cocina, al sur), y afuera el camino rodea la planta real de la casa
  (`CASA.alas`): nadie la atraviesa ni se queda parado dentro de ella. Cada piso tiene lo suyo para el
  verificador (la cama de arriba no choca con quien está en la cocina), y afuera se camina
  rodeando la casa y el granero. Las vacas, dentro del cerco del mapa.
- `escena.html` — **el traductor**: una escena que el motor lógico vivió, dibujada sola. `node tools/mundo/escena.js`
  vive unas horas del mundo (las vidas de Tejas Verdes, o una situación) y anota lo que se ve de cada uno: dónde está,
  por dónde va, qué hace, su cuadro (postura, mirada, mano, gesto) y lo que dice; queda en `escenas/`. La página lo
  convierte en cuerpos: los cuadrantes y la casa en el mapa (ver `casa.js`: por las puertas, y arriba por la escalera),
  los muebles fijos (la estufa, la mesa, la vaca, las camas…), cada cuadro en un gesto de `gestos.js` (echar al fuego →
  avivar, revolver, ordeñar, comer, recoger, entregar, recibir, dejar…) o, si no hay, en su postura con lo que tiene en
  la mano; quien hace algo junto a un mueble se pone donde su gesto lo necesita. Lo que dicen sale en globos. El tiempo
  del juego corre a tiempo real (un minuto del juego es un minuto; ×10 y ×60 adelantan); la cámara la maneja un **director**
  (🎬): cuenta la escena en planos. Cada plano tiene sujeto, distancia (general, medio, primer plano) y ángulo (de
  frente a lo que hace, de tres cuartos, alternando el lado de un plano a otro). Hay un plano de ubicación, general y
  alto, con el nombre del lugar y la hora, la primera vez que se llega a cada lugar. Las conversaciones empiezan con el
  plano de las dos y siguen con plano/contraplano por encima del hombro de quien escucha, siempre del mismo lado de la
  línea entre ellas. Al caminar hay travelling, con aire delante; al hacer algo, un acercamiento lento. Los planos duran
  al menos ~2 s; si uno pasa de ~8 s, cambia de ángulo o de distancia. Hay franjas negras y viñeta. **La cámara
  no corta**: al cambiar de plano viaja del que estaba al nuevo (`viajar`, `moverCam`), y de una pieza a otra lo que se
  veía se disuelve en lo nuevo. El plano `hombro` del guion queda en las dos, arrimada a quien habla. Con el botón de una persona, el director filma solo a esa persona; ✋ libre (o arrastrar, o la
  rueda) deja la cámara a mano: arrastrar gira la cámara, la rueda acerca.
  Cuando alguien trabaja con algo grande delante (la vaca, la estufa, la mantequera…), el director elige el lado
  desde el que eso queda detrás de la persona. La vaca no entra en esa regla: si queda delante, tapa entera a quien
  ordeña (sin transparencia). Al ordeñar, el director abre el plano para que entre la vaca. La leche cae en chorros
  de cada pezón mientras esa mano aprieta, salpica en el balde, y el balde se llena según el tiempo que lleva ordeñando:
  `Gestos.leche(av, pose, k)` pone la leche según cuánto lleva (k, de 0 a 1): lleno el primero, lo corre a su izquierda, acerca el
  otro y lo llena; con los dos llenos, termina. Son los 15 minutos de `ordeñar` en el lenguaje (`V.avance`), a diez segundos cada
  uno; sin el lenguaje, `LECHE_MIN`. Si se lo pide quien juega, la cámara va sola hacia su izquierda y después vuelve (`tomaDeOrdeñe`).
  **La vaca** (`vaca()` en `dibujo.js`): un barril con la cruz y las caderas marcadas y la panza caída; las patas de
  atrás con el corvejón; un cuello largo y una cabeza alargada que gira y se alza desde la cruz. La ubre cuelga bajo
  la panza y se dibuja antes que el cuerpo, así que sólo asoma por abajo. Se mueve sola, con ruido suave y una semilla
  por vaca (no van al mismo ritmo):
  - respira, rumia a ratos y parpadea;
  - sacude las orejas;
  - la cola se mece y a veces da un coletazo;
  - de vez en cuando levanta una pata y la cambia de lugar.
  Con `pasta: true` baja la cabeza al pasto y cada tanto la levanta despacio; la del corral vecino pasta.
  La mesa mide 48 × 24 (la de la cocina de Tejas Verdes, 64 × 34: `ma`/`mb`; quien se sienta a una mesa más ancha que
  la del gesto queda más atrás en lo que sobra, y los dos del mismo lado, a ±18 en vez de ±11), con un puesto de un lado y dos del otro. Quien es bajita (Ana, Diana) come y toma té en una silla
  más alta, con los pies colgando, para que el pecho le quede sobre la tabla como a los grandes (`aLaMesa`, en `gestos.js`).
  **Azar controlado** (`VARIA`): cada uno hace los gestos a su manera. Un gesto que se repite empieza en un punto
  cualquiera de su vuelta y cada vuelta va un poco más rápida o más lenta (± `vel`). Al terminar una vuelta, a veces
  (probabilidad `pausa`) se detiene un rato (`dura`) y levanta la vista hacia un lado (`mira`, en grados). Al comer, las
  tres ya no van coordinadas. Todo sale de una semilla (quién, qué gesto, desde cuándo), así que la escena se ve
  siempre igual. `?t=segundos&pausa` abre en un momento.
  Cuando un gesto trae su propio mueble (la estufa, el fregadero, la mantequera, la vaca), se dibuja ese, ordenado con el
  cuerpo; la mesa, que es de todos, es la de la escena.
  Ahora: «Una mañana en Tejas Verdes» (`escenas/manana.js`, el día 5 a las 5:51; la historia, en `docs/lenguaje/historias/manana`: pocos planos, generales y quietos):
  ```
  node tools/mundo/escena.js --situacion una_manana --paso 0.05 --salida tools/cuerpo/escenas/manana.js
  ```
- `jugar.html` — para probar con el dedo (o el teclado): arrastrar camina hacia ese lado, más lejos corre; doble
  toque salta; botones a la vista para sentarse, agacharse, al suelo, acostarse, saludar, sí, no, bailar, caerse,
  y para cambiar de personaje.
  - **las cosas del mundo** (`COSAS`): una mesa con un libro encima y una vaca; y la otra persona (👥). Al
    acercarse a una, aparece encima de la barra de abajo lo que se puede hacer con ella:
    - la mesa: comer, beber, amasar. Camina sola hasta el sitio de la mesa más cerca (dos lados, tres puestos por
      lado), se sienta si el gesto es sentada, y lo hace con la mesa del mundo: el plato, la masa y lo demás que pone
      el gesto quedan sobre esa mesa (`sitioGesto`, como `sitio` en la escena);
    - el libro (al pie del manzano): recogerlo, agachándose donde llega la mano. Con
      él en la mano: leer, dejarlo (en el suelo) o dárselo
      a la otra persona;
    - la vaca: ordeñarla (desde su costado, en el banquito: la vaca del gesto queda donde estaba la del mundo) o
      acariciarla. Acariciada, gira la cabeza hacia quien la acaricia, sacude las orejas, cierra los ojos a gusto, mece
      despacio la cola y dice «muu…» (`ob.caricia`). Ordeñada, cada tanto mira hacia atrás a quien la ordeña, da más
      coletazos y a veces muge (`ob.ordeñe`, también en la escena);
    - la otra persona: hablarle, pedir perdón, perdonar, darle el libro o pedírselo (la que lo tiene lo lleva en la
      mano; si se va, lo deja en el suelo).
    - el carrito y el caballo (`CA`, `moverCaballo`, `enCarro`, `manejar`):
      - **enganchar**: va hasta la cabeza del caballo y lo lleva de la brida (camina a su lado, una mano arriba) hasta
        delante del carrito; lo da vuelta con pasitos y lo hace retroceder entre las varas (las patas andan al revés);
        después, al lado de su paleta, abrocha los tirantes y las varas suben de apoyadas en el suelo a los flancos;
      - **subirse**: por el lado más cerca, junto a la rueda: un pie arriba —la pierna se alza— y sube al piso del
        carrito (`PISO`); ahí se sienta en el banco con la transición de sentarse, más alto (`yo.lift`, como la cama
        en la escena; `CARRO_ALTO`: la base del trasero —su esfera en la postura sentada— justo sobre la tabla, para que
        no se hunda en el banco). El banco es para tres (`D.CARRO.asientos`): quien maneja va en el asiento de su lado;
        si de ese lado ya va la otra, sube por el otro;
      - **la otra también sube** (`subirOtra`, `bajarOtra`, `enCarroDe`, botones «🙋 que suba …» y «👋 que se baje …»):
        camina hasta el lado libre —rodeando por detrás si estaba del otro—, sube igual y se sienta en el asiento de ese
        lado, con las manos en la falda, mirando el camino; va con el carrito mientras se maneja, y se baja con él
        detenido. Mientras va arriba no se puede desenganchar;
      - **manejar**: sentada, con las riendas (las manos del clip «llevar las riendas»; las riendas van de cada mano
        al bocado, cayendo un poco). Las flechas o el dedo dicen hacia dónde y qué tan rápido (al paso o, con Mayús /
        el dedo lejos, al trote). El carrito gira sobre su eje —no en el lugar— y el caballo va adelante, con su paso;
        las ruedas giran lo que avanzan. No pasa por encima de la mesa, la vaca ni la otra persona: ahí se detiene;
      - **bajarse** (detenido): se para y baja por el lado; **desenganchar**: suelta los tirantes, las varas bajan y el
        caballo sale caminando de entre ellas.
      - El caballo (`caballo()` en dibujo.js): castaño, crin y cola oscuras, lista blanca; camina al paso con las
        cuatro patas en su orden (los cascos se alzan y avanzan), cabecea; quieto, respira, mueve las orejas, la cola, y
        a ratos baja la cabeza (no si está «atento»: de la brida o enganchado). Lleva brida, collera y silleta.
      - El carrito (`carrito()`): caja de tablas ancha para tres, dos ruedas altas de rayos, banco con respaldo y dos
        varas; en piezas (cada rueda, cada lado, cada vara, el piso con la sombra, la tabla de atrás, la de adelante, y
        el banco y el respaldo en tres tramos, uno por asiento), para que quien va sentada quede bien entre ellas: la
        tabla de su asiento, siempre debajo (su pieza va baja); su tramo de respaldo, detrás o delante según la cámara.
        Quien va arriba se dibuja con `dz` (`D.dibujar(…, { dz })`): su profundidad cuenta lo alzada que va, para
        ordenarse bien con las piezas del carrito.
    - Para llegar, rodea lo que haya (`camino`: el mismo A* fino de la escena) y no atraviesa la mesa ni la vaca, salvo
      la que va a usar. Arrastrar el dedo mientras va, la detiene. La «manzana» de los gestos de tomar y dar se cambia
      por lo que de verdad se toma o se da.
- `ver.html` — verlo moverse en las 8 direcciones (elegir avatar y movimiento).
- `anime.html` — las mismas poses moviendo un modelo anime 3D (VRM; la muestra de pixiv, que permite usarla y
  modificarla), para comparar estilos. Usa three.js y three-vrm desde jsdelivr.
- `hoja.js` — las hojas de contactos: `node tools/cuerpo/hoja.js` (trazas/cuerpo.png) y
  `node tools/cuerpo/hoja.js anime` (trazas/cuerpo_anime.png).

Falta: un `revisar.js` que compruebe las poses (pies en el suelo y sin patinar, rangos de las articulaciones,
la mano llega a lo que toma), y los gestos de cada verbo.

- **la casa en el juego de prueba** (jugar.html): la de Tejas Verdes (casa.js, con el plano de los dos pisos y sus
  muebles), al norte del patio, con la puerta de la cocina hacia acá. Se entra por esa puerta; los muros y las ventanas no
  se atraviesan, los muebles tampoco; por la escalera se sube escalón por escalón, y arriba se anda por el pasillo y las
  piezas (por el hueco de la escalera se vuelve a bajar). Los muebles chocan con su huella girada (la de la escena: la
  cama, angosta de costado y larga de pies a cabeza). Adentro, la cámara tiene el ojo en la pieza, con perspectiva
  (detrás de quien se mueve, sin salir de las paredes); 🎥 → «detrás de ella» la pone justo detrás, a la altura de la cabeza, mirando hacia
  donde mira o va —adentro y afuera—, y el joystick va según esa vista (arriba es adelante). Traza: jugar_detras.png. Las puertas guían: quien llega frente a una se centra en el
  vano, en vez de topar con el marco. Adentro, la cámara se aleja y sube con quien sube. Por fuera, los muros que miran
  a la cámara (casa.js: la normal hacia afuera iba al revés, y se dibujaban los de atrás, bajo el techo). Trazas:
  jugar_casa_afuera.png, jugar_casa_cocina.png, jugar_casa_arriba.png.

- **la escena es una secuencia de acciones con tiempos relativos** (escena.html): del motor se toma qué hace cada uno y
  en qué orden, no a qué hora. Cada acción empieza cuando terminó la anterior de la misma persona y cuando ya empezó lo
  que en el motor pasó antes (de los otros; una línea, cuando ya se dijo; y una línea espera a quien llegó en su mismo
  instante). Una caminata dura lo que se tarda en caminarla en la animación; una línea, lo que se tarda en leerla; algo
  quieto, lo que dura en el motor, hasta 8 segundos (lo que pasa lejos, hasta 2); una línea dura lo mismo que en el motor
  (2 s y 0,42 s por palabra, como tools/lenguaje/mundo_simulado.js). Nadie llega antes ni después de lo que espera, ni corre para alcanzar la hora. Cada paso guarda su minuto
  del motor («m»); el reloj de arriba muestra la hora del motor de lo último que pasó. La narración (narra) sale como
  letrero abajo. `?escena=rachel` elige la escena.
  - **en paralelo**: lo que el motor hace a la vez, se ve a la vez. En historia.ts, dos encargos de distintas personas
    con el mismo `tras` (o el mismo momento) empiezan juntos: en el té, `sienta` (Diana se sienta) y `busca` (Ana va al
    armario), o `vuelve` y `despide`. Lo único que se ordena entre personas es lo que en el motor pasó después, y las
    líneas, que se dicen de a una.
  - **cómo habla** (`habla.js`, `Esqueleto.formas`): la línea pasa a sonidos y sílabas; cada sonido tiene su forma de boca, la sílaba
    con acento se abre y dura más, y las consonantes toman algo de la vocal que viene. En el globo se marca la palabra que se está
    diciendo. Las acotaciones del guion (`[guiño]`, `[pausa]`, `[sonríe levemente]`…; docs/LENGUAJE.md, §9.3) se ponen encima de
    la cara que haya: `caraDe('triste+guiño*1')`.
  - **los cortes del guion** (`#corte`, `#corte:fundido`, `#parte:`; docs/LENGUAJE.md, §9.3): `CORTES`. Entre lo último que se
    dijo (y el gesto que se terminaba) y la línea del corte se quita el tiempo; cada quien pasa de un cuadro al otro a su
    sitio, la cámara elige su trípode de nuevo y todo empieza como si recién se abriera la escena. En 2D, lo mismo
    (`cortar`, `ponerEnSitio` en aerea/aerea.js).
  - **donde el guion no corta**: si entre una línea ya leída y la siguiente pasan más de 20 segundos sin que nadie diga nada (la
    caminata al puente: cuatro minutos), los primeros 3,5 y los últimos 3 van a su paso y el medio se apura, cada vez más
    rápido y de nuevo despacio, con la cámara en alto (`APUROS`). Lo que alguien hace no se apura. `?real` muestra todo a
    su paso. Un salto de más de 2 minutos en el motor (Diana se toma tres vasos en un cuarto de hora) no se nota: siguen
    en lo que hacían y el reloj de arriba avanza. El tiempo del motor es el real; la animación
    sólo elige qué se ve.

- **la cámara del guion** (escena.html): una línea con etiqueta `#cam:` (docs/lenguaje/historias/te_con_diana/LEEME.md)
  trae su plano —general, entero, medio, primer_plano, detalle, dos, hombro—, a quién, el lado, la altura, desde dónde y
  el movimiento; el director corta a ese plano al decirse la línea (y pone el letrero si es una pieza nueva). El ojo se
  pone a la distancia del encuadre, del lado pedido, sin salir de la pieza; si ahí lo tapa alguien o la escalera, gira
  lo menos posible; el general, desde el rincón que mejor ve la cara; el contraplano (hombro), detrás y al lado de la
  otra, a la altura de su cabeza, con quien habla corrida al otro tercio; el lado se mide sobre la línea entre las dos
  (en orden), así que plano y contraplano quedan del mismo lado (regla de los 180°), y los demás planos de una de las dos
  tampoco la cruzan; si no hay lugar detrás (un pasillo), desde el lado de la otra, a la altura de sus ojos. Sin
  etiquetas, el director de siempre.
  Además: quien se marea (marearse) camina después tambaleándose; adentro nadie lleva sombrero; quien está de pie sin
  nada que hacer mira a quien tiene cerca; quien termina algo y no empieza otra cosa se queda donde está; en el
  vestíbulo se espera junto a la puerta de adelante (no en los escalones), y pasado el último escalón el piso de abajo
  vuelve a ser el del vestíbulo. La mesa del cuarto de estar es la del té, con dos sillas; la ventana del frente, para
  esperar (gesto esperar_nerviosa: se retuerce las manos, se asoma, mira hacia la puerta). `?escena=te`. Traza:
  te_con_diana_tomas.png.

- **el camino dentro de una pieza** (escena.html, caminoEntre): el A* fino ahora cuenta también las sillas (tienen
  huella; la silla donde una se sienta no la empuja) y los muros de la pieza (no sale de ella, salvo cerca de la puerta
  por donde entra o sale); la celda de partida y la de llegada quedan libres aunque caigan justo al borde de un mueble
  (antes, sin camino, iba derecho a través de lo que hubiera); si no hay paso con la holgura de siempre, prueba más
  justo (rozando) antes de ir derecho. En jugar.html las sillas también tienen huella. El armario del cuarto de estar,
  más al este (no queda encajonado entre la silla de Ana y la pared).

- **el editor de la casa** (`editor.html`): el plano de Tejas Verdes y lo de adentro, por piso (Abajo / Arriba), en px
  del plano. ✋ mover: tocar elige; se arrastran las piezas (con sus muebles), los muebles y las puertas; los bordes de una
  pieza se estiran; todo se pega a los bordes de las otras piezas (de los dos pisos) o cada 5 px; arrastrar en vacío
  corre el plano, la rueda o dos dedos acercan. ▭ pieza: se dibuja un rectángulo y se le pone nombre (el del lugar en
  mundo.ts; renombrar arregla puertas y muebles). 🚪 puerta: tocar un muro entre dos piezas abre una puerta; abajo, un
  muro de afuera cambia la puerta al patio (hay una). La escalera llega a la puerta escalera–pasillo
  (el rombo, su último escalón) desde el muro de enfrente del vestíbulo: moviendo el rombo se mueve. Muros, ventanas y escalera no se dibujan: salen del plano (casa.js), como en el
  juego. Muebles: un catálogo (estufa, mesa, mesita, fregadero, alacena, armario, cómoda, baúl, sillón, mantequera,
  cama, ventana con cortinas —se pega al muro mirando adentro—, balde, flores); cada uno con su huella girada (la del
  juego), giro (botones o R), alto, medidas y color; duplicar, borrar. En 3D: la casa de muñecas del piso (arrastrar
  gira) o adentro de la pieza elegida, con perspectiva (como jugar.html). Fotos de referencia: se agregan, se ven grandes
  y la elegida va de fondo en el plano, con opacidad y tamaño (🖼 la mueve) para calcar. ↶ ↷ deshacer y rehacer;
  ↺ original vuelve a la casa del juego. Todo se guarda solo en el navegador (localStorage `avonlea-casa`); ▶ probar
  abre `jugar.html?casa=editor`, que usa esa casa (`Casa.usar` cambia el amueblado). ⇪ exportar da el texto para
  mundo.ts (planos.tejas_verdes) y casa.js (AMUEBLADO), y baja o sube un .json. Traza: editor_casa.png.

- **la casa como en el anime** (de las fotos de la serie): abajo, papel mural lila con sus dibujitos y friso de madera;
  arriba, las paredes lisas verde azulado; el piso de tablas rojizas; por fuera, postigos verdes. La cocina, el corazón
  de la casa: la estufa de hierro con su tubo hasta el cielo y el calientaplatos, junto a la puerta del patio; la mesa al
  medio con sus cuatro sillas (Ana al sur, Marilla y Matthew al norte, como se sientan en la escena); el fregadero con la
  bomba de agua; la alacena con repisas de frascos encima; el sofá de cuero bajo la ventana del oeste, la del geranio;
  la alfombra trenzada a la entrada. La despensa con repisas; la sala con su sofá, mesita, sillón y alfombra. Arriba, la
  pieza de Ana: la cama con la colcha de cuadros, la silla, el lavatorio con la palangana y el jarro, el espejo, la
  cómoda, la ventana con cortinas; las de Marilla y Matthew, con su colcha, silla y cómoda. Muebles nuevos en dibujo.js:
  silla, sofa, estante, alfombra (siempre debajo de todo), lavatorio, espejo; la estufa con tubo y respaldo, el
  fregadero con bomba, la cama con colcha, la ventana con cortinas y maceta. Una ventana con cortinas abre el muro donde
  está (casa.js), y lo colgado en la pared (D.EN_LA_PARED) se dibuja con la perspectiva del muro, para que calce.
  **Vistas fijas** (casa.js, VISTAS): cámaras puestas como los planos del anime —la cocina desde arriba, la mesa de
  frente y de lado, la puerta del patio, la cocina desde el vestíbulo, el fregadero, la escalera, el pasillo hacia la
  escalera, la pieza de Ana desde la puerta, su cama—. En jugar.html están en el menú de 🎥 dentro de una pieza; en el editor
  se eligen («vista fija»), se mueven en el plano (el círculo es el ojo, la cruz lo que mira), se les cambia la altura,
  se agregan (＋) y se exportan. Trazas: casa_vistas_fijas.png, jugar_vistas_fijas.png, escena_desayuno_cocina.png.
- **La buhardilla de Ana**: `Casa.BUHARDILLAS = { pieza: { lados: ['y0','y1'], bajo: 44, ancho: 55 } }` —en esos lados
  el cielo baja hasta 44 del suelo en una franja de 55 px; arriba queda plano—. Adentro se dibujan las faldas con tablas;
  `CASA.techo(id, x, y)` dice la altura del cielo en un punto (la cámara de adentro no lo atraviesa) y en esos lados no
  se ponen ventanas solas (la ventana de Ana va en el muro del este, el del hastial). En el editor la franja sale rayada.
- **El porche**: `Casa.PORCHE = { de, a, fondo, alto }` (px del plano, en el muro del sur, el de la puerta del patio):
  piso de tablas, escalón frente a la puerta, pilares blancos, baranda con balaustres y un techito verde. La baranda
  choca (`TRAMOS_CASA`), con el hueco de la puerta abierto. En el editor sale punteado.
- **La escala**: `K7 = 1` (un px del plano = 1 del mundo; antes 1,4): el cuerpo mide 260 × 168 (unos 7,2 × 4,7 m) y el
  ala 120 × 118 (antes 300 × 200 y 140 × 130: las piezas quedaban grandes). El mapa (patio, granero, caminos) sigue a
  `K_MAPA` —1,4 por lo que la casa era más ancha: así no se achica con ella—, y la casa queda anclada
  para que la puerta del patio no se mueva. Para agrandarla o achicarla basta cambiar `K7` (y reacomodar los muebles).
- **El plano, de la novela y de la casa de Cavendish**: Tejas Verdes es una L, como las casas de campo de la isla (el
  «Island ell»). Lo que manda: la novela —la cocina con ventanas al este (el huerto, con enredadera) y al oeste (el
  patio de atrás, por donde llega la Sra. Lynde); Matthew duerme en «the little bedroom off the hall» y no sube nunca; el
  cuarto de estar queda «across the hall» desde la cocina; arriba, la pieza del hastial del este (Ana), el cuarto de
  huéspedes y «the kitchen chamber», el que era para el muchacho; la escalera con baranda; la mesa del vestíbulo— y lo que
  dice Parks Canada de la casa de Cavendish (la escalera sube desde el vestíbulo de la entrada, «empinada pero corta»; la
  cocina es la pieza más grande y tibia de abajo; la despensa y la lechería dan a ella; hay un cuarto de costura). El
  cuerpo, de dos pisos, con el frente al norte y el lomo de este a oeste; el ala de la cocina sale al sur, al patio,
  más baja (su cuarto de arriba queda bajo el techo: `BUHARDILLAS.cuarto_de_la_cocina`). Piezas de unos 3 m (un metro,
  unos 36 px): la cocina 120 × 118, la pieza de Ana 100 × 94, la de Matthew 100 × 74. La escalera: un tramo recto de 12
  escalones contra el muro del este del vestíbulo, del lado de la cocina hacia el frente. La pieza de Ana, amueblada
  como la describe Montgomery (la cama en un rincón, la mesita de tres esquinas con el espejo en el otro, la ventana al
  medio, el lavatorio enfrente, la alfombra redonda trenzada, la silla amarilla).
- **Ver a través (los portales)**: con el ojo adentro de una pieza, por cada abertura que se ve —una puerta, el hueco de
  la escalera, una ventana, la puerta de afuera— se dibuja primero lo de detrás, recortado a la abertura en la pantalla:
  la pieza de al lado o el otro piso (su suelo, sus muros —menos los que le dan la espalda al ojo—, su cielo, sus muebles
  y su gente), o afuera (el cielo, el pasto hasta el horizonte y lo del patio). Después la pieza, que lo tapa menos en los
  vanos abiertos y los vidrios. Quien dibuja pasa `opc.poblar(pieza, área, lista)`, que pone en la lista lo de esa pieza
  (jugar.html, escena.html y el editor lo tienen). Un solo nivel: por la puerta de la pieza de al lado ya no se ve más
  allá. Cuesta: unos 36 → 28 cuadros por segundo en un navegador sin tarjeta de video.
- **La cámara, en un botón (jugar.html)**: 🎥 abre un menú con las maneras de mirar —cerca (sigue a quien juega),
  detrás de ella, desde arriba (la casa de muñecas, también adentro), las vistas fijas de la pieza donde está— y, al
  final, «ajustar altura y giro». El botón muestra la que está puesta.
- **Lo que se puede hacer, según dónde está (jugar.html)**: en la barra de encima aparecen solas las acciones de la casa
  (`opsCasa`): afuera, cerca, «entrar a Tejas Verdes»; adentro, «sentarse en la silla (de la mesa)» o «en el sofá» de esa
  pieza, «mirar por la ventana» (va hasta ella y la cámara mira afuera por encima de su hombro; al echar a andar,
  vuelve), «subir a la pieza de Ana», «bajar a la cocina», «ir a la cocina», «ir a la sala», «salir al patio». Y lo de
  cada pieza (`opsPieza`): con cada mueble, los gestos del motor que lo traen —avivar la estufa y revolver la olla,
  lavar la loza en el fregadero, batir la mantequilla, comer, tomar té y amasar en la mesa de la cocina, acostarse en la
  cama, soñar despierta junto a la ventana— (`conMueble`: el sitio del gesto, como con las cosas del patio; la cama y la
  ventana de la casa se quedan, la estufa o el fregadero del gesto reemplazan a los de la casa mientras dura); y coser,
  leer (sentada en la silla o el sofá) y barrer donde cuadra. Va sola: `caminoCasa`, un A* en una grilla de 3 px del
  plano con dos capas —abajo con el patio, arriba— unidas en la cabeza de la escalera; no pasa a menos de un radio de
  los muros, las barandas y los muebles (un mueble se cruza solo si no queda otra: para bajarse de la cama), y después se
  estira (de cada punto al más lejano que se ve derecho). Unos 100 ms por camino. Para
  sentarse, de pie donde, al sentarse, la cadera cae en el asiento, mirando a la mesa si hay una cerca. Si un mueble no
  la deja llegar del todo (la mesa delante de la silla), a menos de 10 llega igual.
- **El paisaje por las ventanas** (`PAISAJE` en `casa.js`, `C.paisaje`): los árboles de la novela alrededor de la
  casa —los sauces al oeste, junto al patio; la fila de álamos al sur; el huerto de cerezos al este, con la «Reina de las
  Nieves» pegada a la ventana de Ana (cap. 4: «un cerezo enorme, tan cerca que las ramas golpeaban la casa»); los abedules
  más allá, hacia el Bosque Embrujado; y abetos lejos, al norte y al sur— dibujados como figuras planas de frente a la
  cámara, de lejos a cerca. El granero (rojo, techo a dos aguas) y el corral salen del mapa cuando la casa está en él
  (escena.html); si no (jugar.html), de `PAISAJE`, que los pone donde están ahí. Solo se ven por las ventanas y las puertas de afuera.
- **Las sillas, a la medida** (dibujo.js, `ASIENTO_SILLA` = 11.5, `ASIENTO_SOFA` = 12.5): la silla mide 13 × 13 con el
  respaldo a 32. Quien se sienta en una silla o el sofá de la casa (jugar.html, «sentarse en…») queda con el trasero en
  el asiento —sin el banquito de la postura—, de a poco al sentarse y al pararse; Ana, de piernas cortas, con los pies
  colgando.
- **Los muros tienen grueso** (GRUESO = 5, unos 14 cm; los de afuera ×1.6): con el ojo adentro, en cada vano se ven
  las jambas y el dintel (y en la ventana el alféizar) de madera, y alrededor un marco de moldura.
- **La casa en L, en `casa.js`**: las alas salen solas del plano (franjas del piso de abajo con el mismo ancho): la más
  grande es el cuerpo, con el lomo a lo largo; las otras, con el lomo hacia afuera y el alero a ALTO + 20, de modo que su
  lomo llega al alero del cuerpo. `C.alas`, `C.bordes` (los muros de afuera, con su normal), `C.dentro(x, y)` y
  `C.enAla`; la fachada, los techos, la tapa y el suelo de arriba van por alas. Puede haber más de una puerta de afuera
  (`afuera`: la primera es la del patio —ancla la casa al mapa y lleva el porche—; la otra, la de adelante).
- **Lo del té con Diana (cap. 16)**: gestos nuevos en `gestos.js` —`servir` (de pie: el vaso en la izquierda, la
  botella en la derecha que se inclina, `pose.botella` en grados, y el vaso que se llena, `pose.vaso` de 0 a 1),
  `tomar_cordial` (sentada a la mesa: tres tragos largos, el vaso que se vacía y que al final alarga para que se lo
  vuelvan a llenar), `marearse` / `marearse_sentada` (la mano a la frente, el tronco y la cabeza que se ladean),
  `llorar_a_la_mesa` (las manos a la cara, los sollozos) y la búsqueda en el armario, en tres
  partes seguidas: `buscar_en_las_repisas` (abre, mira y no está), `subirse_al_banquito` (lo arrima y se sube) y
  `buscar_arriba` (toma la botella donde está en la repisa y se baja); `buscar_la_botella`, las tres de una vez. En
  gestos.js, `busqueda`: por dónde va la cadera (`pose.corrido`), dónde pisa cada pie y adónde va cada mano, en segundos;
  `trasBuscar` dice cómo quedan las puertas y el banquito— y la puerta de adelante
  (`abrir_la_puerta` / `cerrar_la_puerta`: la mano en la manilla, tira de la hoja y da unos pasos atrás; `trasPuerta` dice
  cuánto está abierta, y casa.js dibuja la hoja: `C.hoja`); las cosas de la mano `botella` y `vaso` (dibujo.js); la cara `mareada`; la manera de caminar
  `mareada` (esqueleto.js: pasos cortos, los pies abiertos y un tambaleo —`pose.ladear`, el tronco hacia un lado, y el
  tercer número de `pose.cabeza`, la cabeza—). El armario del cuarto de estar («the sitting-room closet», `casa.js`) es
  una caja con `puertas: true`: `abierto` (0 a 1) muestra las repisas con sus frascos y, arriba, la botella (salvo
  `botella: false`). En jugar.html: «ir al cuarto de estar», «buscar la botella en el armario», «tomar cordial»,
  «marearse a la mesa», «llorar a la mesa», «servir un vaso», «marearse» (y por 20 s camina mareada, despacio); con la otra,
  «llevarla del brazo». La botella del armario no desaparece: se queda en la mano, se deja en la mesa o el suelo, se
  recoge, se da (`BOTELLA`). **Del brazo** (gestos.js, `delBrazo`): quien lleva va a la izquierda de la mareada, a
  `JUNTAS`, al mismo paso y rumbo, y las manos van a donde de verdad está la otra; lo usan las dos escenas y los dos
  playgrounds. **Tomar un sorbo** es una acción (`un_sorbo`, `un_trago`, `un_sorbo_lento`: toma el vaso de la mesa, bebe, lo deja donde
  estaba); beber un vaso es una tras otra. **Ayudarla a sentarse** (gestos.js, `sentarla`): una sola cuenta de 0 a 1 para las dos
  —la mareada retrocede hasta el asiento y se sienta; la otra pasa adelante, la toma de las manos y se inclina con ella—, y al revés
  la para. De pie a la mesa nadie se para donde hay una silla (`sinSilla`, `bordeLibre`); y en el menú 🚶, «mareada (tambaleándose)».

## Retoques a los movimientos grabados

`movimientos.js` lo genera `cc0.js` y no se edita a mano; lo que en estos cuerpos no se veía bien se corrige al cargar
`gestos.js` (función `retocar`): saludar, sí, no y pulgar van de pie derecha (el robot de origen tiene las rodillas
dobladas) y el «no» más marcado; `lanzar` tiene impulso, paso y tiro (era solo un brazo estirado); `echar` es nuevo (un
puñado, de abajo: el maíz de las gallinas); y quien se cae se levanta en vez de aparecer de pie. Recoger y dejar en el
suelo se hacen doblándose por la cintura, con las rodillas derechas.

## Lo que sigue hasta hacer otra cosa

Bailar, conversar, empujar y arreglar no tienen final (`Gestos.seguir`): son una lista de pedazos elegidos al azar —nunca
el mismo dos veces seguidas— que se funden uno en otro. Los pasos de baile están en `Gestos.PASOS` (mecerse, palmas,
giro, patadas, brazos arriba, saltitos, twist) y se suma el baile grabado; para agregar uno basta otra función de `u` (de
0 a 1: cuatro tiempos, dos segundos). Al acostarse en el suelo, el sombrero queda al lado de la cabeza; la almohada es
solo de la cama.

## Hablar con alguien

`Gestos.CHARLAS` son las maneras de hablarle a alguien (contar, preguntar, entusiasmarse, secretear, reírse, reprender,
consolar, quejarse, mostrar, timidez), cada una con su manera de escuchar. `Gestos.charla` arma la conversación de dos:
elige la manera según el contexto (`contexto`: lo que acaban de hacer, lo que llevan, el animal que hay cerca) o, sin
contexto, una al azar de las que van con ellas (Marilla reta; dos niñas se cuentan secretos), sin repetir la de recién; y a
veces contesta la otra. En las escenas, si la línea no tiene `#cuerpo`, `Gestos.tono` la elige por lo que dice.

## La casa de muñecas (`jugar.html`)

Son los primeros días de Ana en Tejas Verdes: Diana todavía no aparece y no hay escuela (`hechos.primeros_dias`, en
`docs/lenguaje/vidas/tejas_verdes.ts`; lo pone `PRIMEROS`, en `vivos3d.js`). Marilla, Matthew y también Ana viven su día. A
Ana se le puede pedir algo —tocar un lugar, una cosa, a alguien—: lo hace, y al rato de no pedirle nada sigue con lo suyo
(`muneca3`; los ratos, en `RATO3`). El botón 🪆 dice qué hace, y la deja quieta o la suelta. Marilla llama a la mesa, cada uno
viene a su silla y empiezan a comer cuando están todos (`llamar_a_la_mesa`, `sentarse_a_la_mesa`).

- `jugar.html?todos`: el playground de antes, con todos los personajes y los botones para probar el dibujo; Ana, quieta.
- Las pruebas (Playwright) lo ven como con `?todos`; con `?casa`, como quien juega.
- Las sillas están guardadas bajo su mesa y salen cuando alguien se va a sentar (`Dibujo.acomoda`).

## Acostarse y levantarse

En la cama (`Cama3d.rutina`, cama3d.js): una línea de tiempo sin memoria. Va al lado libre, toma el camisón de
debajo de la almohada y se lo pone por encima de la ropa (nadie se desviste), abre la cama, se da vuelta, se sienta
(`GE.DEL_MOTOR.aLaCama`), deja las botas en el suelo, se estira, agarra la colcha con las dos manos (`borde`) y
se la sube mientras se recuesta. Levantarse es la misma línea al
revés, y siempre: si la llaman, la mueven o le toca otra cosa mientras duerme (`yo.enCama`), primero se levanta y después eso; ese rato
no le cuenta como atraso (`ocupa`, mundo/vivo.js). En el suelo: las manos atrás, los codos, la espalda y al final la cabeza. Las claves del suelo
están en gestos.js (`AL_SUELO`) y mandan sobre las de `TRANSICIONES.acostarse` de esqueleto.js.

## Lo que no cambia se pinta una vez (adentro de la casa)

Con la cámara quieta, el piso, las paredes y lo que se ve por las puertas quedan guardados (`FONDO`), y los muebles seguidos, en
hojas (`pintarLista`; `x.fijo` dice qué es y cómo está: si cambia, se pinta de nuevo). Lo que se mueve solo va en `SE_MUEVE`.
Para que la cámara esté quieta, no sigue cada paso: se corre cuando la persona se acerca al borde (`encuadre`). Mientras se
mueve, el fondo se pinta con la mitad de los puntos.
`node tools/cuerpo/revisar_hojas.js [piezas]` comprueba que lo guardado se vea igual que pintado de nuevo: quieta, después de
girar la cámara y con gente andando.

## Al girar la cámara (`revisar_vistas.js`)

Dentro de una pieza, los muebles se dibujan con la misma perspectiva que el piso y los muros, punto por punto (`o.pers`,
`proyeccion` en `dibujo.js`); las personas van sin deformarse, a la escala de donde están. Quién tapa a quién lo decide
`Dibujo.ordenar`: entre dos cosas que no se tocan, la que queda del lado del ojo. `node tools/cuerpo/revisar_vistas.js [piezas]`
gira la cámara en cada pieza y avisa si un mueble se corre de su sitio o queda sobrepuesto a otro.

## Marilla y Matthew, y el menú al tocar

- **Tocar el suelo**: camina hasta ahí; dos toques seguidos, corriendo. `rayo3` pasa del punto de la pantalla al mundo y
  `destino3` busca el sitio libre más cercano (si el dedo da en una pared, al pie de ella; por una puerta, al otro lado).
  Arriba del carrito, lo lleva. El botón ⤴ (saltar) está siempre a la vista; arrastrar sigue siendo el joystick.
- **Llamar a alguien** (`llamar`): para conversar, primero lo llama por su nombre; se detiene, se da vuelta y contesta; recién
  entonces se acerca y conversan. Qué se dicen está en el lenguaje (`logica.llamados`, `docs/lenguaje/comun/logica.ts`). Si la
  jugadora se va a otra cosa, vuelve a lo suyo.
- **Tocar algo** (una cosa, un animal, alguien): sale al tiro, esté cerca o lejos, un menú con lo que puede hacer con eso, y al
  elegir va y lo hace (dos toques: además se acerca corriendo); con las personas,
  conversar, saludar, darle o pedirle lo que llevan, pedir perdón, perdonar. Las preguntas que le hacen a Ana salen abajo, y
  si acepta un recado (🧺) lo puede hacer desde el menú o la barra.
- **Marilla y Matthew viven su día** (`vivos3d.js`): lo decide el mundo lógico (`tools/mundo/vivo.js`; ver `tools/mundo/LEEME.md`) y
  aquí cada orden se vuelve caminar y un gesto. Si la jugadora elige a uno de los dos, su vida espera.
- **🕰**: la hora, pausa, ×1/×4/×15, saltar a las 6, 12, 18 o 22, qué hace cada uno y 👀 para seguirlo con la cámara.
- El menú, los globos, el reloj y la luz de la noche son `tools/cuerpo/vivos_ui.js`, el mismo en 2D y 3D.
- En `jugar.html`, `yo` es de quién se está hablando: `comoSi(P, f)` hace que el código que mueve a la jugadora mueva a otra
  persona. `CUERPOS` son todos los que están; `GANCHO`, por donde `vivos3d.js` se engancha.

**Las cosas se aprietan** (`vivos_ui.js`, `Apretar`): con el dedo encima, la cosa se hunde y se enciende un aro a sus
pies; al soltar rebota, y queda marcada mientras se va hasta ella y su menú está abierto. El menú es una rueda de fichas
que salen de la cosa misma y la siguen en la pantalla (`abrir({ …, donde })`; más de nueve: «⋯ más»). Tocarse a sí misma
abre lo que no necesita ninguna cosa (sentarse, bailar, dejar lo que lleva, los recados). La barra de lo que hay cerca ya
no se ve, salvo en el carrito.

## Cada cosa en su lugar (`lugares3d.js`)

- Las cosas de trabajo tienen un sitio y ahí se ven: los baldes en la cerca, el banquito al lado del poste, la escoba en
  el rincón de la cocina, la regadera y la azada en la huerta, el hacha al lado del tronco, la leña junto a la estufa.
  Cuántas hay lo dice el mundo lógico (`V.cosas`); la tabla `SITIOS3` dice dónde quedan.
- **Primero se busca, después se usa, y se devuelve.** Qué necesita cada gesto está en `UTILES` (`tools/cuerpo/gestos.js`):
  ordeñar, los baldes y el banquito; barrer, la escoba; regar, la regadera; hachar, el hacha… `conUtiles3` devuelve
  lo que sobra, trae lo que falta y recién ahí empieza. Vale para quien se maneja y para Marilla y Matthew.
- **La leche**: ordeñar deja los baldes llenos en las manos (`ordeñar`, en `docs/lenguaje/vidas/tejas_verdes.ts`). Se le pasan
  a Marilla (tocándola: «darle la leche»), que la cuela y le pide a Ana colgar los baldes en el corral; o Ana los deja en la
  cocina. Con la leña, los huevos o la ropa en la mano, Marilla dice dónde van (las charlas `…_en_la_mano`).
- Tocarse a sí misma: guardar en su lugar lo que lleva.
- **Si no está** (`buscar3`): va adonde se supone que está. Si quedó cerca de ahí, o a sus pies, la recoge sola; si no se ve,
  se pregunta «¿Dónde estará la regadera?», y hay que ir a buscarla. Al encontrarla, su menú ofrece tomarla y seguir con lo que
  iba a hacer. Si la tiene alguien a la vista, lo dice. Las cosas se pueden dejar en cualquier parte («⬇ dejar … aquí»: `SUELTAS3`).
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
  **Lo que le pasa a uno, lo notan los demás** (`tools/cuerpo/reacciones.js` y `reacciones3d.js`; en el lenguaje, `docs/lenguaje/vidas/reacciones.ts`):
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

## La naturaleza (naturaleza.js, naturaleza3d.js)

- Qué pasa en cada mes lo dice el lenguaje (`docs/lenguaje/vidas/naturaleza.ts`): cómo está la copa de cada árbol, qué cae y cuánto por
  minuto, cuánto queda en el suelo, qué parte de los días nieva, y qué pájaros hay, a qué horas y cuántos.
- `naturaleza.js` lo mueve y lo dibuja, y lo usan el 3D y el 2D: el viento con sus rachas, pétalos, hojas y copos; los pájaros que saltan,
  picotean, cantan y se van si alguien se acerca rápido; las golondrinas, la gaviota y los gansos de paso.
- `naturaleza3d.js` viste el campo (`Mapa3D.vestir`) y lleva a Dolly: de la cuerda, detrás de quien la lleva, o sola hasta su lugar.
- `?dia=N` (o el 🕰) empieza el mundo ese día; el 1 es el 1 de junio.

## El árbol de acciones (`acciones.js`, `arbol.js`)

- 🌳 en `jugar.html` y en `../aerea/jugar.html`: todo lo que puede hacer quien se está jugando, en un árbol (cuerpo, manos,
  andar, bailar…), con buscador; las acciones con variantes las muestran como botones. Es el mismo árbol del taller: la clasificación está en
  `acciones.js`; `arbol.js` es el panel, y cada juego le dice cómo se hace cada cosa.

## Las intenciones de cámara (`intencion.js`)

- Qué plano pide cada `#intencion:` del guion (docs/LENGUAJE.md, §9.3). `escena.html` pone el trípode (`tripode`): de cerca
  evita que quede algo delante de la cara, que alguien salga cortado o que se vea la nuca; los globos no tapan caras.
  `../aerea/aerea.js` acerca la vista (`tomaAhora`, `miraDe`).
- De cerca (`primer_plano`, y más en `primerisimo`), el fondo sale de foco, como con un teleobjetivo (`desenfoque.js`): se difumina lo que
  ya está pintado detrás de ella, y ella y lo de adelante van nítidos encima. Igual en 2D. Cuánto, en `CUANTO`.
- El plano `angular` (`angular.js`): el ojo a un palmo de la cara y la imagen curvada, que se mece despacio. Es el del mareo (`malestar`).
