# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

65 episodios · 32 para revisar · 149651 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ lugar, cosas | **95%** | 45% | 28% | **87%** | 32% | 7% | 42% | bien | 0.9 | Ana · quedarse(Ana, (una condición)), día 7, 10:25:36–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 4% | 55% | **61%** | **93%** | 40% | 9% | 83% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:06–11:54:06 · se cumplió |
| ⚠ lugar, cosas, otra | **83%** | 38% | 41% | **80%** | 26% | **91%** | 38% | bien | 1.0 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 15:59:36–16:17:42 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 15% | 15% | **66%** | **89%** | 52% | 6% | 45% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:06–07:49:06 · se cumplió |
| ⚠ mano | 24% | 56% | **79%** | 62% | 14% | 4% | 21% | bien | 3.5 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32:06–06:33:06 · se cumplió |
| ⚠ mano, cosas | 22% | 17% | **79%** | **72%** | 11% | 4% | 36% | bien | 3.2 | Marilla · poner(Marilla, huevos, 12), día 5, 06:58:06–06:59:06 · se cumplió |
| ⚠ mano, cosas | 4% | 16% | **64%** | **88%** | 57% | 5% | 36% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:18–12:55:18 · se cumplió |
| ⚠ mano | 8% | 19% | **78%** | 35% | 17% | 3% | 12% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:54:36–06:55:36 · se cumplió |
| ⚠ mano | 8% | 48% | **78%** | 34% | 11% | 4% | 24% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| ⚠ lugar, cosas | **87%** | 58% | 53% | **84%** | 54% | 5% | 47% | bien | 3.8 | Matthew · partir_lena(Matthew), día 5, 17:54:12–18:02:18 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, mano, cosas | 40% | **76%** | **69%** | **82%** | 36% | 5% | 40% | bien | 3.7 | Matthew · arreglar_cerca(Matthew), día 7, 06:35:30–07:02:54 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, mano, cosas | 14% | **60%** | **75%** | **77%** | 59% | 5% | 51% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:18 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 58% | 13% | **75%** | **84%** | 66% | 8% | 40% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:57:36–08:29:06 · se cumplió |
| ⚠ lugar | **85%** | 22% | 19% | 66% | 46% | 60% | 55% | bien | 1.1 | Diana · ir_a_clases_por(Diana, Ana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), La Cuesta del Huerto, la casa de los Barry), día 8, 07:26–15:59:36 · se cumplió |
| ⚠ cuerpo, otra | 16% | **63%** | 35% | 53% | 13% | **82%** | 37% | bien | 3.7 | Marilla · dar_recado(Marilla, Ana, (una condición), 12h), día 6, 07:25:24–07:26:24 · se cumplió |
| ⚠ mano | 45% | 17% | **73%** | 41% | 33% | 12% | 20% | bien | 3.8 | Ana · arrear_la_vaca(Ana), día 7, 08:36:24–08:52:12 · se cumplió |
| ⚠ mano | 10% | 18% | **71%** | 45% | 15% | 5% | 22% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 9, 11:59:36–12:00:36 · no se cumplió (se cortó o falló) |
| ⚠ mano | 24% | 22% | **71%** | 56% | 13% | 6% | 20% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:06 · se cumplió |
| ⚠ cosas | 15% | 15% | 56% | **79%** | 36% | 5% | 56% | bien | 3.9 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:18–12:35:18 · se cumplió |
| ⚠ lugar | **80%** | 18% | 47% | 59% | 53% | 64% | 51% | bien | 1.2 | Diana · ir_a_clases_por(Diana, Ana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), La Cuesta del Huerto, la casa de los Barry), día 6, 07:29–15:59:36 · se cumplió |
| ⚠ lugar | **78%** | 11% | 46% | 58% | 27% | 52% | 36% | bien | 1.2 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 8, 07:38:42–15:42:30 · se cumplió |
| ⚠ mano | 27% | 9% | **68%** | 19% | 8% | 4% | 11% | bien | 1.3 | Matthew · dejar_la_leche(Matthew), día 5, 06:29:36–06:33:06 · se cumplió |
| ⚠ mano | 4% | 9% | **66%** | 40% | 8% | 3% | 12% | bien | 3.8 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| ⚠ mano | 20% | 8% | **65%** | 27% | 23% | 10% | 21% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:38:36–07:48:12 · se cumplió |
| ⚠ cuerpo, cosas | 17% | **64%** | 2% | **71%** | 29% | 4% | 37% | bien | 3.7 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| ⚠ cosas | 22% | 54% | 2% | **74%** | 36% | 3% | 35% | bien | 3.7 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| ⚠ mano, cosas | 36% | 33% | **65%** | **72%** | 73% | 11% | 49% | bien | 3.7 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| ⚠ mano | 28% | 15% | **65%** | 57% | 25% | 4% | 21% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| ⚠ lugar | **73%** | 17% | 51% | 18% | 12% | 4% | 8% | bien | 1.2 | Matthew · entrar_lena(Matthew), día 5, 11:21:12–11:33:54 · se cumplió |
| ⚠ cosas | 33% | 54% | 37% | **71%** | 27% | 3% | 24% | bien | 3.7 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 15:49:48–16:04:42 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **71%** | 22% | 38% | 59% | 23% | 10% | 56% | bien | 1.0 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| ⚠ lugar | **71%** | 11% | 40% | 51% | 23% | 46% | 34% | bien | 1.1 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 6, 07:36:12–15:42:30 · se cumplió |
| — | 70% | 16% | 37% | 60% | 18% | 6% | 54% | bien | 1.1 | Matthew · entrar_lena(Matthew), día 8, 17:56:54–18:00:12 · no se cumplió (se cortó o falló) |
| — | 36% | 12% | 59% | 42% | 21% | 17% | 21% | bien | 3.9 | Matthew · arrear_la_vaca(Matthew), día 7, 08:37:36–08:53:54 · se cumplió |
| — | 65% | 25% | 33% | 38% | 19% | 6% | 46% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 11% | 6% | 55% | 11% | 7% | 10% | 21% | bien | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:48:48 · se cumplió |
| — | 65% | 10% | 44% | 51% | 33% | 5% | 16% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:33–07:41:06 · se cumplió |
| — | 16% | 15% | 46% | 62% | 47% | 8% | 27% | bien | 3.7 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 50% | 8% | 53% | 61% | 49% | 5% | 14% | bien | 3.9 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| — | 27% | 8% | 53% | 19% | 7% | 3% | 8% | bien | 1.2 | Matthew · dejar_la_leche(Matthew), día 5, 17:31:54–17:35:24 · se cumplió |
| — | 60% | 7% | 39% | 53% | 23% | 8% | 36% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 16:58:48–17:00:48 · no se cumplió (se cortó o falló) |
| — | 9% | 5% | 50% | 6% | 7% | 6% | 11% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 16% | 17% | 42% | 59% | 50% | 10% | 37% | bien | 3.9 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:00:54–18:32:12 · se cumplió |
| — | 60% | 8% | 28% | 29% | 22% | 6% | 40% | bien | 1.2 | Ana · ir_a_clases(Ana, Tejas Verdes), día 5, 07:52:24–15:42:30 · se cumplió |
| — | 47% | 12% | 49% | 31% | 31% | 19% | 25% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:48:12–08:09:24 · se cumplió |
| — | 20% | 7% | 48% | 51% | 60% | 2% | 17% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 53% | 10% | 33% | 55% | 14% | 22% | 59% | bien | 1.5 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:48:48 · se cumplió |
| — | 46% | 14% | 45% | 37% | 16% | 30% | 50% | bien | 1.2 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 6, 07:36:12–07:48:12 · se cumplió |
| — | 51% | 13% | 45% | 32% | 17% | 32% | 49% | bien | 1.2 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 8, 07:38:42–07:45:12 · se cumplió |
| — | 45% | 14% | 18% | 52% | 65% | 5% | 28% | bien | 3.8 | Diana · leer(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 16:51–17:39 · se cumplió |
| — | 24% | 7% | 42% | 9% | 10% | 7% | 6% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 6, 07:48:12–08:09:24 · se cumplió |
| — | 51% | 9% | 25% | 46% | 12% | 28% | 56% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 26% | 8% | 41% | 12% | 10% | 11% | 7% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 8, 07:45:12–08:06:24 · se cumplió |
| — | 28% | 9% | 41% | 23% | 16% | 2% | 9% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 7, 07:29:48–07:47:12 · se cumplió |
| — | 10% | 8% | 39% | 36% | 13% | 2% | 11% | bien | 3.9 | Diana · cenar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:04–18:34 · se cumplió |
| — | 14% | 24% | 37% | 40% | 30% | 43% | 53% | bien | 3.8 | Ana · jugar_con(Ana, Diana), día 5, 16:21–16:51 · se cumplió |
| — | 31% | 12% | 37% | 15% | 9% | 3% | 7% | bien | 1.2 | Matthew · entrar_lena(Matthew), día 5, 17:47:54–17:54:12 · se cumplió |
| — | 22% | 19% | 33% | 38% | 10% | 5% | 14% | bien | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:36 · se cumplió |
| — | 13% | 17% | 32% | 28% | 18% | 31% | 41% | bien | 3.8 | Ana · jugar_con(Ana, Diana), día 6, 16:20–16:50 · se cumplió |
| — | 8% | 27% | 30% | 35% | 22% | 3% | 18% | bien | 3.8 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 17:06–17:27:18 · se cumplió |
| — | 23% | 10% | 28% | 18% | 23% | 6% | 49% | bien | 1.3 | Diana · ir_a_clases(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:25–15:59:36 · se cumplió |
| — | 22% | 12% | 27% | 34% | 18% | 3% | 13% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 8, 07:31:18–07:48:48 · se cumplió |
| — | 14% | 14% | 24% | 13% | 14% | 8% | 7% | bien | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 7, 15:45:48–16:56 · se cumplió |
| — | 28% | 6% | 14% | 8% | 7% | 3% | 8% | bien | 1.1 | Marilla · recoger_huevos(Marilla), día 6, 13:26:24–13:33:18 · se cumplió |
| — | 26% | 7% | 18% | 9% | 9% | 3% | 14% | bien | 1.2 | Marilla · recoger_huevos(Marilla), día 5, 06:52:06–06:59:06 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
