# El mundo

El mundo del juego sin dibujarlo: para probar lo que hacen los personajes (ir, leer, coser, correr, seguir a alguien),
con o sin historias, en milisegundos y sin abrir el navegador. Es un teatro de marionetas: se toma a un personaje, se
ve todo lo que puede hacer ahí, lo hace, y se ve qué cambió.

El juego hace dos cosas: decide qué pasa y lo dibuja. El mundo hace solo lo primero.

## Tejas Verdes, todos los días

El primer juego chico hecho entero con el motor único: Ana, Marilla, Matthew y Diana viven su día
(`docs/lenguaje/vidas/tejas_verdes.ts`, con `elegir`, `repetir` y `quedarse`: docs/LENGUAJE.md §6.1). Cada uno elige lo
que corresponde a esa hora y deja lo que hace si aparece algo más importante. Nadie los mueve, y ningún día es igual a
otro.

- **El tablero** (`trazas/tablero.html`, lo arma `node tools/mundo/tablero.js`): alrededor de la casa, los cuadrantes
  (abajo), dibujados un poco traslapados, con lo que hay en el mapa del juego —la casa y su puerta, el granero, el cerco
  del corral, el gallinero y sus gallinas, las vacas, la huerta, los abedules del sendero, los caminos—; la casa por
  dentro, aparte (la cocina, las piezas); y lo lejos, a un lado (el campo, la escuela, la iglesia, la casa de Diana).
  Las fichas son las personas, con un ícono de lo que hacen, y se deslizan de casilla en casilla cuando van de un lugar
  a otro.
- **El foco**: se evalúa a quienes se está mirando. `--foco ana,diana` en `relatos.js` y `dia.js`: sus episodios,
  sus reglas y sus diarios; las demás viven igual y salen solo cuando se cruzan con ellas (como en los juegos: el
  detalle, donde se mira).
- **Los relatos** (`node tools/mundo/relatos.js` → `trazas/relatos.md`): para validar que lo que hace cada verbo se ve como
  debería. Cada verbo dice en su `se_ve` cómo debería verse, paso a paso; esto vive unos días y, por cada vez que alguien
  hace un verbo, cuenta lo que pasó de verdad en el mundo (dónde, qué cuadrantes pisa, postura y mueble, las cosas que
  cambian de sitio, a quién sigue, dónde están y cómo se ven los otros, lo que se dicen), con la hora exacta de cada
  cosa —los cuadros y los cambios de cosas los anota el mundo al segundo, aunque se mire cada 6—. Por defecto, 7 días
  desde el 5 con la semilla 1. Un juez —un agente— compara las dos cosas.
- **Lo que sabe cada uno** (`node tools/mundo/saber.js` → `trazas/saber.md`): cada condición de cada vida, si es algo
  que esa persona sabe (lo suyo, lo que ve, la hora, lo que le contaron, lo que cree que hay donde estuvo, lo común) o
  algo que no tendría cómo saber; lo segundo, con un arreglo propuesto, para decidirlo una persona.
- **Las situaciones** (`tools/mundo/situaciones.json`): lo que en una semana pasa poco (un resfriado, un reto) o que
  ninguna vida elige (vender) no se espera: se arma. Cada situación es un mini mundo con solo los personajes que hacen
  falta y un estado bien definido —Diana resfriada desde la mañana y Ana lo sabe; Ana no hizo el recado de Marilla—, que
  se vive unas horas. Los relatos las corren después de los días (`--sin-situaciones` para no), y cuentan solo sus verbos:
  con ellas salen todos. Son datos, para usarlas también al probar las animaciones de cada verbo.
