// GENERADO por tools/lenguaje/yarn.js desde historias/rachel/escenas.yarn y voces.yarn: no editar a mano.
import { hechos, rachel } from './historia'
import { escena } from './escenas.ids'
import { acota, acotaGesto, camara, corte, cuerpo, defEscena, deja, intencion, momento, parte, tras, y } from '../../comun/lenguaje'
import { escandalizarse, negarse, ofender, reprochar } from '../../comun/actos'

export const escenas = {
  rl_llega: defEscena(escena.rl_llega, {
    resumen: "La Sra. Lynde llega a Tejas Verdes a ver a la huérfana; Marilla la recibe en la cocina.",
    se_activa: [momento(rachel.encargo.visita, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'lynde', 'marilla'],
    cuerpo: [
      { q: 'narra', t: "La Sra. Rachel Lynde no había venido antes porque estuvo en cama con gripe. Ahora entra a la cocina de Tejas Verdes, decidida a ver a la huérfana con sus propios ojos.", intencion: intencion('situar', 'lynde') },
      { q: 'lynde', t: "Buenas tardes, Marilla. He oído cosas muy sorprendentes de ti y de Matthew.", intencion: intencion('conversar', 'lynde', 'marilla'), marcas: [acota(0, 'curiosa'), acota(38, 'levanta_las_cejas')] },
      { q: 'marilla', t: "Me imagino. Siéntate, Rachel, que te sirvo un té.", marcas: [acota(0, 'seria'), acota(49, 'suspira')] },
    ],
  }),
  rl_responsabilidad: defEscena(escena.rl_responsabilidad, {
    resumen: "A la mesa, la Sra. Lynde dice que fue un error; Marilla la defiende a medias.",
    se_activa: [tras(escena.rl_llega)],
    si: y(),
    sin_parar: true,
    hablan: ['lynde', 'marilla'],
    cuerpo: [
      { q: 'lynde', t: "Es una lástima que se hayan equivocado así. ¿No pudieron devolverla?", intencion: intencion('conversar', 'lynde', 'marilla'), corte: corte('seco'), marcas: [acota(0, 'niega'), acota(44, 'levanta_una_ceja')] },
      { q: 'marilla', t: "Podríamos, pero decidimos que no. A Matthew le gusta mucho. Y a mí también, aunque tiene sus defectos.", marcas: [acota(34, 'pausa', "leve"), acota(34, 'sonrie', "leve"), acota(76, 'fin')] },
      { q: 'lynde', t: "Es una gran responsabilidad, Marilla. Una niña de quién sabe dónde… Yo no lo habría hecho, eso te lo aseguro.", intencion: intencion('confidencia', 'lynde', 'marilla'), marcas: [acotaGesto(0, 'negar_con_el_dedo'), acota(38, 'desconfiada'), acotaGesto(68, 'mano_al_pecho')] },
      { hace: deja(hechos.rl_conversaron) },
    ],
  }),
  rl_pecas: defEscena(escena.rl_pecas, {
    resumen: "Ana entra corriendo con flores; la Sra. Lynde se burla de su aspecto, y Ana estalla.",
    se_activa: [momento(rachel.encargo.entra, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'lynde', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Ana entra corriendo desde la huerta, con la cara encendida de alegría, y se para delante de las dos.", intencion: intencion('presentar', 'ana'), corte: corte('seco'), parten: [parte('ana', 'puerta')] },
      { q: 'lynde', t: "Bueno, no te eligieron por tu cara, eso está claro. Es terriblemente flaca y fea, Marilla.", acto: ofender('lynde', 'ana'), intencion: intencion('tension', 'lynde', 'ana'), cuerpo: [cuerpo('ana', 'sorprendida')], marcas: [acota(0, 'mira_arriba'), acota(0, 'desconfiada'), acota(52, 'pausa', "leve"), acota(69, 'enfatiza')] },
      { q: 'lynde', t: "Ven aquí, niña, déjame mirarte. ¡Por Dios! ¿Se vio alguna vez tantas pecas? ¡Y el pelo rojo como zanahorias!", acto: ofender('lynde', 'ana'), cuerpo: [cuerpo('ana', 'apretar_los_puños'), cuerpo('ana', 'enojada')], marcas: [acotaGesto(0, 'llamar_con_la_mano'), acota(32, 'abre_los_ojos', "fuerte"), acotaGesto(32, 'levantar_los_brazos'), acotaGesto(76, 'indicar')] },
      { q: 'narra', t: "Ana cruza la cocina de un salto y se planta delante de la Sra. Lynde, la cara roja de rabia, los puños apretados, temblando de pies a cabeza.", intencion: intencion('accion', 'ana'), cuerpo: [cuerpo('ana', 'dar_un_salto'), cuerpo('ana', 'furiosa')] },
      { q: 'ana', t: "¡La odio! ¡La odio, la odio, la odio!", acto: ofender('ana', 'lynde'), intencion: intencion('emocion', 'ana', 'fuerte'), cuerpo: [cuerpo('marilla', 'sorprendida')], marcas: [acota(0, 'furiosa'), acotaGesto(0, 'apretar_los_puños'), acotaGesto(10, 'pisar_fuerte')] },
      { q: 'ana', t: "¿Cómo se atreve a decir que soy flaca y fea? ¿Cómo se atreve a decir que tengo pecas y el pelo rojo? ¡Es usted una mujer grosera y sin sentimientos!", acto: ofender('ana', 'lynde'), intencion: intencion('tension', 'ana', 'lynde'), cuerpo: [cuerpo('marilla', 'mano_en_la_boca'), cuerpo('lynde', 'sorprendida')], marcas: [acota(0, 'furiosa'), acotaGesto(0, 'apretar_los_puños'), acotaGesto(101, 'indicar'), acota(101, 'grita')] },
      { q: 'ana', t: "¿Qué le parecería que le dijeran que es gorda y torpe, y que seguramente no tiene ni una chispa de imaginación? ¡No me importa si la ofendo!", acto: ofender('ana', 'lynde'), camara: camara('medio', 'ana', 'frente'), cuerpo: [cuerpo('marilla', 'preocupada')], marcas: [acota(0, 'enojada'), acotaGesto(0, 'en_jarras'), acota(112, 'furiosa'), acotaGesto(112, 'pisar_fuerte')] },
      { q: 'lynde', t: "¡Nunca en mi vida…!", acto: escandalizarse('lynde', 'ana'), intencion: intencion('reaccion', 'lynde', 'fuerte'), marcas: [acota(0, 'sorprendida'), acotaGesto(0, 'mano_al_pecho'), acota(0, 'abre_los_ojos', "fuerte")] },
      { q: 'ana', t: "¡Usted me hirió como nunca nadie me había herido, y jamás se lo perdonaré! ¡Jamás, jamás!", acto: ofender('ana', 'lynde'), intencion: intencion('emocion', 'ana', 'fuerte'), cuerpo: [cuerpo('marilla', 'sorprendida')], marcas: [acota(0, 'furiosa'), acotaGesto(0, 'mano_al_pecho'), acota(50, 'grita'), acotaGesto(75, 'pisar_fuerte')] },
      { hace: deja(hechos.rl_estallo) },
    ],
  }),
  rl_se_va: defEscena(escena.rl_se_va, {
    resumen: "Ana huyó a su pieza; la Sra. Lynde, ofendida, se va; Marilla la reprocha.",
    se_activa: [tras(escena.rl_pecas)],
    si: y(),
    hablan: ['lynde', 'marilla', 'narra'],
    cuerpo: [
      { q: 'lynde', t: "¡Con una niña así no se puede, Marilla! Te compadezco, de veras.", acto: escandalizarse('lynde', 'marilla'), intencion: intencion('conversar', 'lynde', 'marilla'), marcas: [acota(0, 'molesta'), acotaGesto(0, 'levantar_los_brazos'), acota(40, 'niega')] },
      { q: 'marilla', t: "No debiste burlarte de su aspecto, Rachel.", acto: reprochar('marilla', 'lynde'), intencion: intencion('tension', 'marilla', 'lynde'), marcas: [acota(0, 'seria'), acotaGesto(0, 'cruzar_los_brazos')] },
      { q: 'lynde', t: "¡Vaya! Así que ahora hay que medir las palabras para no herir a una huérfana salida de quién sabe dónde. Bueno, no pienso volver a esta casa en mucho tiempo.", acto: escandalizarse('lynde', 'marilla'), marcas: [acota(0, 'molesta'), acotaGesto(0, 'en_jarras'), acota(105, 'levanta_la_cabeza')] },
      { q: 'narra', t: "La Sra. Lynde se levanta y se va, muy tiesa. Marilla se queda un momento sola en la cocina; después sube la escalera.", intencion: intencion('despedida', 'lynde', 'marilla') },
    ],
  }),
  rl_pieza: defEscena(escena.rl_pieza, {
    resumen: "Marilla sube a la pieza: Ana tendrá que pedirle perdón a la Sra. Lynde. Ana no quiere.",
    se_activa: [momento(rachel.encargo.sube, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'marilla', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Ana está tirada boca abajo en la cama, llorando con la cara en la almohada.", camara: camara('general', 'ana'), corte: corte('fundido') },
      { q: 'marilla', t: "Ana. Levántate y escúchame.", intencion: intencion('conversar', 'marilla', 'ana'), marcas: [acota(0, 'seria'), acota(5, 'pausa', "leve")] },
      { q: 'ana', t: "No.", camara: camara('general', 'ana'), marcas: [acota(0, 'solloza')] },
    ],
  }),
  rl_perdon: defEscena(escena.rl_perdon, {
    resumen: "Ana se incorpora. Tendrá que pedirle perdón a la Sra. Lynde, y no quiere.",
    se_activa: [tras(escena.rl_pieza)],
    si: y(),
    sin_parar: true,
    hablan: ['marilla', 'ana', 'narra'],
    cuerpo: [
      { q: 'marilla', t: "Te portaste muy mal, Ana. Tendrás que ir donde la Sra. Lynde y pedirle perdón.", acto: reprochar('marilla', 'ana'), intencion: intencion('conversar', 'marilla', 'ana'), corte: corte('seco'), cuerpo: [cuerpo('ana', 'molesta')], parten: [parte('ana', 'mueble')], marcas: [acota(0, 'seria'), acota(26, 'pausa', "leve")] },
      { op: "¡Nunca!", propia: true, cuerpo: [{ q: 'ana', t: "¡Nunca! Puede encerrarme en un calabozo oscuro y húmedo, con culebras y sapos, y darme solo pan y agua, y no me quejaré. ¡Pero no puedo pedirle perdón a la Sra. Lynde!", acto: negarse('ana', 'marilla'), intencion: intencion('emocion', 'ana'), marcas: [acota(8, 'solloza'), acota(121, 'niega')] }, { hace: deja(hechos.rl_no_pide_perdon) }] },
      { op: "Lo voy a pensar.", cuerpo: [{ q: 'ana', t: "Lo voy a pensar.", marcas: [acota(0, 'solloza'), acota(0, 'susurra')] }, { hace: deja(hechos.rl_quizas) }] },
      { q: 'marilla', t: "Entonces te quedarás en tu pieza hasta que estés dispuesta a hacerlo.", intencion: intencion('reaccion', 'marilla'), cuerpo: [cuerpo('ana', 'triste')], marcas: [acota(0, 'seria'), acotaGesto(0, 'cruzar_los_brazos')] },
      { q: 'ana', t: "Entonces me quedaré aquí para siempre.", acto: negarse('ana', 'marilla'), intencion: intencion('reaccion', 'ana', 'fuerte'), marcas: [acota(0, 'solloza'), acota(0, 'triste')] },
      { q: 'narra', t: "Marilla la mira un momento, preocupada. Ana no levanta la cabeza.", intencion: intencion('soledad', 'ana'), cuerpo: [cuerpo('ana', 'cabeza_gacha'), cuerpo('ana', 'triste')] },
      { hace: deja(hechos.rl_retada) },
    ],
  }),
}

export const voces = [

]
