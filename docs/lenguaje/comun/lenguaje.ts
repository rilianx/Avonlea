// El lenguaje de las historias de Avonlea: los constructores (docs/LENGUAJE.md).
// Los archivos de lógica (mundo, estado, verbos, actos, historias) solo declaran datos: «export const» con objetos y
// llamadas a estas funciones, que no hacen nada en el juego, solo arman datos. Al construir, todo se convierte a JSON;
// el juego, el grafo, el modelo lógico (Z3) y la historia en fichas leen ese JSON.
// Los tipos son lo estricto: un nombre que no está declarado, o un valor que no es de su lista, es un error de tsc.

import type { Lugar, Nombrable, Persona } from './mundo'

// ---------------------------------------------------------------- condiciones y efectos (datos)

export type Op = '=' | '!=' | '<' | '<=' | '>' | '>='
export type Valor = string | number
export type Cond =
  | { readonly c: 'existe'; readonly camino: readonly string[]; readonly ventana?: string }
  | { readonly c: 'cmp'; readonly camino: readonly string[]; readonly op: Op; readonly valor: Valor }
  | { readonly c: 'desde'; readonly camino: readonly string[]; readonly op: Op; readonly valor: Duracion; readonly min?: true }   // (min: lo guardado es el minuto, no el día —hizo—)
  | { readonly c: 'y' | 'o'; readonly de: readonly Cond[] }
  | { readonly c: 'no'; readonly de: Cond }
  | { readonly c: 'f'; readonly f: string; readonly args: readonly unknown[] }
  | { readonly c: 'recado'; readonly quien: string; readonly verbo: string }   // (tiene_recado)
  | { readonly c: 'haciendo'; readonly quien: string; readonly verbo: string }   // (esta_haciendo)
  | { readonly c: 'puede'; readonly ll: Llamada }   // (se_puede: esa acción se puede ahora)
export type Efecto =
  | { readonly e: 'deja' | 'olvida'; readonly camino: readonly string[]; readonly valor?: Valor }
  | { readonly e: 'suma'; readonly camino: readonly string[]; readonly n: number }
  | { readonly e: 'encarga'; readonly a: string; readonly hace: Llamada }
  | { readonly e: 'log'; readonly texto: string }
  | { readonly e: 'silencio'; readonly dura: Duracion }
  | { readonly e: 'nombrar'; readonly cosa: Nombrable; readonly pedir: boolean }
  | { readonly e: 'marca'; readonly id: string }
  | { readonly e: 'si'; readonly si: Cond; readonly entonces: readonly Efecto[] }   // (solo si se cumple: si hay pan, se come uno)
  | { readonly e: 'mueve'; readonly cosa: string; readonly n: number; readonly de: unknown; readonly a: unknown }   // (mueve: una cosa de un sitio a otro)
  | { readonly e: 'recado'; readonly de: string; readonly a: string; readonly hace: Llamada; readonly vence: Duracion }   // (recado: en la lista del otro)
export type Duracion = `${number}${'s' | 'm' | 'h' | 'd'}`

export const y = (...de: Cond[]): Cond => ({ c: 'y', de })
export const o = (...de: Cond[]): Cond => ({ c: 'o', de })
export const no = (de: Cond): Cond => ({ c: 'no', de })
export const funcion = <A extends unknown[]>(f: string) => (...args: A): Cond => ({ c: 'f', f, args })

// un lugar del estado con un valor de una lista: se pregunta (es, no_es) y se cambia (vale)
export class Campo<V extends Valor> {
  constructor(readonly camino: readonly string[]) {}
  // (el valor puede ser otro lugar del estado: mundo('ana').lugar.es(medio('calesa').lugar), Ana donde está la calesa)
  es(valor: V | Campo<V>): Cond { return { c: 'cmp', camino: this.camino, op: '=', valor: valor instanceof Campo ? { ref: valor.camino } as never : valor } }
  no_es(valor: V | Campo<V>): Cond { return { c: 'cmp', camino: this.camino, op: '!=', valor: valor instanceof Campo ? { ref: valor.camino } as never : valor } }
  vale(valor: V | Campo<V>): Efecto { return { e: 'deja', camino: this.camino, valor: valor instanceof Campo ? { ref: valor.camino } as never : valor } }
}
// una escala: además, se compara en su orden (los valores fuera de la escala no se comparan)
export class Escala<V extends string, O extends string = never> extends Campo<V | O> {
  lt(v: V): Cond { return { c: 'cmp', camino: this.camino, op: '<', valor: v } }
  lte(v: V): Cond { return { c: 'cmp', camino: this.camino, op: '<=', valor: v } }
  gt(v: V): Cond { return { c: 'cmp', camino: this.camino, op: '>', valor: v } }
  gte(v: V): Cond { return { c: 'cmp', camino: this.camino, op: '>=', valor: v } }
}
export class Numero extends Campo<number> {
  lt(n: number): Cond { return { c: 'cmp', camino: this.camino, op: '<', valor: n } }
  lte(n: number): Cond { return { c: 'cmp', camino: this.camino, op: '<=', valor: n } }
  gt(n: number): Cond { return { c: 'cmp', camino: this.camino, op: '>', valor: n } }
  gte(n: number): Cond { return { c: 'cmp', camino: this.camino, op: '>=', valor: n } }
  suma(n: number): Efecto { return { e: 'suma', camino: this.camino, n } }
  // (restar: lo mismo que sumar lo negativo, pero sirve con un parámetro —devolver las «n» que le prestaron—)
  resta(n: number): Efecto { return { e: 'suma', camino: this.camino, n, menos: true } as Efecto }
}

// ---------------------------------------------------------------- el estado: declaraciones y acceso

export type DefEstado = { readonly orden?: readonly string[]; readonly valores?: readonly string[]; readonly otros?: readonly string[]; readonly inicial: string; readonly titulo: string }
type Orden<D> = D extends { orden: readonly (infer V extends string)[] } ? V : never
type Libres<D> = (D extends { valores: readonly (infer V extends string)[] } ? V : never) | (D extends { otros: readonly (infer V extends string)[] } ? V : never)
// estado.<nombre>: una escala si tiene «orden», si no un campo de su lista
export function accesoEstado<const D extends Record<string, DefEstado>>(defs: D): { readonly [K in keyof D]: Escala<Orden<D[K]>, Libres<D[K]>> } {
  return Object.fromEntries(Object.keys(defs).map(k => [k, new Escala(['estado', k])])) as never
}

export type DefCualidad<P extends string> = { readonly de: P | 'todos'; readonly hacia?: P | 'todos'; readonly rango: readonly [number, number]; readonly inicial: number; readonly titulo: string }
// cualidad(de, nombre, hacia): un número
// (en dos pasos: primero quiénes pueden tenerla, accesoCualidad<Persona>(); después las declaraciones)
export const accesoCualidad = <P extends string>() => <const D extends Record<string, DefCualidad<P>>>(_defs: D) =>
  (de: P, nombre: keyof D & string, hacia?: P) => new Numero(['cualidad', de, nombre, ...(hacia ? [hacia] : [])])

// un hecho (algo que pasó, con su día) o una escena dicha: es una condición (que pasó), con su ventana de tiempo
// (hoy), el tiempo desde que pasó (desde) y el efecto de dejarlo (deja) u olvidarlo (olvida)
export type Hecho = Cond & {
  readonly id: string
  readonly hoy: Cond
  desde(op: Op, d: Duracion): Cond
  readonly deja: Efecto
  readonly olvida: Efecto
}
function hecho(ambito: string, tipo: 'hechos' | 'dichas', id: string): Hecho {
  const camino = [ambito, tipo, id]
  return { c: 'existe', camino, id, hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino, op, valor }),
    deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
// los hechos de un ámbito («comun», o el nombre de una historia: son suyos, locales)
export function hechosDe<const H extends Record<string, string>>(ambito: string, descripciones: H): { readonly [K in keyof H]: Hecho } {
  return Object.fromEntries(Object.keys(descripciones).map(k => [k, hecho(ambito, 'hechos', k)])) as never
}
// las escenas de una historia (lo genera tools/lenguaje/yarn.js desde sus .yarn): su id, y «dichas.<id>»
export type Escena = { readonly escena: string }
export function escenasDe<const E extends readonly string[]>(historia: string, ids: E) {
  return {
    escena: Object.fromEntries(ids.map(k => [k, { escena: historia + '.' + k }])) as { readonly [K in E[number]]: Escena },
    dichas: Object.fromEntries(ids.map(k => [k, hecho(historia, 'dichas', k)])) as { readonly [K in E[number]]: Hecho },
  }
}

