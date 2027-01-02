# El lenguaje de las historias de Avonlea

Diseño, con un ejemplo que compila. Define cómo se escribe todo lo que mueve el juego: el mundo, el estado, las
condiciones, los verbos (lo que cualquiera puede hacer, simple o compuesto), los actos de habla y su voz, las escenas
(el guion) y las historias (los grafos que las juntan).

- **La lógica** (mundo, estado, verbos, actos, historias) se escribe en **TypeScript**, solo con datos.
- **El guion** (escenas y voces) se escribe en **Yarn Spinner**.

El ejemplo completo, el viaje a White Sands (capítulos 5 y 6), está en [`docs/lenguaje/`](lenguaje/). Pasa
`tsc` sin errores. El juego todavía no lo lee.

## 0. La idea en cuatro frases

1. **El estado** es un árbol: lo que pasó, cómo están las cosas, cuánto quiere uno a otro, dónde está cada uno.
2. **Los verbos mueven el juego.** Un verbo es primitivo (lo hace el mundo) o compuesto: una receta fija, una búsqueda
   con A\* sobre el estado, o un camino con A\* sobre el mapa. Decir algo también es un verbo (un acto de habla).
3. **Las escenas son el guion.** Se activan en un momento (un verbo que empieza, llega o falla; otra escena que
   termina; la jugadora que toca algo) y con condiciones; dicen lo que se dice y dejan sus efectos.
4. **Las historias son grafos** de escenas y encargos (verbos que la historia le pide a alguien), con su entrada y su
   salida. Corren en paralelo y se tocan solo a través del estado común.

## 1. Por qué TypeScript y Yarn

| | Qué da |
|---|---|
| **TypeScript, solo datos** | Lo estricto lo hace el compilador: cada nombre declarado es un tipo, y un nombre mal escrito se marca mientras se escribe, con autocompletado (`estado.ana_en_tv.lt(` ofrece `'llegando' \| 'en_prueba' \| 'decidida' \| 'se_queda'`). Es el lenguaje del juego: no hay intérprete aparte. La IA lo escribe bien, y el compilador rechaza lo que esté mal. |
| **Yarn Spinner** | El formato de guion de juegos más usado (nodos, `personaje: línea`, opciones `->`, comandos `<<…>>`, variantes `=>`), con extensión de VS Code y lectores en JavaScript. Nuestro guion de hoy ya era casi así. |

Hay dos reglas para que todo siga siendo verificable:
1. **Los archivos `.ts` solo declaran datos:** `export const` con objetos y llamadas a los constructores de
   `comun/lenguaje.ts`, que no hacen nada en el juego, solo arman datos. Nada de `if`, `for` ni variables que cambien.
2. **En los `.yarn`, las expresiones** (condiciones, comandos) solo pueden ser nombres, llamadas, textos y números.
   El generador (§12) lo revisa.

Se descartaron:
- **Python ejecutable:** no se puede verificar, y no corre en el navegador.
- **Un DSL propio:** había que escribir su lector y su editor.
- **YAML, Lua, PDDL y ASP:** peores para el guion.

La comparación completa está en la conversación de diseño.

## 2. Las carpetas

```
docs/lenguaje/
  tsconfig.json
  comun/                     lo común a todas las historias
    lenguaje.ts              los constructores y sus tipos (el lenguaje mismo)
    mundo.ts                 personas, lugares, rutas, medios, funciones del mundo
    estado.ts                el estado común: estados, cualidades, hechos, noticias
    verbos.ts                los verbos
    actos.ts                 los actos de habla
    ana.ts                   Ana es la jugadora: cómo responde a lo que le piden cuando va sola
    voces.yarn               las voces comunes
    voces.datos.ts         (generado)
  historias/
    white_sands/             una historia: todo lo de aquí es local
      historia.ts            sus hechos, sus condiciones, sus encargos, su orden, su salida
      escenas.yarn           su guion
      voces.yarn             sus voces: el sabor propio, mientras está en curso
      index.ts               lo que ven las demás historias
      escenas.ids.ts         (generado) los nombres de sus escenas
      escenas.datos.ts     (generado) cada escena y cada voz traducida, para que tsc la revise
    llegada/                 Matthew trae a Ana de Bright River (cap. 2)
    camino_blanco/           una historia de fondo: lo que pasa cada vez que Ana pasa por la Avenida
  vidas/
    tejas_verdes.ts          lo de todos los días: las acciones, las actividades y la vida de cada uno (§6.1)
```

## 3. Lo local y lo común

**Por defecto, todo es local a su historia:** sus hechos, sus condiciones con nombre, sus escenas, sus voces y sus
encargos. Así una historia se escribe, se lee y se prueba sola, y dos historias pueden tener una escena `llegada` sin
chocar (sus nombres completos son `white_sands.llegada` y `otra.llegada`).

**Lo común** está en `comun/`: el mundo, el estado que comparten (`ana_en_tv`, la paciencia, lo que una historia deja
para otra), los verbos, los actos y las voces generales.

**Entre historias:**
- Una historia **pide** lo común para empezar (`empieza`).
- Una historia **deja** algo en lo común al terminar (`deja: estado.ana_en_tv.vale('decidida')`).
- Una historia **exporta** en su `index.ts` lo que otras pueden preguntar: si terminó, el estado de sus encargos, un
  recuerdo (`recuerdos.corrio_al_mar`). Nada más.

En TypeScript esto es simplemente el alcance de los módulos. Una historia solo importa de `comun/` y de los `index.ts`
de otras.

**Lo local tapa a lo común.** Si una historia declara `hechos`, en sus escenas `hechos.x` es el suyo. Sus voces le
ganan a las comunes mientras está en curso.

## 4. El estado

**Cada persona tiene su ficha.** El estado se guarda en dos partes: lo de cada persona y lo común. Todo lo que es
de alguien va bajo su nombre: dónde está (`ana.lugar`), qué hizo y cuándo (`ana.hizo.desayunar`), cómo está
(`ana.como_esta.resfriada`), qué sabe (`ana.sabe.…`), qué siente hacia otros (`marilla.entre.ana.ofendida`,
`ana.cariño.…`), qué lleva (`ana.cosas.libro`), sus recados y lo que dejó a medias. Lo común es lo de nadie: las
historias y sus hechos, las escenas dichas, las cosas de cada lugar, los procesos, el azar. Los caminos se siguen
escribiendo por tipo —`hizo(ana, desayunar)`, `mundo('ana').lugar`—; el motor los guarda en la ficha que les toca
(`M.ficha('ana')` la muestra entera; en la consola, `ficha ana`).

**Cada uno decide con lo que sabe.** Las vidas leen lo que su persona sabe, no la verdad del mundo: lo suyo, lo que ve
(`ve`), la hora, lo que le contaron o vio (`sabe`, `vio`), lo común, y lo que cree que hay en cada lugar
(`cree(q, 'granero').lena`: lo que vio la última vez que estuvo ahí; donde está, lo que hay; donde nunca fue, lo que había
al empezar). Marilla manda a partir leña por lo que vio en la leñera; barre si ve polvo. Las historias, en cambio, leen
la verdad: son el narrador. `node tools/mundo/saber.js` revisa cada condición de cada vida y marca lo que esa persona no
tendría cómo saber, con un arreglo propuesto (`trazas/saber.md`).

### 4.1 Las declaraciones

```ts
// comun/estado.ts
export const estado = accesoEstado({
  ana_en_tv: { titulo: 'Ana en Tejas Verdes', orden: ['llegando', 'en_prueba', 'decidida', 'se_queda'],
               otros: ['devuelta'], inicial: 'llegando' },
})
export const cualidad = accesoCualidad<Persona>()({
  paciencia: { titulo: '…', de: 'marilla', hacia: 'ana', rango: [0, 5], inicial: 3 },
})
export const hechos = hechosDe('comun', { primera_noche: 'Ana pasó su primera noche en Tejas Verdes' })

// historias/white_sands/historia.ts: sus hechos, locales
export const hechos = hechosDe('white_sands', { ws_corrio: 'Ana bajó de la calesa y corrió llorando hasta el mar' })
```

- **Estados:** con `orden` son una escala, que se compara con `lt` y `gte`; `otros` son valores fuera de la escala,
  que solo admiten `es` y `no_es`. Con `valores` en vez de `orden`, son una lista sin orden.
- **Hechos:** se declaran con una línea que dice qué significan.

### 4.2 El árbol

Todo lo que se puede preguntar o cambiar es un camino en este árbol. Los constructores lo escriben; en el JSON queda
así:

| Camino | Qué es | En el lenguaje |
|---|---|---|
| `<ámbito>.hechos.x` | el día en que pasó x | `hechos.x` |
| `<historia>.dichas.x` | el día en que se dijo la escena x | `dichas.x` |
| `estado.x` | su valor | `estado.x` |
| `cualidad.<de>.<nombre>.<hacia>` | un número | `cualidad('marilla', 'paciencia', 'ana')` |
| `mundo.<quien>.lugar`, `.en`, `.sigue`, `.ropa` | dónde está, en qué va, a quién sigue, cómo anda | `mundo('ana').en` |
| `mundo.<medio>.lugar`, `.listo` | dónde está el medio; si está enganchado | `medio('calesa').listo` |
| `sabe.<quien>.<noticia>` | quién sabe qué | `informar(…)` lo deja |
| `tiempo.hora`, `tiempo.dia` | el reloj | `tiempo.hora.entre(14, 19)` |
| `historia.<id>` | `en_curso`, `terminada`… | `white_sands.en_curso` |
| `encargo.<historia>.<etiqueta>` | `pendiente`, `en_curso`, `cumplido`, `fallido` | `white_sands.encargo.ida.estado` |
| `intentos` | dentro de una búsqueda, cuántas veces se intentó | `intentos.gte(1)` |

