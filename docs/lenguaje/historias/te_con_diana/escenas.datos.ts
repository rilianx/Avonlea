// GENERADO por tools/lenguaje/yarn.js desde historias/te_con_diana/escenas.yarn y voces.yarn: no editar a mano.
import { hechos, te_con_diana } from './historia'
import { escena } from './escenas.ids'
import { camara, cuerpo, defEscena, deja, momento, tras, y } from '../../comun/lenguaje'

export const escenas = {
  td_espera: defEscena(escena.td_espera, {
    resumen: "Marilla se fue a Carmody; Ana espera a Diana en el cuarto de estar, paseándose de la ventana al medio de la pieza.",
    se_activa: [momento(te_con_diana.encargo.espera, '', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Marilla se fue a Carmody esa tarde, y Ana tenía permiso para invitar a Diana a tomar el té. Con su segundo mejor vestido, la esperaba en el cuarto de estar: se asomaba a la ventana, se paseaba de un lado a otro, volvía a la ventana.", camara: camara('medio', 'ana', 'espalda') },
      { q: 'narra', t: "(Ana va y viene.)", camara: camara('general', 'ana', 'desde_puerta') },
    ],
  }),
  td_ve: defEscena(escena.td_ve, {
    resumen: "Diana aparece en la huerta, a unos metros de la casa; Ana la ve por la ventana.",
    se_activa: [momento(te_con_diana.encargo.visita, 'acerca', 'cumplido')],
    si: y(),
    hablan: ['narra', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Por fin, Diana apareció en la huerta.", camara: camara('entero', 'diana', 'tres_cuartos', 'sigue') },
      { q: 'ana', t: "¡Ahí viene!", camara: camara('primer_plano', 'ana', 'tres_cuartos'), cuerpo: [cuerpo('ana', 'asomarse'), cuerpo('ana', 'feliz')] },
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
    resumen: "Ana saca un vaso de la alacena y lo pone en la mesa.",
    se_activa: [momento(te_con_diana.encargo.te, 'vaso.saca', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Ana saca un vaso de la alacena y lo pone en la mesa.)", camara: camara('entero', 'ana', 'espalda') },
    ],
  }),
  td_repisa: defEscena(escena.td_repisa, {
    resumen: "Ana abre el armario del cuarto de estar y busca en la segunda repisa: no está; Diana le pregunta desde la cocina.",
    se_activa: [momento(te_con_diana.encargo.te, 'busca.busca', 'empieza')],
    si: y(),
    hablan: ['ana', 'diana'],
    cuerpo: [
      { q: 'ana', t: "Está en la segunda repisa… no, no está.", camara: camara('entero', 'ana', 'espalda', 'desde_sofa'), cuerpo: [cuerpo('ana', 'alzar_la_voz')] },
      { q: 'diana', t: "¿La encontraste?", camara: camara('medio', 'diana', 'tres_cuartos'), cuerpo: [cuerpo('diana', 'alzar_la_voz')] },
    ],
  }),
  td_banquito: defEscena(escena.td_banquito, {
    resumen: "Ana arrima el banquito al armario y se sube, para mirar en la repisa de arriba.",
    se_activa: [momento(te_con_diana.encargo.te, 'busca.sube', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Ana arrima el banquito y se sube.)", camara: camara('entero', 'ana', 'espalda', 'picado', 'desde_sofa') },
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
  td_prueba: defEscena(escena.td_prueba, {
    resumen: "El primer vaso: Diana prueba el cordial, a sorbos, y le encanta.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'uno', 'empieza')],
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
      { q: 'narra', t: "La tetera hervía. Ana se levantó, sacó dos tazas e hizo el té.", camara: camara('entero', 'ana', 'espalda') },
    ],
  }),
  td_sirve_te: defEscena(escena.td_sirve_te, {
    resumen: "Ana sirve el té, una taza y la otra.",
    se_activa: [momento(te_con_diana.encargo.te, 'sirve_te', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "(Ana sirve las dos tazas.)", camara: camara('medio', 'ana', 'frente') },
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
      { q: 'ana', t: "¡Pero si todavía no tomamos el té!", camara: camara('hombro', 'ana', 'diana'), cuerpo: [cuerpo('ana', 'inclinarse'), cuerpo('ana', 'preocupada')] },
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
      { q: 'narra', t: "Diana se levantó, y se le fue el cuerpo para un lado. Ana corrió a tomarla del brazo, y la llevó despacito hasta el sofá.", camara: camara('entero', 'diana', 'tres_cuartos') },
    ],
  }),
  td_final: defEscena(escena.td_final, {
    resumen: "Diana se va a su casa tambaleándose; Ana la mira irse desde la puerta de la cocina, apenada.",
    se_activa: [momento(te_con_diana.encargo.se_va, 'va', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Diana se fue a su casa tambaleándose, y Ana se quedó en la puerta, mirándola, hasta que se perdió de vista.", camara: camara('general', 'diana', 'sigue') },
      { q: 'narra', t: "(Ana, sola en la puerta.)", camara: camara('primer_plano', 'ana', 'perfil'), cuerpo: [cuerpo('ana', 'triste')] },
    ],
  }),
}

export const voces = [

]
