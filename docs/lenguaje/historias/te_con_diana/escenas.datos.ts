// GENERADO por tools/lenguaje/yarn.js desde historias/te_con_diana/escenas.yarn y voces.yarn: no editar a mano.
import { hechos, te_con_diana } from './historia'
import { escena } from './escenas.ids'
import { camara, cuerpo, defEscena, deja, momento, silencio, tras, y } from '../../comun/lenguaje'

export const escenas = {
  td_espera: defEscena(escena.td_espera, {
    resumen: "Marilla se fue a Carmody; Ana espera a Diana en el cuarto de estar, paseándose de la ventana al medio de la pieza.",
    se_activa: [momento(te_con_diana.encargo.espera, '', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Marilla se fue a Carmody esa tarde, y Ana tenía permiso para invitar a Diana a tomar el té.", camara: camara('entero', 'ana', 'espalda') },
      { q: 'narra', t: "Con su segundo mejor vestido, la esperaba en el cuarto de estar: se asomaba a la ventana, se paseaba de un lado a otro, volvía a la ventana." },
      { q: 'narra', t: "(Ana va y viene.)", camara: camara('general', 'ana', 'desde_puerta') },
    ],
  }),
  td_ve: defEscena(escena.td_ve, {
    resumen: "Diana aparece en la huerta, a unos metros de la casa; Ana la ve por la ventana.",
    se_activa: [momento(te_con_diana.encargo.visita, 'acerca', 'cumplido')],
    si: y(),
    hablan: ['narra', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Por fin, Diana apareció en la huerta.", camara: camara('entero', 'ana', 'espalda') },
      { q: 'ana', t: "¡Ahí viene!", camara: camara('medio', 'ana', 'tres_cuartos'), cuerpo: [cuerpo('ana', 'asomarse'), cuerpo('ana', 'feliz'), cuerpo('ana', 'tropezar')] },
    ],
  }),
  td_abre: defEscena(escena.td_abre, {
    resumen: "Ana le abre la puerta de adelante a Diana.",
    se_activa: [momento(te_con_diana.encargo.abre, 'abre', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Ana abre la puerta.)", camara: camara('entero', 'ana', 'espalda', 'desde_puerta') },
    ],
  }),
  td_saludos: defEscena(escena.td_saludos, {
    resumen: "Diana llega a la puerta de adelante; se saludan muy formales, como dos señoras de visita, y Ana la hace pasar a la cocina.",
    se_activa: [momento(te_con_diana.encargo.visita, 'llega', 'cumplido')],
    si: y(),
    hablan: ['narra', 'ana', 'diana'],
    cuerpo: [
      { q: 'narra', t: "Diana venía también con su segundo mejor vestido, muy seria.", camara: camara('entero', 'diana', 'frente') },
      { q: 'ana', t: "¿Cómo está su madre?", camara: camara('dos', 'ana', 'diana', 'perfil'), cuerpo: [cuerpo('ana', 'reverencia')] },
      { q: 'diana', t: "Muy bien, gracias. ¿Supongo que el Sr. Cuthbert está llevando papas al barco esta tarde?", camara: camara('hombro', 'diana', 'ana'), cuerpo: [cuerpo('diana', 'asentir')] },
      { q: 'ana', t: "Sí. Nuestra cosecha de papas es muy buena este año. Espero que la de su padre también.", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'manos_juntas')] },
      { q: 'diana', t: "Bastante buena, gracias.", camara: camara('hombro', 'diana', 'ana'), cuerpo: [cuerpo('diana', 'asentir')] },
      { q: 'ana', t: "Pase, por favor. Tomaremos el té en la cocina.", camara: camara('dos', 'ana', 'diana', 'tres_cuartos'), cuerpo: [cuerpo('ana', 'indicar')] },
      { hace: deja(hechos.td_pase) },
    ],
  }),
  td_cocina: defEscena(escena.td_cocina, {
    resumen: "Llegan a la cocina; Ana le ofrece asiento a Diana.",
    se_activa: [momento(te_con_diana.encargo.te, 'va', 'cumplido')],
    si: y(),
    hablan: ['ana'],
    cuerpo: [
      { q: 'ana', t: "Siéntate, por favor.", camara: camara('general', 'ana', 'desde_puerta'), cuerpo: [cuerpo('ana', 'ofrecer_asiento')] },
    ],
  }),
  td_ofrece: defEscena(escena.td_ofrece, {
    resumen: "Ana pone la tetera al fuego y le ofrece cordial de frambuesa.",
    se_activa: [momento(te_con_diana.encargo.te, 'pone', 'empieza')],
    si: y(),
    hablan: ['ana'],
    cuerpo: [
      { q: 'ana', t: "¿Quieres un poco de cordial de frambuesa mientras se hace el té? Marilla dijo que podía.", camara: camara('medio', 'ana', 'perfil') },
    ],
  }),
  td_acepta: defEscena(escena.td_acepta, {
    resumen: "Diana dice que sí; Ana va a buscar el cordial.",
    se_activa: [tras(escena.td_ofrece)],
    si: y(),
    hablan: ['diana'],
    cuerpo: [
      { q: 'diana', t: "Bueno, gracias.", camara: camara('medio', 'diana', 'tres_cuartos'), cuerpo: [cuerpo('diana', 'asentir'), cuerpo('diana', 'feliz')] },
      { hace: deja(hechos.td_quiere) },
    ],
  }),
  td_vaso: defEscena(escena.td_vaso, {
    resumen: "Ana saca un vaso de la alacena.",
    se_activa: [momento(te_con_diana.encargo.te, 'vaso.saca', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Ana saca un vaso de la alacena.)", camara: camara('entero', 'ana', 'espalda') },
    ],
  }),
  td_pone_vaso: defEscena(escena.td_pone_vaso, {
    resumen: "Ana pone el vaso en la mesa, delante de Diana.",
    se_activa: [momento(te_con_diana.encargo.te, 'vaso.pone', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Lo pone en la mesa.)", camara: camara('entero', 'ana', 'tres_cuartos', 'picado') },
    ],
  }),
  td_repisa: defEscena(escena.td_repisa, {
    resumen: "Ana abre el armario del cuarto de estar y busca en la segunda repisa: no está; Diana le pregunta desde la cocina.",
    se_activa: [momento(te_con_diana.encargo.te, 'busca.busca', 'empieza')],
    si: y(),
    hablan: ['ana', 'diana'],
    cuerpo: [
      { q: 'ana', t: "Está en la segunda repisa… no, no está.", camara: camara('entero', 'ana', 'espalda', 'desde_sofa'), cuerpo: [cuerpo('ana', 'alzar_la_voz')] },
      { q: 'diana', t: "¿La encontraste?", camara: camara('entero', 'ana', 'espalda', 'desde_sofa'), cuerpo: [cuerpo('diana', 'alzar_la_voz')] },
    ],
  }),
  td_banquito: defEscena(escena.td_banquito, {
    resumen: "Ana arrima el banquito al armario y se sube, para mirar en la repisa de arriba.",
    se_activa: [momento(te_con_diana.encargo.te, 'busca.sube', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Ana arrima el banquito y se sube.)", camara: camara('entero', 'ana', 'espalda', 'desde_sofa') },
    ],
  }),
  td_armario: defEscena(escena.td_armario, {
    resumen: "Arriba del banquito, Ana ve la botella en la repisa de arriba y la saca.",
    se_activa: [momento(te_con_diana.encargo.te, 'busca.saca', 'empieza')],
    si: y(),
    hablan: ['ana'],
    cuerpo: [
      { q: 'ana', t: "¡Aquí está! En la de arriba.", camara: camara('entero', 'ana', 'espalda', 'desde_sofa'), cuerpo: [cuerpo('ana', 'alzar_la_voz'), cuerpo('ana', 'feliz')] },
    ],
  }),
  td_sirve: defEscena(escena.td_sirve, {
    resumen: "De vuelta en la cocina, Ana le sirve un vaso a Diana y deja la botella en la mesa; ella no toma.",
    se_activa: [momento(te_con_diana.encargo.te, 'sirve', 'empieza')],
    si: y(),
    hablan: ['narra', 'ana'],
    cuerpo: [
      { q: 'narra', t: "(Ana llena un vaso, se lo da a Diana y deja la botella en la mesa.)", camara: camara('medio', 'ana', 'frente') },
      { q: 'ana', t: "Sírvete, Diana. Yo ahora no tengo ganas, después de tantas manzanas.", camara: camara('medio', 'ana', 'perfil'), cuerpo: [cuerpo('ana', 'negar')] },
    ],
  }),
  td_sorbo: defEscena(escena.td_sorbo, {
    resumen: "Diana toma el primer sorbo.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'uno.prueba', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Diana toma un sorbo.)", camara: camara('medio', 'diana', 'tres_cuartos') },
    ],
  }),
  td_prueba: defEscena(escena.td_prueba, {
    resumen: "El primer vaso: Diana toma un sorbo, para probarlo, y le encanta; sigue de a sorbos.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'uno.prueba', 'cumplido')],
    si: y(),
    hablan: ['diana', 'ana'],
    cuerpo: [
      { q: 'diana', t: "¡Qué rico es! No sabía que el cordial de frambuesa fuera tan rico.", camara: camara('dos', 'diana', 'ana', 'tres_cuartos'), cuerpo: [cuerpo('diana', 'feliz')] },
      { q: 'ana', t: "Me alegro mucho de que te guste. Toma todo lo que quieras.", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'feliz')] },
    ],
  }),
  td_raton: defEscena(escena.td_raton, {
    resumen: "Conversan: Ana cuenta lo del ratón en la salsa del budín.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'pausa', 'empieza')],
    si: y(),
    hablan: ['ana', 'diana'],
    cuerpo: [
      { q: 'ana', t: "Marilla es muy buena cocinera, y trata de enseñarme. La semana pasada eché a perder una salsa de budín: se me olvidó taparla, y a la mañana siguiente había un ratón ahogado adentro.", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'contar')] },
      { q: 'diana', t: "¡Un ratón!", camara: camara('primer_plano', 'diana', 'tres_cuartos'), cuerpo: [cuerpo('diana', 'mano_en_la_boca')] },
    ],
  }),
  td_segundo: defEscena(escena.td_segundo, {
    resumen: "El segundo vaso: Diana se lo toma de unos tragos largos, mientras Ana sigue contando.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'sirve', 'empieza')],
    si: y(),
    hablan: ['narra', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Diana se sirvió un segundo vaso.", camara: camara('medio', 'diana', 'frente') },
      { q: 'ana', t: "Lo saqué con una cuchara y lo tiré al patio. Y después se me olvidó decírselo a Marilla… y esa tarde vino de visita la señora Chester Ross.", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'contar')] },
    ],
  }),
  td_te: defEscena(escena.td_te, {
    resumen: "El té está listo: Ana se levanta, saca las tazas, lo hace y lo sirve.",
    se_activa: [momento(te_con_diana.encargo.te, 'tazas.saca', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "La tetera hervía. Ana sacó dos tazas.", camara: camara('entero', 'ana', 'espalda') },
    ],
  }),
  td_tazas: defEscena(escena.td_tazas, {
    resumen: "Ana pone las dos tazas en la mesa.",
    se_activa: [momento(te_con_diana.encargo.te, 'tazas.pone', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Pone las tazas en la mesa.)", camara: camara('entero', 'ana', 'tres_cuartos', 'picado') },
    ],
  }),
  td_sirve_te: defEscena(escena.td_sirve_te, {
    resumen: "Ana sirve el té, una taza y la otra.",
    se_activa: [momento(te_con_diana.encargo.te, 'sirve_te', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Ana sirve las dos tazas.)", camara: camara('entero', 'ana', 'tres_cuartos', 'picado') },
    ],
  }),
  td_tercero: defEscena(escena.td_tercero, {
    resumen: "El tercer vaso: Diana se lo toma despacio, mirando a Ana; los ojos se le achican.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'sirve2', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Diana se sirvió un tercer vaso, y lo tomaba despacio, mirando a Ana.", camara: camara('medio', 'diana', 'frente') },
    ],
  }),
  td_mareo: defEscena(escena.td_mareo, {
    resumen: "Diana se marea y se quiere ir a su casa; Ana trata de que se quede, preocupada y después apenada.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'marea', 'empieza')],
    si: y(),
    hablan: ['diana', 'ana'],
    cuerpo: [
      { q: 'diana', t: "Me siento… muy mal. Me tengo que ir a mi casa.", camara: camara('primer_plano', 'diana', 'tres_cuartos'), cuerpo: [cuerpo('diana', 'mano_en_la_frente')] },
      { q: 'ana', t: "¡Pero si ni siquiera has tomado el té, Diana!", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'inclinarse'), cuerpo('ana', 'preocupada')] },
      { q: 'diana', t: "Me quiero ir a mi casa.", camara: camara('hombro', 'diana', 'ana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'ana', t: "Déjame traerte algo, por lo menos. ¿Te duele mucho?", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'manos_juntas'), cuerpo('ana', 'preocupada')] },
      { q: 'diana', t: "Me voy a mi casa.", camara: camara('hombro', 'diana', 'ana'), cuerpo: [cuerpo('diana', 'negar')] },
      { q: 'ana', t: "Bueno…", camara: camara('medio', 'ana', 'tres_cuartos'), cuerpo: [cuerpo('ana', 'cabeza_gacha'), cuerpo('ana', 'triste')] },
    ],
  }),
  td_cae: defEscena(escena.td_cae, {
    resumen: "Diana se levanta tambaleándose; Ana se para, la toma del brazo y la lleva despacio al sofá.",
    se_activa: [tras(escena.td_mareo)],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Diana se levantó, y se le fue el cuerpo para un lado. Ana corrió a tomarla del brazo.", camara: camara('entero', 'diana', 'tres_cuartos') },
    ],
  }),
  td_sienta: defEscena(escena.td_sienta, {
    resumen: "Ana la ayuda a sentarse en el sofá, sin soltarla.",
    se_activa: [momento(te_con_diana.encargo.se_va, 'se_sienta', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(La sienta con cuidado.)", camara: camara('dos', 'diana', 'ana') },
    ],
  }),
  td_sofa: defEscena(escena.td_sofa, {
    resumen: "Diana descansa un rato en el sofá; Ana, a su lado, le pregunta cómo se siente.",
    se_activa: [momento(te_con_diana.encargo.se_va, 'descansa', 'empieza')],
    si: y(),
    hablan: ['ana', 'narra', 'diana'],
    cuerpo: [
      { q: 'ana', t: "Quédate aquí un ratito, y vas a ver que se te pasa.", camara: camara('dos', 'diana', 'ana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'narra', t: "(Se quedan así un rato. Ana no le quita los ojos de encima.)", camara: camara('medio', 'diana', 'tres_cuartos') },
      { q: 'ana', t: "¿Cómo te sientes? ¿Dónde te duele?", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'diana', t: "Estoy muy mareada… Todo me da vueltas.", camara: camara('primer_plano', 'diana', 'tres_cuartos') },
      { q: 'ana', t: "¿Y si es la viruela? Si es, yo te voy a cuidar, Diana. No te abandonaré nunca.", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'narra', t: "(Pasa otro rato. Ana espera, a su lado.)", camara: camara('dos', 'diana', 'ana') },
      { q: 'ana', t: "¿Te sientes un poquito mejor?", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'diana', t: "No… Me quiero ir a mi casa.", camara: camara('primer_plano', 'diana', 'tres_cuartos') },
      { hace: deja(hechos.td_no_se_queda) },
    ],
  }),
  td_sale: defEscena(escena.td_sale, {
    resumen: "Diana se quiere ir igual; Ana la ayuda a pararse y sale con ella.",
    se_activa: [momento(te_con_diana.encargo.se_va, 'otra_vez', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Pero Diana se quería ir igual. Ana la ayudó a pararse y salió con ella.", camara: camara('dos', 'diana', 'ana') },
    ],
  }),
  td_camino: defEscena(escena.td_camino, {
    resumen: "Ana la acompaña, del brazo, despacio, hasta el puente del arroyo; le va hablando por el camino, y Diana le contesta apenas.",
    se_activa: [momento(te_con_diana.encargo.se_va, 'camina', 'empieza')],
    si: y(),
    hablan: ['narra', 'ana', 'diana'],
    cuerpo: [
      { q: 'narra', t: "Ana la acompañó del brazo, despacito, hasta el puente.", camara: camara('general', 'diana', 'tres_cuartos') },
      { q: 'ana', t: "Despacito… Apóyate en mí, que no te suelto.", camara: camara('dos', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'diana', t: "Bueno…", camara: camara('dos', 'ana', 'diana') },
      { q: 'ana', t: "Qué lástima, Diana… Ni alcanzaste a tomarte tu té.", camara: camara('dos', 'ana', 'diana') },
      { q: 'diana', t: "Es que todo se mueve…", camara: camara('dos', 'ana', 'diana') },
      { q: 'ana', t: "Pero cuando te mejores vas a venir otra vez, y voy a poner la mesa igual de linda.", camara: camara('dos', 'ana', 'diana') },
      { q: 'diana', t: "Mm… Si me mejoro.", camara: camara('dos', 'ana', 'diana') },
      { hace: silencio('450s') },
      { q: 'ana', t: "Respira hondo, que el aire del arroyo hace bien.", camara: camara('dos', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'diana', t: "Mm… Sí. Un poquito.", camara: camara('dos', 'ana', 'diana') },
      { q: 'ana', t: "¿Ves? Ya estamos llegando al puente.", camara: camara('dos', 'ana', 'diana') },
      { q: 'diana', t: "Por fin…", camara: camara('dos', 'ana', 'diana') },
    ],
  }),
  td_puente: defEscena(escena.td_puente, {
    resumen: "En el puente se separan: Ana le pregunta si puede seguir sola.",
    se_activa: [momento(te_con_diana.encargo.se_va, 'se_detiene', 'empieza')],
    si: y(),
    hablan: ['ana', 'diana'],
    cuerpo: [
      { q: 'ana', t: "¿Segura que puedes seguir sola?", camara: camara('dos', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'preocupada')] },
      { q: 'diana', t: "Sí… Ya falta poco.", camara: camara('dos', 'ana', 'diana') },
    ],
  }),
  td_final: defEscena(escena.td_final, {
    resumen: "Diana se va a su casa tambaleándose; Ana, en el puente, la mira irse, apenada.",
    se_activa: [momento(te_con_diana.encargo.se_va, 'va', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Diana se fue a su casa tambaleándose, y Ana se quedó en el puente, mirándola, hasta que se perdió de vista.", camara: camara('dos', 'diana', 'ana') },
      { q: 'narra', t: "(Ana, sola, en el puente.)", camara: camara('primer_plano', 'ana', 'tres_cuartos'), cuerpo: [cuerpo('ana', 'triste')] },
    ],
  }),
}

export const voces = [

]
