// GENERADO por tools/lenguaje/yarn.js desde historias/llegada/escenas.yarn y voces.yarn: no editar a mano.
import { llegada } from './historia'
import { escena } from './escenas.ids'
import { _, acota, acotaGesto, defEscena, momento, silencio, tras, voz, y } from '../../comun/lenguaje'
import { subir } from '../../comun/verbos'
import { ordenar, pedir } from '../../comun/actos'

export const escenas = {
  ll_pelo: defEscena(escena.ll_pelo, {
    resumen: "En la calesa, saliendo de Bright River: Ana es casi perfectamente feliz, salvo por el pelo.",
    se_activa: [momento(llegada.encargo.trae, 'camino', 'empieza')],
    si: y(),
    en_marcha: true,
    hablan: ['ana', 'matthew'],
    cuerpo: [
      { q: 'ana', t: "Ahora me siento casi perfectamente feliz. No puedo ser del todo perfectamente feliz porque… bueno, ¿de qué color diría usted que es esto?", marcas: [acota(0, 'feliz'), acota(42, 'suspira'), acota(92, 'titubea'), acotaGesto(99, 'acomodarse_el_pelo')] },
      { q: 'matthew', t: "Es rojo, ¿no?", marcas: [acota(0, 'mira_lado'), acota(9, 'pausa', "leve")] },
      { q: 'ana', t: "Sí, es rojo. Ahora entiende por qué no puedo ser perfectamente feliz. Nadie que tenga el pelo rojo podría.", marcas: [acota(0, 'suspira', "fuerte"), acota(0, 'triste'), acota(70, 'niega')] },
      { q: 'ana', t: "Lo demás no me importa tanto: las pecas, los ojos verdes, lo flaca. Puedo imaginar que tengo un cutis de pétalo de rosa y ojos violeta como estrellas.", marcas: [acotaGesto(0, 'encogerse_de_hombros'), acota(68, 'soñadora'), acota(68, 'cierra_los_ojos')] },
      { q: 'ana', t: "Pero el pelo rojo NO puedo imaginármelo lejos. Hago lo posible. Pienso: «Ahora mi pelo es de un negro glorioso, negro como el ala del cuervo».", marcas: [acota(0, 'frunce_el_ceño'), acota(64, 'entrecierra_los_ojos'), acota(72, 'susurra')] },
      { q: 'ana', t: "Pero todo el tiempo SÉ que es simplemente rojo, y eso me rompe el corazón. Será la pena de toda mi vida.", marcas: [acota(0, 'triste'), acotaGesto(48, 'manos_al_corazon'), acota(75, 'suspira')] },
      { q: 'ana', t: "¿Qué es una frente de alabastro? Nunca he podido averiguarlo. ¿Usted me lo puede decir?", marcas: [acota(0, 'curiosa'), acota(62, 'ladea_la_cabeza')] },
      { q: 'matthew', t: "Bueno, pues, me temo que no.", marcas: [acota(0, 'titubea'), acotaGesto(13, 'rascarse_la_nuca'), acota(13, 'niega')] },
    ],
  }),
  ll_angelical: defEscena(escena.ll_angelical, {
    resumen: "Divinamente hermosa, deslumbrantemente inteligente o angelicalmente buena.",
    se_activa: [tras(escena.ll_pelo)],
    si: y(),
    en_marcha: true,
    hablan: ['ana', 'matthew', 'narra'],
    cuerpo: [
      { q: 'ana', t: "Si pudiera elegir, ¿qué preferiría ser: divinamente hermoso, deslumbrantemente inteligente o angelicalmente bueno?", marcas: [acota(0, 'curiosa'), acotaGesto(40, 'contar')] },
      { q: 'matthew', t: "Bueno, pues, yo… no sé exactamente.", marcas: [acota(13, 'titubea'), acotaGesto(17, 'encogerse_de_hombros')] },
      { q: 'ana', t: "Yo tampoco. Nunca me decido. Pero en realidad da casi lo mismo, porque no es probable que llegue a ser ninguna de las tres.", marcas: [acota(0, 'niega'), acotaGesto(12, 'mano_en_la_barbilla'), acotaGesto(29, 'encogerse_de_hombros')] },
      { q: 'ana', t: "Ser angelicalmente buena debe ser muy cansador. Habría que andar siempre con cara de vitral de iglesia.", marcas: [acota(0, 'hace_una_mueca'), acotaGesto(48, 'manos_juntas'), acota(73, 'mira_arriba')] },
      { q: 'matthew', t: "Je.", marcas: [acota(0, 'sonrie', "leve")] },
      { q: 'ana', t: "El cielo se está poniendo rosado. ¿No es raro que el cielo se ruborice todas las tardes? Como si alguien le dijera un cumplido.", marcas: [acota(0, 'soñadora'), acotaGesto(0, 'senalar_arriba'), acota(89, 'sonrie')] },
      { q: 'matthew', t: "Ya lo creo.", marcas: [acota(0, 'asiente'), acota(0, 'sonrie', "leve")] },
      { q: 'narra', t: "Ana sigue hablando todo el camino: de los cerezos silvestres, de la Sra. Spencer, del orfanato, de todo lo que se imagina. Matthew la escucha, y descubre que le gusta." },
      { hace: silencio('90m') },
      { q: 'ana', t: "Lo que es seguro es que nunca seré angelicalmente buena. La señora Spencer dice que…", marcas: [acota(0, 'decidida'), acotaGesto(57, 'levantar_un_dedo')] },
    ],
  }),
  ll_llegan: defEscena(escena.ll_llegan, {
    resumen: "La calesa entra al patio de Tejas Verdes. Marilla sale a la puerta: esperaba un niño.",
    se_activa: [momento(llegada.encargo.trae, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'marilla', 'matthew'],
    cuerpo: [
      { q: 'narra', t: "Ya es de noche cuando la calesa entra al patio de Tejas Verdes. Marilla sale a la puerta con una lámpara en la mano." },
      { q: 'marilla', t: "Matthew Cuthbert, ¿quién es esa? ¿Dónde está el niño?", marcas: [acota(0, 'sorprendida'), acota(0, 'abre_los_ojos', "fuerte"), acotaGesto(18, 'indicar'), acota(33, 'frunce_el_ceño')] },
      { q: 'matthew', t: "(Matthew se rasca la nuca.) No había ningún niño, Marilla. Solo estaba ella." },
    ],
  }),
}

export const voces = [
  voz(pedir('matthew', 'ana', subir('ana', _)), { lineas: [{ t: "(Matthew le tiende la mano, sin mirarla, para ayudarla a subir.) Bueno, pues… sube.", si: true }] }),
  voz(ordenar('matthew', 'ana', subir('ana', _)), { lineas: [{ t: "(Matthew sigue con la mano tendida.) Bueno, pues… se hace tarde. Marilla nos espera.", si: true }] }),
]
