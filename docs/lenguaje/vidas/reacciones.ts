// LO QUE LE PASA A UNO, LO NOTAN LOS DEMÁS: se hacen a un lado para dejar pasar, acuden si alguien se cae, se dan vuelta si
// alguien grita. Primero, los sucesos (qué cuenta como caerse, como gritar, como ruido); después, qué hace cada uno al notarlo.
// alcance: hasta cuántos pasos se nota (oyendo, desde otra pieza, la mitad); importa: lo que importa más interrumpe a lo que importa
// menos; cada: cuántos segundos deja pasar antes de volver a hacerle caso a lo mismo. «*»: cualquiera que no esté nombrado.
// Cómo se ve: tools/cuerpo/reacciones.js (para los dos playgrounds)
import { atencionDe, reaccionesDe, sucesosDe } from '../comun/lenguaje'

export const sucesos = sucesosDe({
  quiere_pasar: { estorba: true },   // (alguien viene caminando, y uno está parado justo ahí)
  llega: { entra: true },   // (alguien entra a la pieza)
  tropieza: { descuidos: ['tropezar', 'resbalar'] },
  se_cae: { acciones: ['caerse', 'caerse (robot)'] },
  grita: { lineas: ['grita'], dice: ['¡Eeeeeh!', '¡Holaaaa!', '¡Aaaah!'] },   // (dice: lo que se grita cuando se pide gritar porque sí)
  llama: { lineas: ['llama'] },   // (llama a alguien por su nombre, o a comer: los demás también levantan la cabeza)
  ruido: { acciones: ['hachar', 'clavar', 'linea_aplaudir', 'linea_golpear_con_el_puño', 'linea_pisar_fuerte'] },
  llora: { acciones: ['llorar_en_la_cama', 'llorar_a_la_mesa', 'linea_taparse_la_cara'] },
  baila: { acciones: ['bailar'] },
})

export const reacciones = reaccionesDe({
  dejar_pasar: { ante: 'quiere_pasar', se_nota: 'viendo', alcance: 4, importa: 1, cada: 4, demora: [0, .15], mira: [1, 1.8], hace: ['se_aparta'], habla: .35,
    dice: { marilla: ['Pasa, pasa.', 'Con cuidado.'], matthew: ['Oh... perdón.', 'Pasa, pasa.'], ana: ['¡Ay, perdón!', '¡Adelante!'], diana: ['¡Perdón! Pasa.'], '*': ['Pasa.'] } },
  mirar_quien_llega: { ante: 'llega', se_nota: 'oyendo', alcance: 14, importa: 0, cada: 40, demora: [.3, .9], mira: [1, 2] },
  ver_tropezar: { ante: 'tropieza', se_nota: 'viendo', alcance: 16, importa: 1, cada: 20, demora: [.15, .4], mira: [1.2, 2.2], cara: 'sorprendida', habla: .5,
    dice: { marilla: ['¡Fíjate por dónde andas!', '¡Cuidado!'], matthew: ['¡Cuidado!'], ana: ['¡Uy, casi!'], diana: ['¡Cuidado!'], sra_barry: ['¡Cuidado!'] } },
  acudir_a_quien_se_cae: { ante: 'se_cae', se_nota: 'oyendo', alcance: 30, importa: 3, cada: 8, demora: [.2, .5], mira: [3.5, 5], cara: 'preocupada', hace: ['se_detiene', 'acude'], gesto: 'acudir_preocupada', habla: .8,
    dice: { marilla: ['¡{q}!', '¡Santo cielo!'], matthew: ['¡{q}!', '¡Ay, no!'], ana: ['¡{q}!', '¡Oh, no!'], diana: ['¡{q}!'], '*': ['¡{q}!'] },
    pregunta: { marilla: ['¿Te hiciste daño? Déjame ver.', '¿Estás bien, {q}?'], matthew: ['¿Estás bien, {q}?', '¿Te duele algo?'], ana: ['¿Duele mucho?', '¿Fue muy fuerte el golpe?'], diana: ['¿Te dolió?', '¿Estás bien?'], '*': ['¿Estás bien?'] },
    contesta: { ana: ['¡Estoy bien! Solo se me golpeó el orgullo.', 'No fue nada. El suelo estaba más cerca de lo que pensaba.'], marilla: ['No es nada. Sigan con lo suyo.'], matthew: ['No fue nada... un resbalón.'], diana: ['Sí, no fue nada.'], '*': ['Sí, estoy bien.'] },
    cierra: { marilla: ['Mira por dónde andas, entonces.', 'Menos mal.'], matthew: ['Bueno... menos mal.'], ana: ['¡Qué susto!'], diana: ['¡Me asustaste!'], '*': ['Menos mal.'] } },
  volverse_al_grito: { ante: 'grita', se_nota: 'oyendo', alcance: 60, importa: 2, cada: 6, demora: [.15, .5], mira: [2, 3.2], cara: 'sorprendida', hace: ['se_sobresalta', 'se_detiene'], habla: .6,
    dice: { marilla: ['¿Qué son esos gritos?', '¡{q}! ¿Qué pasa?'], matthew: ['¿Eh? ¿Qué pasa?'], ana: ['¿Qué fue eso?'], diana: ['¿Qué pasa?'], '*': ['¿Qué pasa?'] } },
  mirar_a_quien_llama: { ante: 'llama', se_nota: 'oyendo', alcance: 30, importa: 1, cada: 10, demora: [.2, .6], mira: [1.2, 2] },
  sobresaltarse: { ante: 'ruido', se_nota: 'oyendo', alcance: 22, importa: 1, cada: 45, demora: [.05, .2], mira: [1.4, 2.4], cara: 'sorprendida', hace: ['se_sobresalta'], habla: .3,
    dice: { marilla: ['¡Qué ruido!'], ana: ['¡Ay, qué susto!'], diana: ['¡Ay!'] } },
  consolar_a_quien_llora: { ante: 'llora', se_nota: 'viendo', alcance: 24, importa: 2, cada: 60, demora: [.6, 1.4], mira: [3, 4.5], cara: 'preocupada', hace: ['acude'], gesto: 'linea_consolar',
    pregunta: { marilla: ['Vamos, vamos. ¿Qué pasó?'], matthew: ['No llores, {q}...'], diana: ['¿Qué tienes, {q}?'], ana: ['¿Qué pasa? No llores.'], '*': ['¿Qué pasa?'] } },
  mirar_bailar: { ante: 'baila', se_nota: 'viendo', alcance: 18, importa: 0, cada: 25, demora: [.4, 1.2], mira: [2.5, 4.5], cara: 'feliz' },
})

// (qué tan atento es cada uno: de 0 a 1, qué tan seguido lo nota. A lo que importa 2 o más, siempre le hacen caso)
export const atencion = atencionDe({ marilla: .95, matthew: .7, ana: .8, diana: .9, sra_barry: .9, sr_barry: .7, minnie_may: .8 })
