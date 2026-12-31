# Kit del esqueleto base

Un cuerpo articulado en 3D que se dibuja en un canvas 2D, con trazo de lápiz. Sin librerías ni instalación: se copia la
carpeta y se abre `index.html`.

| archivo | qué es |
|---|---|
| `esqueleto.js` | los huesos: medidas, poses, caminar y correr, transiciones, alcanzar un punto con la mano. **Solo, basta para animar** |
| `dibujo.js` | el dibujo a mano sobre esos huesos (necesita `esqueleto.js`) |
| `movimientos.js` | movimientos grabados: saludar, saltar, bailar, conversar… (opcional) |
| `personajes.js` | cuatro cuerpos de partida: niña, niño, mujer y hombre |
| `index.html` | el taller: ver los huesos, mover cada articulación, cambiar medidas, copiar la pose o guardarla en PNG |
| `ejemplo.html` | lo mínimo para tener a alguien caminando |
| `hoja.html` | todas las poses y movimientos en una hoja, para comparar antes y después de un cambio |
| `revisar.js` | `node revisar.js`: comprueba que nada se haya roto (usa `contrato.json`) |
| `CLAUDE.md` | las reglas para mejorarlo en otra sesión: Claude las lee solo |

## Usarlo

```html
<script src="esqueleto.js"></script><script src="dibujo.js"></script><script src="personajes.js"></script>
<script>
const pose = Esqueleto.POSTURAS.de_pie;
Dibujo.dibujar(canvas.getContext('2d'), Personajes.nina, pose, { x: 200, y: 300, s: 2.2, dir: 4, t: 0 });
</script>
```

`x, y`: dónde pisa, en el canvas · `s`: la escala · `dir`: 0 de espaldas, 2 a la derecha, 4 de frente, 6 a la izquierda (o
`rumbo`, en grados) · `t`: segundos, para el temblor del lápiz · `sinRopa: true`: el maniquí, con los huesos encima. En Node: `require('./esqueleto.js')`.

## Una pose

Son ángulos en grados, nunca coordenadas; por eso la misma sirve para todos los cuerpos.

```js
{ inclinar: 0, girar: 0,                        // el tronco
  cabeza: [girar, bajar],
  brazos:  [[adelante, afuera, codo], …],       // izquierdo, derecho
  piernas: [[adelante, afuera, rodilla, tobillo], …] }   // tobillo null: el pie plano en el suelo
```

Los límites de cada articulación están en `Esqueleto.RANGOS`. El cuerpo baja solo hasta apoyarse en lo más bajo.

## Lo que más se usa

- `andar(quien, fase, 'caminar' | 'correr')`: la pose en ese punto del ciclo (0 a 1). `marcha(quien, modo).T` es lo que dura
  el ciclo, y `velocidad(quien, modo)` lo que avanza por segundo sin patinar.
- `transicion(quien, 'sentarse', segundos, { dir })` → `{ pose, x, y }`; las demás, en `TRANSICIONES`.
- `mezclar(a, b, 0…1)`: de una pose a otra.
- `mirarHacia(pose, angulo, bajar)` → `{ pose }`: gira la cabeza, y el tronco ayuda.
- `alcanzar(quien, pose, lado, [x, y, z], opciones)` → `{ pose, falta }`: lleva la mano (0 izquierda, 1 derecha) a un punto.
- `armar(quien, pose, { dir, x, y })`: cada articulación en 3D (`hombro`, `codo`, `mano`, `rodilla`…); `pantalla(punto)` la
  pasa a 2D. Con eso se puede dibujar de otra manera: `huesos()`, en `index.html`, es un ejemplo corto.
- `ponerCamara(altura, giro)`: desde dónde se mira, en grados.

Ejes: x al este, y al norte, z hacia arriba.

## Un personaje nuevo

Copia uno de `personajes.js` y cambia `tipo`, `escala`, `gordura`, `medidas` y los colores de `look`.

## Mejorarlo aparte, y traerlo de vuelta

Abre una sesión nueva con esta carpeta (o con el .zip) y pide el cambio; las reglas están en `CLAUDE.md`. Cuando vuelva, en el
proyecto del juego: `node tools/kit_esqueleto/traer.js <carpeta o .zip>` revisa el kit y, si está bien, pone `esqueleto.js` y
`dibujo.js` en su lugar.

## De dónde sale

`esqueleto.js`, `dibujo.js` y `movimientos.js` son copias de `tools/cuerpo/` (se ponen al día con
`node tools/kit_esqueleto/armar.js`). Los movimientos grabados son CC0: RobotExpressive, de Tomás Laulhé, y la Universal
Animation Library de Quaternius. Las capturas de Bandai Namco que usa el juego **no** están aquí: su licencia no permite uso
comercial. Sin ellas, el caminar y el correr son los propios del esqueleto.