## 5. Condiciones

Son datos, construidos con:

| Forma | Ejemplo |
|---|---|
| que pasó; que pasó hoy; hace cuánto | `hechos.ws_corrio`, `hechos.ws_corrio.hoy`, `hechos.a_prueba.desde('>=', '1d')` |
| un valor | `mundo('ana').lugar.es('cocina')`, `.no_es(…)` |
| en una escala, o un número | `estado.ana_en_tv.lt('decidida')`, `cualidad(…).gte(1)` |
| la hora | `tiempo.hora.entre(14, 19)` |
| y, o, no | `y(a, b)`, `o(a, b)`, `no(a)` |
| el mundo (la salida a código, declarada) | `ve('srapye', 'ana')`, `oye('ana', 'marilla')` |

Una **condición con nombre** es una constante: `export const a_prueba = estado.ana_en_tv.lt('decidida')`.

## 6. Verbos

Cada verbo se declara con su constructor, un nombre y una definición. Los parámetros de la definición son su firma, y
sus tipos (`Persona`, `Lugar`, `Medio`, `Ruta`, `Cond`) se revisan en cada llamada. El primer parámetro es siempre
quien lo hace. Al construir, la definición se llama una vez con los nombres de los parámetros y se guarda como datos.

| Constructor | Qué es | Ejemplo |
|---|---|---|
| `primitivo` | lo hace el mundo: `pide`, `deja`, `dura`, `cuesta` | `subir`, `bajar`, `enganchar` |
| `receta` | una secuencia fija de `pasos` con etiqueta; `mantiene` y `cumplido` | `traer`, `llevar_a` |
| `por_cada_uno` | una receta que es un solo «por cada»: sus pasos se nombran por sus elementos | `viajar`: un paso por parada |
| `busca` | una condición `objetivo`: el A\* elige entre los verbos `con`, con `intentos` | `conseguir_que` |
| `mapa` | un destino: el A\* del mapa elige el camino | `ir_a`, `correr_a` |

```ts
export const llevar_a = receta('llevar_a', (quien: Persona, otro: Persona, a: Lugar, m: Medio, por: Ruta) => ({
  pasos: {
    engancha: enganchar(quien, m),
    cerca: conseguir_que(quien, otro, mundo(otro).lugar.es(medio(m).lugar)),
    sube: conseguir_que(quien, otro, mundo(otro).en.es(m)),
    arriba: subir(quien, m),
    camino: viajar(quien, m, por, a),
    baja: [bajar(otro), bajar(quien)],
  },
  mantiene: { si: mundo(otro).en.es(m), desde: 'arriba', si_se_rompe: 'cerca' },
  cumplido: mundo(otro).lugar.es(a),
}))
```

- **Lo que necesita son dos decisiones del otro**, una después de la otra, cada una con su búsqueda. Marilla no
  puede subir a Ana a la calesa. Primero consigue que Ana venga donde está la calesa (`cerca`): **va a buscarla**
  (`ir_a_buscar`: va donde está Ana, le pide que venga con ella —«Ir con Marilla»—, y vuelven juntas, Ana detrás), o
  si no obedece, la trae de la mano (`traer`). Después, que suba (`sube`). Las dos las decide Ana (§7.1).
  (También existe `seguir`, para ir juntos a pie; la calesa no lo usa, porque al jugar es más claro «Subir a la
  calesa» que «Ir con Marilla».)
- **`mantiene`**: una condición que tiene que seguir siendo cierta desde un paso. Si el mundo la rompe (Ana se baja
  de la calesa y sale corriendo), el verbo **se repara**: vuelve al paso que la consigue (`cerca`: que vuelva, y
  después que suba) y, cuando se cumple, sigue desde donde iba.
- **Los caminos de los pasos** van con puntos: `'camino'`, `'camino.playa'` (la parada `playa` del paso `camino`).
  Son un tipo: un paso que no existe es un error.
- **Los momentos de un verbo**, de cualquier nivel, son `empieza`, `cumplido`, `fallido` y `sigue` (sigue después de una
  reparación). Son a los que se engancha una escena.

### 6.1 Las vidas: lo de todos los días

Lo que los personajes hacen cuando nada los ocupa también se escribe con verbos (`vidas/`). No hay rutinas aparte:
una vida es una receta, y una actividad («ir a clases»: ir, quedarse, volver) también.

- **Las acciones** son primitivos que, además, dicen de sí lo que el dibujo necesita: `donde` (si no está ahí, primero
  va), `junto_a`, `postura` y `usa`. Solo `donde` cambia lo que pasa; lo demás es para el dibujo.
  ```ts
  export const coser = primitivo('coser', (_q: Persona) => ({ donde: 'cocina', junto_a: 'ventana', postura: 'sentada', usa: ['aguja', 'tela'], dura: '45m' }))
  ```
- **`elegir(...)`**: una de varias opciones, cada una con `hace`, `si`, `prioridad` y `peso`. Se elige la de más
  prioridad que se pueda (su `si`, y lo que pide su verbo); entre las de igual prioridad, al azar, por peso. Así no
  todos los días son iguales. El azar tiene semilla: la misma partida da lo mismo, y se guarda con ella.
- **Interrupciones**: mientras hace una opción, si otra de **más prioridad** se vuelve posible (la hora de comer, llegó
  Diana), deja lo que hacía y vuelve a elegir. Dejar algo a medias no es grave: la receta deja su `si_se_deja` (si
  tiene: «faltó a clases») y se sigue con otra cosa.
- **`repetir(paso, mientras?)`**: un paso una y otra vez. Una vida es `repetir(elegir(...))`.
- **`quedarse(quien, hasta)`**: estar donde está hasta que se cumpla `hasta`; si se va antes, no se cumplió.
- **`mantiene` con `si_se_rompe: 'dejar'`**: si se rompe, la receta se deja, sin repararla.
- **`hizo(quien, verbo)`**: lo que alguien hizo (lo anota el motor): `hizo('ana', desayunar).hoy`,
  `hizo('marilla', lavar_platos).desde('<', '1h')`.
- **`tiempo.semana`**: el día de la semana (el día 7 es domingo, como en el juego). `tiempo.hora.entre(21, 6)` cruza la
  medianoche, y `tiempo.hora.desde(15.5)` es desde las tres y media.
- **`tiempo.mes`** y **`tiempo.estacion`**: el calendario. El día 1 es el 1 de junio (cuando Ana llega a Tejas Verdes),
  con los meses de verdad; el año da la vuelta a los 365 días. Las estaciones, las de la isla: verano de junio a agosto,
  otoño de septiembre a noviembre, invierno de diciembre a febrero (desde el día 184), primavera de marzo a mayo.
  Con eso se escribe lo de cada estación, como en los juegos de granja: en Tejas Verdes, las flores y las lechugas
  crecen sólo en primavera y verano, la helada quema la huerta en invierno, Marilla no riega ni Matthew trabaja el
  campo helado, y la vaca no se escapa (está en el establo); Ana y Diana patinan en el estanque de los Barry y andan
  en trineo por la cuesta (`tiempo.estacion.es('invierno')`), y los sábados de verano hacen un picnic en el Sendero.
  Lo de a dos en un lugar (el picnic): la que llega primero espera a la otra, hasta diez minutos.
- **Las cosas existen, en un lugar o con alguien** (`cosasDe`): se declaran sus tipos (`pan`, `lena`, `leche`, `huevos`,
  `libro`…) y dónde hay al empezar: `{ cocina: { pan: 3 }, granero: { lena: 10 }, ana: { libro: 1 } }`. Un lugar y una
  persona son lo mismo para esto: un sitio donde hay cosas. `en('granero').lena` es la leña del granero, `con(q).leche`
  la leche que lleva quien hace la acción. Son números que nunca bajan de cero; las acciones los piden (`pide`), los
  cambian al empezar (`empieza`) y al terminar (`deja`), y dicen qué queda si las cortan (`si_se_deja`). Es el mismo
  inventario del mundo (`E.cosas`) y del planificador del juego: lo que Ana tiene en el juego es lo que tiene aquí.
  ```ts
  export const cosas = cosasDe({ pan: { titulo: 'hogazas de pan' }, lena: { titulo: 'leños' }, /* … */ },
    { cocina: { pan: 3, lena: 4 }, granero: { lena: 10 }, ana: { libro: 1 } })
  const { en, con } = cosas
  export const cocinar = primitivo('cocinar', (_q: Persona) => ({ donde: 'cocina', junto_a: 'estufa', dura: '35m',
    pide: en('cocina').lena.gt(0), empieza: [en('cocina').lena.suma(-1)],
    deja: [si(en('cocina').huevos.gt(1), en('cocina').huevos.suma(-2))] }))
  ```
- **`si(cond, ...efectos)`**: un efecto que pasa solo si se cumple (gasta huevos si hay; si no, cocina otra cosa).
- **Llevar cosas**: `tomar(q, cosa, n)` saca de donde está y se lo lleva (las que haya, hasta n); `poner(q, cosa, n)`
  deja lo que lleva donde está. `llevar(q, cosa, n, de, a)` es la receta de las dos con los viajes: Matthew entra
  leña del granero a la cocina, Ana trae los huevos del gallinero, Matthew deja la leche en la cocina después de
  ordeñar.
