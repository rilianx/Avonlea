# El inventario: el juego y el lenguaje

> Generado por `node tools/mundo/inventario.js` (no editar a mano): la lista del juego sale del juego (su planificador,
> `src/js/58-fichas-y-planificador.js`); la clasificación, de `tools/mundo/equivalencias.js`.

Para que el juego solo dibuje y el lenguaje decida qué pasa, todo lo que el juego sabe hacer tiene que poder decirse en
el lenguaje. Cada cosa del juego está en una de tres: **✅ está** (un verbo del lenguaje lo hace), **🧩 se arma** (se
escribe con lo que el lenguaje ya tiene: es contenido) o **⛔ falta** (necesita una pieza general que el lenguaje no tiene).

## En resumen

| | ✅ está | 🧩 se arma | ⛔ falta |
|---|---|---|---|
| Las acciones (50) | 15 | 21 | 14 |
| Las metas (42) | 11 | 18 | 13 |
| Los favores (10) | 0 | 0 | 10 |
| El estado (11) | 6 | 1 | 4 |
| Las cosas (26) | 5 | 21 (declararlas) | — |
| Los lugares (21) | 13 | 8 (declararlos) | — |
| Las personas (14) | 4 | 10 (declararlas) | — |

## Las piezas que faltan

Lo general: cada pieza, cuando esté, deja escribir varias cosas del juego. En orden: las que más desbloquean primero.

| Pieza | Qué es | Desbloquea |
|---|---|---|
| **aceptar** | quien recibe un pedido o un recado puede no aceptarlo —según cuánto quiere a quien pide y cómo es—, y quien lo pide se entera (hoy un recado siempre se acepta) | 13: pedir (acción), pedir_permiso (acción), te_con (meta), pasear (favor), venir (favor), prestar (favor), curar (favor), quehaceres (favor), llevar (favor), traer (favor), vender_vaca (favor), encerrar_vaca (favor), interceder (favor) |
| **entre_dos** | estados entre dos personas además del cariño: estar ofendido con alguien (y por qué), lo que uno le prestó a otro | 8: disculparse (acción), devolver (acción), perdonar (acción), reconciliar (meta), devuelto (meta), paces (meta), prestar (favor), ofensa (estado) |
| **individuos** | cosas con nombre propio, que se siguen de una en una: la vaca Dolly, que alguien lleva de la cuerda, que se vende a alguien (hoy las cosas son cantidades: tres vacas) | 8: vender (acción), guiar (acción), soltar (acción), vaca_en (meta), vaca_vendida (meta), vender_vaca (favor), encerrar_vaca (favor), cows (estado) |
| **estado_de_persona** | estados de cada persona que no son números: enfermo, castigado, con el pelo teñido, sabe la lección | 7: cuidar (acción), cortar_pelo (acción), sano (meta), teñido (meta), pelo_corto (meta), curar (favor), sick (estado) |
| **estaciones** | las estaciones del año: patinar en invierno, el picnic en verano (hoy el tiempo es el día, la hora y el día de la semana) | 4: patinar (acción), trineo (acción), patinar (meta), trineo (meta) |
| **rasgos** | el carácter y los gustos de cada uno (generoso, sensible, severo; le gustan las flores, lo hecho a mano) y las etiquetas de las cosas (comida, adorno, lectura): para que un regalo guste, una disculpa pese más, un pedido se acepte | 3: dar (acción), disculparse (acción), regalo_gusto (meta) |
| **saber** | lo que cada uno sabe —noticias: que se vendió la vaca—, y que conversar lo pase de uno a otro (hoy está «vio», para las cosas que se notan) | 3: conversar (acción), conoce (meta), know (estado) |

## El núcleo: sobre qué se construye todo

El lenguaje tiene 79 verbos: 47 primitivos (los hace el motor), 22 recetas (pasos de otros verbos), 2 búsquedas (un plan), 2 de mapa (un camino) y 6 actos de habla. Las recetas, las búsquedas y las vidas se arman con los demás; los primitivos usan estas operaciones del motor (y cuántos usan cada una):