// el tiempo
// (la hora, en horas con decimales: 7.5 son las 7:30; entre(21, 6) cruza la medianoche)
export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo'
// (el calendario: el día 1 es el 1 de junio —Ana llega a Tejas Verdes—; las estaciones, las de la isla del Príncipe
// Eduardo: verano de junio a agosto, otoño, invierno de diciembre a febrero, primavera)
export type Mes = 'enero' | 'febrero' | 'marzo' | 'abril' | 'mayo' | 'junio' | 'julio' | 'agosto' | 'septiembre' | 'octubre' | 'noviembre' | 'diciembre'
export type Estacion = 'verano' | 'otoño' | 'invierno' | 'primavera'
export const tiempo = {
  hora: {
    entre: (desde: number, hasta: number): Cond => desde <= hasta
      ? y({ c: 'cmp', camino: ['tiempo', 'hora'], op: '>=', valor: desde }, { c: 'cmp', camino: ['tiempo', 'hora'], op: '<', valor: hasta })
      : o({ c: 'cmp', camino: ['tiempo', 'hora'], op: '>=', valor: desde }, { c: 'cmp', camino: ['tiempo', 'hora'], op: '<', valor: hasta }),
    desde: (h: number): Cond => ({ c: 'cmp', camino: ['tiempo', 'hora'], op: '>=', valor: h }),
  },
  dia: new Numero(['tiempo', 'dia']),
  semana: new Campo<DiaSemana>(['tiempo', 'semana']),   // (el día 7 es domingo, como en el juego)
  mes: new Campo<Mes>(['tiempo', 'mes']),
  estacion: new Campo<Estacion>(['tiempo', 'estacion']),
}
// dentro de una búsqueda: cuántas veces se intentó el paso de ahora
export const intentos = new Numero(['intentos'])

// ---------------------------------------------------------------- verbos

// (S: los caminos de sus pasos, con puntos: 'camino', 'camino.playa'; lo que una escena puede nombrar)
export type Llamada<S extends string = string> = { readonly verbo: string; readonly args: readonly unknown[]; readonly _pasos?: S }
export type PorCada<T = unknown> = { readonly por_cada: unknown; readonly hace: Llamada; readonly _elemento?: T }
// (elegir: una de varias, la de más prioridad que se pueda —«si», y lo que pide su verbo—, y entre las de igual
// prioridad, al azar, por peso; mientras hace una, si otra de más prioridad se vuelve posible, la corta y hace esa.
// repetir: un paso una y otra vez, mientras se cumpla «mientras» —o siempre—)
export type Opcion = { readonly hace: Llamada<string>; readonly peso?: number; readonly si?: Cond; readonly prioridad?: number }
export type Elegir = { readonly elige: readonly Opcion[] }
export type Repetir = { readonly repite: Paso; readonly mientras?: Cond }
export type Paso = Llamada<string> | readonly Llamada<string>[] | PorCada | Elegir | Repetir
// los caminos de los pasos de una receta: cada etiqueta, y lo de adentro (los pasos de su verbo, o los elementos de su
// «por cada»), con un punto
type Dentro<V> = V extends PorCada<infer T> ? T & string : V extends Llamada<infer S> ? S : never
export type Caminos<P> = { [K in keyof P & string]: K | `${K}.${Dentro<P[K]>}` }[keyof P & string]
export type Verbo<A extends unknown[], S extends string = never> = ((...a: A) => Llamada<S>) & { readonly verbo: string; readonly def: unknown }

function verbo<A extends unknown[], S extends string>(tipo: string, nombre: string, def: (...a: A) => unknown): Verbo<A, S> {
  const f = ((...args: A) => ({ verbo: nombre, args })) as unknown as Verbo<A, S>
  // (al construir: la definición se llama una vez con los nombres de sus parámetros, y se guarda como datos)
  const params = Array.from({ length: def.length }, (_, i) => ({ param: i }))
  // (y los nombres de los parámetros, para los textos: «Subir a {m}»)
  const nombres = (String(def).match(/^[^(]*\(([^)]*)\)/)?.[1] ?? '').split(',').map(x => x.trim().split(/[\s:=]/)[0].replace(/^_/, '')).filter(Boolean)
  return Object.assign(f, { verbo: nombre, def: { tipo, params: nombres, ...(def(...(params as unknown as A)) as object) } })
}

// («opcion»: cómo se le ofrece a la jugadora cuando se lo piden a Ana: 'Ir con {otro}')
// (lo que dice de sí para que se pueda dibujar —no cambia lo que pasa, salvo «donde»: hay que estar ahí—: en qué lugar,
// junto a qué, de pie, sentada o acostada, y con qué cosas en las manos; el juego lo traduce a su animación)
export type Postura = 'de_pie' | 'sentada' | 'acostada' | 'agachada' | 'caminando'
// (las cosas: «empieza» se hace al empezar —un leño a la estufa—, «deja» al terminar, «si_se_deja» si lo cortan a medias.
// «junto_a»: un mueble de ese lugar (mueblesDe): si ya está lleno —el fregadero es de a uno—, no se puede. «usa»: si es
// una cosa declarada (cosasDe), tiene que haber una a mano —la lleva, o está ahí—; si no, es solo para el dibujo)
export type DefPrimitivo = { readonly pide?: Cond; readonly deja?: readonly Efecto[]; readonly dura?: Duracion; readonly cuesta?: number; readonly molesta?: number; readonly molesta_segun?: { readonly [r in Rasgo]?: number }; readonly opcion?: string
  readonly donde?: Lugar; readonly junto_a?: string; readonly postura?: Postura; readonly usa?: readonly string[]; readonly icono?: string
  readonly empieza?: readonly Efecto[]; readonly si_se_deja?: readonly Efecto[]; readonly opera?: Operacion
  // (callado: haciendo esto no se le habla —dormir, rezar—; de_conversar: mientras se hace, si hay otro, se conversa —comer, coser—)
  readonly callado?: true; readonly de_conversar?: true
  // (quieto: esperando sin irse —quedarse en clase—; si se va antes, no se cumplió)
  readonly quieto?: true
  // (mientras: lo que tiene que seguir siendo cierto mientras dura —jugar con alguien: que siga ahí—; si deja de serlo, se corta)
  readonly mientras?: Cond
  // (juntos: de a dos —jugar con otra—. Quien empieza la invita: la otra decide (su regla, aceptaDe; Ana, la jugadora) y,
  // si acepta, deja lo suyo y lo hace también, con ella. Si la otra ya lo estaba haciendo con ella, se suma sin más.
  // Dura mientras se vean y las dos sigan: si una deja, la otra también. Quien duerme, reza o está en clase no se suma)
  readonly juntos?: Persona
  // (la_otra: si la otra hace otra cosa, su mitad —devolver un libro: la otra lo recibe; recibir(quien, de)—)
  readonly la_otra?: string
  readonly se_ve?: SeVe }