- **Los muebles tienen lugar y capacidad** (`mueblesDe`): `{ cocina: { estufa: 1, mesa: 4, ventana: 2 } }`. Una acción
  `junto_a: 'estufa'` no se puede (ni se elige) si la estufa está llena: dos no cocinan juntas, y a la mesa caben
  cuatro.
- **`usa` exige lo que es una cosa**: si `usa: ['libro']` y el libro es una cosa declarada, hay que tenerlo (consigo o
  donde se hace). Lo que no se declara (la olla, las agujas) es de la escena: se dibuja, no se cuenta.
- **Lo que pasa solo** (`procesos`): a una hora, cada día, sin que nadie lo haga: las gallinas ponen a las 6
  (`si(en('gallinero').huevos.lt(12), en('gallinero').huevos.suma(6))`), la ropa sucia del día se junta a las 21.
- **La revisión** (`node tools/mundo/verificar_vidas.js`, también al empezar `dia.js`): cada `junto_a` existe en los
  muebles de su lugar (también en los lugares que se le pasan: `dormir(q, 'pieza')` necesita una cama en la pieza);
  toda cosa nombrada está declarada; lo que se gasta, algo lo hace (si no, se acaba para siempre); y lo que se hace,
  algo lo gasta (si no, se junta sin fin). Lo que el compilador de tipos no puede ver.
- **Lo de la casa, una vez, sale de las cosas**: si Ana ya trajo los huevos, en el gallinero no quedan, y Marilla no va.
- **Los recados** (`dar_recado(quien, a, hace, vence)`, `hacer_recado(quien)`): alguien le pide a otro que haga algo,
  cuando pueda, hasta una hora. No espera la respuesta (eso es `pedir`, el acto de las historias, que se queda
  esperando a que Ana conteste): el recado queda en la lista del otro. Se lo dice en persona (tienen que verse), y no se
  pide lo que no se puede hacer ahora (entrar leña, si el granero está vacío). El otro lo hace cuando su día se lo
  permite: `{ hace: hacer_recado(q), prioridad: 1, peso: 4 }` es una opción más de su vida, el primero de sus recados
  que se pueda. Está hecho cuando hace ese verbo, por lo que sea: su vida, la jugadora, o porque se le ocurrió
  sola. Si vence, o ya no hace falta (alguien trajo los huevos), se borra, sin más. `tiene_recado('ana',
  recoger_huevos)` dice si lo tiene pendiente (Marilla espera, en vez de ir ella), y `hizo_recado('ana', 'marilla').hoy`,
  si lo hizo. En el tablero, si la jugadora maneja a Ana, ve sus recados y los hace si quiere: son las misiones más
  chicas, las que no obligan a nada.
  ```ts
  { hace: dar_recado(q, 'ana', recoger_huevos('ana'), '12h'), si: y(en('gallinero').huevos.gt(0), no(hizo(q, dar_recado).desde('<', '2h'))), prioridad: 4 },
  ```
- **Juntos: `acompañar(quien, otra, hasta, mientras)`**: ir con otra, adonde vaya (la sigue: el mundo la lleva con
  ella), mientras ella siga en lo suyo (`mientras: esta_haciendo('diana', ir_a_clases_por)`), hasta que se cumpla
  `hasta` (llegaron a la escuela: se cumplió). Termina también si se separan o quien acompaña se suelta; y, como
  cualquier cosa, si le aparece algo más importante (la cena): entonces se suelta. Al soltarse, se detiene: el viaje era
  de la otra. Es una receta —seguir, esperar, dejar de seguir—, no una operación del motor. `esta_haciendo(quien, verbo)`
  dice si alguien está en eso ahora (o en algo que lo tiene adentro).
- **Quedar de encontrarse** (en las vidas: `encontrarse_en(q, otra, lugar, hasta)`): cada una va al lugar y espera a la
  otra hasta una hora; se cumple si se ven. Así van Ana y Diana a la escuela, como en el libro: se juntan en el Sendero
  de los Abedules, Diana espera a que Ana vaya con ella, y siguen juntas. Si una no llega, la otra va sola; si Diana
  cambia de planes en el camino, Ana la suelta y sigue sola.
- **Las charlas** (`docs/lenguaje/charlas/<lugar>.yarn`, compiladas y revisadas por TypeScript como las escenas):
  lo que se dicen los que se encuentran, en el mismo cuadrante o en la misma pieza.
  - Cada charla declara entre quiénes es (`entre: marilla ana`), cuándo (`si`), cada cuánto (`repetir`) y qué tan
    probable es entre las que se pueden en ese momento (`peso`).
  - El guion es el de las escenas: líneas, opciones de Ana (`-> …`, `#propia`), `<<if>>` y comandos que cambian el
    mundo. Marilla pide los huevos diciéndolo (`<<dar_recado(…)>>`), y Ana y Diana quedan para mañana
    (`<<deja(hechos.quedamos_en_el_sendero)>>`): el encuentro de la mañana depende de haberlo quedado.
  - **Cuándo se conversa:** mientras se hace algo de conversar (`de_conversar`: comer, coser, jugar, fumar en el porche),
    si hay otro y algo que decirse; o a propósito, con la acción `charlar(quien, con?)` (ir a contarle a Matthew:
    `ir_a_hablar_con`; o la jugadora: «💬 hablar con…»). A quien está en algo callado (`callado`: dormir, rezar, estudiar)
    no se le habla. Pueden ir varias a la vez, cada una con los suyos; los que escuchan no empiezan otra cosa hasta que
    termina; quien va de paso no charla; si se separan, se corta.
  - Si habla Ana y la maneja la jugadora, ella elige lo que dice; si no, casi siempre lo suyo (`#propia`, tres veces más
    probable) y a veces otra cosa.
  - **Roles:** en vez de una persona, `alguien` u `otro` (`entre: alguien(marilla,matthew) ana`): cualquiera de los que
    están ahí, o solo de esos. El motor pone a la persona en su lugar en todo el guion (`alguien: ¿Qué lees?`,
    `quiere(alguien, 'ana')`). Una charla sirve para muchos pares.
  - **Cariño:** `quiere('marilla', 'ana')` es un número de −2 a 5, como en el juego (es el mismo del planificador). Lo
    que dice Ana lo cambia (`<<quiere('matthew', 'ana').suma(1)>>`) y abre o cierra charlas (`<<if quiere(…).gte(3)>>`).
    Lo que hay al empezar: `quiereDe`, en las vidas.
  - **Lo que usa cada uno:** una cosa puede ser de una clase (`la_dama_de_shalott: { titulo: '«La dama de Shalott»', es:
    'libro' }`). Una acción que usa «un libro» (`usa: ['libro']`) usa uno de los suyos: el que venía usando, si lo tiene
    a mano; si no, otro. `usando('ana', 'libro')` dice cuál, y una línea lo nombra entre llaves:
    `ana: {usando('ana', 'libro')}.` → «Ben-Hur». Lo que va entre llaves es cualquier valor del mundo, revisado como
    cualquier expresión; se dice con su nombre (una cosa, su título; una persona o un lugar, el suyo).
  - **Memoria:** una opción deja un hecho (`<<deja(hechos.la_gallina_pinta)>>`), y otra charla, días después, se acuerda
    (`si: hechos.la_gallina_pinta.desde('>=', '1d')`).
  - Las charlas de un lugar corren con sus vidas (`vidas: 'tejas_verdes'`). `node tools/mundo/dia.js` cuenta cuántas
    hubo, cuáles nunca salen y quiénes no se hablan (`--charlas`: cada una, con lo que se dijeron).
- **Misiones sutiles: lo que pasa solo, que alguien ve, y lo que cada uno hace con eso.** La primera, la vaca que se
  escapa (`vidas/tejas_verdes.ts`, `charlas/tejas_verdes.yarn`), está hecha solo con lo que ya hay:
  - **Lo que pasa solo puede depender del mundo y del azar** (`procesos`: `si`, `probabilidad`; `se_nota`: es un suceso,
    queda en el registro). Por ejemplo: cada noche se suelta una tabla de la cerca; con tres, de madrugada, una vaca
    puede salirse a la huerta (seis de cada diez veces); a las cuatro se come las lechugas; al atardecer vuelve sola.
  - **Las cosas que se notan** (`se_nota`: la vaca suelta): quien está donde están, las ve (`vio('ana', 'vaca_suelta').hoy`).
    Otro puede saberlo porque se lo dicen (`<<deja(vio('matthew', 'vaca_suelta'))>>`).
  - **Cada uno hace con eso lo que es suyo.** Ana, si la ve, va a avisarle a Matthew o la trae ella; Marilla va a
    decírselo; Matthew, si lo sabe, la trae, y después arregla la cerca. Nadie obliga a nadie: si nadie hace nada, la
    vaca se come las lechugas y vuelve sola.
  - **Deja huella:** Matthew le agradece a Ana, o Marilla le reprocha que la vio y no avisó; el cariño cambia.
  - Si la jugadora maneja a Ana, ve la vaca en la huerta y puede arrearla o no.
