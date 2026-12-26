# La vista aérea

`aerea.html?escena=te` muestra una escena grabada por el motor (`tools/cuerpo/escenas/<escena>.js`, la misma que
`tools/cuerpo/escena.html`) vista desde arriba, en casillas, con formas simples —como la versión antigua del juego—.

- **Casillas**: cada casilla son 10 px del plano (lo que ocupa una persona). En cada casilla hay **una sola cosa**: un
  mueble, o una persona. Sentarse es ocupar la casilla de la silla (o del sofá).
- **Muros y puertas**: los muros van entre casillas de distinta pieza (o entre la casa y el patio), salvo en el hueco de
  cada puerta del plano (`casa.js`). La escalera no se pisa (en esta escena nadie sube).
- **Caminar**: [Grid Engine](https://github.com/Annoraaq/grid-engine) (licencia Apache-2.0) busca el camino de casilla
  en casilla, rodea muebles y muros y no deja a dos en la misma casilla. Se usa sin Phaser (`GridEngineHeadless`),
  con el reloj de la página. [Phaser](https://phaser.io) (MIT) solo dibuja. Los dos, en `tools/vendor/`.
- **Qué hace cada una**: lo dice el motor (adónde va, junto a qué mueble, sentada o de pie, qué tiene en la mano, el
  gesto, la cara, lo que deja en la mesa). Las líneas van en globos; la narración, abajo.
- **El tiempo**: los pasos del motor que pasan en el mismo instante van juntos; el siguiente grupo empieza cuando se
  terminaron de decir las líneas, llegaron las que se movían y pasó un poco (lo que pasa en el motor, hasta 3 s). Un
  salto largo del motor sin nadie que hable es una elipsis (fundido).
- **Botones**: ⏸/▶, velocidad ×1/×2/×4, 🏠 pieza (sigue la pieza de quien habla) / casa (la casa entera), 🏷 nombres,
  y la barra de abajo para saltar.
- Parámetros: `?escena=te`, `&casa` (empieza con la casa entera), `&pausa`.
- Para probar: `AEREA.irA(segundos)`, `AEREA.estado()`.
