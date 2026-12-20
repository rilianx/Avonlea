// Los actos de habla (docs/LENGUAJE.md §7). Decir algo es un verbo: quien lo dice (el primer parámetro), a quién, y sus
// efectos. Precondición común: que el otro oiga. El texto es su voz (voces.yarn) o la línea de la escena que lo lleva
// («srapye: Flaca como un palo… #ofender:ana»). Una línea sin acto es «comentar»: solo voz, sin efectos.
import { acto, intentos, ofendida_con, y, type Llamada } from './lenguaje'
import { oye, type Persona } from './mundo'
import { cualidad, type Noticia } from './estado'

// (un pedido: a decide si lo hace. Si a es Ana, la jugadora: el juego le ofrece hacerlo —«Ir con Marilla», «Subir a la
// calesa»— o no —«Todavía no»—; si no contesta en un minuto, es no. Ana sola, o los demás, responden según comun/ana.ts.
// Se pide estando juntos: para pedirle algo a alguien que está lejos, primero hay que ir a buscarlo)
export const pedir = acto('pedir', (quien: Persona, a: Persona, v: Llamada) => ({
  pide: oye(a, quien),
  pedido: { a, hace: v, espera: '1m' },
  cuesta: 1,
}))

// (más firme: solo después de pedirlo una vez; cuesta más, porque gasta paciencia)
export const ordenar = acto('ordenar', (quien: Persona, a: Persona, v: Llamada) => ({
  pide: y(oye(a, quien), intentos.gte(1)),
  pedido: { a, hace: v, espera: '30s' },
  cuesta: 3,
}))

export const informar = acto('informar', (_quien: Persona, a: Persona, n: Noticia) => ({
  deja: [{ e: 'deja', camino: ['sabe', a, n] }],
}))

// (y queda ofendida con quien la ofendió —entre dos—, hasta que lo perdone)
export const ofender = acto('ofender', (quien: Persona, a: Persona) => ({
  deja: [cualidad(a, 'afecto', quien).suma(-1), ofendida_con(a, quien).deja],
}))

export const disculparse = acto('disculparse', (quien: Persona, a: Persona) => ({
  deja: [cualidad(a, 'afecto', quien).suma(0.5)],
}))

// (lo que se dice con el cuerpo entero: escandalizarse —las manos al pecho—, reprochar —un dedo que apunta—, negarse
// —la cara en la almohada, que no—. No dejan nada más que la voz: lo que dejan lo dicen las escenas)
export const escandalizarse = acto('escandalizarse', (_quien: Persona, _a: Persona) => ({}))
export const reprochar = acto('reprochar', (_quien: Persona, _a: Persona) => ({}))
export const negarse = acto('negarse', (_quien: Persona, _a: Persona) => ({}))

export const comentar = acto('comentar', (_quien: Persona) => ({}))
