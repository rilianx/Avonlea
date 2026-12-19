# Lo que sabe cada uno

> Generado por `node tools/mundo/saber.js`: cada opción de cada vida (tejas_verdes), y cada condición que lee quien la vive: si es algo que sabe —lo suyo, lo que ve, la hora, lo común— o algo que no tendría cómo saber. Lo marcado ⚠ trae un arreglo propuesto; ⓘ es algo que sabe con una suposición razonable (lo vivió, es su recado). Las historias no se revisan: son el narrador.
0 condiciones que no sabría (⚠) · 17 con una suposición (ⓘ) · 400 que sabe


## Ana (36 opciones)

**devolver(ana, diana, cuentos, 1)** — si: `y(ve(ana, diana), prestado.diana.ana.cuentos > 0, cosas.ana.cuentos > 0, hizo_t.diana.prestar > 2d)`

- ⓘ `hizo_t.diana.prestar > 2d`: prestar es de a dos: estaba ahí

**ir_por(ana, cuentos, 1, pieza)** — si: `y(y(prestado.diana.ana.cuentos > 0, hizo_t.diana.prestar > 2d), cosas.ana.cuentos <= 0, cosas.pieza.cuentos > 0, y(tiempo.hora >= 15, tiempo.hora < 17))`

- ⓘ `hizo_t.diana.prestar > 2d`: prestar es de a dos: estaba ahí
- ⓘ `cosas.pieza.cuentos > 0`: es su casa: sabe lo que dejó ahí

**guardar(ana, cuentos, 1, pieza)** — si: `y(cosas.ana.cuentos > 0, no(y(prestado.diana.ana.cuentos > 0, hizo_t.diana.prestar > 2d)))`

- ⓘ `hizo_t.diana.prestar > 2d`: prestar es de a dos: estaba ahí

**pedir_perdon(ana, marilla)** — si: `y(entre.marilla.ana.ofendida, ve(ana, marilla), o(y(rasgo.ana.sensible = 1, entre_t.marilla.ana.ofendida > 20m), entre_t.marilla.ana.ofendida > 1d), no(hizo_t.ana.pedir_perdon < 1h))`

- ⓘ `entre.marilla.ana.ofendida`: lo que Marilla siente por ella: estaba ahí
- ⓘ `entre_t.marilla.ana.ofendida > 20m`: lo que Marilla siente por ella: estaba ahí
- ⓘ `entre_t.marilla.ana.ofendida > 1d`: lo que Marilla siente por ella: estaba ahí

**pedir_perdon(ana, diana)** — si: `y(entre.diana.ana.ofendida, ve(ana, diana), o(y(rasgo.ana.sensible = 1, entre_t.diana.ana.ofendida > 20m), entre_t.diana.ana.ofendida > 1d), no(hizo_t.ana.pedir_perdon < 1h))`

- ⓘ `entre.diana.ana.ofendida`: lo que Diana siente por ella: estaba ahí
- ⓘ `entre_t.diana.ana.ofendida > 20m`: lo que Diana siente por ella: estaba ahí
- ⓘ `entre_t.diana.ana.ofendida > 1d`: lo que Diana siente por ella: estaba ahí

## Marilla (29 opciones)

**ir_a_retar(marilla, ana)** — si: `y(rasgo.marilla.severo = 1, recado_vencio.ana.marilla (hoy), y(tiempo.hora >= 6, tiempo.hora < 21), no(hizo.marilla.retar (hoy)), no(hizo_t.marilla.ir_a_retar < 30m))`

- ⓘ `recado_vencio.ana.marilla (hoy)`: su recado: sabe cuándo vencía

**barrer(marilla)** — si: `y(no_quiso.ana.marilla (hoy), cree.marilla.cocina.polvo > 0, y(tiempo.hora >= 7, tiempo.hora < 18))`

- ⓘ `no_quiso.ana.marilla (hoy)`: Ana le dijo que no a ella

**recoger_huevos(marilla)** — si: `y(o(y(tiempo.hora >= 6, tiempo.hora < 12), y(tiempo.hora >= 13, tiempo.hora < 18)), no(ve(marilla, ana)), no(tiene_recado(ana, recoger_huevos)), no(hizo_t.marilla.dar_recado < 6h))`

- ⓘ `tiene_recado(ana, recoger_huevos)`: el recado se lo dio ella

## Matthew (22 opciones)

Todo lo que lee, lo sabe.

## Diana (20 opciones)

**prestar(diana, ana, cuentos, 1)** — si: `y(ve(diana, ana), cosas.diana.cuentos > 0, y(prestado.diana.ana.cuentos <= 0, no(hizo_t.diana.prestar < 3d), no(hizo_t.ana.devolver < 1d)))`

- ⓘ `hizo_t.ana.devolver < 1d`: devolver es de a dos: estaba ahí

**ir_por(diana, cuentos, 1, cuesta_del_huerto)** — si: `y(y(prestado.diana.ana.cuentos <= 0, no(hizo_t.diana.prestar < 3d), no(hizo_t.ana.devolver < 1d)), cosas.diana.cuentos <= 0, cosas.cuesta_del_huerto.cuentos > 0, no(hizo.diana.visitar (hoy)), y(tiempo.hora >= 15.5, tiempo.hora < 17))`

- ⓘ `hizo_t.ana.devolver < 1d`: devolver es de a dos: estaba ahí
- ⓘ `cosas.cuesta_del_huerto.cuentos > 0`: es su casa: sabe lo que dejó ahí

**guardar(diana, cuentos, 1, cuesta_del_huerto)** — si: `y(cosas.diana.cuentos > 0, o(no(y(prestado.diana.ana.cuentos <= 0, no(hizo_t.diana.prestar < 3d), no(hizo_t.ana.devolver < 1d))), y(tiempo.hora >= 17.5, tiempo.hora < 24)))`

- ⓘ `hizo_t.ana.devolver < 1d`: devolver es de a dos: estaba ahí