- **Nada del mundo está escrito en el código: todo se declara.**
  - **El tablero y el plano** de una casa (`tableros`, `planos` en `comun/mundo.ts`). Del tablero: su esquina en el mapa
    del juego, cuántos cuadrantes y qué zonas. Del plano: sus piezas en cada piso, sus puertas y por dónde se sale.
    `tools/mundo/exportar.js` lo mide sobre el mapa del juego, y de ahí saca también lo que hay en el tablero: los
    edificios (no se pasa por debajo), los cercos (la zona de un cerco es lo que cubre) y los caminos.
  - **Un mueble de afuera con su cuadrante:** `{ caben: 3, en: [0, 1] }`, contando desde el cuadrante principal de su zona.
  - **Dónde empieza cada uno** (`inicioDe`, en las vidas), **cómo se ve** (`aspecto`: su color) y **el ícono de cada
    acción** (`icono`). Los animales son cosas con ícono (`gallinas`, en el gallinero), y se dibujan donde están.
  - **El núcleo es chico.** Los primitivos usan 7 operaciones generales (durar, estar en un lugar, cambiar el estado,
    pedir, usar una cosa, ir, decir) y 3 con nombre (`opera`): `esperar` (con `quieto`: sin irse —quedarse—),
    `hacer_recado` (hacer lo que está en una lista del estado) y `charlar` (un guion entre varios). Lo demás se escribe
    encima: tomar y poner son el efecto `mueve(cosa, n, de, a)` —una cosa de un sitio a otro: las que haya—; dar un
    recado es el efecto `recado(…)`, con `se_puede(acción)` para no pedir lo que no se puede; acompañar es una receta.
    Un sitio puede ser donde está alguien ahora (`hay(mundo(q).lugar, 'huevos')`): se mira al usarlo.
    Un primitivo que dura puede pedir algo **mientras** dura (`mientras: …`): si deja de cumplirse, se corta (y
    guarda lo que faltaba, como cualquier corte).
- **Lo que se ve, para animarlo** (`se_ve` como `Vista`: las acciones atómicas que duran —ordeñar, comer, cocinar,
  tomar, poner, leer, jugar…—; esperar, quedarse y charlar, que no tienen duración fija, todavía en texto): una acción atómica dice dónde, qué hay
  alrededor y tres cuadros —al empezar, mientras, al terminar— con postura, hacia dónde mira, qué tiene en la mano y el
  gesto; lo que un cuadro no dice lo hereda. Un cuadro puede decir también la `cara` (preocupada, triste, mareada) y
  lo que `queda` sobre el mueble al terminar (`queda: ['{cosa}']`: la botella en la mesa, desde ahí en adelante). Los gestos se definen una vez (`gestosDe`: qué se mueve y cuánto dura una
  vuelta; `una_vez` si no se repite; `al_hablar: 'para'` si se deja mientras se dice algo —beber: la taza abajo, que no
  tape la cara—) y los nombran los verbos. Las cosas `en_la_mano` (los baldes de leche) se ven en la mano al caminar. El mundo
  guarda los cuadros con su hora (`cuadro`), y los relatos los cuentan al segundo: se valida solo con la traza.
- **Dónde se guarda cada cosa: `guarda`.** En cada lugar, junto a qué mueble va (`huevos: { guarda: { cocina:
  'alacena' } }`; la leña, en la leñera de la cocina o en la pila del granero; los libros, en el estante). Quien la pone
  ahí (`poner`, y `guardar`, que la usa) va junto a ese mueble y lo mira: en `se_ve`, `{guarda}` es ese mueble.
  `verificar_vidas.js` revisa que el mueble exista en ese lugar.
- **Las manos: dos.** Lo `en_la_mano` ocupa una (un libro, la canasta de huevos) o `manos: 2` (una brazada de leña,
  los baldes); varias de la misma cosa van juntas. Si una acción le pone algo en las manos a alguien —`tomar`, o lo
  que otra le pasa: `prestar`— y no le cabe con lo que ya lleva, no se puede: primero deja algo. Por eso lo de cada
  uno se guarda en su lugar (los libros de Ana, en su pieza; la Biblia y el periódico, en la cocina, donde se leen) y
  se saca para algo: `ir_por` y `guardar`. Una cosa con dueño (`de: 'marilla'`) solo la usa su dueño.
- **Cómo es cada uno** (`rasgosDe`, en las vidas; se pregunta con `es('marilla', 'severo')`): el carácter —sensible,
  generoso, severo, rencoroso, orgulloso, tímido, imaginativo, leal—. Pesa en lo que elige cada vida (Marilla, severa,
  reta a Ana si no hizo el recado —`no_cumplio`—; Ana, sensible, pide perdón enseguida) y en lo que le molesta un pedido
  (`molesta_segun`, en el verbo: perdonar le cuesta menos a quien es generoso, y mucho más a quien es rencoroso).
- **Cómo está alguien** (`como_esta('ana', 'resfriada')`), cuando no es un número: resfriada, castigada, con el pelo
  teñido. Es un hecho: se deja, se pregunta (`hoy`, `desde`) y se olvida. En Tejas Verdes, a veces una de las niñas
  amanece resfriada (un proceso): guarda cama, no va a la escuela, Marilla le lleva té y Diana la visita; se mejora a
  los dos días, o al otro si la cuidaron.
- **Qué lleva puesto** (`traje('ana').es('llegada')`): los trajes de cada uno se declaran en `comun/estado.ts` (`trajes`:
  los que tiene, y con cuál empieza el día 1). `cambiarse('ana', 'siempre')` es una receta: va a su pieza, `ponerse` (toma
  el vestido de la cama y se lo mide por delante) y `lucir` (ya puesto, da una vuelta); nunca se la ve desvestida. Ana
  llega con el café y, a la mañana siguiente, se pone el lila. El dibujo de cada traje, en `tools/cuerpo/avatares.js`.
- **Individuos** (`individuosDe`, en las vidas): cosas con nombre propio, que se siguen de una en una —la vaca
  Dolly—, no cantidades. Cada uno está en un lugar o con alguien (`donde`), y es de alguien (`dueño`). `guiar` le pone
  la cuerda (va con quien la lleva), `soltar_la_cuerda` la deja donde está, `llevar_de_la_cuerda` hace las dos cosas
  con el viaje en medio, y `vender` la pasa a otro. Si tiene su lugar (`su_lugar`: el corral) y está en otro, se nota.
  Cada cambio queda anotado (⇄ Dolly: en la huerta → con Matthew).
- **Lo que se sabe** (`noticiasDe`, en las vidas; `sabe('matthew', 'vaca_suelta')`): noticias de lo que pasa ahora.
  Cada una dice cuándo es cierta (`si`) y cómo se entera alguien: viéndola (`ver`: una cosa que se nota, o una
  persona) o estando donde se sabe (`en`: en la escuela se nota quién faltó). Al terminar una charla, cada una le
  cuenta a la otra lo que sabe (📰 Matthew se entera por Ana). Cuando deja de ser cierta, ya no es noticia. Matthew va
  por la vaca cuando lo sabe —la vio, o se lo dijeron—; Diana visita a Ana enferma cuando lo sabe.
- **Lo que le gusta a cada uno** (`gustosDe`, en las vidas; `le_gusta('matthew', 'flores')`): etiquetas de las cosas
  (`etiquetas`, o su clase: `es: 'libro'`). `regalar` pasa la cosa a la otra —que la recibe, de a dos— y, si le gusta,
  sube el cariño; si no, quien regaló se da cuenta (`entre(quien, a, 'no_le_gusto_el_regalo')`). En Tejas Verdes, Ana
  junta flores en la huerta: a Matthew le gustan; a Marilla, no —una vez, y Ana no se las vuelve a dar—.
- **Aceptar un pedido**: quien recibe un pedido —un recado (`dar_recado`) o un acto con pedido— decide si lo hace,
  cada uno a su manera (`aceptaDe`, en las vidas): una condición sobre quién lo pide y cuánto le molesta lo pedido
  (`molesta`, en el verbo, de 0 a 5), que puede mirar cuánto lo quiere (`quiere`), si le manda (`mandaDe`,
  `le_manda`) y qué está haciendo (`esta_haciendo`). En Tejas Verdes, Ana le hace caso a Marilla salvo cuando está
  metida en un libro. Quien no tiene regla, acepta. Lo de Ana lo decide la jugadora cuando la maneja: un acto con
  pedido, o un recado (se le ofrece con la `opcion` del verbo —«Ir por los huevos»— y `opcion_no`; si la suelta sin
  responder, decide la regla de Ana; lo que ya aceptó conversando no se le vuelve a preguntar). Si no
  acepta, quien pidió se entera (`no_quiso('ana', 'marilla').hoy`) y puede hacer otra cosa: Marilla barre ella.
- **De a dos** (`juntos: otra`, en el primitivo: jugar con otra): quien empieza la invita y la otra decide, como un
  pedido (su regla, `aceptaDe`; Ana, la jugadora: «Jugar con Diana» / «Todavía no»). Si acepta, deja lo suyo un
  rato y lo hace también, con ella («🤝 Diana se suma»); si ya lo estaba haciendo con ella, se suma sin preguntar.
  Dura mientras se vean y las dos sigan: si una deja, la otra también; si una termina, terminan juntas. La otra
  puede hacer su mitad, otro verbo (`la_otra: 'recibir'`: quien devuelve un libro lo entrega, la otra lo recibe, y se
  queda hasta que le pasa a las manos). Quien duerme o está en clase no se suma; a algo largo —jugar—, tampoco quien
  reza o estudia (a recibir un libro, sí); y a quien dijo que no, no se le vuelve a pedir en media hora.
  Ir adonde está alguien (`ir_a(q, mundo(otra).lugar)`) termina al encontrarla, aunque ella se haya movido.
