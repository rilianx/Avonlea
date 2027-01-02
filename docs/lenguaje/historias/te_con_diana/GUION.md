# Diana viene a tomar el té, con resultados trágicos (cap. 16) — guion

Primero el guion, como para filmarlo: quién está dónde, qué hace, qué dice y desde dónde se mira. Después va traducido
al lenguaje del motor (`escenas.yarn` e `historia.ts`, en esta carpeta), y de ahí sale sola la animación
(`tools/cuerpo/escena.html?escena=te`).

**Posiciones**: en px del plano de Tejas Verdes (`casa.js`; x hacia el este, y hacia el sur; la casa va de 0 a 260 × 0 a
286; un metro son unos 15 px). El vestíbulo con la escalera va de x 100 a 160; la puerta de adelante está en [130, 0] y
da al norte. El cuarto de estar va de 160 a 260 × 0 a 98, con su puerta al vestíbulo en [160, 46], la ventana del
frente en [178, 2], el sofá contra el muro del este y el armario en [240, 91], con la botella en la repisa de arriba.
La cocina va de 100 a 220 × 168 a 286: su puerta al vestíbulo en [117, 168], la puerta al patio en [165, 286] (al sur),
la estufa en [150, 177], la mesa en [154, 232] con la silla de Ana al sur [154, 259] y la de la visita al oeste
[117, 232], el sofá contra el muro del este [211, 260] y las ventanas al oeste y al este.

**Tiempos**: los del motor, los de verdad (un vaso se toma en un minuto, el té tarda unos minutos en hacerse, Diana
camina desde su casa). La animación los muestra cuando pasa algo; lo que sólo es esperar, se salta sin que se note (nadie cambia
de lugar de golpe) y lo que es puro camino se ve apurado.

**Con cortes**: cada plano es una cámara quieta, en un trípode, y se corta de uno a otro. El `.yarn` dice qué se quiere contar
(`#intencion:`) y el motor elige el plano; los de este guion son la guía, y quedan con `#cam:` los que tienen que ser exactos.

**Lenguaje corporal**: lo que hace el cuerpo mientras se dice una línea va entre paréntesis antes de la línea. En el
`.yarn` es la etiqueta `#cuerpo:<quién>:<gesto o cara>` de la línea (puede haber varias, y de quien escucha).

**Cámara**: cada plano dice el encuadre, a quién mira, desde qué lado, a qué altura y desde dónde. Dura hasta el plano
siguiente; «director» le devuelve la cámara al director automático. En el `.yarn` cada plano es la etiqueta `#cam:` de
la línea con que empieza.

| encuadre | qué se ve |
| --- | --- |
| general | el lugar entero, desde lo alto o desde un punto de la pieza |
| entero | la persona de pies a cabeza |
| medio | de la cintura para arriba |
| primer_plano | la cara |
| primerisimo | los ojos y la boca |
| camino | de bien lejos y fija: todo el camino que va a hacer entra en el cuadro |
| angular | la cara, con gran angular: la pieza se comba y se mece alrededor (el mareo) |
| detalle | las manos, con lo que tienen |
| dos | las dos personas juntas |
| hombro | la primera persona, por encima del hombro de la segunda (el contraplano) |

- **Lado** (respecto de la cara de quien se mira): `frente`, `tres_cuartos` (el de siempre), `perfil` o `espalda`.
- **Altura**: `picado` (desde arriba), `normal` o `contrapicado` (desde abajo).
- **Desde dónde**: `desde_puerta` (la puerta de la pieza por la que se entra), `desde_ventana` o `desde_<mueble>`, por
  ejemplo `desde_armario` o `desde_sofa`.
- **Movimiento**: `fija` (no se mueve), `sigue` (acompaña a quien camina) o `acerca` (se acerca despacio).

**Las conversaciones**: primero el plano de las dos (el que fija la línea entre ellas), después plano y contraplano por
encima del hombro —`hombro:<quien habla>:<quien escucha>`—, alternando con quien habla. La cámara queda siempre del
mismo lado de la línea (la regla de los 180°): una mira hacia la derecha del cuadro y la otra hacia la izquierda. Los
primeros planos de reacción (`primer_plano:diana:tres_cuartos`) también respetan ese lado.

