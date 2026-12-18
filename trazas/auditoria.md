# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 7 para revisar · 84355 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cuerpo, mano, cosas, otra | 7% | **93%** | **73%** | **95%** | 39% | **79%** | 51% | bien | 3.7 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 6, 17:05:30–17:05:46 · no se cumplió (se cortó o falló) |
| ⚠ cosas, corte | 4% | 59% | 54% | **94%** | 47% | 10% | **86%** | bien | 3.7 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ lugar, cosas | **89%** | 13% | 5% | **78%** | 27% | 8% | 39% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 7, 10:20:42–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 4% | 18% | 9% | **87%** | 39% | 5% | 47% | bien | 3.8 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ cosas | 17% | 17% | 37% | **86%** | 62% | 4% | 51% | bien | 3.4 | Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió |
| ⚠ cosas | 43% | 16% | 4% | **73%** | 25% | 54% | 40% | bien | 1.1 | Ana · ir_a_hablar_con(Ana, Matthew), día 8, 17:04:06–17:07:36 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **71%** | 7% | 4% | 39% | 10% | 16% | 55% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 57% | 7% | 3% | 64% | 27% | 52% | 39% | bien | 3.8 | Ana · guiar(Ana, Dolly), día 8, 15:50:51–15:51:54 · se cumplió |
| — | 35% | 20% | 12% | 62% | 69% | 10% | 40% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 62% | 11% | 4% | 39% | 18% | 7% | 37% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 32% | 14% | 9% | 60% | 41% | 7% | 23% | bien | 3.7 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 21% | 9% | 2% | 59% | 34% | 4% | 19% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 4% | 31% | 25% | 56% | 47% | 11% | 38% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| — | 56% | 7% | 4% | 46% | 11% | 19% | 51% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:49:48 · se cumplió |
| — | 13% | 45% | 5% | 41% | 18% | 28% | 24% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 6, 17:35:46–17:36:12 · se cumplió |
| — | 29% | 44% | 8% | 48% | 12% | 33% | 28% | bien | 3.6 | Matthew · recibir(Matthew, Ana, un ramo de flores, 1), día 5, 17:10:06–17:10:36 · se cumplió |
| — | 52% | 6% | 3% | 51% | 20% | 9% | 20% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 16:58:48–17:00:48 · no se cumplió (se cortó o falló) |
| — | 11% | 39% | 14% | 32% | 8% | 4% | 22% | bien | 3.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| — | 48% | 10% | 4% | 35% | 32% | 25% | 30% | bien | 0.9 | Ana · esperar(Ana, (una condición)), día 11, 07:47:54–08:09:06 · se cumplió |
| — | 13% | 19% | 7% | 47% | 16% | 19% | 20% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 5, 17:10:06–17:10:30 · se cumplió |
| — | 12% | 7% | 2% | 46% | 24% | 3% | 24% | bien | 3.8 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 47% | 10% | 4% | 36% | 15% | 8% | 43% | bien | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 24% | 14% | 14% | 45% | 31% | 4% | 24% | bien | 3.6 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| — | 16% | 12% | 8% | 45% | 13% | 18% | 18% | bien | 3.9 | Ana · soltar_la_cuerda(Ana, Dolly), día 8, 15:54:01–15:54:36 · se cumplió |
| — | 36% | 6% | 4% | 43% | 16% | 6% | 36% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 4% | 10% | 8% | 42% | 7% | 3% | 10% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 2% | 7% | 5% | 39% | 32% | 2% | 10% | bien | 3.9 | Marilla · lavar_platos(Marilla), día 5, 07:44:02–08:04:06 · se cumplió |
| — | 6% | 29% | 14% | 34% | 17% | 28% | 27% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 11, 16:26:59–16:27:24 · se cumplió |
| — | 3% | 8% | 7% | 38% | 7% | 2% | 7% | bien | 3.9 | Diana · cenar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:00:36–18:30:36 · se cumplió |
| — | 22% | 12% | 11% | 36% | 39% | 3% | 16% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 33% | 8% | 4% | 34% | 19% | 6% | 28% | bien | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 4% | 23% | 5% | 31% | 12% | 3% | 13% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:39:33–06:40:36 · se cumplió |
| — | 6% | 20% | 7% | 29% | 10% | 13% | 11% | bien | 3.8 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 9, 16:51:51–16:52:12 · se cumplió |
| — | 9% | 17% | 6% | 24% | 9% | 9% | 10% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 6, 17:35:46–17:36:06 · se cumplió |
| — | 5% | 14% | 7% | 26% | 11% | 12% | 16% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 7, 17:44:26–17:44:48 · se cumplió |
| — | 3% | 8% | 7% | 26% | 6% | 7% | 8% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:00:03–18:30:03 · se cumplió |
| — | 23% | 4% | 2% | 23% | 12% | 10% | 9% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 11, 07:47:54–08:09:06 · se cumplió |
| — | 11% | 8% | 4% | 20% | 14% | 10% | 17% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 11, 07:42–07:47:54 · se cumplió |
| — | 10% | 5% | 3% | 8% | 6% | 8% | 17% | bien | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 9% | 5% | 4% | 7% | 7% | 9% | 14% | bien | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
