# Diana viene a tomar el té

El capítulo 16 de *Ana de las Tejas Verdes*: Marilla se fue a Carmody, Ana invita a Diana a tomar el té y, en vez del
cordial de frambuesa, le sirve el vino de grosellas de Marilla. Diana se toma tres vasos, se marea y se va a su casa
tambaleándose; Ana la mira irse desde la puerta de la cocina.

Se escribió en tres pasos, cada uno a partir del anterior:

1. **El guion** ([`GUION.md`](GUION.md)): las siete partes de la escena, con dónde está cada una (en px del plano de
   Tejas Verdes), qué hace, su lenguaje corporal y **cómo se filma** cada línea: el plano, a quién, desde qué lado, a
   qué altura, desde dónde y si la cámara se mueve.
2. **La traducción al lenguaje**: [`escenas.yarn`](escenas.yarn) (las líneas, con sus etiquetas `#cam:` y `#cuerpo:`
   copiadas del guion) e [`historia.ts`](historia.ts) (los encargos). Todo está en el lenguaje, con verbos de
   `comun/verbos.ts`: Ana espera **paseándose** (`esperar_paseandose`: de la ventana al medio de la pieza y de vuelta);
   Diana **llega de visita** (`llegar_de_visita`: aparece en la huerta —Ana la ve—, va a la puerta de adelante
   y espera afuera, en el umbral); Ana **corre a abrirle** (`correr_a_abrir`: corre, abre la puerta —`abrir_la_puerta`— y la atiende) y conversan ahí, una a cada lado de la puerta,
   hasta que la hace pasar (`hechos.td_pase`, que deja la escena del saludo al terminar); en la cocina, Ana
   **atiende con té** (`atender_con_te`: pone la tetera, ofrece el cordial y espera a que Diana termine de decir que sí (`hechos.td_quiere`), lo va a buscar al armario
   del cuarto de estar —mira en las repisas y no está; arrima el banquito, se sube, y ahí la ve y la saca (`ir_a_sacar`)— (antes saca un vaso de la alacena y lo pone en la mesa), sirve el vaso y deja la botella en la mesa, conversa mientras se hace el té, saca las tazas, lo hace, lo sirve y
   lo toma); Diana **toma tres vasos** (`tomar_tres_vasos`: de a un sorbo cada vez —`tomar_un_sorbo`, y otro, y otro; `saborear` y «¡qué rico!», después del primero—, de unos tragos largos, despacio, con dos minutos
   de conversación entre uno y otro y sirviéndose ella misma; después se marea); se **va tambaleándose**
   (`irse_tambaleando`: se levanta, se deja llevar del brazo hasta el sofá —`dejarse_llevar`—, la sientan —`sentarse_ayudada`—, descansa ahí un rato, mientras Ana le pregunta cómo se siente (`descansar_mareada` y `acudir`, con `repetir`, hasta que Diana dice que se va igual: `hechos.td_no_se_queda`), se vuelve a levantar, sale del brazo y se
   va, despacio) y Ana, que se para a ayudarla (`sostener_del_brazo`, `llevar_del_brazo`), la **acompaña hasta el puente**
   (`acompañar_del_brazo`: corre a su lado, preocupada, la sienta —`ayudar_a_sentarse`—, la para, sale con ella del brazo y, en el puente, la suelta —`soltar_del_brazo`— y la mira irse —`mirar_irse`—, triste). La botella
   es una cosa que se lleva en la mano (`en_la_mano`, en `vidas/tejas_verdes.ts`): Ana vuelve del armario con ella y, al
   servir, la deja en la mesa. Lo que pasa a la
   vez son encargos de cada una que corren juntos; se encuentran por las escenas (`tras: [escena…]`, `se_activa:
   te.tazas.saca empieza`) y por lo dicho (`quedarse('ana', dichas.td_acepta)`: Ana espera el «Bueno, gracias»).
