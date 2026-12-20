# Diana viene a tomar el té

El capítulo 16 de *Ana de las Tejas Verdes*: Marilla se fue a Carmody, Ana invita a Diana a tomar el té y, en vez del
cordial de frambuesa, le sirve el vino de grosellas de Marilla. Diana se marea y se va a su casa; Ana se queda llorando.

Se escribió en tres pasos, cada uno a partir del anterior:

1. **El guion** ([`GUION.md`](GUION.md)): las seis partes y los trece momentos de la escena, con dónde está cada una
   (en px del plano de Tejas Verdes), qué hace y **cómo se filma** cada línea: el plano, a quién, desde qué lado, a qué
   altura, desde dónde y si la cámara se mueve.
2. **La traducción al lenguaje**: [`escenas.yarn`](escenas.yarn) (las líneas, con su etiqueta `#cam:` copiada del guion)
   e [`historia.ts`](historia.ts) (los encargos que mueven a Ana y a Diana entre escenas: esperar, ir a buscar la
   botella, servir, tomar, marearse, irse, llorar). Las escenas del cuarto de estar van `sin_parar: si`: Diana sigue
   tomando mientras Ana habla.
3. **La animación** (`tools/cuerpo/escena.html?escena=te`): el motor la corre y la graba con sus líneas y sus etiquetas
   de cámara; la animación pone a cada una donde va, con sus gestos, y el director de cámara obedece el guion: cada
   línea con `#cam:` corta a ese plano.

## La etiqueta de cámara

`#cam:<plano>:<persona>[:<otra>][:<lado>][:<altura>][:desde_<algo>][:<movimiento>]`

| | valores |
|---|---|
| plano | `general` (la pieza entera), `entero` (de pies a cabeza), `medio` (de la cintura), `primer_plano` (la cara), `detalle` (las manos), `dos` (las dos), `hombro` (por encima del hombro de la otra) |
| lado | `frente`, `tres_cuartos`, `perfil`, `espalda` |
| altura | `picado` (desde arriba), `normal`, `contrapicado` (desde abajo) |
| desde | `desde_puerta`, `desde_ventana`, `desde_<mueble>` (p. ej. `desde_sofa`) |
| movimiento | `fija`, `sigue` (la acompaña), `acerca` (se acerca despacio) |

Lo que no se dice lo elige la animación: si el lado pedido queda tapado (por la otra persona o por la escalera) o fuera
de la pieza, gira lo menos posible hasta encontrar dónde ponerse; si la pieza no da lugar para un contraplano (el
vestíbulo es angosto), hace el plano de siempre. En una conversación no se cruza la línea entre las dos.

## Para rehacerla

```
node tools/lenguaje/yarn.js docs/lenguaje          # el yarn → escenas.ids.ts / escenas.datos.ts
(cd docs/lenguaje && npx tsc -p .)                 # revisa los tipos
node tools/mundo/escena.js --situacion te_con_diana --paso 0.05 --salida tools/cuerpo/escenas/te.js
```

y se ve en `tools/cuerpo/escena.html?escena=te`. La situación (`tools/mundo/situaciones.json`) pone a Ana en el
vestíbulo y a Diana en la Cuesta del Huerto, el día 20 a las 15:00. Traza: `trazas/te_con_diana_tomas.png` (una toma
por cada etiqueta de cámara).
