// NADIE ES UN RELOJ: lo que a cada uno le sale mal de vez en cuando, haga lo que haga —caminar, barrer, saltar la rayuela—.
// cuando: 'anda' (caminando, de cualquier manera), 'corre', 'juega' (un gesto con todo el cuerpo, de pie y con las manos libres)
// o 'hace' (cualquier otro gesto); cada: cada cuántos segundos, a alguien de torpeza 1 (a los demás, más de tarde en tarde);
// dice: lo que se le escapa a veces (habla: qué tan seguido), si está jugando sola;
// cae: cuántas veces, corriendo, termina en el suelo (0 a 1). Cómo se ve: tools/cuerpo/humano.js
import { descuidosDe, torpezaDe } from '../comun/lenguaje'

export const descuidos = descuidosDe({
  tropezar: { cuando: ['anda', 'corre'], cada: [40, 95], dura: [.8, 1.2], cae: .12, habla: .6, dice: ['¡Uy!', '¡Casi!', '¡Ay! Una piedra.', 'Perdón, señora raíz.', '¡Epa!', '¿Quién puso eso ahí?'] },
  resbalar: { cuando: ['corre'], cada: [22, 50], dura: [.9, 1.3], cae: .3, habla: .5, dice: ['¡Uyyy!', '¡Que me caigo!', '¡Está resbaloso!'] },
  perder_el_paso: { cuando: ['anda', 'corre'], cada: [14, 32], dura: [.5, .9] },
  tambalearse: { cuando: ['juega'], cada: [14, 34], dura: [1, 1.8], habla: .45, dice: ['¡Uy, uy, uy!', '¡Casi, casi!', 'Otra vez, otra vez.', '¡Ay, me enredé!', 'Esa no vale.'] },
  equivocarse: { cuando: ['hace'], cada: [24, 60], dura: [1, 2], habla: .35, dice: ['No, así no era.', '¿Dónde iba?', 'A ver, de nuevo.'] },
  distraerse: { cuando: ['hace', 'juega'], cada: [26, 70], dura: [1.4, 3] },
})

// (qué tan seguido le pasa a cada uno: Ana vive en las nubes; a Marilla casi nunca)
export const torpeza = torpezaDe({ ana: 1, diana: .6, matthew: .3, marilla: .12 })