- **Entre dos**: lo que hay entre dos personas además del cariño. Un hecho de una a otra, con nombre:
  `entre('ana', 'lynde', 'ofendida')` —o `ofendida_con('ana', 'lynde')`—, y por qué (`motivo(…)`); se deja, se
  pregunta (hoy, desde cuándo) y se olvida como cualquier hecho («⚖ Ana: ofendida con la Sra. Lynde»). El acto
  `ofender` lo deja; `perdonar` lo borra; `pedir_perdon` se lo pide a la ofendida, que decide (le cuesta: molesta 2).
  Y lo prestado, un número: `prestado('diana', 'ana', 'cuentos')`, que sube con `prestar` y baja con `devolver` (la
  cosa va y vuelve; de a dos: la otra la recibe). Para restar un parámetro, `resta(n)`. En Tejas Verdes, Diana le
  presta a Ana su libro de cuentos cuando la ve (no más de una vez cada tres días), y Ana se lo devuelve la próxima
  vez que se ven, pasados dos días.
- **Retomar lo interrumpido**: lo que se corta a medias guarda lo que le faltaba. La próxima vez que esa persona lo
  hace ese día, le falta solo eso («↩ Matthew retoma partir_lena (le faltan 25 min)»), y al elegir, prefiere retomarlo.
- **`vida(quien, receta)`**: la vida de cada uno. El motor la corre de fondo si el escenario dice
  `vidas: 'tejas_verdes'`. Mientras otra cosa ocupa a esa persona (un encargo de una historia, lo que la jugadora le
  pide, o que la jugadora la maneje: `M.controlar('ana')`), su vida se suspende. Cuando la sueltan, vuelve a elegir.

```ts
export const dia_de_ana = receta('dia_de_ana', (q: Persona) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza'), si: de_noche(6.5, 21), prioridad: 9 },
      { hace: ir_a_clases(q, 'tejas_verdes'), si: y(dia_de_clases, tiempo.hora.entre(7.75, 8.25), no(hizo(q, ir_a_clases).hoy)), prioridad: 7 },
      { hace: jugar_con(q, 'diana'), si: y(ve(q, 'diana'), no(hizo(q, jugar_con).desde('<', '2h'))), prioridad: 5 },
      { hace: leer(q, 'pieza'), si: o(tarde, atardecer, manana), prioridad: 1, peso: 3 },
      { hace: descansar(q), prioridad: 0 },   // (siempre se puede: nadie se queda sin nada que hacer)
    )),
  },
}))
```

Se prueba con `tools/mundo/dia.js`, que vive unos días seguidos en el mundo, saca el diario de cada uno y revisa las
reglas de lo natural. Se ve en el tablero, `trazas/tablero.html` (`node tools/mundo/tablero.js`). Ver
`tools/mundo/LEEME.md`.

## 7. Actos de habla

Decir algo es un verbo, `acto`: quien lo dice, a quién y sus efectos. Precondición común: que el otro oiga. Su texto es
su voz (§8), o la línea de la escena que lo lleva (`#ofender:ana`). Una línea sin acto es `comentar`: solo voz.

```ts
export const pedir = acto('pedir', (quien: Persona, a: Persona, v: Llamada) => ({ pide: oye(a, quien), pedido: { a, hace: v, espera: '1m' }, cuesta: 1 }))
export const ofender = acto('ofender', (quien: Persona, a: Persona) => ({ deja: [cualidad(a, 'afecto', quien).suma(-1)] }))
```

### 7.1 Los pedidos: Ana es la jugadora

Un acto con **`pedido`** (`pedir`, `ordenar`) le pide a alguien que haga un verbo, y ese alguien decide.

- **Se pide estando juntos.** `pedir` y `ordenar` piden que el otro oiga (en el mismo lugar): para que alguien que está
  lejos venga, primero hay que ir a buscarlo, no gritarle desde la calesa.
- **Si es Ana, decide la jugadora.** El juego le ofrece hacerlo (el texto `opcion` del verbo: `subir` se ofrece
  como «Subir a la calesa», `ir_a` como «Ir a …») o no (`opcion_no`: «Todavía no»). No contestar dentro de `espera`
  también es no. Si en vez de contestar camina hacia la calesa, también cuenta: lo que importa es la condición.
- **Si Ana va sola, o es otro personaje,** responde según `comun/ana.ts`: por acto, una condición sobre quién lo pide.
  ```ts
  export const ana_sola = respuestas({
    pedir: quien => cualidad('ana', 'afecto', quien).gte(2),   // a quien quiere, le hace caso
    ordenar: () => true,                                        // una orden, sola, la cumple
  })
  ```
- **Para planificar, el A\* supone que el pedido funciona**, con el costo de lo probable: `pedir` es barato,
  `ordenar` cuesta más e ir a buscarla, más todavía. En la ejecución espera la respuesta:
  - si acepta, sigue el plan;
  - si rechaza, el intento falla y vuelve a planificar: más firme (`ordenar`, solo después de un intento) o ir a
    buscarla (`traer`, de la mano; ella puede soltarse);
  - al agotar los `intentos`, la búsqueda falla, y eso es un momento de la historia.
- **La respuesta es un momento:** `ana acepta pedir`, `ana rechaza ordenar` (§9.2). A ellos se engancha lo que pasa
  cuando Ana se niega: la paciencia de Marilla, una escena.
## 8. Voces (`voces.yarn`)

Lo que se dice al hacer un verbo o un acto. Un nodo por patrón de llamada (`voz:`, donde `_` vale cualquiera; `paso:`
para la voz de un paso de una receta). Sus líneas son un **grupo de variantes de Yarn** (`=>`), cada una con su
condición:

```
title: voz_pedir_subir
voz: pedir('marilla', 'ana', subir('ana', 'calesa'))
---
=> Sube, Ana. No tenemos todo el día.
=> Vamos, sube. Y sacúdete esa arena. <<if hechos.ws_corrio.hoy>>
===
```

- **Cuál se dice:** gana la variante más específica que se cumpla; entre iguales, una al azar.
- **Qué patrón gana:** uno más específico le gana a uno general.
- **Voces de historia:** le ganan a las comunes mientras su historia está en curso.
- **Quién habla:** el que hace el verbo. Lo que va entre paréntesis es narración.

## 9. Escenas (`escenas.yarn`)

```
title: ws_t2
resumen: Marilla le pide «los hechos»: Bolingbroke, Walter y Bertha Shirley.
se_activa: tras ws_t1 | ida.camino.hondonada_lynde cumplido
si: marilla_con_paciencia
---
marilla: (Marilla mira el camino, no a Ana.) Ya que tienes tantas ganas de hablar, cuéntame lo que sepas de ti.
marilla: Hay que ver la de cosas que caben en esa cabeza. #piensa
===
```

### 9.1 La cabecera

| Campo | Qué | Si no se dice |
|---|---|---|
| `title` | su nombre (local a la historia) | obligatorio |
| `resumen` | una línea, para el grafo y las fichas | obligatorio |
| `se_activa` | el momento (§9.2); varios con `\|` | obligatorio |
| `si` | condiciones (§5), separadas por comas: todas | ninguna |
| `repetir` | `una_vez`, `dia`, `siempre` | `una_vez` |
| `en_marcha` | `si`: se dice mientras todo sigue, también la rutina (una charla en la calesa, que no la detiene) | la rutina de quienes participan espera |
| `sin_parar` | `si`: quienes hablan siguen con lo que hacen, también su rutina | la rutina de quienes participan espera |
| `detiene` | `si`: los encargos de la historia de quienes participan esperan a que termine | hablar no impide hacer: los encargos siguen mientras se dice (Ana abre el armario mientras dice que no está en la segunda repisa) |
| `interrumpe` | `si`: no espera a que termine la escena que se está diciendo; la corta (queda a medias, sin `tras`), salvo que sea de su misma historia: esa la deja terminar. Adentro, `interrumpio` dice si cortó algo | espera su turno |
| `punto` | un punto para volver, antes de empezar | |
| `con` | quienes participan sin hablar | los que hablan |

Una escena de una historia pide, además, sin escribirlo, que su historia esté en curso.

### 9.2 Las activaciones

| Se escribe | Qué es | Se traduce a |
|---|---|---|
| `ida.camino.playa cumplido` | un momento de un encargo de la historia, o de uno de sus pasos | `momento(white_sands.encargo.ida, 'camino.playa', 'cumplido')` |
| `ida cumplido` | el encargo entero | `momento(white_sands.encargo.ida, '', 'cumplido')` |
| `marilla traer.va cumplido` | un verbo de alguien (en cualquier encargo) | `hace('marilla', traer, 'va', 'cumplido')` |
| `ana tocar empieza` | lo que hace la jugadora | `hace('ana', tocar, '', 'empieza')` |
| `ana rechaza pedir` | la respuesta a un pedido (§7.1): `acepta` o `rechaza` | `responde('ana', 'rechaza', pedir)` |
| `ana rechaza pedir subir` | la respuesta a un pedido en particular (que suba) | `responde('ana', 'rechaza', pedir, subir)` |
| `tras ws_t1` | otra escena terminó (con una pausa breve) | `tras(escena.ws_t1)` |
| `ana pasa camino_blanco` | alguien llega a un lugar, o lo cruza en un viaje (a pie, en la calesa, siguiendo a otro) | `pasa('ana', 'camino_blanco')` |

### 9.3 El cuerpo

