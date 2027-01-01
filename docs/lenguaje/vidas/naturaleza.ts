// LA NATURALEZA, MES A MES, en Tejas Verdes: cómo están los árboles y el suelo, qué cae de cada copa —y cuánto—, cuándo nieva
// y qué pájaros andan, dónde y a qué hora. Nadie lo decide: pasa. El mes y la estación salen del calendario del lenguaje
// (tiempo.mes; el día 1 es el 1 de junio). Lo dibujan tools/cuerpo/naturaleza.js (los dos playgrounds).
//   copa: cómo se ve cada árbol — flor · florece (verde, con las últimas flores) · verde · fruta · dorada · rala · desnuda · brotes
//   cae:  qué suelta cada árbol y cuántos por minuto, sin viento (con una racha, varias veces más)
//   en_el_suelo: cuántos quedan debajo de cada árbol · nieva: qué parte de los días
//   viento: cuánto sopla, de 0 a 1 (si no dice, .4: una brisa, y cada tanto una racha) — mece las copas, el pelo y las faldas
import { naturalezaDe } from '../comun/lenguaje'

const petalos = (por_minuto: number, en_el_suelo: number) => ({ que: 'petalo', por_minuto, en_el_suelo }) as const
const hojas = (por_minuto: number, en_el_suelo: number) => ({ que: 'hoja', por_minuto, en_el_suelo }) as const

export const naturaleza = naturalezaDe({
  meses: {
    // (junio, cuando llega Ana: el Camino Blanco todavía en flor, y a los manzanos se les van las últimas)
    junio: { suelo: 'verde', mariposas: true, copa: { en_flor: 'flor', manzano: 'florece', roble: 'verde' }, cae: { en_flor: petalos(34, 26), manzano: petalos(14, 14) } },
    julio: { suelo: 'verde', viento: .3, mariposas: true, copa: { en_flor: 'verde', manzano: 'verde', roble: 'verde' }, cae: { roble: hojas(.5, 1), manzano: hojas(.5, 1) } },
    agosto: { suelo: 'verde', mariposas: true, copa: { en_flor: 'verde', manzano: 'fruta', roble: 'verde' }, cae: { roble: hojas(1, 2), manzano: hojas(1, 2), en_flor: hojas(1, 2) } },
    septiembre: { suelo: 'verde', mariposas: true, copa: { en_flor: 'verde', manzano: 'fruta', roble: 'verde' }, cae: { roble: hojas(4, 6), manzano: hojas(3, 5), en_flor: hojas(5, 7) } },
    octubre: { suelo: 'dorado', viento: .6, mariposas: false, copa: { en_flor: 'dorada', manzano: 'dorada', roble: 'dorada' }, cae: { en_flor: hojas(38, 34), manzano: hojas(30, 28), roble: hojas(36, 34) } },
    noviembre: { suelo: 'seco', viento: .8, mariposas: false, copa: { en_flor: 'desnuda', manzano: 'rala', roble: 'rala' }, cae: { manzano: hojas(6, 30), roble: hojas(8, 38) } },
    diciembre: { suelo: 'nieve', nieva: .5, mariposas: false, copa: { en_flor: 'desnuda', manzano: 'desnuda', roble: 'desnuda' }, cae: {} },
    enero: { suelo: 'nieve', nieva: .6, mariposas: false, copa: { en_flor: 'desnuda', manzano: 'desnuda', roble: 'desnuda' }, cae: {} },
    febrero: { suelo: 'nieve', nieva: .5, mariposas: false, copa: { en_flor: 'desnuda', manzano: 'desnuda', roble: 'desnuda' }, cae: {} },
    marzo: { suelo: 'seco', viento: .8, mariposas: false, copa: { en_flor: 'desnuda', manzano: 'desnuda', roble: 'desnuda' }, cae: {} },
    abril: { suelo: 'seco', mariposas: false, copa: { en_flor: 'brotes', manzano: 'brotes', roble: 'brotes' }, cae: {} },
    mayo: { suelo: 'verde', mariposas: true, copa: { en_flor: 'flor', manzano: 'flor', roble: 'verde' }, cae: { en_flor: petalos(24, 14), manzano: petalos(30, 22) } },
  },
  // (cuantos: los que andan cerca a la vez; anda: a saltitos por el pasto y las cercas, dando vueltas en el aire, o de paso, muy alto)
  aves: {
    petirrojo: { titulo: 'el petirrojo', anda: 'a_saltos', cuantos: 3, horas: [5, 20.5], meses: ['marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre'], canta: true },
    gorrion: { titulo: 'el gorrión', anda: 'a_saltos', cuantos: 4, horas: [5.5, 20], meses: ['abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre'], canta: true },
    azulejo: { titulo: 'el arrendajo azul', anda: 'a_saltos', cuantos: 1, horas: [6, 19], meses: 'todos' },
    carbonero: { titulo: 'el carbonero', anda: 'a_saltos', cuantos: 2, horas: [7, 17], meses: ['octubre', 'noviembre', 'diciembre', 'enero', 'febrero', 'marzo'], canta: true },
    cuervo: { titulo: 'el cuervo', anda: 'a_saltos', cuantos: 2, horas: [6, 18], meses: ['octubre', 'noviembre', 'diciembre', 'enero', 'febrero', 'marzo'] },
    golondrina: { titulo: 'la golondrina', anda: 'en_el_aire', cuantos: 3, horas: [5.5, 20.5], meses: ['mayo', 'junio', 'julio', 'agosto'] },
    gaviota: { titulo: 'la gaviota', anda: 'en_el_aire', cuantos: 1, horas: [7, 18.5], meses: 'todos' },
    // (los gansos que se van al sur, y los que vuelven)
    ganso: { titulo: 'los gansos', anda: 'de_paso', cuantos: 7, horas: [6.5, 18.5], meses: ['octubre', 'noviembre', 'abril'] },
  },
  // (lo que dice Ana cuando le toca pasar por debajo; «I'm so glad I live in a world where there are Octobers», cap. 16)
  dice: {
    petalo: ['¡Está lloviendo flores!', '¡Mira, me cayó un pétalo en el pelo!', '¿Será que los árboles también se casan? Esto parece una boda.'],
    hoja: ['¡Qué suerte vivir en un mundo donde hay octubres!', 'Esa hoja bajó bailando un vals.', 'Los árboles se están sacando el vestido de fiesta.'],
    nieve: ['¡Está nevando! ¡Todo queda en silencio!', 'Cada copo es distinto. ¡Imagínese el trabajo!'],
    ave: ['¡Hola, pajarito! No te voy a hacer nada.', '¿Qué estará contando con tanto apuro?', 'Si no fuera una niña, me gustaría ser un pájaro.'],
  },
})
