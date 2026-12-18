# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 19 para revisar · 85414 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ mano, cosas | 5% | 46% | **90%** | **79%** | 60% | 11% | 48% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, mano, cosas, corte | 5% | **60%** | **64%** | **92%** | 55% | 8% | **87%** | bien | 3.7 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ cuerpo, otra | 9% | **82%** | 38% | 67% | 24% | **77%** | 39% | bien | 3.7 | Marilla · dar_recado(Marilla, Ana, (una condición), 12h), día 6, 07:27:01–07:28:06 · se cumplió |
| ⚠ mano | 4% | 14% | **81%** | 26% | 12% | 3% | 13% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:54:33–06:55:36 · se cumplió |
| ⚠ mano | 32% | 16% | **80%** | 54% | 29% | 5% | 21% | bien | 3.5 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| ⚠ mano, cosas | 16% | 25% | **80%** | **88%** | 47% | 4% | 35% | bien | 3.3 | Marilla · poner(Marilla, huevos, 12), día 5, 06:58:02–06:59:06 · se cumplió |
| ⚠ cosas | 36% | 16% | 13% | **89%** | 56% | 16% | 49% | bien | 3.8 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:02:18–18:33:36 · se cumplió |
| ⚠ mano | 8% | 15% | **77%** | 44% | 14% | 4% | 20% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 8, 17:59:06–18:00:12 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 3% | 11% | **75%** | **79%** | 54% | 4% | 26% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:02–07:49:06 · se cumplió |
| ⚠ lugar, cosas | **82%** | 14% | 6% | **79%** | 26% | 8% | 48% | bien | 1.0 | Ana · quedarse(Ana, (una condición)), día 7, 10:26–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 3% | 14% | 58% | **79%** | 29% | 3% | 37% | bien | 3.8 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ mano, cosas | 3% | 14% | **69%** | **79%** | 52% | 3% | 28% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:13–12:55:18 · se cumplió |
| ⚠ mano | 36% | 10% | **68%** | 61% | 50% | 3% | 17% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| ⚠ mano | 10% | 39% | **67%** | 37% | 10% | 6% | 32% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| ⚠ cosas | 51% | 39% | 18% | **76%** | 42% | 59% | 60% | bien | 1.0 | Ana · ir_a_hablar_con(Ana, Matthew), día 7, 07:31:54–07:34:06 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **72%** | 4% | 4% | 37% | 8% | 20% | 53% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:49:48 · se cumplió |
| ⚠ cosas | 50% | 23% | 48% | **71%** | 80% | 11% | 35% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| ⚠ mano | 3% | 11% | **61%** | 56% | 63% | 14% | 24% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:02:51–18:32:51 · se cumplió |
| ⚠ mano, cosas | 22% | 11% | **61%** | **70%** | 37% | 3% | 23% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 10% | 55% | 11% | 61% | 42% | 38% | 39% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 10, 16:53:29–16:53:54 · se cumplió |
| — | 14% | 24% | 14% | 65% | 24% | 23% | 30% | bien | 3.8 | Diana · recibir(Diana, Ana, un libro de cuentos, 1), día 8, 16:55:37–16:56:06 · se cumplió |
| — | 65% | 9% | 4% | 46% | 31% | 7% | 50% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 29% | 13% | 10% | 61% | 44% | 7% | 21% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 61% | 6% | 3% | 49% | 12% | 20% | 53% | bien | 1.4 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 31% | 7% | 51% | 31% | 22% | 5% | 30% | bien | 1.6 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 16% | 7% | 2% | 56% | 35% | 3% | 20% | bien | 3.7 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 15% | 7% | 2% | 50% | 25% | 4% | 12% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 4% | 11% | 9% | 49% | 8% | 4% | 12% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 35% | 8% | 34% | 46% | 24% | 5% | 32% | bien | 1.5 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 47% | 10% | 5% | 36% | 15% | 8% | 33% | bien | 1.2 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 43% | 8% | 3% | 31% | 26% | 19% | 24% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:48:18–08:09:30 · se cumplió |
| — | 41% | 9% | 8% | 34% | 23% | 8% | 17% | bien | 1.2 | Diana · ir_a(Diana, (una condición)), día 5, 16:00:36–16:18:36 · no se cumplió (se cortó o falló) |
| — | 9% | 30% | 27% | 38% | 27% | 19% | 23% | bien | 3.7 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 8, 16:55:36–16:56 · se cumplió |
| — | 7% | 29% | 6% | 38% | 17% | 18% | 15% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 5, 16:18:36–16:19:01 · se cumplió |
| — | 5% | 21% | 5% | 35% | 17% | 9% | 12% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 5, 16:18:36–16:19 · se cumplió |
| — | 15% | 9% | 4% | 24% | 16% | 9% | 18% | bien | 1.2 | Ana · esperar(Ana, (una condición)), día 6, 07:37:24–07:48:18 · se cumplió |
| — | 25% | 4% | 3% | 16% | 12% | 14% | 9% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 9, 07:44:18–08:05:30 · se cumplió |
| — | 24% | 4% | 2% | 16% | 7% | 10% | 9% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 6, 07:48:18–08:09:30 · se cumplió |
| — | 9% | 6% | 4% | 8% | 6% | 8% | 12% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 9% | 5% | 3% | 9% | 8% | 9% | 18% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
