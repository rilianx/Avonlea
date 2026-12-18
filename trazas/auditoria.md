# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 18 para revisar · 86029 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cuerpo, mano, cosas | 6% | **62%** | **90%** | **85%** | 62% | 11% | 49% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, mano, cosas | 4% | **62%** | **66%** | **94%** | 45% | 15% | 82% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ mano, cosas | 20% | 19% | **82%** | **91%** | 39% | 5% | 35% | bien | 3.3 | Marilla · poner(Marilla, huevos, 12), día 5, 06:58:02–06:59:06 · se cumplió |
| ⚠ lugar, cosas | **92%** | 16% | 24% | **79%** | 35% | 6% | 37% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 7, 10:19:42–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ mano | 41% | 14% | **82%** | 63% | 25% | 5% | 22% | bien | 3.6 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| ⚠ mano | 13% | 33% | **76%** | 36% | 9% | 5% | 26% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| ⚠ mano | 13% | 11% | **74%** | 56% | 22% | 3% | 26% | bien | 3.8 | Ana · tomar(Ana, leños, 4), día 8, 17:59:18–18:00:24 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 3% | 16% | **61%** | **83%** | 32% | 4% | 38% | bien | 3.8 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ mano | 5% | 15% | **72%** | 35% | 12% | 3% | 13% | bien | 3.7 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:54:33–06:55:36 · se cumplió |
| ⚠ mano, cosas | 3% | 19% | **72%** | **80%** | 52% | 4% | 27% | bien | 3.7 | Marilla · lavar_platos(Marilla), día 5, 12:35:13–12:55:18 · se cumplió |
| ⚠ mano, cosas | 53% | 7% | **64%** | **78%** | 66% | 4% | 31% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| ⚠ mano, cosas | 2% | 8% | **69%** | **74%** | 49% | 4% | 23% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:02–07:49:06 · se cumplió |
| ⚠ mano | 5% | 21% | **68%** | 38% | 22% | 11% | 15% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 8, 16:20:35–16:21 · se cumplió |
| ⚠ mano | 6% | 18% | **67%** | 36% | 17% | 11% | 13% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 5, 16:17:36–16:18 · se cumplió |
| ⚠ cosas | 15% | 55% | 45% | **75%** | 29% | 49% | 50% | bien | 3.7 | Diana · recibir(Diana, Ana, un libro de cuentos, 1), día 7, 16:35:50–16:36:18 · se cumplió |
| ⚠ mano | 3% | 5% | **64%** | 40% | 13% | 2% | 9% | bien | 3.9 | Diana · cenar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:03:01–18:33:01 · se cumplió |
| ⚠ mano | 26% | 11% | **61%** | 52% | 30% | 7% | 18% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| ⚠ cosas | 35% | 9% | 58% | **70%** | 47% | 3% | 17% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 12% | 5% | 59% | 11% | 7% | 9% | 27% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:48:48 · se cumplió |
| — | 39% | 21% | 47% | 66% | 72% | 12% | 39% | bien | 3.8 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:01:24–18:32:19 · se cumplió |
| — | 6% | 22% | 57% | 51% | 10% | 20% | 13% | bien | 3.7 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 10, 16:54:54–16:55:18 · se cumplió |
| — | 4% | 9% | 56% | 51% | 9% | 4% | 12% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 55% | 17% | 56% | 56% | 72% | 11% | 26% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 5% | 11% | 55% | 19% | 7% | 7% | 8% | bien | 3.8 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 7, 16:35:50–16:36:10 · se cumplió |
| — | 64% | 14% | 16% | 41% | 20% | 9% | 45% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 51% | 8% | 54% | 35% | 13% | 25% | 47% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:48:48 · se cumplió |
| — | 27% | 11% | 52% | 54% | 52% | 3% | 21% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 9% | 4% | 51% | 7% | 6% | 7% | 14% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 6% | 24% | 49% | 26% | 13% | 15% | 9% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 5, 16:17:36–16:18:01 · se cumplió |
| — | 58% | 7% | 33% | 37% | 10% | 14% | 52% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 17% | 10% | 2% | 57% | 33% | 3% | 19% | bien | 3.9 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 31% | 7% | 46% | 31% | 15% | 5% | 28% | bien | 1.7 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 52% | 6% | 9% | 34% | 30% | 9% | 19% | bien | 1.1 | Diana · ir_a(Diana, (una condición)), día 5, 15:59:36–16:17:36 · no se cumplió (se cortó o falló) |
| — | 16% | 7% | 2% | 51% | 29% | 3% | 17% | bien | 3.8 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 14% | 9% | 35% | 23% | 19% | 11% | 23% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 9, 07:37:54–07:45:18 · se cumplió |
| — | 36% | 8% | 34% | 23% | 19% | 15% | 22% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 9, 07:45:18–08:06:30 · se cumplió |
| — | 30% | 6% | 28% | 43% | 30% | 6% | 28% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 42% | 10% | 19% | 40% | 13% | 6% | 40% | bien | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 30% | 8% | 31% | 23% | 16% | 11% | 7% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 10, 07:48:12–08:09:24 · se cumplió |
| — | 32% | 6% | 27% | 21% | 13% | 10% | 9% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 9, 07:45:18–08:06:30 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
