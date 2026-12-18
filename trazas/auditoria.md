# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 8 para revisar · 85118 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cuerpo, cosas, corte | 4% | **65%** | 60% | **94%** | 48% | 13% | **86%** | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ cosas | 28% | 13% | 10% | **90%** | 61% | 5% | 49% | bien | 3.8 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:01:48–18:33:06 · se cumplió |
| ⚠ lugar, cosas | **88%** | 11% | 5% | **79%** | 26% | 8% | 46% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 7, 10:25:30–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 4% | 18% | 10% | **86%** | 56% | 4% | 44% | bien | 3.8 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ lugar, cuerpo, cosas, otra | **82%** | **64%** | 4% | **84%** | 40% | **79%** | 44% | bien | 3.7 | Ana · perdonar(Marilla, Ana), día 10, 19:15:18–19:16:18 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 2% | 15% | 10% | **84%** | 67% | 3% | 40% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:02–07:49:06 · se cumplió |
| ⚠ cosas | 16% | 15% | 30% | **80%** | 62% | 5% | 38% | bien | 3.4 | Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió |
| ⚠ cosas | 2% | 11% | 7% | **75%** | 40% | 4% | 31% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:13–12:55:18 · se cumplió |
| — | 60% | 11% | 4% | 38% | 19% | 8% | 47% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 14% | 34% | 11% | 59% | 20% | 25% | 28% | bien | 3.8 | Diana · recibir(Diana, Ana, un libro de cuentos, 1), día 8, 16:47:36–16:48:06 · se cumplió |
| — | 21% | 7% | 2% | 59% | 41% | 4% | 24% | bien | 3.8 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 59% | 6% | 4% | 39% | 9% | 19% | 50% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 59% | 27% | 4% | 57% | 33% | 56% | 40% | bien | 1.1 | Ana · pedir_perdon(Ana, Marilla), día 10, 19:15:18–19:16:18 · se cumplió |
| — | 4% | 32% | 35% | 55% | 47% | 11% | 44% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| — | 17% | 10% | 2% | 54% | 39% | 3% | 17% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 40% | 17% | 10% | 51% | 79% | 12% | 40% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 34% | 20% | 22% | 50% | 28% | 5% | 23% | bien | 3.6 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| — | 22% | 15% | 10% | 48% | 40% | 7% | 18% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 49% | 8% | 9% | 29% | 72% | 5% | 35% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| — | 48% | 6% | 3% | 42% | 12% | 14% | 47% | bien | 1.5 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:49:48 · se cumplió |
| — | 47% | 11% | 4% | 35% | 13% | 7% | 40% | bien | 1.2 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 47% | 10% | 11% | 37% | 48% | 5% | 19% | bien | 3.9 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 36% | 6% | 3% | 43% | 23% | 7% | 34% | bien | 1.3 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 9% | 32% | 17% | 36% | 10% | 4% | 28% | bien | 3.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| — | 5% | 32% | 6% | 27% | 13% | 20% | 11% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 5, 16:18:33–16:18:58 · se cumplió |
| — | 40% | 18% | 8% | 41% | 15% | 4% | 27% | bien | 3.7 | Matthew · poner(Matthew, leños, 4), día 11, 17:59:18–18:00:18 · no se cumplió (se cortó o falló) |
| — | 38% | 7% | 10% | 38% | 16% | 8% | 21% | bien | 1.2 | Diana · ir_a(Diana, (una condición)), día 5, 16:17–16:18:33 · no se cumplió (se cortó o falló) |
| — | 4% | 9% | 7% | 37% | 8% | 3% | 10% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 37% | 8% | 4% | 35% | 18% | 7% | 26% | bien | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 5% | 17% | 6% | 34% | 16% | 13% | 14% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 10, 16:18:36–16:19 · se cumplió |
| — | 24% | 14% | 13% | 32% | 43% | 3% | 21% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 6% | 19% | 5% | 29% | 15% | 10% | 11% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 5, 16:18:33–16:18:54 · se cumplió |
| — | 29% | 5% | 2% | 16% | 12% | 10% | 7% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 10, 07:44:54–08:06:06 · se cumplió |
| — | 5% | 17% | 5% | 25% | 11% | 8% | 10% | bien | 3.9 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 8, 16:47:36–16:48 · se cumplió |
| — | 5% | 15% | 5% | 26% | 11% | 3% | 11% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:39:33–06:40:36 · se cumplió |
| — | 12% | 8% | 4% | 25% | 22% | 6% | 18% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:38:30–07:57:06 · se cumplió |
| — | 3% | 7% | 6% | 24% | 6% | 5% | 9% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:00:03–18:30:03 · se cumplió |
| — | 11% | 8% | 4% | 17% | 12% | 9% | 15% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 10, 07:42:48–07:44:54 · se cumplió |
| — | 17% | 6% | 3% | 9% | 8% | 9% | 14% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:49:48 · se cumplió |
| — | 8% | 6% | 4% | 7% | 7% | 8% | 13% | bien | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
