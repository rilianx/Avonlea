// La Sra. Rachel Lynde se horroriza (capítulo 9), en el lenguaje de docs/LENGUAJE.md (§10): un grafo de escenas
// (escenas.yarn) y encargos. Dos semanas después de que decidieron quedársela, la Sra. Lynde viene a ver a la huérfana.
// Marilla la recibe en la cocina; Ana entra corriendo de la huerta, con flores; la Sra. Lynde se burla de su pelo y de
// sus pecas, y Ana estalla. Huye a su pieza a llorar; la Sra. Lynde se va ofendida; Marilla sube y le dice que tendrá
// que pedirle perdón. Ana no quiere. (El perdón es el capítulo 10: otra historia, que pide lo que esta deja.)
import { hechosDe, historia, tiempo, y } from '../../comun/lenguaje'
import { estado } from '../../comun/estado'
import { correr_a, huir_a_llorar, ir_a, juntar_flores, quedarse, sentarse_en_la_cama, tomar_te } from '../../comun/verbos'
import { dichas, escena } from './escenas.ids'

// ---------------------------------------------------------------- lo local

export const hechos = hechosDe('rachel', {
  rl_conversaron: 'Marilla y la Sra. Lynde terminaron de hablar de Ana',
  rl_estallo: 'Ana le gritó a la Sra. Lynde que la odiaba',
  rl_retada: 'Marilla retó a Ana, en su pieza',
  rl_no_pide_perdon: 'Ana dijo que no le pediría perdón a la Sra. Lynde',
  rl_quizas: 'Ana dijo que lo pensaría',
})

// la Sra. Lynde viene en la tarde, después del almuerzo y antes de la cena
export const hora_de_visitas = tiempo.hora.entre(14, 17)

// ---------------------------------------------------------------- la historia

export const rachel = historia('rachel', {
  titulo: 'La Sra. Rachel Lynde se horroriza (cap. 9)',
  empieza: y(estado.ana_en_tv.gte('decidida'), hora_de_visitas),

  encarga: {
    // (la Sra. Lynde llega a la cocina, saluda de pie, y después las dos se sientan a tomar té)
    visita: { quien: 'lynde', hace: ir_a('lynde', 'cocina') },
    espera: { quien: 'marilla', hace: quedarse('marilla', dichas.rl_llega) },   // (Marilla no sale de la cocina mientras la ve venir)
    se_sienta: { quien: 'lynde', tras: [escena.rl_llega], hace: tomar_te('lynde', 'marilla', 'cocina') },
    recibe: { quien: 'marilla', tras: [escena.rl_llega], hace: tomar_te('marilla', 'lynde', 'cocina') },
    // (Ana junta flores en la huerta hasta que las dos conversaron; entonces entra corriendo a la cocina, con el ramo)
    flores: { quien: 'ana', hace: juntar_flores('ana', 'huerta', hechos.rl_conversaron) },
    entra: { quien: 'ana', tras: [escena.rl_responsabilidad], hace: correr_a('ana', 'cocina') },
    // (después del estallido: Ana sube a su pieza a llorar; la Sra. Lynde se va; Marilla sube)
    huye: { quien: 'ana', tras: [escena.rl_pecas], hace: huir_a_llorar('ana', 'pieza') },
    se_va: { quien: 'lynde', tras: [escena.rl_se_va], hace: ir_a('lynde', 'hondonada_lynde') },
    // (Marilla la llama: se incorpora, y la escucha sentada en la cama)
    escucha: { quien: 'ana', tras: [escena.rl_pieza], hace: sentarse_en_la_cama('ana', 'pieza', hechos.rl_retada) },
    reta: { quien: 'marilla', tras: [escena.rl_pieza], hace: quedarse('marilla', hechos.rl_retada) },
    sube: { quien: 'marilla', tras: [escena.rl_se_va], hace: ir_a('marilla', 'pieza') },
  },

  orden: [escena.rl_perdon, escena.rl_pieza, escena.rl_se_va, escena.rl_pecas, escena.rl_responsabilidad, escena.rl_llega],

  termina: dichas.rl_perdon,
  deja: [],
  punto: 'rachel | La Sra. Lynde viene a conocer a Ana',
})
