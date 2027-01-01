// LA LÓGICA DE LAS COSAS: lo que tiene que ser cierto para que una acción tenga sentido, más allá de lo que el motor cuenta
// (sus «pide» y «usa»). Con esto, el revisor (node tools/lenguaje/revisar.js) mira las escenas y las acciones compuestas, y
// dice qué no calza: servir un té que todavía no está hecho, tomar de un vaso vacío, sacar algo de donde no hay.
//   pide:  hechos que ya tienen que estar, en ese lugar (hace: desde hace cuánto por lo menos; si_no: cómo se dice el error)
//   pone / quita:  los hechos que quedan, o que dejan de ser ciertos, al hacerla
//   llena / gasta: cuántos tragos quedan en lo que se toma («para»: quien la hace, o a quien mira)
//   trae:  de dónde sale lo que queda en la mano (si no, hay que tenerlo o que esté ahí)
import { logicaDe } from './lenguaje'

export const logica = logicaDe({
  acciones: {
    // el té: el agua al fuego, un rato, hacerlo, servirlo, tomarlo
    poner_el_te: { pone: ['agua_al_fuego'] },
    hacer_el_te: { pide: [{ hecho: 'agua_al_fuego', hace: '3m', si_no: 'el agua todavía no hierve' }], pone: ['te_hecho'], quita: ['agua_al_fuego'], trae: ['tetera'] },
    servir_el_te: { pide: [{ hecho: 'te_hecho', si_no: 'el té todavía no está hecho' }], pone: ['te_servido'], cosas: ['tazas'], trae: ['taza'] },
    tomar_te_sentada: { pide: [{ hecho: 'te_servido', si_no: 'nadie ha servido el té' }] },
    tomar_te: { pide: [{ hecho: 'te_servido', si_no: 'nadie ha servido el té' }] },
    // el cordial: la botella, el vaso, y lo que queda adentro
    servir: { llena: { para: 'mira', tragos: 6 } },
    servir_un_vaso: { cosas: ['vaso', 'botella'], llena: { para: 'todas', tragos: 4 } },
    servirse_un_vaso: { cosas: ['vaso', 'botella'], llena: { para: 'quien', tragos: 4 } },
    tomar_un_sorbo: { gasta: 1 }, tomar_un_sorbo_lento: { gasta: 1 }, tomar_un_trago: { gasta: 2 },
    // la puerta de adelante
    abrir_la_puerta: { pone: ['puerta_abierta'] },
    cerrar_la_puerta: { pide: [{ hecho: 'puerta_abierta', si_no: 'la puerta ya estaba cerrada' }], quita: ['puerta_abierta'] },
    // la comida
    cocinar: { pone: ['comida_hecha'] },
    desayunar: { pide: [{ hecho: 'comida_hecha', si_no: 'nadie ha cocinado' }], pone: ['platos_usados'] },
    comer: { pide: [{ hecho: 'comida_hecha', si_no: 'nadie ha cocinado' }], pone: ['platos_usados'] },
    cenar: { pide: [{ hecho: 'comida_hecha', si_no: 'nadie ha cocinado' }], pone: ['platos_usados'] },
    // lo que se saca o se junta ahí mismo
    ordeñar: { cosas: ['baldes', 'banquito'], trae: ['leche'] },
    sacar_de_la_alacena: { trae: ['vaso', 'tazas'] }, buscar_arriba: { trae: ['botella'] },
    juntar_flores: { trae: ['flores'] }, cuidar: { trae: ['taza'] }, guiar: { trae: ['cuerda'] },
  },
  // (lo que hay siempre en su lugar, y no se cuenta; «*»: se lleva encima)
  hay: {
    cocina: ['vaso', 'tazas', 'taza', 'tetera', 'cuchara', 'plato', 'platos', 'olla', 'harina', 'plancha', 'agujas', 'lana', 'aguja', 'tela', 'mantequera', 'frascos', 'ciruelas', 'pizarra'],
    cuesta_del_huerto: ['taza', 'plato', 'platos', 'cuchara', 'olla', 'pizarra', 'cuerda'], cocina_barry: ['taza', 'plato', 'platos', 'cuchara', 'olla'], salita_barry: ['taza', 'aguja', 'tela'], hondonada_lynde: ['taza'],
    cuarto_de_estar: ['botella'], corral: ['heno', 'martillo', 'horqueta', 'cuerda'], granero: ['hacha', 'horqueta', 'martillo', 'cuerda'], campo: ['horqueta'], tejas_verdes: ['tabla', 'jabon'],
    '*': ['pipa', 'patines', 'canasta', 'libro', 'cuerda'],
  },
  // (las cosas que el motor llama de otra manera en la mano)
  nombres: { 'dos baldes vacíos': 'baldes', 'leño': 'lena', taza: 'tazas', platos: 'plato', cordial: 'vaso' },
  // (cómo se dice cada hecho)
  hechos: { agua_al_fuego: 'la tetera en el fuego', te_hecho: 'el té hecho', te_servido: 'el té servido', puerta_abierta: 'la puerta de adelante abierta', comida_hecha: 'la comida hecha', platos_usados: 'los platos sucios' },
  // (lo que hay que cerrar antes de que termine: si queda así, se avisa)
  pendientes: { puerta_abierta: 'cerrar_la_puerta', agua_al_fuego: 'hacer_el_te' },
  // (en la casa viven: los demás, para entrar, esperan que les abran)
  casa: { de: ['ana', 'marilla', 'matthew'], puerta: 'puerta_abierta' },
  // (lo que en el cuerpo de una línea hace que se oiga desde otra pieza)
  de_lejos: ['alzar_la_voz', 'llamar', 'gritar'],
  // (para conversar con quien anda en lo suyo: lo llama por su nombre, se detiene, se da vuelta y contesta; después se acerca.
  // {q}: quien llama)
  llamados: {
    dice: { ana: { marilla: '¡Marilla!', matthew: '¡Matthew!', diana: '¡Diana!', sra_barry: '¡Sra. Barry!', sr_barry: '¡Sr. Barry!', minnie_may: '¡Minnie May!' }, diana: { marilla: '¡Srta. Cuthbert!', matthew: '¡Sr. Cuthbert!', ana: '¡Ana!' }, marilla: { matthew: '¡Matthew!' }, matthew: { marilla: '¡Marilla!' } },
    a_la_mesa: { marilla: ['¡A la mesa! ¡Ana, Matthew! Que se enfría.', '¡Ana! ¡Matthew! ¡A comer!', '¡La comida está servida! Ana, lávate las manos.'] },   // (lo que grita quien llama a comer)
    responde: { marilla: ['¿Sí, {q}?', '¿Qué pasa, {q}?', 'Aquí estoy. Dime.'], matthew: ['¿Eh? Ah, {q}.', 'Dime, {q}.', 'Bueno... aquí estoy.'], ana: ['¡Dime, {q}!', '¡Aquí estoy!'], diana: ['¡Sí, {q}!', '¡Dime!'], sra_barry: ['¿Sí, {q}?', 'Dime, {q}.'], sr_barry: ['¿Eh? Ah, {q}.', 'Dime, niña.'], minnie_may: ['¿Qué?', '¡Hola!'] },
  },
})