3. **La animación** (`tools/cuerpo/escena.html?escena=te`): el motor la corre y la graba con sus líneas y sus etiquetas;
   la animación pone a cada una donde va, con sus gestos (los de los verbos, y los de `#cuerpo` mientras se dice la
   línea), lo que queda en la mesa (la botella, la tetera, las tazas), y el director de cámara obedece el guion: cada
   línea con `#cam:` lleva la cámara a ese plano. La escena va de corrido: no hay ningún `#corte`
   (cortar salta el tiempo, y aquí es una sola tarde). Lo largo en que nadie habla (el camino al
   puente) se ve apurado, con la cámara en alto; lo corto que alguien hace (sentarse en el sofá), a su paso. Quien bebe deja la taza o el vaso
   abajo mientras dice su línea: lo dicen los gestos de beber (`al_hablar: 'para'`, en `comun/verbos.ts`).

## Para revisarla: la vista fija y la hoja de revisión

`escena.html?escena=te&vista=fija` (o el botón 🏠 *vista fija*) muestra la escena sin cine: siempre desde el mismo
ángulo, alto, con la pieza entera donde está quien habla (si nadie habla, a quien pide el guion). Es para revisar las
acciones —quién está dónde, qué hace, qué tiene en la mano, qué queda en la mesa— sin que la cámara confunda.

[`trazas/te_con_diana_revision.webp`](../../../../trazas/te_con_diana_revision.webp) es la escena entera en esa vista, un
cuadro cada 4 segundos, con lo que hace cada una debajo; los cuadros en que nada cambió desde el anterior van
marcados *nada nuevo* (las pausas de más), y ✂ donde el tiempo va apurado. Se rehace con

    node tools/cuerpo/hoja_revision.js te --salida trazas/te_con_diana_revision.webp

## La cámara: intenciones

Casi todas las líneas dicen qué se quiere contar —`#intencion:conversar:ana:diana`, `#intencion:malestar:diana:fuerte`— y el
motor elige el plano (la lista, en `docs/LENGUAJE.md`, §9.3). Las pocas que necesitan un plano exacto llevan `#cam:`.

En 3D la cámara está en un trípode y corta de un plano a otro; en 2D la vista se acerca y corta con las mismas intenciones
(el botón 🎥 lo apaga; con dos dedos manda quien mira, hasta el doble toque).

## La etiqueta de cámara

`#cam:<plano>:<persona>[:<otra>][:<lado>][:<altura>][:desde_<algo>][:<movimiento>]`

| | valores |
|---|---|
| plano | `general` (la pieza entera), `entero` (de pies a cabeza), `medio` (de la cintura), `primer_plano` (la cara), `primerisimo` (los ojos y la boca), `angular` (la cara de muy cerca con gran angular: la pieza se comba y se mece alrededor), `detalle` (las manos), `dos` (las dos), `hombro` (por encima del hombro de la otra), `camino` (de bien lejos y quieta: entra entero el camino que va a hacer; mientras sigue adentro, queda la cámara que había) |
| lado | `frente`, `tres_cuartos`, `perfil`, `espalda` |
| altura | `picado` (desde arriba), `normal`, `contrapicado` (desde abajo) |
| desde | `desde_puerta`, `desde_ventana`, `desde_<mueble>` (p. ej. `desde_sofa`) |
| movimiento | `fija`, `sigue` (la acompaña), `acerca` (se acerca despacio) |

Lo que no se dice lo elige la animación: si el lado pedido queda tapado (por la otra persona o por la escalera) o fuera
de la pieza, gira lo menos posible hasta encontrar dónde ponerse; si la pieza no da lugar para un contraplano (el
vestíbulo es angosto), la toma desde el lado de la otra, a la altura de sus ojos. En una conversación no se cruza la
línea entre las dos: el plano y el contraplano (`hombro:<quien habla>:<quien escucha>`) quedan del mismo lado, con quien
escucha en el borde del cuadro y quien habla en el otro tercio; los primeros planos de reacción también.

## Para rehacerla

```
node tools/lenguaje/yarn.js docs/lenguaje          # el yarn → escenas.ids.ts / escenas.datos.ts
(cd docs/lenguaje && npx tsc -p .)                 # revisa los tipos
node tools/mundo/escena.js --situacion te_con_diana --paso 0.05 --salida tools/cuerpo/escenas/te.js
```

y se ve en `tools/cuerpo/escena.html?escena=te`. La situación (`tools/mundo/situaciones.json`) pone a Ana en el
cuarto de estar y a Diana en la Cuesta del Huerto, el día 20 a las 15:00, por media hora. Traza: `trazas/te_con_diana_tomas.png` (una toma
por cada etiqueta de cámara).
