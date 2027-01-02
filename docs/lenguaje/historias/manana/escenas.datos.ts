// GENERADO por tools/lenguaje/yarn.js desde historias/manana/escenas.yarn y voces.yarn: no editar a mano.
import { hechos, manana } from './historia'
import { escena } from './escenas.ids'
import { acota, camara, corte, defEscena, deja, momento, tras, y } from '../../comun/lenguaje'

export const escenas = {
  mn_duerme: defEscena(escena.mn_duerme, {
    resumen: "Antes de que aclare, Ana duerme.",
    se_activa: [momento(manana.encargo.duerme, '', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Antes de que salga el sol, en Tejas Verdes no se oye casi nada.", camara: camara('general', 'ana', 'fija'), sosten: 3 },
    ],
  }),
  mn_corral: defEscena(escena.mn_corral, {
    resumen: "Matthew ordeña en el corral.",
    se_activa: [momento(manana.encargo.leche, 'ordena', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Matthew ya está en el corral.", camara: camara('entero', 'matthew', 'espalda', 'fija'), corte: corte('fundido'), sosten: 7 },
      { hace: deja(hechos.mn_amanece) },
    ],
  }),
  mn_fuego: defEscena(escena.mn_fuego, {
    resumen: "Marilla, sola en la cocina, prende la estufa.",
    se_activa: [momento(manana.encargo.cocina, 'fuego', 'empieza')],
    si: y(),
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "Marilla prende la estufa.", camara: camara('general', 'marilla', 'normal', 'fija', 'desde_mantequera'), corte: corte('seco'), sosten: 3 },
    ],
  }),
  mn_leche: defEscena(escena.mn_leche, {
    resumen: "Matthew llega con la leche; se dan los buenos días.",
    se_activa: [momento(manana.encargo.leche, '', 'cumplido')],
    si: y(),
    hablan: ['matthew', 'marilla'],
    cuerpo: [
      { q: 'matthew', t: "Buenos días, Marilla." },
      { q: 'marilla', t: "Buenos días. ¿Dio buena leche, la Dolly?", marcas: [acota(13, 'pausa', "leve")] },
      { q: 'matthew', t: "Bueno, pues… sí. La niña, ¿duerme todavía?", marcas: [acota(0, 'asiente'), acota(17, 'pausa')] },
      { q: 'marilla', t: "Como un tronco.", sosten: 2, marcas: [acota(0, 'sonrie', "leve")] },
    ],
  }),
  mn_llama: defEscena(escena.mn_llama, {
    resumen: "Marilla llama a Ana desde la cocina.",
    se_activa: [tras(escena.mn_leche)],
    si: y(),
    hablan: ['marilla'],
    cuerpo: [
      { q: 'marilla', t: "¡Ana! ¡Ya es hora de levantarse!", marcas: [acota(0, 'grita')] },
    ],
  }),
  mn_ventana: defEscena(escena.mn_ventana, {
    resumen: "Ana saluda desde su ventana al cerezo que llama la Reina de las Nieves.",
    se_activa: [momento(manana.encargo.despierta, '', 'empieza')],
    si: y(),
    hablan: ['ana'],
    cuerpo: [
      { q: 'ana', t: "Buenos días, Reina de las Nieves.", camara: camara('general', 'ana', 'normal', 'fija'), corte: corte('seco'), marcas: [acota(0, 'feliz'), acota(33, 'pausa')] },
      { q: 'ana', t: "Qué bueno que existan las mañanas.", sosten: 3, marcas: [acota(0, 'susurra'), acota(34, 'suspira')] },
      { hace: deja(hechos.mn_saludo) },
    ],
  }),
  mn_mesa: defEscena(escena.mn_mesa, {
    resumen: "Desayunan los tres. Un solo plano, de principio a fin.",
    se_activa: [momento(manana.encargo.baja, 'come', 'empieza')],
    si: y(),
    sin_parar: true,
    hablan: ['ana', 'marilla', 'matthew'],
    cuerpo: [
      { q: 'ana', t: "Hoy tengo mucha hambre. En las mañanas nunca estoy en lo más hondo de la desesperación.", camara: camara('general', 'matthew', 'normal', 'fija', 'desde_sofa'), corte: corte('seco'), marcas: [acota(0, 'feliz')] },
      { q: 'marilla', t: "Come, que se enfría.", marcas: [acota(0, 'seria')] },
      { q: 'ana', t: "Matthew, ¿a usted no le parece que las mañanas son todas distintas? La de hoy huele a manzana.", marcas: [acota(0, 'pensativa'), acota(68, 'pausa')] },
      { q: 'matthew', t: "Bueno, pues… no sabría decirte. Puede ser.", sosten: 3, marcas: [acota(0, 'pensativa'), acota(13, 'pausa'), acota(32, 'sonrie', "leve")] },
      { q: 'marilla', t: "Ana, cuando termines, trae los huevos del gallinero. Y no te quedes soñando entre las gallinas.", marcas: [acota(53, 'levanta_una_ceja')] },
      { q: 'ana', t: "No, Marilla.", sosten: 6, marcas: [acota(0, 'asiente')] },
      { hace: deja(hechos.mn_desayunaron) },
    ],
  }),
  mn_patio: defEscena(escena.mn_patio, {
    resumen: "El patio, entero: Ana, chiquita, junta los huevos.",
    se_activa: [momento(manana.encargo.huevos, 'trae.toma', 'empieza')],
    si: y(),
    sin_parar: true,
    hablan: ['narra'],
    cuerpo: [
      { q: 'narra', t: "La mañana ya está clara.", camara: camara('general', 'ana', 'fija'), corte: corte('seco'), sosten: 6 },
    ],
  }),
  mn_final: defEscena(escena.mn_final, {
    resumen: "Marilla lava los platos; por la ventana se ve venir a Ana.",
    se_activa: [momento(manana.encargo.huevos, 'trae.lleva', 'empieza')],
    si: y(),
    sin_parar: true,
    hablan: ['marilla'],
    cuerpo: [
      { q: 'marilla', t: "Ahí viene, por fin.", camara: camara('general', 'marilla', 'normal', 'fija', 'desde_ventana_este'), corte: corte('seco'), sosten: 8, marcas: [acota(0, 'suspira'), acota(19, 'pausa'), acota(19, 'sonrie', "leve")] },
    ],
  }),
}

export const voces = [

]