| Operación | Qué hace | Primitivos que la usan |
|---|---|---|
| `durar` | tomar un tiempo haciendo algo (dura) | 42 |
| `estar_en` | hacerse en un lugar, junto a un mueble (donde, junto_a): si no está, primero va | 30 |
| `cambiar` | cambiar el estado al empezar, al terminar o si lo dejan (empieza, deja, si_se_deja: deja, suma, olvida, si) | 20 |
| `pedir` | poder hacerse solo si se cumple algo (pide) | 18 |
| `usar` | necesitar una cosa a mano (usa), y cuál de una clase | 1 |
| `ir` | ir a un lugar por el mapa (mapa: ir_a, correr_a) | 0 (y los de mapa) |
| `decir` | decir una línea, una charla (decir, las escenas, charlar) | 11 |
| `tomar` | una operación del motor (opera: tomar) | 1 |
| `poner` | una operación del motor (opera: poner) | 1 |
| `esperar` | una operación del motor (opera: esperar) | 1 |
| `quedarse` | una operación del motor (opera: quedarse) | 1 |
| `dar_recado` | una operación del motor (opera: dar_recado) | 1 |
| `hacer_recado` | una operación del motor (opera: hacer_recado) | 1 |
| `acompañar` | una operación del motor (opera: acompañar) | 1 |
| `charlar` | una operación del motor (opera: charlar) | 1 |

Una acción nueva del juego que «se arma» es un primitivo con estas operaciones, o una receta de otros verbos: contenido, no motor.

## Las acciones del planificador

| En el juego | En el lenguaje | Nota |
|---|---|---|
| `ir` | ✅ está: `ir_a` |  |
| `tomar` | ✅ está: `tomar` |  |
| `recoger` | ✅ está: `tomar`, `recoger_huevos` | lo que queda para recoger, cosas en el lugar que repone un proceso (los huevos) |
| `dar` | ⛔ falta: **rasgos** | pasar una cosa de uno a otro ya se escribe (con(q).x.suma(-1), con(otro).x.suma(1)); que el regalo guste —y suba el cariño— necesita los gustos |
| `vender` | ⛔ falta: **individuos** | vender la vaca: es una vaca en particular, y quien la compra |
| `cambiar` | 🧩 se arma: un primitivo en la tienda, abierta (tiempo.hora), que da una cosa y recibe otra; los precios, contenido |  |
| `comprar` | 🧩 se arma: un primitivo en la tienda, abierta, que suma la cosa y la anota en la libreta (una cosa: lo que se debe) |  |
| `conversar` | ⛔ falta: **saber** | las charlas ya existen; lo que falta es que pasen noticias de uno a otro |
| `disculparse` | ⛔ falta: **entre_dos**, **rasgos** | una charla; borra la ofensa, y pesa más si el otro es sensible o generoso |
| `interceder` | 🧩 se arma: una charla con alguien que sube cuánto quiere a un tercero (quiere(otro, por).suma(1)) |  |
| `visitar` | ✅ está: `visitar`, `visitar_a_la_sra_lynde` |  |
| `devolver` | ⛔ falta: **entre_dos** | devolver lo prestado: quién le prestó qué a quién |
| `jurar` | 🧩 se arma: una charla entre Ana y Diana, con cariño alto, que deja un hecho para siempre y el cariño en 5 |  |
| `perdonar` | ⛔ falta: **entre_dos** | borrar una ofensa |
| `cuidar` | ⛔ falta: **estado_de_persona** | cuidar a un enfermo: estar enfermo, y mejorarse |
| `subir_calesa` | ✅ está: `subir` |  |
| `leer_cuento` | 🧩 se arma: una charla (o un primitivo de conversar) de Ana y Diana: el club de cuentos |  |
| `felicitar` | 🧩 se arma: una charla |  |
| `consolar` | 🧩 se arma: una charla |  |
| `merendar` | 🧩 se arma: un primitivo de conversar, al aire libre, que gasta la canasta |  |
| `pedir` | ⛔ falta: **aceptar** | pedir un favor: los recados (dar_recado) ya existen, pero siempre se aceptan |
| `quehacer` | ✅ está: `lavar_platos`, `barrer` | poner la mesa: contenido |
| `alimentar` | ✅ está: `dar_de_comer` |  |
| `estudiar` | ✅ está: `estudiar` |  |
| `recitar` | 🧩 se arma: un primitivo en la escuela, si sabe la lección (un hecho), que deja un hecho |  |
| `rezar` | ✅ está: `rezar` |  |
| `adornar` | 🧩 se arma: un primitivo que gasta un ramo y deja un hecho (el sombrero adornado) |  |
| `remar` | 🧩 se arma: un primitivo en el estanque de los Barry |  |
| `nombrar` | ✅ está: `nombrar (en las escenas: <<nombrar(…)>>)` | como acción de Ana fuera de una escena: un primitivo que nombra |
| `escribir_carta` | 🧩 se arma: un primitivo en casa que hace una carta (una cosa) |  |
| `enviar_carta` | 🧩 se arma: un primitivo en la tienda (el correo) que gasta la carta y deja un hecho |  |
| `leer` | ✅ está: `leer` |  |
| `escribir_cuento` | 🧩 se arma: un primitivo en casa que hace un cuento (una cosa) |  |
| `ensayar` | 🧩 se arma: un primitivo (el concierto) |  |
| `actuar` | 🧩 se arma: un primitivo (el concierto), que deja un hecho |  |
| `decorar_sala` | 🧩 se arma: un primitivo en la sala, que deja un hecho |  |
| `hacer_heno` | 🧩 se arma: un primitivo en el campo de heno, que hace heno (una cosa) |  |
| `sembrar` | 🧩 se arma: un primitivo en la huerta (las lechugas: ya crecen con un proceso) |  |
| `regar` | ✅ está: `regar` |  |
| `patinar` | ⛔ falta: **estaciones** | en el estanque helado, en invierno |
| `trineo` | ⛔ falta: **estaciones** | en la colina, con nieve |
| `pedir_permiso` | ⛔ falta: **aceptar** | Marilla decide; la respuesta de Ana a un pedido ya existe (los actos de las historias), la de los demás no |
| `cortar_pelo` | ⛔ falta: **estado_de_persona** | el pelo de Ana: teñido, corto |
| `trepar` | 🧩 se arma: un primitivo (el tejado, el desafío) |  |
| `guiar` | ⛔ falta: **individuos** | llevar una vaca de la cuerda |
| `soltar` | ⛔ falta: **individuos** | dejar la vaca en el corral o el potrero |
| `coser` | ✅ está: `coser` | que haga un vestido con un corte de tela: deja con(q).vestido +1 (contenido) |
| `batir` | ✅ está: `batir_mantequilla` |  |
| `preparar` | 🧩 se arma: un primitivo en la cocina que hace la canasta (una cosa) |  |
| `cocinar` | ✅ está: `cocinar` | con receta —tarta, compota—: un primitivo que gasta los ingredientes y hace el plato (contenido) |

