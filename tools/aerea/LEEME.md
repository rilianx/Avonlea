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
