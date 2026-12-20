// GENERADO por tools/lenguaje/yarn.js desde historias/rachel/escenas.yarn y voces.yarn: no editar a mano.
import { hechos, rachel } from './historia'
import { escena } from './escenas.ids'
import { defEscena, deja, momento, tras, y } from '../../comun/lenguaje'
import { escandalizarse, negarse, ofender, reprochar } from '../../comun/actos'

export const escenas = {
  rl_llega: defEscena(escena.rl_llega, {
    resumen: "La Sra. Lynde llega a Tejas Verdes a ver a la huérfana; Marilla la recibe en la cocina.",
    se_activa: [momento(rachel.encargo.visita, 'va', 'cumplido')],
    si: y(),
    hablan: ['narra', 'lynde', 'marilla'],
    cuerpo: [
      { q: 'narra', t: "La Sra. Rachel Lynde no había venido antes porque estuvo en cama con gripe. Ahora entra a la cocina de Tejas Verdes, decidida a ver a la huérfana con sus propios ojos." },
      { q: 'lynde', t: "Buenas tardes, Marilla. He oído cosas muy sorprendentes de ti y de Matthew." },
      { q: 'marilla', t: "Me imagino. Siéntate, Rachel, que te sirvo un té." },
    ],
  }),
  rl_responsabilidad: defEscena(escena.rl_responsabilidad, {
    resumen: "A la mesa, la Sra. Lynde dice que fue un error; Marilla la defiende a medias.",
    se_activa: [tras(escena.rl_llega)],
    si: y(),
    hablan: ['lynde', 'marilla'],
    cuerpo: [
      { q: 'lynde', t: "Es una lástima que se hayan equivocado así. ¿No pudieron devolverla?" },
      { q: 'marilla', t: "Podríamos, pero decidimos que no. A Matthew le gusta mucho. Y a mí también, aunque tiene sus defectos." },
      { q: 'lynde', t: "Es una gran responsabilidad, Marilla. Una niña de quién sabe dónde… Yo no lo habría hecho, eso te lo aseguro." },
    ],
  }),
  rl_pecas: defEscena(escena.rl_pecas, {
    resumen: "Ana entra corriendo con flores; la Sra. Lynde se burla de su aspecto, y Ana estalla.",
    se_activa: [momento(rachel.encargo.entra, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'lynde', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Ana entra corriendo desde la huerta, con un ramo de flores y la cara encendida de alegría, y se para delante de las dos." },
      { q: 'lynde', t: "Bueno, no te eligieron por tu cara, eso está claro. Es terriblemente flaca y fea, Marilla.", acto: ofender('lynde', 'ana') },
      { q: 'lynde', t: "Ven aquí, niña, déjame mirarte. ¡Por Dios! ¿Se vio alguna vez tantas pecas? ¡Y el pelo rojo como zanahorias!", acto: ofender('lynde', 'ana') },
      { q: 'narra', t: "Ana cruza la cocina de un salto y se planta delante de la Sra. Lynde, la cara roja de rabia, los puños apretados, temblando de pies a cabeza." },
      { q: 'ana', t: "¡La odio! ¡La odio, la odio, la odio!", acto: ofender('ana', 'lynde') },
      { q: 'ana', t: "¿Cómo se atreve a decir que soy flaca y fea? ¿Cómo se atreve a decir que tengo pecas y el pelo rojo? ¡Es usted una mujer grosera y sin sentimientos!", acto: ofender('ana', 'lynde') },
      { q: 'ana', t: "¿Qué le parecería que le dijeran que es gorda y torpe, y que seguramente no tiene ni una chispa de imaginación? ¡No me importa si la ofendo!", acto: ofender('ana', 'lynde') },
      { q: 'lynde', t: "¡Nunca en mi vida…!", acto: escandalizarse('lynde', 'ana') },
      { q: 'ana', t: "¡Usted me hirió como nunca nadie me había herido, y jamás se lo perdonaré! ¡Jamás, jamás!", acto: ofender('ana', 'lynde') },
      { hace: deja(hechos.rl_estallo) },
    ],
  }),
  rl_se_va: defEscena(escena.rl_se_va, {
    resumen: "Ana huyó a su pieza; la Sra. Lynde, ofendida, se va; Marilla la reprocha.",
    se_activa: [tras(escena.rl_pecas)],
    si: y(),
    hablan: ['lynde', 'marilla', 'narra'],
    cuerpo: [
      { q: 'lynde', t: "¡Con una niña así no se puede, Marilla! Te compadezco, de veras.", acto: escandalizarse('lynde', 'marilla') },
      { q: 'marilla', t: "No debiste burlarte de su aspecto, Rachel.", acto: reprochar('marilla', 'lynde') },
      { q: 'lynde', t: "¡Vaya! Así que ahora hay que medir las palabras para no herir a una huérfana salida de quién sabe dónde. Bueno, no pienso volver a esta casa en mucho tiempo.", acto: escandalizarse('lynde', 'marilla') },
      { q: 'narra', t: "La Sra. Lynde se levanta y se va, muy tiesa. Marilla se queda un momento sola en la cocina; después sube la escalera." },
    ],
  }),
  rl_pieza: defEscena(escena.rl_pieza, {
    resumen: "Marilla sube a la pieza: Ana tendrá que pedirle perdón a la Sra. Lynde. Ana no quiere.",
    se_activa: [momento(rachel.encargo.sube, '', 'cumplido')],
    si: y(),
    hablan: ['narra', 'marilla', 'ana'],
    cuerpo: [
      { q: 'narra', t: "Ana está tirada boca abajo en la cama, llorando con la cara en la almohada." },
      { q: 'marilla', t: "Ana. Levántate y escúchame." },
      { q: 'ana', t: "(Sin levantar la cara.) No." },
      { q: 'marilla', t: "Te portaste muy mal, Ana. Tendrás que ir donde la Sra. Lynde y pedirle perdón.", acto: reprochar('marilla', 'ana') },
      { op: "¡Nunca!", propia: true, cuerpo: [{ q: 'ana', t: "¡Nunca! Puede encerrarme en un calabozo oscuro y húmedo, con culebras y sapos, y darme solo pan y agua, y no me quejaré. ¡Pero no puedo pedirle perdón a la Sra. Lynde!", acto: negarse('ana', 'marilla') }, { hace: deja(hechos.rl_no_pide_perdon) }] },
      { op: "Lo voy a pensar.", cuerpo: [{ q: 'ana', t: "(Muy bajito, sin levantar la cara.) Lo voy a pensar." }, { hace: deja(hechos.rl_quizas) }] },
      { q: 'marilla', t: "Entonces te quedarás en tu pieza hasta que estés dispuesta a hacerlo." },
      { q: 'ana', t: "Entonces me quedaré aquí para siempre.", acto: negarse('ana', 'marilla') },
      { q: 'narra', t: "Marilla baja la escalera, preocupada. Ana se queda sola, llorando." },
    ],
  }),
}

export const voces = [

]