- **El revisor** (`node tools/lenguaje/revisar.js --todo` → `trazas/revision.md`): mira las escenas, las situaciones y todas las acciones,
  simples y compuestas, y dice qué no calza. Nadie escribe ejemplos: `tools/lenguaje/banco.js` arma solo con quién, dónde y con qué se
  prueba cada una (como se usa en las vidas y las historias; si no se usa, por el tipo de sus parámetros; las que son la mitad de algo
  de a dos, con la otra mitad) y la vive en el mundo (`grabar.js`). La que no se puede probar sale como error. Lo que
  cada acción necesita está en el lenguaje: `usa`, `pide`, `juntos`, y `docs/lenguaje/comun/logica.ts` (el agua hierve en 3 minutos, el
  té se sirve si está hecho, un vaso tiene cuatro tragos). Revisa implementos, orden, vaso vacío, lugar, mueble ocupado, camino, visita
  sin que le abran, acciones de a dos, conversar con quien no está, preguntas sin respuesta, pasos perdidos y lo que queda a medias.
  Las reglas, en `tools/lenguaje/reglas.js`; `node tools/lenguaje/probar_revisor.js` rompe a propósito lo que está bien, para
  ver que las reglas lo digan. Lo que se ve al animar —saltos, patinar, ratos muertos, globos, quien habla de espaldas— lo mira
  `node tools/cuerpo/revisar_animacion.js te`, en 3D y en 2D; `--acciones [verbo…]`, cada acción (y que se note: con algún gesto).
  **Corre solo**: `vivo_datos.js`, al regenerar los datos, llama a `node tools/lenguaje/al_dia.js`, que revisa todas en el mundo lógico y
  anima las que cambiaron (`--todas`: todas; anotadas en `trazas/acciones_al_dia.json`). En GitHub, `revision.yml` las revisa todas al
  subir un cambio.
- **La auditoría** (`node tools/mundo/auditar.js` → `trazas/auditoria.md`; `--relatos relatos_invierno.md`, `--sin-jev`):
  el primer filtro de los relatos. Dos partes, lo esencial:
  - **lo exacto, con código** (gratis, en todos los episodios): «Lo que pasó» lo escribe el mundo, así que compararlo con
    «Debería verse» no necesita un modelo. El tiempo (las horas no retroceden; los cuadros van empieza → mientras →
    termina y duran lo que dicen), el lugar (de un cuadrante al de al lado; quieta mientras lo hace, si no camina; si sale
    hacia un lugar, llega antes de empezar), los cuadros (lo que se vio es lo que dice cada cuadro), el corte (no sigue
    después de cortarse) y las cosas (lo que deja cambia justo al final; lo que entrega, después de empezar);
  - **lo que se juzga, con Jev** (TypeSafe; una pregunta, una vez por verbo, solo con lo que debería verse): si tiene
    sentido para esa acción —la postura, la mirada, la mano, el gesto—. Necesita la clave como secreto de red del entorno
    para `api.typesafe.ai` (no se guarda en el repo).
  - y **animable** (código, 0 a 4): dónde y alrededor, los cuadros, en cada uno postura, mirada, mano y gesto, y cada
    gesto descrito (una receta se anima con sus pasos).
  La calibración (`node tools/mundo/calibrar_auditoria.js` → `trazas/calibracion.md`) mete errores a propósito: en lo que
  pasó, el código tiene que encontrar todos; en lo que debería verse —acostada mientras cocina, una escoba en la mano
  mientras come, el gesto de otra acción—, da el umbral de Jev sin falsas alarmas. Jev ve lo grueso (la mano, el gesto
  de otra cosa), no lo fino (mirar los patines mientras patina): eso sigue siendo del juez. Lo marcado, entero, queda en
  `trazas/para_revisar.md`.
- **La escena para dibujar** (`node tools/mundo/escena.js` → `tools/cuerpo/escenas/*.js`): vive unas horas (o una
  situación, `--situacion el_reto`) y anota, cada 6 segundos de juego, lo que se ve de cada uno —lugar, viaje, qué hace,
  junto a qué, su cuadro— y lo que dice. `tools/cuerpo/escena.html` lo dibuja con los cuerpos (el traductor).
- **El inventario** (`node tools/mundo/inventario.js` → `docs/INVENTARIO.md`): todo lo que sabe hacer el planificador del
  juego —sus acciones, metas, favores y estado, sacados del juego mismo—, clasificado en `tools/mundo/equivalencias.js`:
  está en el lenguaje, se arma con lo que hay, o falta una pieza general (y cuáles faltan, por lo que desbloquean). Y el
  núcleo: las operaciones del motor sobre las que se construye todo. Falla si el juego gana algo sin clasificar.
