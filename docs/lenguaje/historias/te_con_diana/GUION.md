# Diana viene a tomar el té, con resultados trágicos (cap. 16) — guion

Primero el guion, como para filmarlo: quién está dónde, qué hace, qué dice y desde dónde se mira. Después va traducido
al lenguaje del motor (`escenas.yarn` e `historia.ts`, en esta carpeta), y de ahí sale sola la animación
(`tools/cuerpo/escena.html?escena=te`).

**Posiciones**: en px del plano de Tejas Verdes (`casa.js`; x hacia el este, y hacia el sur; la casa va de 0 a 300 × 0 a
330). El vestíbulo con la escalera va de x 120 a 180; la puerta de adelante está en [150, 0]. El cuarto de estar va de
180 a 300 × 0 a 120, con su puerta al vestíbulo en [180, 55]. Adentro están la mesita del té en [240, 62] con dos
sillas (la de la visita al norte [240, 40] y la de Ana al sur [240, 84]), el sofá contra el muro del este [292, 60] y
el armario contra el muro de la despensa [250, 113], con la botella en la repisa de arriba. La cocina va de 120 a
260 × 200 a 330; la silla de Ana está en [190, 295].

**Cámara**: cada plano dice el encuadre, a quién mira, desde qué lado, a qué altura y desde dónde. Dura hasta el plano
siguiente; «director» le devuelve la cámara al director automático. En el `.yarn` cada plano es la etiqueta `#cam:` de
la línea con que empieza.

| encuadre | qué se ve |
| --- | --- |
| general | el lugar entero, desde lo alto o desde un punto de la pieza |
| entero | la persona de pies a cabeza |
| medio | de la cintura para arriba |
| primer_plano | la cara |
| detalle | las manos, con lo que tienen |
| dos | las dos personas juntas |
| hombro | la primera persona, por encima del hombro de la segunda (el contraplano) |

- **Lado** (respecto de la cara de quien se mira): `frente`, `tres_cuartos` (el de siempre), `perfil` o `espalda`.
- **Altura**: `picado` (desde arriba), `normal` o `contrapicado` (desde abajo).
- **Desde dónde**: `desde_puerta` (la puerta de la pieza por la que se entra), `desde_ventana` o `desde_<mueble>`, por
  ejemplo `desde_armario` o `desde_sofa`.
- **Movimiento**: `fija` (no se mueve), `sigue` (acompaña a quien camina) o `acerca` (se acerca despacio).

---

## 1. El vestíbulo — tarde de octubre, las tres

Marilla se fue a Carmody y Matthew lleva papas al barco. Ana espera sola en el vestíbulo, con su segundo mejor
vestido.

| quién | dónde | qué hace |
| --- | --- | --- |
| Ana | vestíbulo, junto a la puerta de adelante (~[150, 30]) | de pie, mirando la puerta |
| Diana | llega por el camino y entra por la puerta de adelante | se para frente a Ana |

1. **Plano general del vestíbulo, picado (desde lo alto).** NARRA: «Marilla se fue a Carmody esa tarde, y Ana tenía
   permiso para invitar a Diana a tomar el té. Ana la espera en el vestíbulo, con su segundo mejor vestido.»
2. **Diana entra.** Plano entero de Diana, de frente.
3. **Los saludos, muy formales**, como dos señoras de visita. Plano de las dos, de perfil.
   - ANA: «¿Cómo está su madre?»
   - DIANA: «Muy bien, gracias. ¿Supongo que el Sr. Cuthbert está llevando papas al barco esta tarde?» (*contraplano:
     Diana, por encima del hombro de Ana*)
   - ANA: «Sí. Nuestra cosecha de papas es muy buena este año. Espero que la de su padre también.» (*plano de las dos, de tres cuartos:
     el vestíbulo es angosto y no da lugar para el contraplano de Ana*)
   - DIANA: «Bastante buena, gracias.»
   - ANA: «Pase, por favor. Tomaremos el té en el cuarto de estar.» (*plano entero de Ana, de frente: más cerca, Diana o la baranda la tapan*)

## 2. El cuarto de estar — el cordial

Diana se sienta en la silla de la visita; Ana va derecho al armario.

