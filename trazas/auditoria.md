# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 6 para revisar · 84874 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cosas, orden | 59% | 48% | 24% | **70%** | 46% | 11% | 67% | **platos sucios cambia 96 s antes del final** | 3.8 | Matthew · desayunar(Matthew, la cocina de Tejas Verdes), día 9, 07:02:12–07:29:23 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 4% | 59% | 52% | **95%** | 47% | 9% | 84% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ cosas | 15% | 19% | 39% | **84%** | 59% | 4% | 38% | bien | 3.5 | Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió |
| ⚠ cosas | 3% | 13% | 10% | **83%** | 37% | 5% | 41% | bien | 3.8 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ lugar | **78%** | 9% | 5% | 65% | 24% | 7% | 46% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 7, 10:24–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 43% | 9% | 3% | **75%** | 17% | 64% | 38% | bien | 3.7 | Ana · guiar(Ana, Dolly), día 7, 07:31:30–07:32:30 · se cumplió |
| — | 62% | 5% | 3% | 40% | 9% | 24% | 54% | bien | 1.4 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 5% | 39% | 29% | 60% | 44% | 10% | 37% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| — | 60% | 11% | 5% | 39% | 26% | 8% | 43% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 25% | 17% | 8% | 58% | 43% | 8% | 23% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 18% | 7% | 2% | 53% | 27% | 3% | 18% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 23% | 41% | 8% | 49% | 13% | 32% | 28% | bien | 3.7 | Matthew · recibir(Matthew, Ana, un ramo de flores, 1), día 5, 17:10:06–17:10:36 · se cumplió |
| — | 35% | 18% | 19% | 50% | 29% | 4% | 19% | bien | 3.5 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| — | 51% | 6% | 3% | 44% | 12% | 22% | 60% | bien | 1.5 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:49:48 · se cumplió |
| — | 51% | 6% | 3% | 49% | 23% | 9% | 33% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 16:58:48–17:00:48 · no se cumplió (se cortó o falló) |
| — | 49% | 9% | 5% | 30% | 23% | 18% | 22% | bien | 1.0 | Ana · esperar(Ana, (una condición)), día 8, 07:45:12–08:06:24 · se cumplió |
| — | 13% | 9% | 6% | 48% | 10% | 19% | 12% | bien | 3.8 | Ana · soltar_la_cuerda(Ana, Dolly), día 7, 07:34:40–07:35:12 · se cumplió |
| — | 45% | 20% | 14% | 48% | 47% | 9% | 22% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 10% | 37% | 17% | 31% | 8% | 3% | 29% | bien | 3.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| — | 21% | 6% | 2% | 47% | 36% | 3% | 19% | bien | 3.8 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 4% | 7% | 9% | 46% | 8% | 3% | 11% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 45% | 11% | 5% | 30% | 15% | 7% | 41% | bien | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 13% | 19% | 7% | 40% | 12% | 17% | 23% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 5, 17:10:06–17:10:30 · se cumplió |
| — | 6% | 30% | 6% | 26% | 13% | 23% | 11% | bien | 3.7 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 6, 16:18:36–16:19:01 · se cumplió |
| — | 3% | 9% | 8% | 39% | 9% | 7% | 9% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:00:03–18:30:03 · se cumplió |
| — | 2% | 10% | 6% | 39% | 46% | 2% | 15% | bien | 3.9 | Marilla · lavar_platos(Marilla), día 5, 07:44:02–08:04:06 · se cumplió |
| — | 36% | 5% | 3% | 37% | 18% | 6% | 29% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 5% | 26% | 4% | 35% | 31% | 12% | 17% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 11, 16:21:35–16:22 · se cumplió |
| — | 5% | 9% | 6% | 36% | 8% | 3% | 8% | bien | 3.9 | Diana · cenar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:00:36–18:30:36 · se cumplió |
| — | 31% | 13% | 19% | 34% | 41% | 5% | 19% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 34% | 7% | 5% | 28% | 18% | 7% | 27% | bien | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 34% | 5% | 2% | 16% | 15% | 10% | 10% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 9, 07:44:54–08:06:06 · se cumplió |
| — | 9% | 18% | 8% | 32% | 12% | 15% | 15% | bien | 3.8 | Ana · regalar(Ana, Matthew, un ramo de flores, 1), día 7, 09:23:15–09:23:36 · se cumplió |
| — | 6% | 18% | 5% | 31% | 20% | 10% | 17% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 6, 16:18:36–16:19 · se cumplió |
| — | 4% | 17% | 6% | 27% | 12% | 14% | 12% | bien | 3.9 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 9, 16:47:36–16:48 · se cumplió |
| — | 4% | 15% | 4% | 23% | 9% | 3% | 11% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:39:33–06:40:36 · se cumplió |
| — | 26% | 5% | 2% | 18% | 7% | 11% | 8% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 8, 07:45:12–08:06:24 · se cumplió |
| — | 14% | 10% | 3% | 20% | 15% | 9% | 15% | bien | 1.2 | Ana · esperar(Ana, (una condición)), día 8, 07:40:54–07:45:12 · se cumplió |
| — | 10% | 8% | 4% | 9% | 8% | 9% | 14% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:49:48 · se cumplió |
| — | 13% | 6% | 3% | 7% | 7% | 8% | 18% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