- **Los cuadrantes de Tejas Verdes** (declarados en `docs/lenguaje/comun/mundo.ts`, `tableros` y `planos`; medidos por
  `tools/mundo/exportar.js` → `geografia.json`, `tablero`; el exportador no nombra ningún lugar): afuera, alrededor de la
  casa, el mundo es una grilla de 8×4 cuadrantes del tamaño en que dos se ponen a conversar (120 px del mapa del juego:
  donde el juego dice que dos están juntos). Cada cuadrante es un lugar del mundo (`c:2,0`) de una zona —el granero, el
  gallinero, el corral (lo que cubre su cerco), el patio, la huerta, el sendero—; el nombre de la zona es su cuadrante
  principal, así que las vidas y las historias siguen diciendo «el corral». Afuera, están juntos (`ve`, `oye`) los que
  están en el mismo cuadrante; la casa por dentro es aparte. Algunos muebles tienen su cuadrante: la cerca del corral no
  es donde están las vacas, y quien hace algo junto a ellos da unos pasos hasta ahí.
  Quien va de un cuadrante a otro pasa por los de en medio, uno por uno (el camino más corto, rodeando la casa y el
  granero), y mientras pasa está ahí: ve y lo ven. De la casa se sale por la puerta, al patio; a un lugar lejos, por el
  borde del tablero que queda hacia allá (y de vuelta se entra por ahí). Quien va adonde está alguien, va a su
  cuadrante, no solo a su zona. En el tablero, la ficha salta de cuadrante en cuadrante —como en el mundo—, en la mitad del que pisa (si hay
  varios, uno al lado del otro), con lo que le falta del camino punteado.
- **El plano de la casa** (`geografia.json`, `tablero.plano`): Tejas Verdes por dentro tiene sus piezas y sus puertas.
  Abajo, la cocina —el corazón de la casa: su puerta da al patio—, la sala, la despensa y la escalera; arriba, el pasillo
  y las piezas de Ana (la buhardilla del este), de Marilla y de Matthew. Las piezas y los cuadrantes son un solo camino:
  de la pieza de Ana al gallinero se pasa por el pasillo, la escalera, la cocina, la puerta y el patio. En una pieza
  están juntos los que están en ella. En el tablero, las dos plantas, lado a lado, con sus puertas.
  - **La lupa**: tocando una casilla o una ficha se ve quién está, qué hace, junto a qué, en qué postura, con qué, y
    hasta qué hora, y lo que lleva. En una casilla, también cuánto hay de cada cosa ahí (los leños del granero).
  - **El diario de cada uno**: se elige a la persona (o se toca su ficha) y se ve su día hasta ahora, cada cosa con su
    hora, dónde y cuánto duró.
  - **Manejar a Ana**: su día se suspende; tocando una casilla, va; y se le puede hacer hacer lo de su día ahí. Al
    soltarla, vuelve a lo suyo. Si le pidieron algo (✉ Marilla te pidió: recoger huevos, hasta las 19:30), lo hace si
    quiere; si no, vence y no pasa nada. En una charla, elige lo que dice Ana. Si ve a alguien, «👣 ir con…»: lo acompaña mientras siga en lo suyo (o hasta
    que la sueltes, tocando una casilla). En la lupa, los recados de cada uno.
- **Un día en un minuto** (`node tools/mundo/dia.js`): vive unos días seguidos —una semana, en menos de un segundo—, saca
  el diario de cada uno, y revisa las reglas de lo natural: de noche duermen; desayunan y cenan; los días de clases
  están en la escuela a mediodía; nadie pasa más de una hora sin nada que hacer; dos días seguidos de Ana no son
  iguales; la casa no se descuida (nunca más de 6 platos sucios, y nunca falta leña para cocinar); nadie se queda
  trabado. También dice cuántas veces alguien retomó algo, y cuánto hubo de cada cosa en la casa. Si una no se cumple, falla.
  Cuenta las charlas (cuántas al día, cuáles, las que nunca salen, quiénes no se hablan; `--charlas`, con lo que se
  dijeron), las mañanas en que Ana y Diana se encontraron en el sendero, y los recados (cuántos se pidieron, se hicieron, vencieron, o ya no hacían falta; `--recados`, cada uno).
  Antes de vivirlos, revisa las cosas y los muebles (`node tools/mundo/verificar_vidas.js`, docs/LENGUAJE.md §6.1).
  ```
  node tools/mundo/dia.js                          # tres días, desde el viernes
  node tools/mundo/dia.js --dias 7 --desde 1 --semilla 3 --ver ana   # una semana, con otra semilla, y el diario de Ana
  node tools/mundo/dia.js --dias 1 --desde 2 --diarios diarios/        # un día, y el diario de cada uno en su archivo
  ```

## Cómo está hecho