- `quien: texto`: una línea. `narra: texto`: narración.
- **Acotaciones**, entre corchetes dentro del texto, justo donde pasan: `ana: ¿Quieres un poco? [guiño] Marilla dijo que podía.`
  No se leen en el globo; las hacen la cara, la cabeza, el cuerpo y la voz de quien habla (`tools/cuerpo/habla.js`, igual para la
  escena en 3D, la de 2D y el juego), y la cámara se queda con quien las hace. Se escriben con su nombre o como salga —`[dice
  sonriendo levemente]`, `[pausa de 2 segundos]`, `[baja la voz]`—; si una no se entiende, `yarn.js` para y da la lista.
  `levemente`, `un poco`, `corta` la hacen más suave; `mucho`, `muy`, `larga`, más fuerte; un número son segundos.
  Para verlas y probar las propias: `tools/cuerpo/habla.html`.

  | | |
  |---|---|
  | el tiempo | `pausa` · `titubea` · `rápido`, `lento`, `normal` · `arrastra`, `enfatiza` (la palabra que sigue) |
  | la voz | `susurra` (se arrima, con la mano junto a la boca; en el globo, cursiva) · `grita` (negrita) · `entre dientes` |
  | los ojos | `guiño` · `parpadea` · `cierra los ojos`, `entrecierra los ojos`, `abre los ojos` · `ojos en blanco` · `mira arriba`, `mira abajo`, `mira al lado`, `mira al otro lado` |
  | las cejas | `levanta las cejas` · `levanta una ceja` · `frunce el ceño` · `cejas de pena` |
  | la boca | `se muerde el labio` · `aprieta los labios` · `hace un puchero` · `hace una mueca` · `saca la lengua` · `queda con la boca abierta` · `tira un beso` |
  | los ruidos (se toman su tiempo) | `se ríe`, `risita` · `suspira`, `respira hondo`, `resopla` · `solloza` · `bosteza`, `tose`, `carraspea`, `traga saliva` · `silba`, `tararea` |
  | la cabeza | `asiente` · `niega` · `ladea la cabeza` · `agacha la cabeza` · `levanta la cabeza` |
  | la cara, hasta otra o hasta `[/]` | `sonríe` · `feliz` · `triste` · `llorando` · `molesta`, `enojada`, `furiosa` · `sorprendida` · `asustada` · `pensativa` · `avergonzada` · `preocupada` · `mareada` · `seria` · `pícara` · `emocionada` · `aburrida` · `desconfiada` · `dolorida` · `tierna` · `decidida` · `confundida` · `asqueada` · `soñadora` · `curiosa` · `satisfecha` · `neutra`; y encima de cualquiera, `se sonroja`, `lagrimea` |
  | el cuerpo: las manos | `se cruza de brazos` · `en jarras` · `junta las manos` · `se frota las manos` · `aprieta los puños` · `golpea con el puño` · `aplaude` · `suplica` · `señala`, `señala al cielo` · `levanta un dedo`, `niega con el dedo` · `saluda con la mano`, `llama con la mano` · `abre los brazos`, `levanta los brazos` |
  | el cuerpo: se toca | `mano al pecho`, `manos al corazón` · `se rasca la cabeza`, `se rasca la nuca` · `se tapa la boca`, `se tapa la cara`, `se tapa los oídos` · `dedo en los labios` · `mano en la barbilla`, `mano en la frente` · `se seca las lágrimas` · `se acomoda el pelo` · `se alisa la falda` · `se agarra la barriga` · `se abraza` |
  | el cuerpo entero | `se encoge de hombros` · `pisa fuerte` · `da un salto` · `da una vuelta` · `da la espalda` · `se echa atrás` · `se agacha` · `se inclina`, `se asoma`, `hace una reverencia` · `se estira` · `tiembla` · `mira a lo lejos` · `gesto:<cuál>`: cualquiera de `#cuerpo`, desde esa palabra. Siguen hasta el próximo, hasta `[/]` o hasta que termina la línea |
  | lo que hace en el mundo | `hace: <verbo> <con qué>` —`[hace: correr_a orilla]`—: cualquier verbo del lenguaje, de quien habla; antes de la línea si va al principio, y si no, después |
- Etiquetas al final de la línea:
  - `#piensa`: lo que alguien piensa (una nube).
  - `#<acto>:<a quién>`: la línea es ese acto (`#ofender:ana`, `#informar:spencer:equivocacion`).
  - `#cam:<plano>:<persona>[:…]`: el plano exacto, cuando importa: empieza con la línea (ver
    `historias/te_con_diana/LEEME.md`).
  - `#intencion:<cuál>:<quién>[:<otra>][:suave|:fuerte]`: en vez del plano, **qué se quiere contar** con la cámara. El
    plano lo decide el motor (`tools/cuerpo/intencion.js`, el mismo para la escena en 3D y en 2D) según quién habla, cuánto dura la
    línea, cuántas van, si caminan y si tienen algo en la mano. `fuerte` acerca más; `suave`, menos (en `conversar` y `cuidar`, las dos juntas todo el rato, sin ir de una a otra).

    | intención | qué se ve |
    |---|---|
    | `situar` | dónde estamos: la pieza entera |
    | `presentar` | quién es: de pies a cabeza, y después más cerca |
    | `accion` | lo que hace, con sitio para moverse; si trabaja con las manos, las manos |
    | `mostrar` | una cosa: las manos que la tienen, y la cara de quien la mira |
    | `conversar` * | las dos juntas; después una y otra, cada vez más cerca; en una línea larga, la cara de quien escucha |
    | `confidencia` * | algo dicho bajito: las caras desde el principio |
    | `reaccion` | lo que le hizo lo que oyó o vio: la cara |
    | `emocion` | lo que siente: la cara, y más cerca |
    | `tension` * | cara contra cara, sin las dos juntas |
    | `malestar` | se siente mal: los ojos, y después la pieza que le da vueltas (`angular`); con `suave`, solo la cara |
    | `cuidar` * | una se ocupa de la otra: las dos, quien cuida y a quien cuidan |
    | `acompanar` * | van juntas: las dos, con sitio por delante |
    | `descubrir` | ve algo: ella de espaldas con lo que ve delante, y la cara que pone |
    | `soledad` | se queda sola: la cara, y después chiquita en lo que la rodea |
    | `despedida` | una se va y la otra la mira: las dos, y la cara de la que se queda |

    Las marcadas con * siguen en las líneas de después, sin repetirlas, hasta otra intención o un `#cam:`.
  - `#corte`, `#corte:fundido`: aquí termina una toma y empieza otra, como en una película. Termina lo que se estaba
    diciendo y el gesto que se estaba haciendo; lo que quedaba por caminar o esperar no se muestra, y la toma nueva parte
    con cada quien en su sitio, haciendo lo suyo. `fundido`: a negro y de vuelta (pasó un rato).
  - `#sosten:<segundos>`: el plano sostenido. Dicha la línea, el cuadro se queda ese rato más, en silencio, y la gente
    sigue en lo suyo; recién después viene lo que sigue, o el corte. Con `#cam:general:…:normal:fija` —el ojo a la altura
    de la gente, y la cámara clavada aunque alguien salga del cuadro— es el plano de «Una mañana en Tejas Verdes».
  - Un `#corte` **salta el tiempo**: solo va donde de verdad cambia el lugar o pasó un rato (la noche, otro día, otra casa).
    En una escena de corrido —una visita, una conversación— no va ninguno: lo que se hace y lo que se camina se ve, y la
    cámara se queda quieta (`…:suave`, `#cam:…:fija`) más que ir de una cara a otra.
  - `#parte:<quién>:<dónde>` (con `#corte`, una o varias): en la toma nueva, esa persona parte desde ahí —`puerta`,
    `ventana`, `centro` o el id de un mueble— y camina a su sitio: `#corte #parte:diana:puerta`.
  - `#cuerpo:<quién>:<gesto o cara>`: el lenguaje corporal mientras se dice, de quien habla o de quien escucha (puede
    haber varias). Gestos (`GestoDeLinea`): `indicar`, `encogerse_de_hombros`, `ofrecer_asiento`, `reverencia`, `asentir`, `negar`,
    `manos_juntas`, `inclinarse`, `cabeza_gacha`, `mano_en_la_boca`, `mano_en_la_frente`, `asomarse`, `alzar_la_voz`,
    `contar`; maneras de hablar: `preguntar`, `entusiasmarse`, `secretear`, `reirse`, `reprender`, `consolar`, `quejarse`,
    `mostrar`, `mostrar_izq`, `timidez`; y de escuchar: `atender`, `dudar`, `contagiarse`, `arrimarse`, `aguantar`,
    `apenarse`, `compadecer`, `mirar_alla`, `mirar_alla_izq`, `enternecerse` (si la línea no pone ninguna, se elige por lo
    que dice: una pregunta, un secreto, un reto…); caras (`Cara`): `feliz`, `triste`, `preocupada`, `sorprendida`… El gesto va sobre lo que esté haciendo
    (de pie o sentada a la mesa); la cara, sobre la del cuadro.
- `-> texto`: una opción de la jugadora. Su cuerpo va con sangría. `#propia` marca lo que Ana haría sola.
- `<<comando>>`: un efecto o un verbo.
  - `<<deja(hechos.ws_corrio)>>`, `<<suma(cualidad('marilla', 'afecto', 'ana'), 1)>>`, `<<log('…')>>`
  - `<<correr_a('ana', 'orilla')>>`: alguien hace un verbo ahora.
  - `<<silencio('20m')>>`: nadie habla durante ese rato. Si la escena va `en_marcha`, el mundo sigue (la calesa avanza,
    pasa por otros lugares); sus momentos esperan a que la escena termine, salvo los de una que `interrumpe`.
- `<<if …>> … <<else>> … <<endif>>`: una variación dentro de la escena (como en Yarn). `<<if interrumpio>>`: si la
  escena empezó cortando otra (había una conversación) o no (estaban en silencio).
