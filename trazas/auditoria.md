# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 8 para revisar · 86213 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cosas | 5% | 50% | 51% | **93%** | 43% | 15% | 81% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ cosas | 15% | 20% | 32% | **90%** | 61% | 7% | 45% | bien | 3.5 | Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió |
| ⚠ lugar, cosas | **89%** | 14% | 4% | **73%** | 24% | 8% | 33% | bien | 1.0 | Ana · quedarse(Ana, (una condición)), día 7, 10:23:12–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 5% | 16% | 10% | **81%** | 59% | 5% | 43% | bien | 3.9 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ lugar | **79%** | 14% | 9% | 54% | 61% | 5% | 26% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:28:42–07:41:48 · se cumplió |
| ⚠ lugar | **77%** | 9% | 10% | 54% | 42% | 6% | 25% | bien | 3.9 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:10:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 2% | 11% | 8% | **75%** | 35% | 4% | 24% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:13–12:55:18 · se cumplió |
| ⚠ lugar | **71%** | 5% | 3% | 43% | 9% | 22% | 55% | bien | 1.3 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 57% | 26% | 20% | 69% | 28% | 66% | 52% | bien | 1.0 | Ana · ir_a_hablar_con(Ana, Matthew), día 11, 15:42:30–15:43:54 · no se cumplió (se cortó o falló) |
| — | 54% | 6% | 3% | 62% | 26% | 10% | 26% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 16:58:48–17:00:48 · no se cumplió (se cortó o falló) |
| — | 35% | 13% | 53% | 44% | 41% | 3% | 19% | bien | 3.9 | Matthew · ordeñar(Matthew), día 5, 17:14–17:38:18 · se cumplió |
| — | 6% | 13% | 9% | 61% | 25% | 4% | 22% | bien | 3.9 | Ana · tomar(Ana, leños, 4), día 10, 17:59:10–18:00:12 · no se cumplió (se cortó o falló) |
| — | 5% | 40% | 36% | 59% | 49% | 10% | 47% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| — | 31% | 13% | 11% | 57% | 33% | 6% | 19% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 56% | 5% | 3% | 38% | 11% | 19% | 54% | bien | 1.5 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:49:48 · se cumplió |
| — | 18% | 7% | 3% | 54% | 28% | 4% | 17% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 54% | 11% | 4% | 37% | 23% | 7% | 38% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 4% | 9% | 9% | 53% | 8% | 3% | 11% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 18% | 10% | 3% | 50% | 27% | 5% | 17% | bien | 3.8 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 14% | 21% | 7% | 48% | 14% | 16% | 22% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 5, 17:10:06–17:10:30 · se cumplió |
| — | 10% | 37% | 16% | 39% | 11% | 4% | 28% | bien | 3.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| — | 48% | 9% | 4% | 30% | 15% | 8% | 35% | bien | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 22% | 34% | 6% | 40% | 12% | 33% | 22% | bien | 3.7 | Matthew · recibir(Matthew, Ana, un ramo de flores, 1), día 5, 17:10:06–17:10:36 · se cumplió |
| — | 35% | 6% | 3% | 43% | 22% | 6% | 26% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 29% | 16% | 15% | 41% | 24% | 4% | 17% | bien | 3.6 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| — | 7% | 26% | 7% | 40% | 18% | 20% | 17% | bien | 3.8 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 9, 16:47:36–16:48 · se cumplió |
| — | 3% | 9% | 7% | 39% | 8% | 2% | 7% | bien | 3.9 | Diana · cenar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:00:36–18:30:36 · se cumplió |
| — | 39% | 9% | 13% | 34% | 52% | 4% | 18% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 7% | 27% | 7% | 26% | 14% | 15% | 10% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 6, 16:18:36–16:19:01 · se cumplió |
| — | 2% | 9% | 7% | 37% | 36% | 2% | 10% | bien | 3.9 | Marilla · lavar_platos(Marilla), día 5, 07:44:02–08:04:06 · se cumplió |
| — | 6% | 17% | 6% | 36% | 24% | 11% | 13% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 6, 16:18:36–16:19 · se cumplió |
| — | 37% | 15% | 13% | 34% | 35% | 12% | 14% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 3% | 10% | 9% | 36% | 7% | 5% | 11% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:00:03–18:30:03 · se cumplió |
| — | 32% | 14% | 14% | 36% | 39% | 4% | 19% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 10% | 16% | 7% | 31% | 7% | 15% | 14% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 7, 09:19:01–09:19:24 · se cumplió |
| — | 30% | 8% | 4% | 30% | 21% | 6% | 26% | bien | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 4% | 15% | 4% | 28% | 10% | 3% | 11% | bien | 3.9 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:39:33–06:40:36 · se cumplió |
| — | 5% | 17% | 7% | 28% | 19% | 8% | 14% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 11, 16:18:36–16:19 · se cumplió |
| — | 9% | 6% | 4% | 9% | 6% | 6% | 11% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 12% | 6% | 3% | 8% | 6% | 8% | 12% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