## Las metas del planificador

| En el juego | En el lenguaje | Nota |
|---|---|---|
| `tener` | 🧩 se arma: con(q).x.gte(n) |  |
| `dinero` | 🧩 se arma: con(q).dolares.gte(n) (el dinero, una cosa) |  |
| `regalo_gusto` | ⛔ falta: **rasgos** |  |
| `reconciliar` | ⛔ falta: **entre_dos** |  |
| `intercede` | 🧩 se arma: un hecho que deja la charla de interceder |  |
| `rel_min` | ✅ está: `quiere(a, b).gte(n)` |  |
| `estar_en` | ✅ está: `mundo(q).lugar.es(l)`, `quedarse` |  |
| `vaca_en` | ⛔ falta: **individuos** |  |
| `vaca_vendida` | ⛔ falta: **individuos** |  |
| `conoce` | ⛔ falta: **saber** |  |
| `paseo` | ✅ está: `acompañar`, `pasear` |  |
| `quehaceres` | ✅ está: `hizo(q, lavar_platos)` |  |
| `alimentados` | ✅ está: `hizo(q, dar_de_comer)` |  |
| `visitar` | ✅ está: `hizo(q, visitar)` |  |
| `devuelto` | ⛔ falta: **entre_dos** |  |
| `amigas` | 🧩 se arma: un hecho para siempre (lo deja la charla de jurar) |  |
| `paces` | ⛔ falta: **entre_dos** |  |
| `sano` | ⛔ falta: **estado_de_persona** |  |
| `recito` | 🧩 se arma: hizo(q, recitar) |  |
| `rezo` | ✅ está: `hizo(q, rezar)` |  |
| `adornado` | 🧩 se arma: un hecho |  |
| `remo` | 🧩 se arma: hizo(q, remar) |  |
| `nombres` | ✅ está: `los nombres que pone Ana (nombrar, nombrables)` |  |
| `regañado` | 🧩 se arma: un hecho que deja una charla de regañar |  |
| `carta` | 🧩 se arma: un hecho (la carta enviada) |  |
| `leido` | ✅ está: `hizo(q, leer)` |  |
| `club` | 🧩 se arma: hizo(q, leer_cuento) |  |
| `concierto` | 🧩 se arma: un hecho |  |
| `sala` | 🧩 se arma: un hecho (la sala decorada) |  |
| `felicitar` | 🧩 se arma: dichas.<charla> |  |
| `consolado` | 🧩 se arma: dichas.<charla> |  |
| `huerta` | 🧩 se arma: cosas en la huerta (lo sembrado) |  |
| `patinar` | ⛔ falta: **estaciones** |  |
| `trineo` | ⛔ falta: **estaciones** |  |
| `picnic` | 🧩 se arma: un hecho (la merienda) |  |
| `teñido` | ⛔ falta: **estado_de_persona** |  |
| `pelo_corto` | ⛔ falta: **estado_de_persona** |  |
| `desafio` | 🧩 se arma: un hecho |  |
| `llevar` | ✅ está: `acompañar`, `subir` |  |
| `acompana` | ✅ está: `acompañar` |  |
| `te_con` | ⛔ falta: **aceptar** | una invitación para más tarde: un recado con hora, que el invitado acepta o no |
| `regalar_cosa` | 🧩 se arma: un hecho que deja dar |  |