- Mientras una escena se juega, **los verbos de quienes participan se pausan**; al terminar, siguen. Es lo que hoy son
  `interrumpe`, `sujeta` y `canal`. Con `en_marcha: si`, no: la escena se dice mientras siguen (las charlas del camino,
  con la calesa avanzando; la Sra. Pye o la orilla, en cambio, detienen el viaje).

## 10. Historias (`historia.ts`)

```ts
export const white_sands = historia('white_sands', {
  titulo: 'Marilla lleva a Ana a White Sands, a devolverla (cap. 5 y 6)',
  empieza: y(a_prueba, comun.primera_noche, hora_de_salir),
  encarga: {
    busca: { quien: 'marilla', hace: conseguir_que('marilla', 'ana', mundo('ana').lugar.es('cocina')) },
    ida: { quien: 'marilla', tras: [escena.viaje_spencer, escena.viaje_spencer_duda],
           hace: llevar_a('marilla', 'ana', 'hotel_white_sands', 'calesa', 'costa') },
  },
  orden: [escena.falta_viaje, escena.ws_orilla, escena.ws_pye, escena.ws_mar, escena.ws_t3, escena.ws_t2, escena.ws_t1],
  termina: dichas.ws_noche,
  deja: [estado.ana_en_tv.vale('decidida'), comun.conoce_blewett.deja],
  falla: encargo => encargo.ida.estado.es('fallido'),
})
```

- **`encarga`**: los verbos que la historia le encarga a cada uno. Empiezan con la historia, o `tras` una de sus
  escenas. Su etiqueta nombra sus momentos.
- **`orden`**: la prioridad, como una lista: la primera escena elegible gana. Las que no están van después, por
  especificidad.
- **`deja`**: lo que queda en lo común al terminar. **`falla`**: cuándo la historia se pierde.
- **Las historias de fondo** (la de cada persona, cada cosa y cada lugar: sus conversaciones, sus líneas) son
  historias sin `termina` (y sin encargos, si no los necesitan): empiezan cuando se cumple `empieza` y siguen en curso.

### 10.1 Un ejemplo de fondo: el Camino Blanco de las Delicias

Cada vez que Ana pasa por la Avenida, el túnel de manzanos en flor, pasa lo mismo, en tres tiempos: si había una
conversación, Ana la corta con una exclamación; después, silencio mientras pasan; y al salir, Ana dice algo. La
primera vez, con Matthew (cap. 2), con las palabras del libro; las otras, con otras palabras.

```
title: cb_libro
resumen: La Avenida, la primera vez: Ana enmudece, y después le pone nombre.
se_activa: ana pasa camino_blanco
si: ve('ana', 'matthew')
interrumpe: si
en_marcha: si
---
<<if interrumpio>>
ana: …¡Oh, señor Cuthbert! ¡Oh, señor Cuthbert!! ¡Oh, señor Cuthbert!!!
<<endif>>
narra: La calesa entra a la Avenida…
<<silencio('20m')>>
matthew: Supongo que estarás bien cansada y con hambre. Pero ya no falta mucho: solo una milla más.
ana: Oh, señor Cuthbert… ese lugar por el que pasamos, ese lugar blanco… ¿qué era?
===
```

Las variantes son escenas de la misma historia (`historias/camino_blanco/`), todas con la misma activación; el
`orden` dice cuál prefiere: `[cb_libro, cb_otra_vez, cb_sola, cb_siempre]`. Las tres primeras se dicen una vez; la
última, `repetir: siempre`. Ninguna sabe nada de la charla que corta: en la llegada (`historias/llegada/`), Ana viene
hablando de ser «angelicalmente buena» y la corta al entrar; en cualquier otro viaje que pase por ahí, cortará lo
que se esté diciendo.

## 11. Cómo se ejecuta

**En cada paso del juego:**
1. **El mundo avanza:** los verbos en curso, el reloj.
2. **Se recogen los momentos** que ocurrieron: verbos que empezaron, llegaron, fallaron o siguieron; escenas que
   terminaron; historias que empezaron o terminaron; lo que hizo la jugadora.
3. **Se juntan las candidatas:** para cada momento, las escenas que se activan con él y cuyas condiciones se cumplen.
4. **Se elige** con el `orden` de su historia, y si no, la más específica.
5. **Se juega una escena por grupo de participantes.** Las que no comparten personas pueden ir a la vez. Mientras una
   se dice, los momentos nuevos esperan a que termine; solo una escena que `interrumpe` no espera: la corta.
6. **Sus efectos cambian el estado.** Pueden empezar historias o encargos, o romper un `mantiene`.
7. **Las búsquedas cuyo estado cambió planifican de nuevo.**

**Ana es la jugadora.** Los verbos de los demás que necesitan algo de Ana (que venga, que suba) no lo deciden: lo
piden (§7.1), y la jugadora acepta o no. Si no, la búsqueda vuelve a planificar (más firme, o ir a buscarla) hasta
agotar sus intentos. Entonces falla, y eso es un momento de la historia.

## 12. Lo estricto

Lo revisan dos herramientas, y `tools/lenguaje/mutaciones.py` prueba que lo hagan: le mete a una copia del ejemplo
19 errores, uno a la vez, y hoy los detecta todos.

**El generador** `tools/lenguaje/yarn.js` lee los `.yarn` y rechaza:
- una expresión que no tenga la forma permitida (código en una condición);
- un nombre que no está declarado en ninguna parte (una condición o un acto mal escritos);
- una activación que no tiene ninguna de las formas (`ana rechasa pedir`);
- una línea que no es Yarn;
- dos escenas con el mismo nombre;
- una escena sin `title`, `resumen` o `se_activa`.

Después escribe `escenas.ids.ts` (los nombres de las escenas) y `escenas.datos.ts` (cada escena y cada voz,
traducidas a llamadas del lenguaje).

**`tsc`** revisa todo junto y rechaza:
- quien habla y no es una persona;
- un acto hacia alguien que no existe;
- un hecho, un lugar, una ruta o una escena que no existen (en `orden`, en `tras`, en `dichas`);
- un encargo o un paso que no existe (`ida.cmino.playa`, `traer.vaa`), incluida la voz de un paso;
- la respuesta de alguien que no existe, o a un acto que no existe (`ana rechaza pedri`);
- comparar un valor fuera de la escala (`lt('devuelta')`);
- una llamada con otros tipos de parámetros.

**Lo que los tipos no ven** lo revisan los datos, como hoy lo hacen el grafo y el modelo lógico:
- una parada que es un lugar pero no está en la ruta del encargo;
- una escena que nada activa;
- una historia que no puede terminar.

## 13. Construir y probar

```
node tools/lenguaje/yarn.js docs/lenguaje     # los .yarn → escenas.ids.ts y *.datos.ts (las escenas y voces, como datos)
tsc -p docs/lenguaje                          # revisa todo
python3 tools/lenguaje/mutaciones.py          # que lo estricto lo sea
node tools/lenguaje/construir.js docs/lenguaje src/datos/lenguaje.json   # todo, compilado, en un JSON (lo que lee el motor, en el juego)
node tools/lenguaje/probar.js                 # cada historia de punta a punta, en varios escenarios
node tools/lenguaje/probar.js --ver sola      # lo que pasa, línea a línea
node tools/lenguaje/pagina.js                 # trazas/lenguaje.html: jugarla en el navegador
node tools/lenguaje/probar.js --mundo minimo  # lo mismo, con las distancias reales del mapa (el mundo mínimo)
node tools/mundo/consola.js                   # jugar en la consola, en el mundo mínimo (y sus pruebas: tools/mundo/pruebas/)
```

**El motor** (`tools/lenguaje/motor.js`) ejecuta los datos: el estado y los momentos, los encargos con sus pasos y su
reparación (`mantiene`), los pedidos a Ana, las escenas por `orden` y especificidad, y las voces. Es solo la lógica; el
mundo lo pone otro, por una interfaz chica:

| El motor le pide al mundo | Qué |
|---|---|
| `empezar(acc)`, `avanzar(acc)`, `cuando(acc)` | hacer un primitivo (lo que dura) o un verbo de mapa (ir hasta un lugar), y avisar cuando terminó |
| `parar(acc)`, `seguir(acc)` | detenerlo mientras se repara lo que se rompió, y seguir después con lo que faltaba |
| `minutos(a, b)`, `tramo(ruta, desde, hasta)` | cuánto hay entre dos lugares (el costo de un plan), y las paradas de una ruta |
| `funciones` | lo que el mundo calcula: `ve`, `oye`, `sola` |

| El mundo le avisa al motor | Qué |
|---|---|
| `llega(quien, lugar)` | alguien llegó a un lugar o pasó por él (el momento `pasa`) |

Para probar sin el juego está **el mundo simulado** (`tools/lenguaje/mundo_simulado.js`), que simplifica:
- **el mapa:** los lugares por nombre y los minutos entre ellos (15 entre paradas de una ruta, 2 dentro de un mismo
  lugar, 3 a uno cercano, 10 si no);
- **el tiempo de las escenas:** un minuto de juego por línea, y lo que diga `<<silencio>>`;
- **las búsquedas:** el plan es de un paso (el verbo más barato de su `con` que logra el objetivo; lo que ya falló
  cuesta más), y no el A\* completo del juego.

Entre el mundo simulado y el juego está **el mundo** (`tools/mundo/`, ver su [LEEME](../tools/mundo/LEEME.md)): el
juego sin dibujarlo. Un solo estado (dónde está cada uno, qué tiene, qué sabe, cuánto se quieren, qué pasó), sobre los
lugares y los minutos reales del mapa del juego (exportados una vez: `tools/mundo/exportar.js`). Lo usan las historias
—el motor juega sobre él con esta misma interfaz: `tools/mundo/mundo_minimo.js`— y las reglas del juego —las acciones
del planificador: leer, coser, partir leña…—. El reloj salta de evento en evento: el viaje a White Sands entero se juega
en unos 40 ms. Con su consola se mueve a la gente, con o sin historias (marionetas), y lo mismo escrito en un archivo es
una prueba.