---

## 1. El cuarto de estar — la espera (15:00, unos 16 min)

Marilla se fue a Carmody y Matthew lleva papas al barco. Ana, con su segundo mejor vestido, espera a Diana. Diana viene
caminando desde la Cuesta del Huerto (unos 16 minutos: se corta).

| quién | dónde | qué hace |
| --- | --- | --- |
| Ana | cuarto de estar, de la ventana del frente al medio de la pieza y de vuelta | **se pasea esperando** (una acción): en la ventana se asoma y se retuerce las manos; camina unos pasos hacia el sofá, mira la puerta, vuelve |
| Diana | viene por el camino desde la Cuesta del Huerto | camina |

1. **Ana en la ventana.** Plano entero, hacia la ventana (afuera, el camino); la cámara no da vueltas con ella. NARRA: «Marilla se fue a Carmody esa
   tarde, y Ana tenía permiso para invitar a Diana a tomar el té. Con su segundo mejor vestido, la esperaba en el
   cuarto de estar: se asomaba a la ventana, se paseaba de un lado a otro, volvía a la ventana.»
   Se pasea sin rumbo fijo, nunca dos veces igual: se retuerce las manos, se arregla el vestido y el pelo, otea con la mano
   de visera, suspira, escucha hacia la puerta, amaga con irse y vuelve a la ventana.
   Plano general del cuarto, desde la puerta: Ana va y viene. *(Pasa el rato; sin corte.)*

## 2. Diana aparece (unos 30 s)

2. **Diana, a unos metros de la casa.** No se la ve: la cámara se queda con Ana, que vuelve a la ventana. NARRA: «Por
   fin, Diana apareció en la huerta.»
3. **Ana la ve.** Plano medio de Ana en la ventana, tres cuartos.
   - (Ana se asoma, sorprendida, y sonríe) ANA: «¡Ahí viene!»
   Ana se da vuelta y sale rápido del cuarto, hacia la puerta de adelante (la cámara la sigue).

## 3. La entrada — los saludos (menos de 1 min)

| quién | dónde | qué hace |
| --- | --- | --- |
| Ana | vestíbulo, junto a la puerta de adelante [130, 18] | corre, toma la manilla y tira de la hoja hacia adentro; de pie frente a Diana |
| Diana | en el umbral [130, -13] | muy seria, con su segundo mejor vestido |

4. **La puerta.** Ana, de espaldas, abre; detrás aparece Diana. Después, plano entero de Diana, de frente, en el umbral. NARRA: «Diana venía también con su segundo mejor
   vestido, muy seria.»
5. **Los saludos, muy formales**, como dos señoras de visita. Plano de las dos, de perfil; después plano y contraplano.
   - (Ana, las manos juntas por delante, una pequeña reverencia) ANA: «¿Cómo está su madre?»
   - (Diana asiente) DIANA: «Muy bien, gracias. ¿Supongo que el Sr. Cuthbert está llevando papas al barco esta tarde?»
     (*Diana, por encima del hombro de Ana*)
   - ANA: «Sí. Nuestra cosecha de papas es muy buena este año. Espero que la de su padre también.» (*contraplano*)
   - (Diana asiente) DIANA: «Bastante buena, gracias.»
   - (Ana indica con la mano hacia la cocina) ANA: «Pase, por favor. Tomaremos el té en la cocina.» (*plano de las
     dos, tres cuartos*)

## 4. La cocina — el té al fuego y el cordial (unos 2 min)

| quién | dónde | qué hace |
| --- | --- | --- |
| Diana | silla de la visita [149, 268] | se sienta; espera con las manos en la falda |
| Ana | estufa [190, 212] → armario del cuarto de estar → mesa | pone la tetera al fuego; va por el cordial; lo sirve |