// LO QUE SE VE: cómo debería verse, paso a paso y breve, lo que hace un verbo ({parámetro}: su valor). Lo revisa
// tools/mundo/relatos.js: cuenta lo que pasó de verdad en el mundo, y un juez compara las dos cosas
export type SeVe = readonly string[] | Vista
// LO QUE SE VE de una acción atómica, para animarla: tres cuadros —al empezar, mientras, al terminar— con la postura,
// hacia dónde mira (un mueble del lugar, o alguien: '{otra}'), qué tiene en la mano (una cosa; null: nada) y el gesto
// que repite mientras (un ciclo de animación: 'ordeñar', las manos arriba y abajo; null: quieta). Lo que un cuadro no
// dice lo hereda del anterior; el primero, de la acción (su postura; mira su mueble, junto_a). «empieza» y «termina»
// duran unos segundos (seg); «mientras», el resto. Lo que se hace una vez (un gesto una_vez) no necesita «dura»: dura
// lo que tarda —empieza, una vuelta del gesto y termina— (tools/lenguaje/construir.js). Las cosas que aparecen o se van son las del verbo (deja), al final.
// El mundo guarda los cuadros con su hora (mundo.cuadro) y los relatos los cuentan: así se valida solo con la traza.
// (cara: la expresión mientras dura el cuadro —preocupada, triste—; queda: lo que deja sobre su mueble al terminar y ahí
// se queda —la botella y el vaso en la mesa—)
export type Cuadro = { readonly postura?: Postura; readonly mira?: string | null; readonly mano?: string | null; readonly gesto?: string | null; readonly seg?: number; readonly cara?: Cara | null; readonly queda?: readonly string[] }
export type Vista = { readonly donde?: string; readonly alrededor?: string; readonly empieza?: Cuadro; readonly mientras: Cuadro; readonly termina?: Cuadro }
// LOS GESTOS: cada movimiento se define una vez —qué se mueve, cómo, y cuánto dura una vuelta— y lo usan los verbos por su
// nombre (gesto: 'ordeñar'). Uno «una_vez» se hace una sola vez (tomar algo); si no, se repite mientras dure el cuadro
export type DefGesto = { readonly mueve: string; readonly vuelta: number; readonly una_vez?: true; readonly al_hablar?: 'para' }   // (vuelta: segundos)   // (al_hablar 'para': mientras dice algo, lo deja —la taza abajo— y sigue después)
export const gestosDe = (g: { readonly [gesto: string]: DefGesto }) => ({ _gestos: g })
// DIVERTIRSE SOLA: cada diversión son unos pocos pasos —ir a un sitio, andar de cierta manera, seguir una mariposa, un
// gesto, traer algo primero—, con lo que se dice o se piensa entremedio. No tienen orden entre ellas: quien juega (o ella,
// a su aire) las va mezclando —cuál sigue depende de dónde está, de qué hizo recién, de cómo viene de ganas y de lo que se
// está imaginando—. Un paso con varias posibilidades (uno: […]) toma una; las duraciones son un rango, en segundos
export type SitioJuego = 'agua' | 'vertiente' | 'arbol' | 'flores' | 'cerca' | 'vaca' | 'caballo' | 'gata' | 'gallinas' | 'huerta' | 'claro' | 'ventana' | 'espejo' | 'rayuela' | 'aqui'
export type Rato = readonly [number, number]
// (una ocurrencia: varias cosas seguidas —un gesto, 'salta', o una manera de andar: unos pasos así, y vuelve—, y lo que dice o piensa)
export type Ocurrencia = { readonly hace: readonly string[]; readonly dice?: string; readonly piensa?: string }
export type PasoJuego =
  | { readonly va: SitioJuego; readonly como?: string }                       // (hasta ahí; como: de qué manera camina)
  | { readonly anda: string; readonly dura: Rato; readonly alrededor?: 'arbol' }   // (pasea de esa manera, sin rumbo fijo)
  // (seguir una mariposa: como: de qué manera va tras ella; cerca: cómo se arrima cuando se posa; atras: cómo la alcanza si se le va lejos;
  // al_posarse: lo que hace al llegar a su lado; al_volar: cuando se le escapa; posa: hasta que se le para en el dedo)
  | { readonly sigue: 'mariposa'; readonly como: string; readonly cerca: string; readonly atras?: string; readonly dura: Rato; readonly posa?: true; readonly al_posarse: readonly Ocurrencia[]; readonly al_volar: readonly Ocurrencia[] }
  | { readonly gesto: string; readonly dura?: Rato; readonly al?: { readonly [suceso: string]: readonly string[] } }   // (al: lo que dice cuando pasa algo en el gesto —en la rayuela: pierde, raya, cae, casi, mala, cielo, logra—)
  | { readonly accion: string; readonly dura?: Rato }                         // (una de las acciones sueltas: bailar…)
  | { readonly postura: 'sentada_suelo' | 'boca_abajo' | 'acostada' | 'agachada' | null; readonly dura?: Rato }
  | { readonly trae: 'libro' }                                                // (lo va a buscar adonde esté)
  | { readonly salta: number }
  | { readonly uno: readonly PasoJuego[] }
export type GrupoJuego = 'andar' | 'animales' | 'agua' | 'flores' | 'mirar' | 'palabras' | 'imaginar' | 'cuerpo'
export type GanasJuego = 'activa' | 'quieta'
// (libro: el capítulo de donde sale, y la frase que lo dice; sin libro, es idea nuestra. imagina: qué fantasía enciende)
export type DefDiversion = { readonly titulo: string; readonly icono: string; readonly grupo: GrupoJuego; readonly ganas: GanasJuego; readonly libro?: number; readonly cita?: string; readonly imagina?: string; readonly hace: readonly PasoJuego[]; readonly dice?: readonly string[]; readonly piensa?: readonly string[] }
export const diversionesDe = <const D extends { readonly [id: string]: DefDiversion }>(d: D) => ({ _diversiones: d })
// (una fantasía dura un rato y tiñe lo que haga después: cómo camina, y qué dice al pasar cerca de algo)
export type DefFantasia = { readonly titulo: string; readonly icono: string; readonly libro?: number; readonly cita?: string; readonly anda: readonly string[]; readonly dura: Rato; readonly al_pasar: { readonly [cerca in 'arbol' | 'agua' | 'animal' | 'flores' | 'nada']?: readonly string[] } }
// (un rato de juego: varios minutos con lo mismo, sin apuro. vuelve: los juegos a los que vuelve una y otra vez; entremedio: lo que
// hace entre uno y otro; cada: cuánto le dura cada juego; dice al empezar, y lo que se le va ocurriendo —una vez cada cosa—)
export type DefRatoLargo = { readonly titulo: string; readonly icono: string; readonly dura: Rato; readonly cada: Rato; readonly imagina?: string; readonly vuelve: readonly string[]; readonly entremedio: readonly string[]; readonly dice: string; readonly piensa: readonly string[] }
export const ratosDe = <const R extends { readonly [id: string]: DefRatoLargo }>(r: R) => ({ _ratos: r })
// (las ocurrencias: lo que pasa en medio de un juego, para que no sea siempre el mismo gesto. Se escriben por juego, por gesto, por
// manera de andar o, si no, por postura; cada tanto pasa uno, y el juego sigue donde iba)
export const ocurrenciasDe = <const R extends { readonly [juegoGestoAndarOPostura: string]: readonly Ocurrencia[] }>(r: R) => ({ _ocurrencias: r })
// (los descuidos: tropezar, equivocarse… —cuando, cada cuánto y lo que dice—; y qué tan torpe es cada uno: vidas/descuidos.ts)
export type DefDescuido = { readonly cuando: readonly ('anda' | 'corre' | 'juega' | 'hace')[]; readonly cada: Rato; readonly dura: Rato; readonly habla?: number; readonly dice?: readonly string[]; readonly cae?: number }   // (cae: corriendo, qué tan seguido termina en el suelo, de 0 a 1)
export const descuidosDe = <const R extends { readonly [descuido: string]: DefDescuido }>(r: R) => ({ _descuidos: r })
// (las reacciones: lo que los demás hacen al ver u oír lo que le pasa a alguien —vidas/reacciones.ts—)
// un suceso: unas acciones, unos descuidos, una línea dicha así (gritando, o llamando a alguien), entrar a la pieza, o querer pasar
export type DefSuceso = { readonly acciones?: readonly string[]; readonly descuidos?: readonly string[]; readonly lineas?: readonly ('grita' | 'llama')[]; readonly dice?: readonly string[]; readonly entra?: true; readonly estorba?: true }
export const sucesosDe = <const R extends { readonly [suceso: string]: DefSuceso }>(r: R) => ({ _sucesos: r })
// se_detiene: deja lo que hacía y se da vuelta; acude: el más cercano va a ver, pregunta (pregunta, contesta, cierra) y vuelve a lo suyo
type DichoPor = { readonly [quien: string]: readonly string[] }
export type DefReaccion = { readonly ante: string; readonly se_nota: 'viendo' | 'oyendo'; readonly alcance: number; readonly importa: 0 | 1 | 2 | 3; readonly cada: number; readonly demora: Rato; readonly mira: Rato
  readonly cara?: Cara; readonly hace?: readonly ('se_aparta' | 'se_sobresalta' | 'se_detiene' | 'acude')[]; readonly gesto?: string; readonly habla?: number
  readonly dice?: DichoPor; readonly pregunta?: DichoPor; readonly contesta?: DichoPor; readonly cierra?: DichoPor }
export const reaccionesDe = <const R extends { readonly [id: string]: DefReaccion }>(r: R) => ({ _reacciones: r })
export const atencionDe = <const R extends { readonly [quien: string]: number }>(r: R) => ({ _atencion: r })
// LA NATURALEZA: lo que pasa solo, mes a mes —las copas, lo que cae de los árboles, la nieve, los pájaros— (vidas/naturaleza.ts)
export type Copa = 'flor' | 'florece' | 'verde' | 'fruta' | 'dorada' | 'rala' | 'desnuda' | 'brotes'
type Arbol = 'en_flor' | 'manzano' | 'roble'
export interface DefMes { readonly suelo: 'verde' | 'dorado' | 'seco' | 'nieve'; readonly nieva?: number; readonly viento?: number; readonly mariposas: boolean; readonly copa: { readonly [a in Arbol]: Copa }
  readonly cae: { readonly [a in Arbol]?: { readonly que: 'petalo' | 'hoja'; readonly por_minuto: number; readonly en_el_suelo: number } } }
