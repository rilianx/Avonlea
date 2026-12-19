# El esqueleto común (prueba de concepto)

Un solo esqueleto para todos los personajes; lo que cambia es el avatar.

- `esqueleto.js` — los huesos en 3D, vistos con la cámara del juego (desde el sur, 30° arriba): las 8 direcciones
  salen de girar el mismo cuerpo. Posturas (de pie, sentada, en el suelo, agachada, acostada, sosteniendo),
  caminar y correr (los pies se apoyan quietos y las piernas salen de ahí), transiciones con el ancla fija
  (sentarse, levantarse, agacharse, acostarse…), mirar (cabeza, luego tronco) y alcanzar con la mano.
- `avatares.js` — Ana, Diana, Marilla, la Sra. Lynde, Matthew, Gilbert: medidas, pelo, ropa, colores.
- `dibujo.js` — el dibujo a mano (lápiz doble que tiembla, acuarela), como el de antes.
- `robot.js` → `movimientos.js` — movimientos libres pasados al esqueleto: los del robot de los ejemplos de
  three.js (RobotExpressive, de Tomás Laulhé, CC0 1.0). Se copia hacia dónde apunta cada hueso, no las medidas,
  así sirven para cualquier avatar.
- `jugar.html` — para probar con el dedo (o el teclado): arrastrar camina hacia ese lado, más lejos corre; doble
  toque salta; botones a la vista para sentarse, agacharse, al suelo, acostarse, saludar, sí, no, bailar, caerse,
  y para cambiar de personaje.
- `ver.html` — verlo moverse en las 8 direcciones (elegir avatar y movimiento).
- `anime.html` — las mismas poses moviendo un modelo anime 3D (VRM; la muestra de pixiv, que permite usarla y
  modificarla), para comparar estilos. Usa three.js y three-vrm desde jsdelivr.
- `hoja.js` — las hojas de contactos: `node tools/cuerpo/hoja.js` (trazas/cuerpo.png) y
  `node tools/cuerpo/hoja.js anime` (trazas/cuerpo_anime.png).

Falta: un `revisar.js` que compruebe las poses (pies en el suelo y sin patinar, rangos de las articulaciones,
la mano llega a lo que toma), y los gestos de cada verbo.