6. **Llegan a la cocina.** Plano general desde la puerta del vestíbulo.
   - (Ana le muestra la silla con la mano abierta) ANA: «Siéntate, por favor.»
   Diana se sienta.
7. **Ana pone el té.** Plano medio de Ana en la estufa, de perfil: aviva el fuego y pone la tetera.
   - (Ana, volviendo la cabeza hacia Diana) ANA: «¿Quieres un poco de cordial de frambuesa mientras se hace el té?
     Marilla dijo que podía.»
   - (Diana asiente, contenta) DIANA: «Bueno, gracias.» (*Diana, medio, tres cuartos*) Cuando termina de decirlo, y no
     antes, Ana parte a buscar el vaso.
8. **Ana va al cuarto de estar.** Sale por el vestíbulo; las dos siguen hablando de lejos, en voz alta.
   - Plano entero de Ana en el armario, de espalda, desde el sofá. (Ana abre el armario, mira en las repisas y no la encuentra) ANA: «Está en la
     segunda repisa… no, no está.»
   - La cámara sigue con Ana; se oye a Diana desde la cocina. (Diana alza la voz) DIANA: «¿La encontraste?»
   - Ana arrima el banquito y se sube a mirar. La ve en la repisa de arriba y la saca. ANA: «¡Aquí está! En la de
     arriba.» (*entero de Ana, de espalda, desde el sofá*)
9. **Ana sirve.** Vuelve a la cocina; de pie junto a la mesa, toma el vaso, lo llena, se lo da a Diana y deja la botella en la
   mesa. Plano detalle de las manos, de perfil.
   - ANA: «Sírvete, Diana. Yo ahora no tengo ganas, después de tantas manzanas.» (*medio de Ana, de perfil*)

## 5. La cocina — mientras se hace el té (unos 8 min: los tres vasos)

El tiempo que pasa es lo que Diana tarda en tomarse tres vasos (un minuto cada uno, más o menos) y unos dos minutos
entre uno y otro, conversando. Ana se sienta en su silla; se levanta cuando el té está listo.

| quién | dónde | qué hace |
| --- | --- | --- |
| Diana | su silla | **primer vaso**, a sorbos chicos; conversa (2 min) · **se sirve el segundo** y lo toma de unos tragos largos, la cabeza atrás; conversa (2 min) · **se sirve el tercero** y se lo toma despacio, mirando a Ana |
| Ana | su silla [190, 295] → estufa → mesa → su silla | conversa; cuando el té está listo, se levanta, saca dos tazas de la alacena, las pone en la mesa, hace el té en la tetera y lo sirve |

10. **El primer vaso.** Plano de las dos, tres cuartos.
    - (Diana toma un sorbo, baja el vaso) DIANA: «¡Qué rico es! No sabía que el cordial de frambuesa fuera tan rico.» *(Después, otro sorbo; y otro.)*
    - (Ana sonríe) ANA: «Me alegro mucho de que te guste. Toma todo lo que quieras.»
11. **Conversan.** Plano y contraplano. Diana deja el vaso en la mesa.
    - (Ana, entusiasmada, con las manos) ANA: «Marilla es muy buena cocinera, y trata de enseñarme. La semana pasada
      eché a perder una salsa de budín: se me olvidó taparla, y a la mañana siguiente había un ratón ahogado adentro.»
    - (Diana, la mano en la boca) DIANA: «¡Un ratón!» (*primer plano de Diana*)
    *(Pasa el rato; sin corte.)*
12. **El segundo vaso.** Plano medio de Diana: se sirve otro vaso y se lo toma de unos tragos largos, la cabeza atrás.
    NARRA: «Diana se sirvió un segundo vaso.»
    - ANA: «Lo saqué con una cuchara y lo tiré al patio. Y después se me olvidó decírselo a Marilla… y esa tarde vino
      de visita la señora Chester Ross.» (*hombro: Ana sobre Diana*)
    *(Pasa el rato; sin corte.)*