export interface DefAve { readonly titulo: string; readonly anda: 'a_saltos' | 'en_el_aire' | 'de_paso'; readonly cuantos: number; readonly horas: readonly [number, number]; readonly meses: 'todos' | readonly Mes[]; readonly canta?: boolean }
export interface DefNaturaleza { readonly meses: { readonly [m in Mes]: DefMes }; readonly aves: { readonly [ave: string]: DefAve }; readonly dice: { readonly [de in 'petalo' | 'hoja' | 'nieve' | 'ave']: readonly string[] } }
export const naturalezaDe = <const N extends DefNaturaleza>(n: N) => ({ _naturaleza: n })
export const torpezaDe = <const R extends { readonly [quien: string]: number }>(r: R) => ({ _torpeza: r })
// LA LÓGICA DE LAS COSAS (docs/lenguaje/comun/logica.ts): lo que el revisor comprueba en las escenas y las acciones compuestas
export type DefLogica = {
  readonly pide?: readonly { readonly hecho: string; readonly hace?: Duracion; readonly si_no: string }[]
  readonly pone?: readonly string[]; readonly quita?: readonly string[]
  readonly cosas?: readonly string[]; readonly trae?: readonly string[]
  readonly llena?: { readonly para: 'quien' | 'mira' | 'todas'; readonly tragos: number }; readonly gasta?: number
}
export type Logica = {
  readonly acciones: { readonly [verbo: string]: DefLogica }
  readonly hay: { readonly [lugar: string]: readonly string[] }
  readonly nombres: { readonly [enLaMano: string]: string }; readonly hechos: { readonly [hecho: string]: string }
  readonly pendientes: { readonly [hecho: string]: string }; readonly casa: { readonly de: readonly string[]; readonly puerta: string }
  readonly de_lejos: readonly string[]
  // (para conversar con quien anda en lo suyo: primero se le llama —se detiene y contesta— y recién entonces uno se acerca)
  readonly llamados: { readonly dice: Readonly<Record<string, Readonly<Record<string, string>>>>; readonly a_la_mesa: Readonly<Record<string, readonly string[]>>; readonly responde: Readonly<Record<string, readonly string[]>> }
}
export const logicaDe = <const L extends Logica>(l: L) => l
export const fantasiasDe = <const F extends { readonly [id: string]: DefFantasia }>(f: F) => ({ _fantasias: f })
// (las operaciones del motor: lo que un primitivo hace que no es durar ni cambiar el estado —esperar algo; hacer lo
// que está en una lista, un recado; decirse una charla entre varios—. Lo demás se escribe con efectos y recetas)
export type Operacion = 'esperar' | 'hacer_recado' | 'charlar'
// lo hace el mundo, con su animación y su duración
export const primitivo = <A extends unknown[]>(nombre: string, def: (...a: A) => DefPrimitivo) => verbo<A, never>('primitivo', nombre, def)

// una secuencia fija: cada paso con su etiqueta (los momentos de las escenas); «mantiene», lo que tiene que seguir
// siendo cierto desde un paso (si el mundo lo rompe, se vuelve al paso que lo consigue, y se sigue donde iba)
// («cuesta»: lo que le suma a un plan, para el A*; si no, lo que dura)
export type DefReceta<P extends Record<string, Paso>> = {
  readonly cuesta?: number
  readonly molesta?: number   // (cuánto molesta hacerlo porque otro lo pide, de 0 a 5: aceptaDe)
  readonly molesta_segun?: { readonly [r in Rasgo]?: number }   // (más o menos, según cómo es quien lo hace: rasgosDe)
  readonly opcion?: string   // (cómo se le ofrece a la jugadora, si se lo piden a Ana: «Ir por los huevos»)
  readonly se_ve?: SeVe
  readonly icono?: string   // (para dibujarlo mientras se hace: ⛪)
  readonly pide?: Cond
  readonly pasos: P
  // (si se rompe: volver a un paso —repararlo—, o dejar: la receta termina sin cumplirse, sin más)
  readonly mantiene?: { readonly si: Cond; readonly desde: keyof P & string; readonly hasta?: keyof P & string; readonly si_se_rompe: (keyof P & string) | 'dejar' }
  readonly cumplido?: Cond
  // (lo que queda si se deja a medias: la cortó algo más importante, o se rompió lo que mantenía —«faltó a clases»—)
  readonly si_se_deja?: readonly Efecto[]
}
export const receta = <A extends unknown[], const P extends Record<string, Paso>>(nombre: string, def: (...a: A) => DefReceta<P>) => verbo<A, Caminos<P>>('receta', nombre, def)
// una receta que es un solo «por cada»: sus pasos se nombran por sus elementos (viajar: 'hondonada_lynde', 'playa'…)
export const por_cada_uno = <A extends unknown[], T>(nombre: string, def: (...a: A) => { readonly pide?: Cond; readonly pasos: PorCada<T> }) => verbo<A, T & string>('receta', nombre, def)

// una condición a cumplir: el A* sobre el estado busca la secuencia más barata de verbos
export type DefBusca = { readonly objetivo: Cond; readonly con: readonly Verbo<never[], string>[]; readonly intentos: number }
export const busca = <A extends unknown[]>(nombre: string, def: (...a: A) => DefBusca) => verbo<A, never>('busca', nombre, def)

// un destino: el A* sobre el mapa busca el camino
// («a_pie»: quien va así se baja de su medio primero —correr—)
export const mapa = <A extends unknown[]>(nombre: string, def: (...a: A) => { readonly paso?: 'lento' | 'normal' | 'rapido'; readonly opcion?: string; readonly a_pie?: true; readonly se_ve?: SeVe }) => verbo<A, never>('mapa', nombre, def)