```
  QUIÉN DECIDE   las historias (motor del lenguaje) · el planificador del juego · tú (consola, página)
                       │                              │
                 mundo_minimo.js               reglas_juego.js          ← cada uno, por su puerta
                       └───────────────┬──────────────┘
  EL MUNDO                         mundo.js                             ← un solo estado
                                       │
  GEOGRAFÍA                     geografia.json                          ← medida sobre el mapa real
```

**La geografía** (`geografia.json`, la escribe `exportar.js` abriendo el juego una vez) tiene:

- **Una sola lista de lugares** (37). Junta los del planificador del juego (el granero, la tienda, el gallinero, «h:rl»,
  que es la casa de la Sra. Lynde por dentro…) con los que solo tienen las historias (Tejas Verdes —el patio—, la
  Avenida, la orilla, el camino de la costa…).
- Para cada lugar: su nombre, cómo lo llaman las historias (`vista`: el granero queda en «Tejas Verdes» o en
  «Avonlea», según el juego) y cómo lo llama el planificador (`plan`).
- **El grafo** (no una tabla de todos contra todos: crece con los lugares, no con su cuadrado). Sus nodos: la red de
  caminos del juego (sus puntos y cruces), los lugares y los puntos de los caminos largos. Sus aristas: los tramos de la
  red, con su largo; cada lugar enganchado al camino más cerca (y lo que cuesta entrar, si es adentro); los cuadrantes del
  tablero con los tramos que los cruzan (se entra al tablero por donde llega el camino); y los caminos largos, en cadena,
  con sus minutos a pie y en calesa. El mundo agrega los cuadrantes y las piezas de la casa, y busca el camino más corto
  cuando lo necesita (A*, con caché): de ahí salen los minutos de un viaje y los lugares que pisa. Un lugar se empieza o
  se termina, no se cruza (uno con dos puntos, como la orilla, no es un atajo); los cuadrantes y las piezas sí.
- Los caminos largos con sus tramos, quiénes son gente del pueblo, y lo necesario para dibujarlo.

**El mundo** (`mundo.js`) es un solo estado, que se guarda y se carga entero:

| | |
|---|---|
| personas | dónde está cada una (un lugar de la lista), en qué va, a quién sigue, qué sabe; si va de camino (de dónde, adónde, a qué hora llega); si está ocupada en algo (qué, hasta qué hora) |
| medios | la calesa: dónde está y si está enganchada |
| cosas | cuántas hay de cada cosa en cada lugar o con cada persona (`granero: { lena: 10 }`, `ana: { libro: 1 }`): un solo inventario, el de las vidas, la consola y el planificador del juego |
| cariño | cuánto quiere cada uno a cada otro (`ana>marilla`, de −2 a 5, como en el juego) |
| hechos, ofensas | lo que pasó |
| vacas, existencias, enfermos | dónde está cada vaca, lo que hay para recoger, quién está en cama |
| estados, cualidades | lo de las historias: `ana_en_tv`, la paciencia de Marilla |
| reloj | minutos desde el comienzo del día 1; salta de evento en evento (alguien llega, alguien termina lo que hacía) |

Con sus operaciones: ir (un viaje: llega cuando le toca, con los que van en su calesa o lo siguen), subir, bajar,
seguir, ocuparse en algo, avanzar el reloj.

**Quienes lo usan**, cada uno por su puerta, leen y cambian el mismo estado:

- **Las reglas del juego** (`reglas_juego.js`): qué puede hacer cada uno y qué cambia. Son las acciones del
  planificador del juego (leer, estudiar, coser, partir leña, cocinar, regalar, ordeñar…: cada una dice dónde y con qué
  se puede hacer, cuánto dura y qué cambia), con el juego cargado sin navegador (`sin_navegador.js`). El mundo le
  muestra al planificador su estado como el planificador lo llama (sus claves de lugar; las cosas, los saberes y el
  cariño son los mismos), y lo que cambia vuelve al mundo. Quien va a otro lugar, viaja en el mundo, con sus minutos.
  Lo que el juego sabe y el mundo todavía no (quién más hay en Avonlea a esa hora, qué tiene cada uno, cuánto se
  quieren), el mundo lo toma del juego la primera vez.
- **Las historias** (`mundo_minimo.js`): el motor del lenguaje juega sobre el mundo como en el juego juega sobre el
  juego. Lo que el motor hace (ir, subir, seguir, un hecho, la paciencia) lo hace el mundo; el motor lleva una copia de
  lo que lee (dónde está cada uno, en qué va), y el mundo se la cuenta cuando cambia. Los lugares de las historias son
  lugares del mundo (el lago es el «estanque de los Barry»). La gente del pueblo aparece donde la pone una historia.