13. **El té está listo.** Plano general: la tetera hierve; Ana se levanta, saca dos tazas de la alacena, las pone en la mesa, hace el té y lo sirve.
    NARRA: «La tetera hervía. Ana se levantó, sacó dos tazas, hizo el té y lo sirvió; Diana se sirvió un tercer vaso.»
14. **El tercer vaso.** Primer plano de Diana, que toma despacio, mirando a Ana; los ojos se le achican.

## 6. La cocina — Diana se marea (unos 2 min)

15. **Diana se siente mal.** Primer plano de Diana, tres cuartos: la mano en la frente.
    - (Diana, la mano en la frente) DIANA: «Me siento… muy mal. Me tengo que ir a mi casa.»
    - (Ana, con cara de preocupación, se inclina hacia ella) ANA: «¡Pero si ni siquiera has tomado el té, Diana!» (*hombro: Ana
      sobre Diana*)
    - DIANA: «Me quiero ir a mi casa.»
    - (Ana, preocupada, las manos juntas) ANA: «Déjame traerte algo, por lo menos. ¿Te duele mucho?»
    - (Diana niega con la cabeza) DIANA: «Me voy a mi casa.»
    - (Ana, con pena, la cabeza gacha) ANA: «Bueno…»
16. **Diana se levanta, tambaleándose.** Plano entero de Diana: se para y se le va el cuerpo. **Ana se levanta, la
    toma del brazo** —una mano por la espalda, la otra en la suya— y la lleva despacio **hasta el sofá** [251, 296], donde
    la **ayuda a sentarse**, tomándola de las dos manos; Ana, a su lado, preocupada. **Se quedan un rato.**
    - ANA: «Quédate aquí un ratito, y vas a ver que se te pasa.» *(Un silencio.)*
    - ANA: «¿Cómo te sientes? ¿Dónde te duele?» — DIANA: «Estoy muy mareada… Todo me da vueltas.»
    - ANA: «¿Y si es la viruela? Si es, yo te voy a cuidar, Diana. No te abandonaré nunca.» *(Otro silencio.)*
    - ANA: «¿Te sientes un poquito mejor?» — DIANA: «No… Me quiero ir a mi casa.»

    Diana **se vuelve a levantar** y va hacia la puerta
    del patio **tambaleándose**; Ana la para y **sale con ella**, del brazo.

## 7. El puente del arroyo — Ana la acompaña, y la mira irse

| quién | dónde | qué hace |
| --- | --- | --- |
| Ana | por el camino, hasta el puente | la lleva del brazo; en el puente la suelta y la mira irse, apenada |
| Diana | por el camino, el puente, y hacia la Cuesta del Huerto | se deja llevar; después sigue sola, tambaleándose |

17. **El camino.** Plano entero de las dos, del brazo, despacito, saliendo de Tejas Verdes. NARRA: «Ana la acompañó del
    brazo, despacito, hasta el puente.» Ana le va hablando, sin soltarla:
    - ANA: «Despacito… Apóyate en mí, que no te suelto.» — DIANA: «Bueno…»
    - ANA: «Qué lástima, Diana… Ni alcanzaste a tomarte tu té.» — DIANA: «Es que todo se mueve…»
    - ANA: «Pero cuando te mejores vas a venir otra vez, y voy a poner la mesa igual de linda.» — DIANA: «Mm… Si me mejoro.» *(Siguen caminando, calladas: la cámara sube y el camino se ve apurado, hasta que van llegando.)*
    - ANA: «Respira hondo, que el aire del arroyo hace bien.» — DIANA: «Mm… Sí. Un poquito.»
    - ANA: «¿Ves? Ya estamos llegando al puente.» — DIANA: «Por fin…»
18. **El puente.** Ana la suelta; quedan frente a frente.
    - ANA: «¿Segura que puedes seguir sola?» — DIANA: «Sí… Ya falta poco.»
19. **Diana se va** por el camino, tambaleándose. NARRA: «Diana se fue a su casa tambaleándose, y Ana se quedó en el
    puente, mirándola, hasta que se perdió de vista.»
20. **Ana, sola, en el puente.** Primer plano de Ana, de frente, triste. Fin.