export const elegir = (...opciones: Opcion[]): Elegir => ({ elige: opciones })
export const repetir = (paso: Paso, mientras?: Cond): Repetir => (mientras ? { repite: paso, mientras } : { repite: paso })
// lo que alguien hizo (un verbo que se cumplió): hizo('ana', desayunar).hoy; hizo('marilla', lavar_platos).desde('<', '1h')
// (el motor lo anota solo: el día, y el minuto)
export const hizo = (quien: Persona, v: { readonly verbo: string }): Hecho => {
  const camino = ['hizo', quien, v.verbo]
  return { c: 'existe', camino, id: v.verbo, hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['hizo_t', quien, v.verbo], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
// un recado que alguien hizo (dar_recado, en comun/verbos.ts): hizo_recado('ana', 'marilla').hoy
export const hizo_recado = (quien: Persona, de: Persona): Hecho => {
  const camino = ['recado_hecho', quien, de]
  return { c: 'existe', camino, id: 'recado', hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['recado_hecho_t', quien, de], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
// alguien tiene un recado pendiente de ese verbo (se lo pidieron, y todavía no lo hace ni venció): tiene_recado('ana', recoger_huevos)
// alguien está haciendo ese verbo ahora (o algo que lo tiene adentro): esta_haciendo('diana', pasar_a_buscar)
export const esta_haciendo = (quien: Persona, v: { readonly verbo: string }): Cond => ({ c: 'haciendo', quien, verbo: v.verbo })
export const tiene_recado = (quien: Persona, v: { readonly verbo: string }): Cond => ({ c: 'recado', quien, verbo: v.verbo })
// LAS COSAS: cada una está en algún lado —en un lugar (la leña, en el granero) o con alguien (el libro, con Ana)—, y
// hay tantas. Se declaran los tipos y dónde hay al empezar; se preguntan y se cambian como números, donde están:
// en('granero').lena.gt(0), con('ana').libro.suma(-1). Nunca bajan de cero. Se mueven con tomar y poner (y llevar).
export type DefCosa = { readonly titulo: string; readonly icono?: string; readonly es?: string; readonly se_nota?: true; readonly en_la_mano?: true; readonly manos?: 1 | 2; readonly de?: string; readonly etiquetas?: readonly string[]; readonly guarda?: { readonly [lugar: string]: string } }   // (guarda: dónde se guarda en cada lugar, el mueble —los huevos, en la despensa de la cocina—: quien la pone ahí, va junto a ese mueble y lo mira; en se_ve, «{guarda}»)   // (en_la_mano: quien la lleva, la lleva a la vista —un balde de leche—, y así se dibuja cuando camina)   // (se_nota: quien está donde está, la ve —vio—: una vaca suelta)
// LO QUE ALGUIEN VIO (una cosa que se nota, donde estaba), o supo por otro (<<deja(vio('matthew', 'vaca_suelta'))>>):
// vio('ana', 'vaca_suelta').hoy; vio(…).desde('<', '1h')
export const vio = (quien: Persona, cosa: string): Hecho => {
  const camino = ['vio', quien, cosa]
  return { c: 'existe', camino, id: cosa, hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['vio_t', quien, cosa], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}   // (icono: si se dibuja donde está —las gallinas—; es: de qué clase —«La dama de Shalott» es un libro—)
// LO QUE USA alguien de una clase: cuando una acción usa «un libro», cuál (el que venía usando, si lo tiene; si no, otro
// de los suyos). Se pregunta —usando('ana', 'libro').es('ben_hur')— y se nombra en una línea: «Leo {usando('ana', 'libro')}»
export const usando = (quien: Persona, clase: string) => new Campo<string>(['usa', quien, clase])
export type Cosas<C> = { readonly [K in keyof C]: Numero }
export function cosasDe<const C extends Record<string, DefCosa>>(tipos: C, inicio: { readonly [donde: string]: { readonly [K in keyof C]?: number } }) {
  const de = (donde: string): Cosas<C> => Object.fromEntries(Object.keys(tipos).map(k => [k, new Numero(['cosas', donde, k])])) as never
  // (cree: lo que alguien cree que hay en un lugar —lo que vio la última vez que estuvo ahí; si nunca fue, lo que había al
  // empezar—. Para decidir, cada uno usa lo que cree, no lo que hay: Marilla manda a partir leña por lo que vio en la
  // leñera, no por lo que hay en el granero)
  const cree = (q: Persona, l: Lugar): Cosas<C> => Object.fromEntries(Object.keys(tipos).map(k => [k, new Numero(['cree', q, l, k])])) as never
  return { en: (l: Lugar) => de(l), con: (q: Persona) => de(q), cree, _cosas: { tipos, inicio } }
}
// LOS MUEBLES de cada lugar, y cuántos caben junto a cada uno a la vez (el fregadero 1, la mesa 4): «junto_a» nombra uno.
// Afuera, en un tablero, un mueble puede estar en otro cuadrante de su zona: «en», contando desde el principal
// ({ caben: 3, en: [0, 1] }: la cerca, un cuadrante más abajo que las vacas)
export type Mueble = number | { readonly caben: number; readonly en?: readonly [number, number] }
export const mueblesDe = <const M extends { readonly [L in Lugar]?: { readonly [mueble: string]: Mueble } }>(m: M) => ({ _muebles: m })
// DÓNDE EMPIEZA cada uno (y cada medio) cuando empiezan las vidas: donde duerme
export const inicioDe = <const I extends { readonly [quien: string]: Lugar }>(i: I) => ({ _inicio: i })
// LO QUE PASA SOLO, cada día a una hora (las gallinas ponen a las seis; se junta ropa sucia)
// («si»: solo si se cumple —la cerca está floja—; «probabilidad»: y no siempre —de cada diez días así, en seis—)
// («se_nota»: es un suceso —una vaca que se sale—, no la rutina: queda en el registro)
export type Proceso = { readonly hora: number; readonly titulo: string; readonly si?: Cond; readonly probabilidad?: number; readonly se_nota?: true; readonly deja: readonly Efecto[] }
export const procesos = (...p: Proceso[]) => ({ _procesos: p })
// un efecto que solo se hace si se cumple algo: si hay pan, se come uno
export const si = (c: Cond, ...entonces: Efecto[]): Efecto => ({ e: 'si', si: c, entonces })
// (un sitio donde hay cosas: un lugar, una persona, o donde está alguien ahora —mundo('ana').lugar: se mira al usarlo—)
type Sitio = Lugar | Persona | Campo<Lugar>
const sitio = (d: Sitio): string => (d instanceof Campo ? { camino: d.camino } : d) as never
// cuántas hay de una cosa en un sitio: hay(mundo(q).lugar, 'huevos').gte(1) —los huevos donde está quien lo hace—
export const hay = (donde: Sitio, cosa: string) => new Numero(['cosas', sitio(donde), cosa])
// MOVER UNA COSA de un sitio a otro: las que haya, hasta n (tomar: del lugar a quien; poner: de quien al lugar; dar:
// de uno a otro). Un solo efecto para todo lo que cambia de manos
export const mueve = (cosa: string, n: number, de: Sitio, a: Sitio): Efecto => ({ e: 'mueve', cosa, n, de: sitio(de), a: sitio(a) })
// UN RECADO: queda en la lista de «a» —lo que «de» le pidió que haga, hasta que vence— (comun/verbos.ts: dar_recado)
export const recado = (de: Persona, a: Persona, hace: Llamada, vence: Duracion): Efecto => ({ e: 'recado', de, a, hace, vence })
// una acción se puede ahora (su «pide», sus cosas, su mueble): no se pide lo que no se puede
export const se_puede = (ll: Llamada): Cond => ({ c: 'puede', ll })
// la vida de alguien: lo que hace de fondo, todo el día, cuando nada lo ocupa (una historia, la jugadora)
export type Vida = { readonly vida: Persona; readonly hace: Llamada<string> }
export const vida = (quien: Persona, hace: Llamada<string>): Vida => ({ vida: quien, hace })

// repetir un paso por cada elemento de una lista: cada vuelta toma la etiqueta de su elemento
export const por_cada = <T>(lista: readonly T[] | { readonly lista: string; readonly _de?: T }, hace: (x: T) => Llamada): PorCada<T> =>
  ({ por_cada: lista, hace: hace({ elemento: true } as unknown as T) })

// ---------------------------------------------------------------- actos de habla

// «pedido»: el acto le pide a alguien que haga un verbo. Ese alguien decide: si es Ana, la jugadora (el juego le
// ofrece hacerlo o no; no contestar en un rato también es no); si Ana va sola, o es otro, según sus respuestas
// (comun/ana.ts). Para planificar, el A* supone que acepta, con el costo de lo probable; si rechaza, el intento falla
export type DefActo = { readonly pide?: Cond; readonly deja?: readonly Efecto[]; readonly cuesta?: number; readonly pedido?: { readonly a: Persona; readonly hace: Llamada; readonly espera: Duracion } }
// decir algo es un verbo: quien lo dice (el primer parámetro), a quién, y sus efectos; su texto es su voz
export const acto = <A extends unknown[]>(nombre: string, def: (...a: A) => DefActo) => verbo<A, never>('acto', nombre, def)
export const encarga = (a: string, hace: Llamada): Efecto => ({ e: 'encarga', a, hace })
// cómo responde alguien a un pedido cuando decide solo (Ana sin jugadora, o los demás): por acto, una condición sobre
// quién lo pide (true: siempre acepta)
export const respuestas = <const R extends Record<string, (quien: Persona) => Cond | true>>(r: R) =>
  Object.fromEntries(Object.entries(r).map(([k, f]) => [k, f({ param: 0 } as never)])) as { readonly [K in keyof R]: Cond | true }

// ---------------------------------------------------------------- historias

export type Momento = 'empieza' | 'cumplido' | 'fallido' | 'sigue'
export type Encargo<S extends string = string> = { readonly quien: Persona; readonly hace: Llamada<S>; readonly tras?: readonly Escena[] }
type EstadoEncargo = Campo<'pendiente' | 'en_curso' | 'cumplido' | 'fallido'>
export type EncargosDe<E extends Record<string, Encargo<string>>> = { readonly [K in keyof E]: Encargo<E[K] extends Encargo<infer S> ? S : never> & { readonly estado: EstadoEncargo } }
export type DefHistoria<E extends Record<string, Encargo<string>>> = {
  readonly titulo: string
  readonly empieza: Cond
  readonly encarga: E
  readonly orden: readonly (Escena | readonly Escena[])[]
  readonly termina?: Cond   // (sin «termina»: una historia de fondo, siempre en curso —lo que pasa cada vez que…—)
  readonly deja?: readonly Efecto[]
  readonly punto?: string
  readonly falla?: (encargo: EncargosDe<E>) => Cond
}
export type Historia<E extends Record<string, Encargo<string>>> = Omit<DefHistoria<E>, 'falla'> & {
  readonly historia: string
  readonly en_curso: Cond
  readonly encargo: EncargosDe<E>
  readonly falla?: Cond
}
export function historia<const E extends Record<string, Encargo<string>>>(id: string, def: DefHistoria<E>): Historia<E> {
  const encargo = Object.fromEntries(Object.entries(def.encarga).map(([k, e]) => [k, { ...e, etiqueta: k, estado: new Campo(['encargo', id, k]) }]))
  return { ...def, historia: id, en_curso: { c: 'cmp', camino: ['historia', id], op: '=', valor: 'en_curso' }, encargo,
    falla: def.falla?.(encargo as never) } as never
}

// ---------------------------------------------------------------- lo que usan las escenas (.yarn)
// (tools/lenguaje/yarn.js traduce las cabeceras y los comandos de cada escena a llamadas a estas funciones, en un
// archivo que tsc revisa: así un nombre mal escrito en una escena también es un error)

export type Activacion = { readonly activa: unknown }
// un momento de un encargo de la historia, o de uno de sus pasos: momento(historia.encargo.ida, 'camino.playa', 'cumplido')
export const momento = <S extends string>(e: Encargo<S>, paso: '' | NoInfer<S>, m: Momento): Activacion => ({ activa: { encargo: e, paso, momento: m } })
// un verbo de alguien: hace('marilla', traer, 'va', 'cumplido'); o lo que hace la jugadora: hace('ana', tocar, '', 'empieza')
export const hace = <S extends string>(quien: Persona, v: Verbo<never[], S>, paso: '' | NoInfer<S>, m: Momento): Activacion => ({ activa: { quien, verbo: v.verbo, paso, momento: m } })
// alguien acepta o rechaza lo que le pidieron: responde('ana', 'rechaza', pedir), o un pedido en particular:
// responde('ana', 'rechaza', pedir, subir) —que suba—
export type Respuesta = 'acepta' | 'rechaza'
export const responde = (quien: Persona, r: Respuesta, a: Verbo<never[], string>, que?: Verbo<never[], string>): Activacion => ({ activa: { quien, responde: r, acto: a.verbo, ...(que ? { hace: que.verbo } : {}) } })
// otra escena terminó
export const tras = (e: Escena): Activacion => ({ activa: { tras: e } })
// alguien pasa por un lugar (llega a él, o lo cruza en un viaje): pasa('ana', 'camino_blanco')
export const pasa = (quien: Persona, lugar: Lugar): Activacion => ({ activa: { quien, pasa: lugar } })
// (dentro de una escena que «interrumpe»: si cortó otra —había una conversación— o no —estaban en silencio—)
export const interrumpio: Cond = { c: 'existe', camino: ['escena', 'interrumpio'] }

// LA CÁMARA DEL GUION (en Yarn, la etiqueta #cam:… de una línea): el plano que empieza con esa línea y sigue hasta el
// próximo; #cam:director le devuelve la cámara al director automático. Primero el plano; después, en cualquier orden,
// a quién mira (la primera persona; la segunda, en «dos» y «hombro»: por encima del hombro de quién), desde qué lado,
// a qué altura, desde dónde (un punto de la pieza: la puerta, la ventana, un mueble por su id —desde_armario—) y si se
// mueve. Los nombres los revisa tsc: un plano mal escrito es un error
export type Plano = 'director' | 'general' | 'entero' | 'medio' | 'primer_plano' | 'primerisimo' | 'angular' | 'detalle' | 'dos' | 'hombro' | 'camino'   // (camino: de bien lejos y fija, todo lo que le falta caminar entero en el cuadro; primerisimo: los ojos y la boca, nada más; angular: la cara con gran angular, la pieza curvada alrededor: el mareo)
export type Lado = 'frente' | 'tres_cuartos' | 'perfil' | 'espalda'
export type Altura = 'picado' | 'normal' | 'contrapicado'
export type Movimiento = 'fija' | 'sigue' | 'acerca'
export type Camara = readonly string[]
export const camara = (plano: Plano, ...mas: readonly (Persona | Lado | Altura | Movimiento | `desde_${string}`)[]): Camara => [plano, ...mas]

// LA INTENCIÓN DE CÁMARA (en Yarn, #intencion:<cuál>:<quién>[:<otra>][:suave|:fuerte]): en vez del plano, qué se quiere
// contar; el plano, y cuándo cortar a otro, lo decide el motor de la escena según lo que esté pasando —quién habla, cuánto
// dura la línea, cuántas van, si caminan, qué tienen en la mano— (tools/cuerpo/intencion.js). conversar, confidencia,
// tension, cuidar y acompanar siguen en las líneas de después, sin repetirlas, hasta otra intención o un #cam:
export type Intencion = 'situar' | 'presentar' | 'accion' | 'mostrar'   // dónde estamos · quién es · qué hace · esta cosa
  | 'conversar' | 'confidencia' | 'tension' | 'cuidar' | 'acompanar'   // entre dos: se hablan · bajito · se ponen difíciles · una se ocupa de la otra · van juntas
  | 'reaccion' | 'emocion' | 'malestar' | 'descubrir'   // una cara: lo que le hizo lo que oyó · lo que siente · se siente mal · ve algo
  | 'soledad' | 'despedida'   // se queda sola · una se va y la otra la mira
export type Fuerza = 'suave' | 'fuerte'   // (más lejos y más quieta · más cerca, y antes)
export type IntencionDeCamara = readonly string[]
export const intencion = (cual: Intencion, quien: Persona, ...mas: readonly (Persona | Fuerza)[]): IntencionDeCamara => [cual, quien, ...mas]

// EL CORTE (en Yarn, #corte o #corte:fundido): aquí termina una toma y empieza otra, como en una película. Lo que quedaba
// por caminar o por esperar no se muestra: la toma nueva parte con cada quien ya en su sitio, haciendo lo suyo.
// #parte:<quién>:<dónde>, en la misma línea: esa persona no parte en su sitio sino ahí —la puerta, la ventana, el centro de
// la pieza o un mueble por su id—, y desde ahí va adonde le toca. «fundido»: se va a negro y vuelve; pasó un rato
export type Corte = 'seco' | 'fundido'
export const corte = (c: Corte): Corte => c
export type Parte = readonly [Persona, string]
export const parte = (quien: Persona, donde: string): Parte => [quien, donde]

// EL PLANO SOSTENIDO (en Yarn, #sosten:<segundos>): dicha la línea, el cuadro se queda ese rato más, en silencio, y se ve
// a la gente seguir en lo suyo; recién después viene la línea que sigue, o el corte

// EL CUERPO MIENTRAS SE DICE UNA LÍNEA (en Yarn, la etiqueta #cuerpo:<quién>:<gesto o cara>, una o varias, también de
// quien escucha): el lenguaje corporal —indica con la mano, asiente, se inclina hacia la otra, pone cara de
// preocupación—. Dura lo que dura la línea; si quien lo hace está sentada, el gesto se hace sentada
export type GestoDeLinea = 'encogerse_de_hombros' | 'indicar' | 'ofrecer_asiento' | 'reverencia' | 'asentir' | 'negar' | 'manos_juntas' | 'inclinarse' | 'cabeza_gacha'
  // (los movimientos que se piden con una acotación: [se cruza de brazos], [pisa fuerte]; cómo se reconocen: tools/cuerpo/habla.js, CUERPO)
  | 'cruzar_los_brazos' | 'en_jarras' | 'mano_al_pecho' | 'manos_al_corazon' | 'rascarse_la_cabeza' | 'rascarse_la_nuca' | 'aplaudir' | 'pisar_fuerte'
  | 'dar_un_salto' | 'taparse_la_cara' | 'taparse_los_oidos' | 'secarse_las_lagrimas' | 'saludar_con_la_mano' | 'llamar_con_la_mano' | 'senalar_arriba' | 'levantar_un_dedo'
  | 'negar_con_el_dedo' | 'dedo_en_los_labios' | 'mano_en_la_barbilla' | 'abrir_los_brazos' | 'levantar_los_brazos' | 'apretar_los_puños' | 'temblar' | 'abrazarse'
  | 'frotarse_las_manos' | 'acomodarse_el_pelo' | 'alisarse_la_falda' | 'suplicar' | 'golpear_con_el_puño' | 'estirarse' | 'agacharse' | 'echarse_atras'
  | 'agarrarse_la_barriga' | 'dar_una_vuelta' | 'dar_la_espalda'
  | 'mano_en_la_boca' | 'mano_en_la_frente' | 'asomarse' | 'alzar_la_voz' | 'contar'
  // las maneras de hablarle a alguien, y las de escuchar (si el guion no pone ninguna, se elige por lo que dice la línea)
  | 'preguntar' | 'entusiasmarse' | 'secretear' | 'secretear_izq' | 'reirse' | 'reprender' | 'consolar' | 'quejarse' | 'mostrar' | 'mostrar_izq' | 'timidez'
  | 'atender' | 'dudar' | 'contagiarse' | 'arrimarse' | 'aguantar' | 'apenarse' | 'compadecer' | 'mirar_alla' | 'mirar_alla_izq' | 'enternecerse'
export type Cara = 'neutra' | 'feliz' | 'triste' | 'llorando' | 'molesta' | 'enojada' | 'furiosa' | 'sorprendida' | 'asustada' | 'pensativa' | 'avergonzada' | 'preocupada' | 'mareada'
  | 'sonriente' | 'seria' | 'picara' | 'emocionada' | 'aburrida' | 'desconfiada' | 'dolorida' | 'tierna' | 'decidida' | 'confundida' | 'asqueada' | 'soñadora' | 'curiosa' | 'satisfecha'
export type Cuerpo = readonly [Persona, GestoDeLinea | Cara | TropiezoDeLinea]
// (y lo que le sale mal, si el guion lo pide: tropieza la próxima vez que camine, en los segundos que siguen a esa línea)
export type TropiezoDeLinea = 'tropezar' | 'resbalar' | 'perder_el_paso'
export const cuerpo = (quien: Persona, que: GestoDeLinea | Cara | TropiezoDeLinea): Cuerpo => [quien, que]

// CÓMO SE DICE (en Yarn, entre corchetes dentro de la línea, justo donde pasa: «¿Quieres un poco? [guiño] Marilla dijo que
// podía»): una acotación. No se lee en el globo; la hacen la cara, la cabeza, el cuerpo y la voz de quien habla. Se puede
// escribir con su nombre o como salga —«dice sonriendo levemente»—: yarn.js la entiende, o avisa. en: en qué letra; cuánto:
// 'leve', 'fuerte' o segundos. Las caras, la voz y el ritmo siguen hasta otra, hasta [/] (fin) o hasta que termina la línea.
// Qué hace cada una: tools/cuerpo/habla.js; la lista para leer: docs/LENGUAJE.md, §9.3
export type Acotacion = 'pausa' | 'titubea' | 'rapido' | 'lento' | 'normal' | 'arrastra' | 'enfatiza' | 'susurra' | 'grita' | 'entre_dientes'   // el ritmo y la voz
  | 'guiño' | 'parpadea' | 'cierra_los_ojos' | 'entrecierra_los_ojos' | 'abre_los_ojos' | 'ojos_en_blanco' | 'mira_arriba' | 'mira_abajo' | 'mira_lado' | 'mira_al_otro_lado'   // los ojos
  | 'levanta_las_cejas' | 'levanta_una_ceja' | 'frunce_el_ceño' | 'cejas_de_pena'
  | 'se_muerde_el_labio' | 'aprieta_los_labios' | 'hace_un_puchero' | 'hace_una_mueca' | 'saca_la_lengua' | 'queda_con_la_boca_abierta' | 'tira_un_beso'   // la boca
  | 'suspira' | 'se_rie' | 'risita' | 'solloza' | 'bosteza' | 'tose' | 'carraspea' | 'traga_saliva' | 'resopla' | 'respira_hondo' | 'silba' | 'tararea'   // los ruidos: se toman su tiempo
  | 'asiente' | 'niega' | 'ladea_la_cabeza' | 'agacha_la_cabeza' | 'levanta_la_cabeza'
  | 'sonrie' | Exclude<Cara, 'sonriente'> | 'se_sonroja' | 'lagrimea' | 'fin'   // la cara, hasta que cambie
export type Marca = readonly [en: number, que: Acotacion | 'gesto', cuanto?: 'leve' | 'fuerte' | number | GestoDeLinea]
export const acota = (en: number, que: Acotacion, cuanto?: 'leve' | 'fuerte' | number): Marca => (cuanto === undefined ? [en, que] : [en, que, cuanto])
export const acotaGesto = (en: number, g: GestoDeLinea): Marca => [en, 'gesto', g]   // ([gesto:indicar]: el cuerpo, desde esa palabra)

// el guion de una escena: líneas (con su acto), comandos, opciones de la jugadora y variaciones (<<if>>)
export type Item =
  | { readonly q: Persona | 'narra' | 'alguien' | 'otro'; readonly t: string; readonly piensa?: true; readonly acto?: Llamada; readonly vars?: readonly Campo<Valor>[]; readonly camara?: Camara; readonly intencion?: IntencionDeCamara; readonly corte?: Corte; readonly parten?: readonly Parte[]; readonly sosten?: number; readonly cuerpo?: readonly Cuerpo[]; readonly marcas?: readonly Marca[] }   // (vars: lo que va en {0}, {1}… del texto; camara: el plano desde esa línea; intencion: qué se quiere contar con la cámara; cuerpo: el lenguaje corporal mientras se dice)
  | { readonly hace: Efecto | Llamada }
  | { readonly op: string; readonly propia?: true; readonly cuerpo: readonly Item[] }
  | { readonly si: Cond; readonly cuerpo: readonly Item[]; readonly sino: readonly Item[] }
export type DefEscena = {
  readonly resumen: string
  readonly se_activa: readonly Activacion[]
  readonly si: Cond
  readonly repetir?: 'una_vez' | 'dia' | 'siempre'
  readonly en_marcha?: true   // (se dice mientras los encargos siguen: una charla en la calesa, que no la detiene)
  readonly sin_parar?: true   // (quienes hablan siguen con lo que hacen —tomar, servir, llorar— mientras la dicen; cada línea dura lo que se tarda en decirla)
  readonly detiene?: true   // (hablar no detiene los encargos de la historia: buscar, servir, caminar siguen mientras se dice. Con esto, sí: esperan a que termine)
  readonly interrumpe?: true  // (no espera a que termine la escena que se está diciendo: la corta)
  readonly punto?: string
  readonly hablan: readonly (Persona | 'narra')[]
  readonly cuerpo: readonly Item[]
}
export const defEscena = (id: Escena, def: DefEscena) => ({ ...id, ...def })
// LAS CHARLAS (docs/lenguaje/charlas/*.yarn, las genera tools/lenguaje/yarn.js): lo que se dicen los que se encuentran
// —en el mismo cuadrante, en la misma pieza—. Como una escena, pero no la activa una historia, sino encontrarse:
// «entre», quiénes; «si», cuándo; «repetir», cada cuánto; «peso», qué tan probable entre las que se pueden. El guion,
// el de las escenas (líneas, actos, opciones de Ana, comandos que cambian el mundo —un recado, un hecho—, <<if>>)
export type Charla = { readonly charla: string }
export function charlasDe<const E extends readonly string[]>(ambito: string, ids: E) {
  return {
    charla: Object.fromEntries(ids.map(k => [k, { charla: ambito + '.' + k }])) as { readonly [K in E[number]]: Charla },
    dichas: Object.fromEntries(ids.map(k => [k, hecho(ambito, 'dichas', k)])) as { readonly [K in E[number]]: Hecho },
  }
}
export type DefCharla = {
  readonly resumen: string
  readonly entre: readonly Persona[]
  readonly si: Cond
  readonly repetir?: 'una_vez' | 'dia' | 'siempre'
  readonly peso?: number
  readonly hablan: readonly (Persona | 'narra' | 'alguien' | 'otro')[]   // (los roles hablan por quien les toque)
  readonly cuerpo: readonly Item[]
}
export const defCharla = (id: Charla, def: DefCharla) => ({ ...id, ...def })
// LOS ROLES de una charla: en vez de una persona, «alguien» (o «otro»): cualquiera de los que están ahí —o, con «de»,
// solo de esos—. Al elegir la charla, el motor pone a la persona en su lugar, en todo el guion: «alguien: ¿Qué lees?»
export const rol = (nombre: string, de?: readonly Persona[]): Persona => ({ rol: nombre, ...(de ? { de } : {}) }) as unknown as Persona
export const alguien = rol('alguien')
export const otro = rol('otro')
// CUÁNTO QUIERE alguien a alguien (de −2 a 5, como en el juego): un número; las charlas lo cambian y lo preguntan:
// quiere('marilla', 'ana').suma(1), quiere('ana', 'matthew').gte(4). Lo que hay al empezar: quiereDe, en las vidas
export const quiere = (a: Persona, b: Persona) => new Numero(['cariño', a, b])
// ENTRE DOS: lo que hay entre dos personas además del cariño —un hecho de a a b, con nombre—: Ana ofendida con la Sra.
// Lynde (entre('ana', 'lynde', 'ofendida')), y por qué (motivo(…).vale('el_pelo')); se deja, se pregunta (hoy, desde
// cuándo) y se olvida —perdonar—, como cualquier hecho. Lo prestado es un número: cuántas de una cosa le prestó a a b
// (prestado('diana', 'ana', 'libro')): sube al prestar, baja al devolver
export const entre = (a: Persona, b: Persona, que: string): Hecho => {
  const camino = ['entre', a, b, que]
  return { c: 'existe', camino, id: que, hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['entre_t', a, b, que], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
// cómo está alguien, cuando no es un número: resfriada, castigada, con el pelo teñido. Se deja, se pregunta (hoy, desde
// cuándo) y se olvida —se mejora—, como cualquier hecho: como_esta('ana', 'resfriada').deja
// LOS INDIVIDUOS: cosas con nombre propio, que se siguen de una en una —la vaca Dolly—, no cantidades. Cada uno está en
// un lugar, o con alguien (que lo lleva de la cuerda: va con ella); tiene dueño (de). Si tiene su lugar (su_lugar: el
// corral) y está en otro, se nota (vio): una vaca suelta en la huerta
export type DefIndividuo = { readonly titulo: string; readonly es: string; readonly icono?: string; readonly en: string; readonly su_lugar?: string; readonly de?: string }
export const donde = (id: string) => new Campo<string>(['donde', id])
export const dueño = (id: string) => new Campo<string>(['dueño', id])
export const individuosDe = <const I extends { readonly [id: string]: DefIndividuo }>(i: I) => ({ _individuos: i, donde: (id: keyof I & string) => donde(id), dueño: (id: keyof I & string) => dueño(id) })
// LO QUE SE SABE: noticias de lo que pasa ahora —una vaca suelta, que Ana está resfriada—. Cada una dice cuándo es
// cierta (si) y cómo se entera alguien: viendo la cosa (ver: una cosa que se nota, donde está), viendo a la persona
// (ver: una persona), o estando ahí (en: un lugar —en la escuela se sabe quién faltó—). Y corre: al terminar una
// charla, cada una le cuenta a la otra lo que sabe y la otra no. Cuando deja de ser cierta, ya no es noticia.
export type DefNoticia = { readonly titulo: string; readonly si: Cond; readonly ver?: string; readonly en?: string }
export const noticiasDe = <const N extends { readonly [id: string]: DefNoticia }>(n: N) => ({ _noticias: n, sabe: (q: Persona, id: keyof N & string) => sabe(q, id) })
export const sabe = (q: Persona, id: string): Hecho => {
  const camino = ['sabe', q, id]
  return { c: 'existe', camino, id, hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['sabe_t', q, id], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
export const como_esta = (q: Persona, que: string): Hecho => {
  const camino = ['como_esta', q, que]
  return { c: 'existe', camino, id: que, hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['como_esta_t', q, que], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
export const motivo = (a: Persona, b: Persona, que: string) => new Campo<string>(['entre_por', a, b, que])
export const ofendida_con = (a: Persona, b: Persona) => entre(a, b, 'ofendida')
export const prestado = (de: Persona, a: Persona, cosa: string) => new Numero(['prestado', de, a, cosa])
export const quiereDe = <const Q extends { readonly [par: string]: number }>(q: Q) => ({ _quiere: q })   // ({ 'ana>matthew': 4 })
// ACEPTAR: quien recibe un pedido —un recado (dar_recado) o un acto con pedido— decide si lo hace. Cada uno a su manera
// —cómo es—: una condición sobre quién lo pide y cuánto le molesta lo pedido («molesta», en el verbo: de 0 a 5), que
// puede mirar cuánto lo quiere, si le manda y qué está haciendo:
//   aceptaDe({ matthew: (de, molesta) => o(le_manda(de, 'matthew'), quiere('matthew', de).gte(molesta)) })
// Quien no tiene regla, acepta (y Ana, en un acto con pedido, la decide la jugadora). Si no acepta, quien pidió se
// entera: no_quiso('ana', 'marilla').hoy
export const aceptaDe = (r: { readonly [quien: string]: (de: Persona, molesta: number) => Cond | true }) =>
  ({ _acepta: Object.fromEntries(Object.entries(r).map(([k, f]) => [k, f({ param: 0 } as never, { param: 1 } as never)])) })
// quién manda a quién —en la casa, Marilla—: mandaDe({ 'marilla>ana': true }); se pregunta con le_manda('marilla', 'ana')
export const mandaDe = (m: { readonly [par: string]: true }) => ({ _manda: m })
export const le_manda = (de: Persona, a: Persona): Cond => ({ c: 'cmp', camino: ['manda', de, a], op: '=', valor: 1 })
// cómo es cada uno —el carácter—: rasgosDe({ ana: ['sensible'] }); se pregunta con es('ana', 'sensible'). Pesa en lo
// que hace cada vida, y en lo que le molesta un pedido (molesta_segun: perdonar le cuesta menos a quien es generoso)
export const RASGOS = ['sensible', 'generoso', 'severo', 'rencoroso', 'orgulloso', 'timido', 'imaginativo', 'leal'] as const
export type Rasgo = typeof RASGOS[number]
export const rasgosDe = (r: { readonly [quien: string]: readonly Rasgo[] }) => ({ _rasgos: r })
// LAS MANOS LIBRES de alguien: dos, menos lo que lleva en la mano (un libro, una; un balde de leche, dos). Para lo que
// necesita las dos —entrar la leña—: manos_libres('ana').gte(2); si no, primero deja lo que lleva, u otro lo hace
export const manos_libres = (quien: Persona) => new Numero(['manos_libres', quien])
export const es = (quien: Persona, r: Rasgo): Cond => ({ c: 'cmp', camino: ['rasgo', quien, r], op: '=', valor: 1 })
// lo que le gusta a cada uno: etiquetas de las cosas —o su clase, «libro»—: gustosDe({ matthew: ['flores'] }); se
// pregunta con le_gusta('matthew', 'flores'), la cosa o su parámetro. Un regalo que le gusta sube el cariño
export const gustosDe = (g: { readonly [quien: string]: readonly string[] }) => ({ _gustos: g })
export const le_gusta = (quien: Persona, cosa: string): Cond => ({ c: 'cmp', camino: ['gusta', quien, cosa], op: '=', valor: 1 })
// no hizo un recado a tiempo: se le venció (no_cumplio('ana', 'marilla').hoy)
export const no_cumplio = (quien: Persona, de: Persona): Hecho => {
  const camino = ['recado_vencio', quien, de]
  return { c: 'existe', camino, id: 'no_cumplio', hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['recado_vencio_t', quien, de], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
export const no_quiso = (quien: Persona, de: Persona): Hecho => {
  const camino = ['no_quiso', quien, de]
  return { c: 'existe', camino, id: 'no_quiso', hoy: { c: 'existe', camino, ventana: 'hoy' }, desde: (op, valor) => ({ c: 'desde', camino: ['no_quiso_t', quien, de], op, valor, min: true }), deja: { e: 'deja', camino }, olvida: { e: 'olvida', camino } }
}
// una voz: el patrón de llamada («_» vale cualquiera), el paso de la receta si es la voz de un paso, y las condiciones
// de sus variantes (true: sin condición)
export const _ = { comodin: true } as never
export const voz = <S extends string>(llamada: Llamada<S>, def: { readonly paso?: NoInfer<S>; readonly lineas: readonly { readonly t: string; readonly si: Cond | true }[] }) => ({ llamada, ...def })
export const suma = (n: Numero, cuanto: number): Efecto => n.suma(cuanto)
export const deja = (h: Hecho | Efecto): Efecto => ('deja' in h ? h.deja : h)
export const log = (texto: string): Efecto => ({ e: 'log', texto })
// (en una escena: nadie habla durante un rato; si la escena va en marcha, el mundo sigue: la calesa avanza)
export const silencio = (dura: Duracion): Efecto => ({ e: 'silencio', dura })
// (Ana le pone nombre a algo: el del libro; con 'pedir', la jugadora elige —el del libro, o uno suyo, escrito—)
export const nombrar = (cosa: Nombrable, como?: 'pedir'): Efecto => ({ e: 'nombrar', cosa, pedir: como === 'pedir' })
// (un momento del libro, para comparar lo que pasa con lo que cuenta el libro: src/datos/libro1.json, «verdad»)
export const marca = (id: string): Efecto => ({ e: 'marca', id })