| quién | dónde | qué hace |
| --- | --- | --- |
| Diana | silla de la visita [240, 40] | sentada, espera con las manos en la falda |
| Ana | frente al armario [250, 99] | abre, busca en la segunda repisa, no está; la encuentra en la de arriba |

4. **Plano general del cuarto, desde la puerta.** NARRA: «Marilla le había dicho que en la segunda repisa del armario
   del cuarto de estar había media botella de cordial de frambuesa.»
5. **Ana en el armario.** Plano entero de Ana, de espalda, desde el sofá.
   - ANA: «En la segunda repisa no está… ¡Aquí está! En la de arriba.»
6. **Ana trae la botella y sirve**, de pie junto a la mesita, al sur. Plano detalle de las manos (la botella sobre
   el vaso), de perfil.
   - ANA: «Sírvete, Diana, por favor. Yo creo que ahora no voy a tomar: no tengo ganas, después de tantas manzanas.»
     (*plano medio de Ana, tres cuartos*)

## 3. El cuarto de estar — los tres vasos

Diana bebe. Ana, de pie junto a la mesa, habla sin parar.

7. **Diana prueba.** Primer plano de Diana, de frente, que se acerca despacio.
   - DIANA: «¡Qué rico es! No sabía que el cordial de frambuesa fuera tan rico.»
   - ANA: «Me alegro mucho de que te guste. Toma todo lo que quieras.» (*contraplano: Ana, por encima del hombro de
     Diana*)
8. **El segundo vaso, y el tercero.** Plano de las dos, tres cuartos.
   - NARRA: «Diana se sirvió un segundo vaso, y después un tercero. Ana no se daba cuenta: estaba contando lo de la
     salsa del budín.»
   - ANA: «Marilla es muy buena cocinera, y trata de enseñarme. La semana pasada eché a perder una salsa de budín: se me
     olvidó taparla, y a la mañana siguiente había un ratón ahogado adentro.» (*plano medio de Ana, de frente*)
   - DIANA: «¡Un ratón!» (*primer plano de Diana, colorada, contrapicado*)
   - ANA: «Lo saqué con una cuchara y lo tiré al patio. Y después se me olvidó decírselo a Marilla… y esa tarde vino de
     visita la señora Chester Ross.» (*hombro: Ana sobre Diana*)

## 4. El cuarto de estar — Diana se marea

9. **Diana se pone de pie con trabajo y se vuelve a sentar**, la mano en la frente. Primer plano de Diana, de frente,
   en picado.
   - DIANA: «Me siento… muy mal. Me tengo que ir a mi casa.»
   - ANA: «¡Pero si todavía no tomamos el té! Voy a encender el fuego ahora mismo.» (*hombro: Ana sobre Diana*)
   - DIANA: «Me quiero ir a mi casa.» (*primer plano de Diana, perfil*)
   - ANA: «Déjame traerte algo, por lo menos. ¿Te duele mucho?» (*plano de las dos, de frente*)
   - DIANA: «Me voy a mi casa.»

## 5. Afuera — Diana se va tambaleándose

10. **Salen por la puerta de adelante y cruzan hacia el huerto**: Diana camina tambaleándose y Ana va a su lado hasta
    el cerco. Plano general, picado, que las sigue.
    - NARRA: «Ana, con los ojos llenos de lágrimas de desilusión, le trajo el sombrero y la acompañó hasta el cerco de
      los Barry.»
11. **En el cerco**, Diana sigue sola, tambaleándose. Plano entero de Diana, de espalda, fijo, que se aleja.
    - DIANA: «Adiós, Ana.»

## 6. La cocina — Ana llora

12. **Ana vuelve llorando** y se sienta a la mesa de la cocina, en su silla [190, 295], con la cara entre las manos.
    Plano general de la cocina, desde la puerta, picado, que se acerca despacio.
    - NARRA: «Ana lloró todo el camino de vuelta a Tejas Verdes. Guardó lo que quedaba del cordial en la despensa y
      preparó el té para Matthew y Jerry, sin ninguna alegría.»
13. **Final.** Plano entero de Ana, de tres cuartos: sentada, encorvada sobre la mesa (con la cabeza gacha, de frente solo se le vería el pelo).
    - ANA: «Nunca nada me sale bien.»