- **Tú**: la consola, o la página.

## Uso

```
node tools/mundo/consola.js                       # a mano («ayuda» dice los comandos)
node tools/mundo/consola.js tools/mundo/pruebas/*.txt          # las pruebas
node tools/mundo/consola.js --ver tools/mundo/pruebas/acciones.txt   # una prueba, viendo lo que pasa
node tools/mundo/consola.js -e "marionetas; hacer matthew ir granero; avanzar; donde"
node tools/mundo/exportar.js                      # medir el mapa (cuando cambia: el mundo avisa)
node tools/lenguaje/probar.js --mundo minimo      # los escenarios de las historias, en el mundo
node tools/mundo/planes.js                        # las metas del planificador, sin navegador (unos 3 s)
node tools/mundo/planes.js --guardar              # cuando un cambio es el que se quería: guardarlo como lo esperado
```

### Marionetas (sin historias)

```
> marionetas 4 09:00
> tiene ana libro 1
> acciones ana
  Ana puede, ahora, en la cocina de Tejas Verdes:
     5. estudiar la lección (20 min)
     8. leer un libro (20 min)
     …
        e ir a: granero, corral, huerta, escuela, aldea, lago, h:os, …
> hacer ana leer
  Ana: leer un libro (20 min)
    · pasó: leido:ana
> hacer matthew ir granero
    · Matthew va al granero, llega a las 09:04
> avanzar 20m
  09:04  · Matthew llega al granero
  09:20  · Ana termina: leer un libro
> hacer matthew partir_lena
    · Matthew tiene lena: 0 → 3
> donde
```

Cada uno hace lo suyo a la vez: mientras Ana lee (ocupada 20 minutos), Matthew va al granero. `avanzar` mueve el reloj y
cuenta quién llega y quién termina.

### Los comandos

```
nueva [día] [hh:mm]          una partida con las historias (por omisión, el día 2 a las 14:00)
marionetas [día] [hh:mm]     sin historias (por omisión, el día 3 a las 10:00)
donde                        dónde está cada uno, quién va de camino, quién está ocupado
poner <quien> <lugar>        alguien está en un lugar (así empieza)
avanzar [30m | 2h | hh:mm]   el reloj: hasta que pase algo, o ese rato, o esa hora
acciones [quien]             lo que puede hacer ahora, numerado, con lo que dura
hacer [quien] <n | verbo> …  hacer una: «hacer ana leer», «hacer matthew 3», «hacer ana ir escuela»
tiene <quien> <cosa> <n>     ponerle algo en las manos (o en un lugar: tiene cocina pan 0)
cosas [quien | lugar]        lo que tiene y lo que sabe (o lo que hay en un lugar: cosas granero)
cariño <a> <b> [n]           cuánto quiere a a b (y cambiarlo)
plan <quien> <meta> [args…]  lo que haría el planificador para una meta, paso a paso
metas                        las metas del planificador
verbo <verbo> <args…>        un verbo del lenguaje, de cualquiera (con historias): verbo correr_a ana orilla
verbos                       los verbos del lenguaje
si · no · elegir <n> · sola  contestar lo que le piden a Ana, elegir en una escena, o que decida sola (con historias)
vale <a.b.c> <valor>         un valor del estado de las historias
minutos <a> <b>              cuánto hay entre dos lugares
lugares · quienes            los lugares del mundo, y quiénes hay
registro [n]                 lo último que pasó en el mundo
espera <a.b.c>[=valor]       en una prueba: que se cumpla (espera mundo.ana.lugar=escuela · espera matthew.cosas.lena=3 ·
                             espera hechos.leido:ana · espera ana.ocupado.que=leer un libro)
espera dicha <escena>        que una escena se haya dicho
```

## La página

`trazas/lenguaje.html` (`node tools/lenguaje/pagina.js`) juega las historias en el mundo, con «el mapa real»: Avonlea
desde arriba, los caminos largos saliendo de sus letreros, los lugares (los de las historias con su nombre, los demás
como puntos) y cada uno donde está; quien va de camino avanza por el camino. ▶ Reproducir avanza el reloj y se para
cuando le piden algo a Ana. Abajo se puede pedir cualquier verbo del lenguaje a cualquiera. Las acciones del juego
todavía no están en la página: necesitan el código del juego.

## Las metas del planificador

