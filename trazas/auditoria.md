# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

63 episodios · 35 para revisar · 141459 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ mano, cosas | 8% | 50% | **67%** | **95%** | 52% | 5% | 49% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:18 · no se cumplió (se cortó o falló) |
| ⚠ mano | 26% | 44% | **84%** | 59% | 17% | 5% | 22% | bien | 3.5 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32:06–06:33:06 · se cumplió |
| ⚠ lugar, cosas | **93%** | 34% | 27% | **80%** | 34% | 8% | 46% | bien | 1.0 | Ana · quedarse(Ana, (una condición)), día 7, 10:23:18–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 4% | 52% | **68%** | **91%** | 39% | 12% | 81% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:06–11:54:06 · se cumplió |
| ⚠ mano, cosas | 10% | 10% | **81%** | **75%** | 44% | 6% | 24% | bien | 3.9 | Matthew · partir_lena(Matthew), día 6, 07:57–08:27 · se cumplió |
| ⚠ mano | 24% | 23% | **80%** | 61% | 9% | 4% | 29% | bien | 3.3 | Marilla · poner(Marilla, huevos, 12), día 5, 06:58:06–06:59:06 · se cumplió |
| ⚠ lugar, cosas | **83%** | 47% | 50% | **89%** | 56% | 6% | 56% | bien | 3.7 | Matthew · partir_lena(Matthew), día 5, 17:54:12–18:02:18 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 20% | 20% | 40% | **87%** | 55% | 14% | 40% | bien | 3.8 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:02:54–18:34:12 · se cumplió |
| ⚠ lugar, cosas | **88%** | 9% | 17% | **86%** | 32% | 60% | 52% | bien | 0.9 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 15:59:36–16:19:42 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, cosas | 35% | **76%** | 53% | **84%** | 36% | 3% | 41% | bien | 3.8 | Matthew · arreglar_cerca(Matthew), día 7, 06:38:18–07:00:48 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, mano, cosas | 24% | **76%** | **68%** | **76%** | 21% | 36% | 65% | bien | 3.6 | Diana · jugar_con(Diana, Ana), día 6, 16:21:48–16:51:48 · se cumplió |
| ⚠ mano, cosas | 4% | 16% | **75%** | **85%** | 23% | 8% | 23% | bien | 3.7 | Marilla · lavar_platos(Marilla), día 5, 12:35:18–12:55:18 · se cumplió |
| ⚠ cosas, otra | 57% | 12% | 46% | **72%** | 25% | **85%** | 39% | bien | 1.1 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 8, 07:38:48–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas, otra | 70% | 12% | 57% | **85%** | 46% | **79%** | 39% | bien | 1.2 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 8, 07:38:48–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ mano | 22% | 11% | **75%** | 51% | 31% | 13% | 29% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:40:36–07:49 · se cumplió |
| ⚠ mano, cosas | 18% | 11% | **64%** | **84%** | 30% | 5% | 40% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:06–07:49:06 · se cumplió |
| ⚠ mano | 6% | 16% | **74%** | 37% | 20% | 4% | 13% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:54:36–06:55:36 · se cumplió |
| ⚠ mano | 22% | 29% | **73%** | 56% | 13% | 5% | 15% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:06 · se cumplió |
| ⚠ otra | 21% | 29% | 37% | 68% | 43% | **82%** | 35% | bien | 3.7 | Ana · jugar_con(Ana, Diana), día 5, 16:26–16:53 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **82%** | 13% | 32% | 64% | 42% | 54% | 58% | bien | 1.2 | Diana · ir_a_clases_por(Diana, Ana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), La Cuesta del Huerto, la casa de los Barry), día 6, 07:29:48–15:59:36 · se cumplió |
| ⚠ mano, cosas | 14% | 15% | **71%** | **80%** | 30% | 5% | 60% | bien | 3.9 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:18–12:35:18 · se cumplió |
| ⚠ mano | 4% | 14% | **70%** | 55% | 8% | 3% | 13% | bien | 3.8 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| ⚠ cuerpo | 4% | **69%** | 4% | 62% | 52% | 6% | 74% | bien | 3.8 | Diana · leer(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 17:09:48–17:39:48 · se cumplió |
| ⚠ cuerpo, cosas | 17% | **68%** | 21% | **70%** | 51% | 3% | 73% | bien | 3.8 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 17:03–17:24:18 · se cumplió |
| ⚠ cuerpo, mano | 22% | **68%** | **67%** | 69% | 26% | 30% | 62% | bien | 3.7 | Diana · jugar_con(Diana, Ana), día 5, 16:21:48–16:51:48 · se cumplió |
| ⚠ lugar | **79%** | 10% | 48% | 57% | 25% | 43% | 27% | bien | 1.2 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 6, 07:38:12–15:42:30 · se cumplió |
| ⚠ mano | 11% | 48% | **68%** | 28% | 11% | 4% | 19% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| ⚠ lugar | **75%** | 19% | 37% | 63% | 32% | 10% | 62% | bien | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| ⚠ mano, cosas | 46% | 30% | **65%** | **74%** | 65% | 12% | 46% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| ⚠ cosas | 69% | 7% | 15% | **73%** | 20% | 69% | 42% | bien | 1.1 | Ana · ir_a_hablar_con(Ana, Matthew), día 8, 15:42:30–15:43:18 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, cosas | 12% | **62%** | 2% | **71%** | 26% | 17% | 40% | bien | 3.8 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| ⚠ mano | 27% | 18% | **62%** | 50% | 41% | 3% | 24% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| ⚠ mano | 43% | 16% | **62%** | 46% | 39% | 10% | 24% | bien | 3.8 | Ana · arrear_la_vaca(Ana), día 7, 08:24:30–08:40:18 · se cumplió |
| ⚠ mano | 14% | 8% | **61%** | 12% | 9% | 13% | 17% | bien | 1.4 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| ⚠ lugar | **71%** | 13% | 50% | 17% | 12% | 4% | 9% | bien | 1.1 | Matthew · entrar_lena(Matthew), día 5, 11:21:12–11:33:54 · se cumplió |
| — | 42% | 15% | 60% | 51% | 47% | 18% | 27% | bien | 3.8 | Matthew · arrear_la_vaca(Matthew), día 7, 08:26:06–08:42:18 · se cumplió |
| — | 10% | 9% | 59% | 50% | 57% | 13% | 37% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:02:54–18:32:54 · se cumplió |
| — | 69% | 44% | 56% | 63% | 39% | 5% | 60% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:50:24–07:57 · se cumplió |
| — | 68% | 10% | 45% | 30% | 27% | 5% | 39% | bien | 1.3 | Ana · ir_a_clases(Ana, Tejas Verdes), día 5, 07:52:24–15:42:30 · se cumplió |
| — | 64% | 6% | 26% | 47% | 21% | 7% | 35% | bien | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 16:58:48–17:00:48 · no se cumplió (se cortó o falló) |
| — | 10% | 9% | 54% | 11% | 8% | 13% | 17% | bien | 1.4 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:48:48 · se cumplió |
| — | 17% | 47% | 4% | 63% | 27% | 15% | 28% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 20% | 8% | 51% | 63% | 53% | 2% | 17% | bien | 3.9 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 44% | 9% | 54% | 57% | 63% | 5% | 16% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| — | 26% | 53% | 37% | 63% | 37% | 2% | 22% | bien | 3.8 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 15:49:48–16:04:42 · no se cumplió (se cortó o falló) |
| — | 20% | 14% | 50% | 62% | 40% | 8% | 20% | bien | 3.8 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 56% | 24% | 26% | 36% | 19% | 9% | 42% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 36% | 10% | 46% | 40% | 21% | 20% | 25% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:49–08:10:12 · se cumplió |
| — | 23% | 4% | 46% | 18% | 6% | 2% | 8% | bien | 1.3 | Matthew · dejar_la_leche(Matthew), día 5, 06:29:36–06:33:06 · se cumplió |
| — | 26% | 9% | 45% | 31% | 11% | 3% | 9% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 7, 07:27:36–07:50:06 · se cumplió |
| — | 53% | 14% | 45% | 34% | 24% | 31% | 38% | bien | 1.2 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 6, 07:38:12–07:49 · se cumplió |
| — | 28% | 11% | 43% | 32% | 19% | 4% | 13% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 8, 07:31:24–07:48:48 · se cumplió |
| — | 52% | 7% | 16% | 15% | 11% | 3% | 7% | bien | 1.1 | Ana · entrar_lena(Ana), día 5, 17:44:18–17:51:36 · se cumplió |
| — | 31% | 14% | 41% | 27% | 18% | 18% | 12% | bien | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 6, 16:19:42–17:09:48 · se cumplió |
| — | 20% | 6% | 41% | 12% | 5% | 2% | 6% | bien | 1.2 | Matthew · dejar_la_leche(Matthew), día 5, 17:31:54–17:35:24 · se cumplió |
| — | 50% | 11% | 35% | 44% | 13% | 34% | 48% | bien | 1.8 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 21% | 23% | 36% | 43% | 13% | 5% | 13% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:36 · se cumplió |
| — | 29% | 9% | 35% | 15% | 9% | 8% | 6% | bien | 1.3 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 6, 07:49–08:10:12 · se cumplió |
| — | 33% | 11% | 34% | 37% | 12% | 23% | 51% | bien | 1.4 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:48:48 · se cumplió |
| — | 33% | 14% | 34% | 33% | 17% | 18% | 14% | bien | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 16:19:42–17:09:48 · se cumplió |
| — | 32% | 11% | 27% | 20% | 23% | 5% | 48% | bien | 1.3 | Diana · ir_a_clases(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:25–15:59:36 · se cumplió |
| — | 30% | 11% | 19% | 11% | 10% | 5% | 7% | bien | 1.2 | Ana · recoger_huevos(Ana), día 6, 18:35:18–18:40:24 · se cumplió |
| — | 28% | 8% | 12% | 10% | 10% | 3% | 16% | bien | 1.2 | Marilla · recoger_huevos(Marilla), día 5, 06:52:06–06:59:06 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
