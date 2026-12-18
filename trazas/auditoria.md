# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 8 para revisar · 86213 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cuerpo, cosas | 4% | **62%** | 51% | **93%** | 44% | 14% | 85% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ cosas | 4% | 13% | 8% | **84%** | 31% | 4% | 43% | bien | 3.9 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ cosas | 16% | 18% | 29% | **82%** | 52% | 4% | 41% | bien | 3.3 | Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió |
| ⚠ lugar, cosas | **83%** | 16% | 5% | **77%** | 25% | 7% | 31% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 7, 10:23:12–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 2% | 12% | 8% | **80%** | 49% | 3% | 27% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:13–12:55:18 · se cumplió |
| ⚠ mano | 30% | 12% | **68%** | 51% | 34% | 3% | 18% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:14–17:38:18 · se cumplió |
| ⚠ lugar | **76%** | 15% | 10% | 49% | 54% | 6% | 21% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:28:42–07:41:48 · se cumplió |
| ⚠ lugar | **71%** | 9% | 12% | 51% | 47% | 5% | 26% | bien | 3.9 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:10:06 · no se cumplió (se cortó o falló) |
| — | 70% | 5% | 3% | 45% | 11% | 27% | 53% | bien | 1.5 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 68% | 24% | 13% | 67% | 28% | 69% | 55% | bien | 1.0 | Ana · ir_a_hablar_con(Ana, Matthew), día 11, 15:42:30–15:43:54 · no se cumplió (se cortó o falló) |
| — | 5% | 39% | 32% | 68% | 47% | 9% | 43% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| — | 60% | 4% | 4% | 52% | 26% | 10% | 21% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 16:58:48–17:00:48 · no se cumplió (se cortó o falló) |
| — | 59% | 9% | 4% | 33% | 23% | 8% | 41% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 29% | 15% | 9% | 56% | 32% | 7% | 18% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 57% | 6% | 4% | 40% | 11% | 22% | 46% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:49:48 · se cumplió |
| — | 17% | 7% | 2% | 53% | 27% | 4% | 18% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 23% | 42% | 7% | 44% | 13% | 31% | 24% | bien | 3.7 | Matthew · recibir(Matthew, Ana, un ramo de flores, 1), día 5, 17:10:06–17:10:36 · se cumplió |
| — | 10% | 39% | 16% | 30% | 9% | 5% | 25% | bien | 3.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| — | 16% | 8% | 2% | 49% | 29% | 3% | 19% | bien | 3.8 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 4% | 10% | 8% | 49% | 8% | 3% | 12% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 42% | 20% | 16% | 47% | 61% | 9% | 30% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 27% | 19% | 20% | 45% | 36% | 5% | 22% | bien | 3.5 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| — | 37% | 6% | 3% | 45% | 24% | 6% | 33% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 44% | 12% | 4% | 31% | 11% | 7% | 34% | bien | 1.2 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 14% | 15% | 8% | 42% | 15% | 13% | 18% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 5, 17:10:06–17:10:30 · se cumplió |
| — | 5% | 32% | 6% | 28% | 13% | 16% | 11% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 6, 16:18:36–16:19:01 · se cumplió |
| — | 2% | 8% | 7% | 40% | 52% | 2% | 15% | bien | 3.9 | Marilla · lavar_platos(Marilla), día 5, 07:44:02–08:04:06 · se cumplió |
| — | 3% | 7% | 7% | 39% | 6% | 6% | 9% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:00:03–18:30:03 · se cumplió |
| — | 23% | 15% | 17% | 39% | 45% | 4% | 19% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 40% | 8% | 10% | 28% | 46% | 5% | 20% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 6% | 10% | 8% | 37% | 26% | 4% | 16% | bien | 3.9 | Ana · tomar(Ana, leños, 4), día 10, 17:59:10–18:00:12 · no se cumplió (se cortó o falló) |
| — | 4% | 11% | 6% | 35% | 6% | 3% | 8% | bien | 3.9 | Diana · cenar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:00:36–18:30:36 · se cumplió |
| — | 8% | 21% | 8% | 34% | 22% | 12% | 16% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 6, 16:18:36–16:19 · se cumplió |
| — | 8% | 22% | 7% | 31% | 16% | 17% | 16% | bien | 3.8 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 9, 16:47:36–16:48 · se cumplió |
| — | 30% | 7% | 4% | 30% | 22% | 5% | 28% | bien | 1.5 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 5% | 18% | 4% | 29% | 11% | 3% | 13% | bien | 3.9 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:39:33–06:40:36 · se cumplió |
| — | 5% | 18% | 6% | 29% | 17% | 8% | 15% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 11, 16:18:36–16:19 · se cumplió |
| — | 8% | 11% | 5% | 19% | 6% | 8% | 10% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 7, 09:19:01–09:19:24 · se cumplió |
| — | 10% | 7% | 3% | 8% | 7% | 8% | 14% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 9% | 6% | 3% | 9% | 8% | 9% | 16% | bien | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