## Los favores del planificador

| En el juego | En el lenguaje | Nota |
|---|---|---|
| `pasear` | ⛔ falta: **aceptar** | ir con quien pide: acompañar |
| `venir` | ⛔ falta: **aceptar** | venir a una hora (el té en la casa parroquial) |
| `prestar` | ⛔ falta: **aceptar**, **entre_dos** |  |
| `curar` | ⛔ falta: **aceptar**, **estado_de_persona** | el médico |
| `quehaceres` | ⛔ falta: **aceptar** | el recado ya existe (barrer); falta que pueda no aceptarse |
| `llevar` | ⛔ falta: **aceptar** |  |
| `traer` | ⛔ falta: **aceptar** | el recado ya existe (recoger_huevos, entrar_lena); falta que pueda no aceptarse |
| `vender_vaca` | ⛔ falta: **aceptar**, **individuos** |  |
| `encerrar_vaca` | ⛔ falta: **aceptar**, **individuos** |  |
| `interceder` | ⛔ falta: **aceptar** |  |

## El estado del planificador

| En el juego | En el lenguaje | Nota |
|---|---|---|
| `t` | ✅ está: `tiempo (día, hora, semana)` |  |
| `pos` | ✅ está: `mundo(q).lugar` | «p:quien» del planificador —afuera, donde está alguien— es mundo(otro).lugar |
| `invs` | ✅ está: `cosas: con(q)` |  |
| `cows` | ⛔ falta: **individuos** |  |
| `rel` | ✅ está: `quiere(a, b)` |  |
| `ofensa` | ⛔ falta: **entre_dos** |  |
| `know` | ⛔ falta: **saber** |  |
| `follow` | ✅ está: `mundo(q).sigue` |  |
| `facts` | ✅ está: `hechos`, `hizo`, `dichas` |  |
| `stock` | 🧩 se arma: cosas en el lugar, que repone un proceso |  |
| `sick` | ⛔ falta: **estado_de_persona** |  |

## Las cosas, los lugares y las personas

**Las cosas** del juego que el lenguaje todavía no declara: `bayas`, `manzanas`, `tarta`, `compota`, `te`, `ramo`, `dolares`, `cuerda`, `azucar`, `hierbas`, `vaca`, `cinta`, `jarabe`, `tela`, `vestido`, `carta`, `cuento`, `heno`, `canasta`, `tinte`, `caramelos`.
Ya están: `leche`, `libro` (libro (una clase: «La dama de Shalott», «Ben-Hur»…)), `lena` (lena), `mantequilla`, `huevos`.

**Los lugares** que faltan: `potrero`, `huerto`, `tienda`, `casa_parroquial`, `bosque_peg`, `salon`, `colina`, `casa_bell`. Ya están: `granero`, `corral`, `huerta`, `arbustos`, `cocina`, `escuela`, `aldea`, `lago` (estanque_barry), `gallinero`, `iglesia`, `campo`, `hotel_ws` (hotel_white_sands), `playa_ws` (playa).

**Las personas** que faltan: `barry` (Sra. Barry), `lynde` (Sra. Lynde), `harrison` (Sr. Harrison), `shearer` (Sr. Shearer), `lawson` (Sr. Lawson), `gilbert` (Gilbert Blythe), `sraallan` (la Sra. Allan), `peg` (Peg Bowen), `medico` (el médico), `buhonero` (el buhonero). Ya están: `ana`, `matthew`, `marilla`, `diana`.
