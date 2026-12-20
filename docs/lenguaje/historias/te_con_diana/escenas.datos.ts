// GENERADO por tools/lenguaje/yarn.js desde historias/te_con_diana/escenas.yarn y voces.yarn: no editar a mano.
import { te_con_diana } from './historia'
import { escena } from './escenas.ids'
import { camara, defEscena, momento, tras, y } from '../../comun/lenguaje'

export const escenas = {
  td_espera: defEscena(escena.td_espera, {
    resumen: "Marilla se fue a Carmody; Ana espera a Diana en la ventana del cuarto de estar, nerviosa.",
    se_activa: [momento(te_con_diana.encargo.espera, 'espera', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Marilla se fue a Carmody esa tarde, y Ana tenía permiso para invitar a Diana a tomar el té. Con su segundo mejor vestido, la espera en la ventana del cuarto de estar, retorciéndose las manos.", camara: camara('medio', 'ana', 'espalda') },
    ],
  }),
  td_llama: defEscena(escena.td_llama, {
    resumen: "Diana llega a la puerta de adelante; Ana corre a abrirle.",
    se_activa: [momento(te_con_diana.encargo.visita, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'ana', 'diana'],
    cuerpo: [
      { q: 'narra', t: "Por fin, Diana golpeó la puerta de adelante.", camara: camara('medio', 'ana', 'tres_cuartos') },
      { q: 'ana', t: "¡Ya voy!", camara: camara('entero', 'ana', 'tres_cuartos') },
      { q: 'diana', t: "(desde afuera) Buenas tardes…" },
    ],
  }),
  td_saludos: defEscena(escena.td_saludos, {
    resumen: "Diana llega; se saludan muy formales, como dos señoras de visita.",
    se_activa: [momento(te_con_diana.encargo.abre, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'ana', 'diana'],
    cuerpo: [
      { q: 'narra', t: "Diana venía también con su segundo mejor vestido, muy seria.", camara: camara('entero', 'diana', 'frente') },
      { q: 'ana', t: "¿Cómo está su madre?", camara: camara('dos', 'ana', 'diana', 'perfil') },
      { q: 'diana', t: "Muy bien, gracias. ¿Supongo que el Sr. Cuthbert está llevando papas al barco esta tarde?", camara: camara('hombro', 'diana', 'ana') },
      { q: 'ana', t: "Sí. Nuestra cosecha de papas es muy buena este año. Espero que la de su padre también.", camara: camara('hombro', 'ana', 'diana') },
      { q: 'diana', t: "Bastante buena, gracias.", camara: camara('hombro', 'diana', 'ana') },
      { q: 'ana', t: "Pase, por favor. Tomaremos el té en el cuarto de estar.", camara: camara('dos', 'ana', 'diana', 'tres_cuartos') },
    ],
  }),
  td_cuarto: defEscena(escena.td_cuarto, {
    resumen: "Pasan al cuarto de estar: Diana se sienta; Ana va derecho al armario a buscar el cordial.",
    se_activa: [momento(te_con_diana.encargo.busca, '', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Marilla le había dicho que en la segunda repisa del armario del cuarto de estar había media botella de cordial de frambuesa.", camara: camara('general', 'ana', 'desde_puerta') },
    ],
  }),
  td_repisa: defEscena(escena.td_repisa, {
    resumen: "Ana abre el armario y busca en la segunda repisa: no está.",
    se_activa: [momento(te_con_diana.encargo.busca, 'busca', 'empieza')],
    si: y(),
    hablan: ['ana'],
    cuerpo: [
      { q: 'ana', t: "En la segunda repisa no está…", camara: camara('entero', 'ana', 'espalda', 'desde_sofa') },
    ],
  }),
  td_armario: defEscena(escena.td_armario, {
    resumen: "Ana encuentra la botella en la repisa de arriba.",
    se_activa: [momento(te_con_diana.encargo.busca, 'busca', 'cumplido')],
    si: y(),
    hablan: ['ana'],
    cuerpo: [
      { q: 'ana', t: "¡Aquí está! En la de arriba.", camara: camara('medio', 'ana', 'tres_cuartos') },
    ],
  }),
  td_sirve: defEscena(escena.td_sirve, {
    resumen: "Ana le sirve un vaso a Diana; ella no toma.",
    se_activa: [momento(te_con_diana.encargo.sirve, '', 'empieza')],
    si: y(),
    sin_parar: true,
    hablan: ['narra', 'ana'],
    cuerpo: [
      { q: 'narra', t: "(Ana pone la botella en la mesita y le sirve a Diana un vaso lleno.)", camara: camara('detalle', 'ana', 'perfil') },
      { q: 'ana', t: "Sírvete, Diana, por favor. Yo creo que ahora no voy a tomar: no tengo ganas, después de tantas manzanas.", camara: camara('medio', 'ana', 'perfil') },
    ],
  }),
  td_prueba: defEscena(escena.td_prueba, {
    resumen: "Diana prueba el cordial y le encanta.",
    se_activa: [momento(te_con_diana.encargo.bebe, '', 'empieza')],
    si: y(),
    sin_parar: true,
    hablan: ['diana', 'ana'],
    cuerpo: [
      { q: 'diana', t: "¡Qué rico es! No sabía que el cordial de frambuesa fuera tan rico.", camara: camara('hombro', 'diana', 'ana') },
      { q: 'ana', t: "Me alegro mucho de que te guste. Toma todo lo que quieras.", camara: camara('hombro', 'ana', 'diana') },
    ],
  }),
  td_raton: defEscena(escena.td_raton, {
    resumen: "Diana se toma tres vasos mientras Ana cuenta lo del ratón en la salsa del budín.",
    se_activa: [tras(escena.td_prueba)],
    si: y(),
    sin_parar: true,
    hablan: ['narra', 'ana', 'diana'],
    cuerpo: [
      { q: 'narra', t: "Diana se sirvió un segundo vaso, y después un tercero. Ana no se daba cuenta: estaba contando lo de la salsa del budín.", camara: camara('dos', 'diana', 'ana', 'tres_cuartos') },
      { q: 'ana', t: "Marilla es muy buena cocinera, y trata de enseñarme. La semana pasada eché a perder una salsa de budín: se me olvidó taparla, y a la mañana siguiente había un ratón ahogado adentro.", camara: camara('medio', 'ana', 'tres_cuartos') },
      { q: 'diana', t: "¡Un ratón!", camara: camara('primer_plano', 'diana', 'tres_cuartos') },
      { q: 'ana', t: "Lo saqué con una cuchara y lo tiré al patio. Y después se me olvidó decírselo a Marilla… y esa tarde vino de visita la señora Chester Ross.", camara: camara('hombro', 'ana', 'diana') },
    ],
  }),
  td_mareo: defEscena(escena.td_mareo, {
    resumen: "Diana se marea y se quiere ir a su casa; Ana no entiende qué le pasa.",
    se_activa: [momento(te_con_diana.encargo.bebe, 'marea', 'empieza')],
    si: y(),
    sin_parar: true,
    hablan: ['diana', 'ana'],
    cuerpo: [
      { q: 'diana', t: "Me siento… muy mal. Me tengo que ir a mi casa.", camara: camara('primer_plano', 'diana', 'tres_cuartos') },
      { q: 'ana', t: "¡Pero si todavía no tomamos el té! Voy a encender el fuego ahora mismo.", camara: camara('hombro', 'ana', 'diana') },
      { q: 'diana', t: "Me quiero ir a mi casa.", camara: camara('hombro', 'diana', 'ana') },
      { q: 'ana', t: "Déjame traerte algo, por lo menos. ¿Te duele mucho?", camara: camara('hombro', 'ana', 'diana') },
      { q: 'diana', t: "Me voy a mi casa." },
    ],
  }),
  td_salen: defEscena(escena.td_salen, {
    resumen: "Diana se va tambaleándose; Ana la acompaña hasta el cerco.",
    se_activa: [tras(escena.td_mareo)],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Ana, con los ojos llenos de lágrimas de desilusión, le trajo el sombrero y la acompañó hasta el cerco de los Barry.", camara: camara('general', 'diana', 'picado', 'sigue') },
    ],
  }),
  td_cerco: defEscena(escena.td_cerco, {
    resumen: "En el cerco, Diana sigue sola; Ana se vuelve.",
    se_activa: [momento(te_con_diana.encargo.despide, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'ana'],
    cuerpo: [
      { q: 'narra', t: "En el cerco, Diana siguió sola, tambaleándose, hacia la Cuesta del Huerto.", camara: camara('entero', 'diana', 'espalda', 'fija') },
      { q: 'ana', t: "Adiós, Diana…", camara: camara('medio', 'ana', 'tres_cuartos') },
    ],
  }),
  td_llanto: defEscena(escena.td_llanto, {
    resumen: "Ana vuelve llorando a la cocina.",
    se_activa: [momento(te_con_diana.encargo.llora, 'llora', 'empieza')],
    si: y(),
    sin_parar: true,
    hablan: ['narra', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Ana lloró todo el camino de vuelta a Tejas Verdes. Guardó lo que quedaba del cordial en la despensa y preparó el té para Matthew y Jerry, sin ninguna alegría.", camara: camara('general', 'ana', 'desde_puerta', 'picado', 'acerca') },
      { q: 'ana', t: "Nunca nada me sale bien.", camara: camara('entero', 'ana', 'tres_cuartos') },
    ],
  }),
}

export const voces = [

]