`planes.js` corre en unos 3 segundos las metas de prueba del planificador (`src/js/64-metas-de-prueba.js`) que se pueden
probar sin el juego: prepara cada una como siempre, planifica, ejecuta el plan y mira si llega y a qué hora. 55 llegan
y 2 no llegan a propósito (la tarta de bayas en invierno, imposible; Gilbert, a quien Ana no perdona). Las 14 restantes
esperan una escena del guion, un pedido a Ana o varias metas a la vez. Lo que dio cada una queda en
`planes.esperado.json`, y cada corrida avisa lo que cambió.

## Archivos

| Archivo | Qué hace |
|---|---|
| `mundo.js` | El mundo: el estado y sus operaciones. No depende del juego ni del motor; corre en node y en una página. |
| `reglas_juego.js` | Las reglas del juego para el mundo: las acciones del planificador, sobre el estado del mundo. |
| `mundo_minimo.js` | Las historias en el mundo: la interfaz del motor del lenguaje, hecha con el mundo. |
| `sin_navegador.js` | Carga el código del juego en node, con una pantalla de mentira, en unos 400 ms. |
| `exportar.js` · `geografia.json` · `huella.js` | Medir el mapa real; lo medido; avisar si el mapa cambió. |
| `consola.js` · `pruebas/*.txt` | La consola, y las pruebas escritas con sus comandos. |
| `planes.js` · `planes.esperado.json` | Las metas del planificador, sin navegador; lo esperado. |

## Lo que todavía no hace

- **La página de marionetas.** Las acciones del juego (leer, partir leña…) están en la consola; la página tiene las
  historias y los verbos del lenguaje.
- **Correr** tarda lo mismo que caminar.
- **El juego** todavía decide con píxeles; el paso siguiente es que dibuje el estado del mundo.

## En vivo, en los playgrounds

`vivo.js` corre el motor con las vidas de `docs/lenguaje/vidas/` dentro de la página, y Marilla y Matthew viven su día en
`tools/aerea/jugar.html` (2D) y `tools/cuerpo/jugar.html` (3D). El mundo lógico decide; los cuerpos ejecutan. Va en los
dos sentidos:

- **Del lógico al real**: una orden por persona cada vez que cambia lo que hace (`va` a un lugar, `hace` algo junto a un
  mueble con un gesto, `charla` con alguien) y lo que dice cada una.
- **Del real al lógico**: que el cuerpo llegó (`llego`; mientras tanto el reloj espera), dónde está la jugadora (`esta`),
  qué contesta (`responder`, `elegir`), con quién habla (`hablar`), qué recado hace (`pedir`: el motor da los pasos y su
  cuerpo los hace) y que alguien está ocupado con ella (`retener`).

Es una aproximación: un minuto lógico son diez segundos (`vel`; en el 🕰, también en tiempo real, ×10 y ×60); si se conversa a la vista, el reloj va como el de verdad; si duermen,
rápido. Un lugar del lógico que no está en el playground se hace cerca, o se va por el camino hasta perderse de vista. Quien
no llega en 60 s se pone en su sitio.

`node tools/mundo/vivo_datos.js` arma `datos_vivo.js` (el lenguaje y la geografía, para la página): hay que correrlo si
cambia el lenguaje.

Las cosas, de mano en mano: `V.carga(q)` dice qué lleva alguien; `V.casaDe(cosa)`, dónde se guarda; `V.puede(verbo, args)`,
si ahora se puede (el menú solo ofrece eso). Lo que se pasa de una persona a otra es `entregar` (verbos.ts). Un recado que
vence en diez minutos o menos (llevar la leche, guardar lo que tiene en la mano) se hace apenas termina la charla. Mientras
la jugadora está con un quehacer, el reloj no espera a los demás más de 8 s.

## Lo que ya mostró

- **La Sra. Pye no llegaba a la playa** (desde la aldea son más de dos horas a pie). En el juego aparece ahí; el mundo
  hace lo mismo con la gente del pueblo.
- **La llegada desde Bright River.** La Avenida queda a 99 minutos de la estación, y las charlas de Ana en el lenguaje
  (`ll_pelo`, `ll_angelical`) se acaban en el primer cuarto de hora: `cb_libro` no corta nada, y
  `probar.js --mundo minimo` da 8 de 10. En el juego no se nota porque esas charlas son las del juego, por tramos. Para
  que el lenguaje lleve el viaje entero, la llegada necesita más charla, o una que dure hasta un lugar.