**Todo lo que recuerda el motor son datos.** Un verbo en curso no es código suspendido: es una pila de marcos (el verbo
de abajo, el paso que está haciendo, el paso de ese paso), cada uno con su llamada y en qué va (fase, paso, intento,
la acción que el mundo está haciendo). Así una partida se guarda (`guardar()`, un JSON) y se carga (`Motor.cargar`) en
cualquier momento, aun a mitad de un viaje o de una reparación.

**La página** `trazas/lenguaje.html` es para jugarla: tú eres Ana, contestas los pedidos, eliges en las escenas, o
vas a otro lugar y te bajas de la calesa; puedes guardar y cargar la partida; a la derecha, los encargos, dónde está cada uno y el estado. Con «ver los
momentos» aparece lo que la mueve por dentro.

**La prueba** `tools/lenguaje/probar.js` la recorre en varios escenarios y revisa cómo termina: Ana sola; obediente;
que se niega dos veces; que corre al mar; Marilla sin paciencia; Ana lejos a la hora de salir; Ana que se baja de la
calesa a mitad de camino; la llegada por la
Avenida (que la escena del libro corte la charla); la llegada si Ana ya hubiera pasado (la otra variante); y Ana
que pasea sola por la Avenida, dos veces (sin nada que cortar). Cada escenario se corre dos veces: de corrido, y
guardando la partida y cargándola en un motor nuevo cada pocas vueltas; las dos tienen que dar exactamente lo mismo.

**En el juego.** Las historias que ya pasaron al lenguaje corren en el mismo motor, dentro del juego
(`src/js/67-lenguaje.js`), y el juego es su mundo:

| El motor necesita | El juego lo pone con |
|---|---|
| dónde está cada uno (`llega`) | su posición: un tramo de un camino largo (el de Bright River: la Avenida, Newbridge; el de la costa: la playa, el hotel White Sands, la orilla), la estación, el Camino Blanco del mapa de Avonlea, la laguna, Tejas Verdes, una pieza |
| `ir_a` (y cada viaje de `llevar_a`) | una meta `estar_en` del planificador del juego: busca el camino (las ocho millas a Bright River, o las seis de la costa a White Sands, incluidas), y quien va con él, va también |
| `subir`, `bajar` | la calesa del juego: ir con quien la maneja (como `subir_calesa` del planificador); en el camino, sentada a su lado |
| en qué va cada uno, la calesa lista, el afecto, `ana_en_tv`, si empezó el primer viaje | lo que el juego sabe (`vale`): se lo dice al motor en cada paso |
| un pedido a Ana | el menú: «Subir a la calesa» o «Todavía no»; Ana sola decide como en `comun/ana.ts` |
| la voz de un verbo o un acto | una burbuja |
| quien tiene un encargo | está ocupado, como con una meta del planificador: su rutina espera |
| un viaje por una ruta (`viajar`, por paradas) | una sola meta del planificador hasta el final; cada parada se cumple al pasarla (o al pasar una más adelante) |
| ir hacia alguien (Ana en la orilla) | una meta hacia esa persona (`p:ana`); se llega estando a su lado |
| bajarse de la calesa lejos de casa | la calesa queda estacionada donde se bajó |
| alguien del pueblo en un lugar (la Sra. Pye) | aparece ahí; si espera a la calesa en una parada, sale al camino y la detiene hasta que se dice lo suyo; al terminar, vuelve a donde estaba |
| una escena en marcha | la yegua va al paso mientras se habla (no en los silencios) |
| una escena que no va en marcha | quienes hablan se quedan quietos (y la calesa en que va Ana) |
| cada efecto | el juego lo hace en lo suyo: hechos, estados, paciencia y afecto, el diario |
| `punto` de una escena o una historia | un punto para volver (`id \| texto`), como los del guion |
| `ve`, `oye`, `sola` | estar en la misma escena, a menos de unos pasos |
| una línea | una burbuja (o una nube, si piensa), o la tarjeta de narración; el motor sigue cuando termina |
| un silencio | minutos del reloj del juego, mientras la calesa sigue |
| una elección | el menú de siempre; Ana sola elige lo suyo (`#propia`) |
| `nombrar` | el nombre del libro, o el cuadro para escribir otro (`src/js/57-nombres-de-ana.js`) |
| `cortar` | termina la charla del guion que iba por el camino (la de siempre, del canal «viaje») |
| el reloj | el del juego: el motor no se adelanta (`alTiempo`) |
| guardar | la partida del motor va dentro de la del juego (`lenguaje`) |

Mientras una escena del motor se dice, ocupa el canal del camino: las charlas del guion esperan. Una escena del guion
más importante todavía puede cortarla. Los datos llegan al juego en `src/datos/lenguaje.json`
(`node tools/lenguaje/construir.js docs/lenguaje src/datos/lenguaje.json`), y `tools/build.js` los incluye con el motor.
Hoy corren en el juego tres historias:
- **`camino_blanco`**: reemplaza a las escenas del guion `avenida`, `newbridge`, `avenida_*`, `newbridge_ventanas`,
  `silencio_*` y `nombra_avenida`.
- **`llegada`**: su encargo `trae` reemplaza a la meta del guion `llevar ana,cocina` (al final de la escena de la
  estación). Matthew le pide a Ana que suba; la jugadora contesta; el planificador los lleva. Las charlas del camino
  y la llegada a Tejas Verdes siguen siendo del juego (por tramo, del libro; y las escenas `tejas_verdes` y `llegada`
  del guion, con la maquinaria del capítulo): esas escenas del lenguaje (`ll_pelo`, `ll_angelical`, `ll_llegan`) se
  omiten en el juego (`omitir` del escenario).

- **`white_sands`**, cuando Marilla tiene paciencia:
  - Marilla busca a Ana si está lejos, engancha la yegua y le pide que suba.
  - La lleva por la costa: la Sra. Pye, Ana que corre al mar, la orilla, la Sra. Spencer.
  - Y la trae de vuelta.

  Reemplaza a `viaje_spencer`, `ws_t1`… `ws_noche` y `falta_viaje` del guion, y al código del viaje (el viejo
  `34-viaje-white-sands.js`). Sin paciencia, la duda sigue en el guion (`viaje_spencer_duda` y lo que viene): se
  cuenta en casa, sin viaje; por eso esas dos escenas del lenguaje (`viaje_spencer_duda`, `ws_spencer_duda`) se omiten
  en el juego. Se prueba con `tools/paciencia.js` (casos 3 y 10).

**Para el juego**, el mismo `tsc` compila a JavaScript, y los constructores arman los datos: el JSON de cada historia
con sus encargos, de cada verbo con su receta, de cada escena. El juego, el grafo, el modelo lógico (Z3) y la historia
en fichas leen ese JSON. Una sola traducción para todos, porque hay una sola forma de condición.

## 14. De lo que hay hoy a esto

| Hoy | En el lenguaje |
|---|---|
| `hecho:x`, `!hecho:x` | `hechos.x`, `no(hechos.x)` |
| `dicha:x` | `dichas.x` |
| `dias_desde:x:3`, `horas_desde:x:0.5` | `hechos.x.desde('>=', '3d')`, `('>=', '0.5h')` |
| `no_hoy:x` | `no(hechos.x.hoy)` |
| `hora:14-19` | `tiempo.hora.entre(14, 19)` |
| `diana>=conocida` | `estado.diana.gte('conocida')` |
| `afecto:diana:ana>=4` | `cualidad('diana', 'afecto', 'ana').gte(4)` |
| `ana:camison` | `mundo('ana').ropa.es('camison')` |
| `ve:x`, `cerca:…`, `donde:…` | `ve('x', 'ana')`; el paso de un encargo; `mundo('ana').lugar.es(…)` |
| `en: ana=out, marilla=out`, `calesa`, `camino`, `avance:ws:25-60` | los da el encargo: `ida.camino.escuela cumplido` |
| `viaje=white_sands` | la historia en curso (sin escribirlo) |
| `canal`, `prioridad`, `interrumpe`, `sujeta` | el `orden` de la historia; la escena pausa a quienes participan |
| `o: si=…` | `o(…)` en `si`, o otra activación con `\|` |
| `disparo: objeto`, `objeto: espejo`, `paso: 3` | `se_activa: ana tocar empieza`, en la historia de fondo del espejo, con su `orden` |
| `! meta quien tipo` | `encarga` en la historia, o `<<verbo(…)>>` |
| `ana piensa: x` | `ana: x #piensa` |
| `->* x` | `-> x #propia` |
| el código de cada viaje (el viejo `34-viaje-white-sands.js`) | el verbo `llevar_a` y sus voces (en el juego: la calesa y el planificador) |

## 15. Preguntas abiertas

- **Los verbos del planificador de hoy** (`tomar`, `dar`, `recoger`, `cocinar`, los favores) pasan a `verbos.ts`:
  ¿todos, o solo los que usan las historias, dejando el resto en código por ahora?
- **Escenas en paralelo:** dos escenas con participantes distintos, ¿a la vez o una por vez?
- **El costo de los verbos de búsqueda** puede depender del estado (la paciencia de Marilla hace más caro `ordenar`):
  ¿se escribe como una expresión, o queda fijo?
- **El nombre del lenguaje.**
