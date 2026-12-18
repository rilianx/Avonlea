# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 9 para revisar · 84971 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cuerpo, cosas | 4% | **66%** | 58% | **96%** | 49% | 11% | 83% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ cuerpo, cosas, otra | 13% | **84%** | 56% | **80%** | 31% | **80%** | 40% | bien | 3.7 | Marilla · dar_recado(Marilla, Ana, (una condición), 12h), día 6, 07:29:13–07:30:18 · se cumplió |
| ⚠ lugar, cosas | **90%** | 13% | 6% | **79%** | 29% | 8% | 43% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 7, 10:22:36–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 17% | 19% | 48% | **85%** | 69% | 5% | 57% | bien | 3.4 | Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió |
| ⚠ lugar, cosas, otra | **86%** | 22% | 4% | **79%** | 18% | **73%** | 48% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 11, 07:50:30–07:51:30 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 29% | 15% | 13% | **85%** | 62% | 15% | 45% | bien | 3.8 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:02:18–18:33:36 · se cumplió |
| ⚠ cosas | 3% | 16% | 10% | **81%** | 41% | 5% | 33% | bien | 3.9 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ cosas | 2% | 11% | 9% | **79%** | 58% | 4% | 31% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:02–07:49:06 · se cumplió |
| ⚠ cosas | 2% | 12% | 9% | **72%** | 43% | 3% | 25% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:13–12:55:18 · se cumplió |
| — | 8% | 16% | 60% | 33% | 9% | 14% | 14% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 7, 16:44:32–16:44:54 · se cumplió |
| — | 66% | 12% | 4% | 43% | 23% | 7% | 44% | bien | 1.0 | Ana · quedarse(Ana, (una condición)), día 5, 08:06:42–15:30:06 · se cumplió |
| — | 16% | 39% | 25% | 64% | 21% | 33% | 26% | bien | 3.6 | Matthew · recibir(Matthew, Ana, un ramo de flores, 1), día 7, 16:44:32–16:45 · se cumplió |
| — | 64% | 5% | 3% | 51% | 11% | 23% | 54% | bien | 1.5 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 33% | 18% | 19% | 59% | 31% | 5% | 26% | bien | 3.6 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| — | 19% | 10% | 2% | 59% | 40% | 3% | 23% | bien | 3.7 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 5% | 37% | 27% | 58% | 52% | 9% | 43% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| — | 23% | 18% | 10% | 57% | 49% | 7% | 24% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 17% | 7% | 2% | 48% | 26% | 4% | 20% | bien | 3.7 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 4% | 9% | 8% | 47% | 9% | 3% | 11% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 47% | 15% | 11% | 39% | 48% | 10% | 18% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 45% | 9% | 4% | 34% | 16% | 7% | 39% | bien | 1.2 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 45% | 7% | 8% | 36% | 23% | 7% | 18% | bien | 1.1 | Diana · ir_a(Diana, (una condición)), día 5, 16:00:36–16:18:36 · no se cumplió (se cortó o falló) |
| — | 6% | 34% | 6% | 32% | 12% | 15% | 11% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 5, 16:18:36–16:19:01 · se cumplió |
| — | 45% | 10% | 11% | 36% | 47% | 5% | 20% | bien | 3.9 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 44% | 5% | 3% | 37% | 10% | 26% | 45% | bien | 1.3 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:48:48 · se cumplió |
| — | 8% | 32% | 13% | 25% | 10% | 4% | 21% | bien | 3.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| — | 36% | 5% | 4% | 39% | 23% | 5% | 37% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 34% | 7% | 4% | 37% | 20% | 6% | 24% | bien | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 25% | 12% | 12% | 37% | 48% | 3% | 19% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 6% | 21% | 6% | 34% | 18% | 10% | 12% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 5, 16:18:36–16:19 · se cumplió |
| — | 4% | 23% | 4% | 26% | 13% | 3% | 13% | bien | 3.9 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:39:33–06:40:36 · se cumplió |
| — | 2% | 8% | 8% | 31% | 11% | 15% | 14% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:00:03–18:30:03 · se cumplió |
| — | 12% | 11% | 22% | 24% | 26% | 6% | 24% | bien | 1.0 | Ana · esperar(Ana, (una condición)), día 8, 07:39:36–07:57:06 · se cumplió |
| — | 6% | 10% | 6% | 29% | 10% | 3% | 14% | bien | 3.8 | Ana · tomar(Ana, un ramo de flores, 1), día 10, 07:50:32–07:51:36 · no se cumplió (se cortó o falló) |
| — | 13% | 9% | 3% | 28% | 33% | 4% | 20% | bien | 1.0 | Ana · esperar(Ana, (una condición)), día 6, 07:37:24–07:57:06 · se cumplió |
| — | 27% | 5% | 3% | 14% | 9% | 15% | 8% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 9, 07:46:12–08:07:30 · se cumplió |
| — | 3% | 16% | 5% | 22% | 8% | 8% | 8% | bien | 3.8 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 8, 16:47:33–16:47:54 · se cumplió |
| — | 4% | 14% | 5% | 24% | 11% | 12% | 11% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 11, 16:18:33–16:18:54 · se cumplió |
| — | 9% | 7% | 4% | 10% | 8% | 9% | 12% | bien | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:48:48 · se cumplió |
| — | 10% | 6% | 4% | 8% | 7% | 8% | 12% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
