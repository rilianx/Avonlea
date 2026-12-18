# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

63 episodios · 37 para revisar · 141176 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ lugar, cosas | **95%** | 38% | 32% | **81%** | 32% | 6% | 53% | bien | 1.0 | Ana · quedarse(Ana, (una condición)), día 7, 10:23:18–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 34% | 36% | **83%** | **75%** | 17% | 4% | 26% | bien | 3.4 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32:06–06:33:06 · se cumplió |
| ⚠ mano, cosas | 4% | 45% | **64%** | **91%** | 46% | 12% | 83% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:06–11:54:06 · se cumplió |
| ⚠ mano, cosas | 23% | 32% | **82%** | **89%** | 12% | 4% | 40% | bien | 3.1 | Marilla · poner(Marilla, huevos, 12), día 5, 06:58:06–06:59:06 · se cumplió |
| ⚠ mano, cosas | 11% | 11% | **82%** | **80%** | 59% | 5% | 26% | bien | 3.9 | Matthew · partir_lena(Matthew), día 6, 07:57–08:27 · se cumplió |
| ⚠ mano | 8% | 18% | **80%** | 35% | 20% | 3% | 16% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:54:36–06:55:36 · se cumplió |
| ⚠ cuerpo, mano, cosas | 31% | **78%** | **68%** | **82%** | 46% | 4% | 42% | bien | 3.8 | Matthew · arreglar_cerca(Matthew), día 7, 06:38:18–07:00:48 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 12% | 52% | **78%** | **72%** | 55% | 5% | 54% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:18 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 11% | 14% | **63%** | **87%** | 61% | 5% | 41% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:06–07:49:06 · se cumplió |
| ⚠ cosas, otra | 69% | 9% | 45% | **87%** | 40% | **81%** | 43% | bien | 1.1 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 8, 07:38:48–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ lugar, cosas | **86%** | 43% | 48% | **75%** | 52% | 5% | 43% | bien | 3.7 | Matthew · partir_lena(Matthew), día 5, 17:54:12–18:02:18 · no se cumplió (se cortó o falló) |
| ⚠ lugar, cosas | **86%** | 9% | 13% | **84%** | 28% | 63% | 52% | bien | 1.0 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 15:59:36–16:19:42 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, cosas | 16% | **74%** | 3% | **74%** | 39% | 4% | 50% | bien | 3.6 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| ⚠ cosas | 18% | 11% | 57% | **84%** | 47% | 10% | 37% | bien | 3.8 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:02:54–18:34:12 · se cumplió |
| ⚠ mano, cosas | 4% | 15% | **69%** | **83%** | 40% | 3% | 29% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:18–12:55:18 · se cumplió |
| ⚠ cuerpo, cosas | 17% | **73%** | 26% | **71%** | 42% | 7% | 76% | bien | 3.7 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 17:03–17:24:18 · se cumplió |
| ⚠ lugar | **84%** | 13% | 36% | 69% | 42% | 49% | 65% | bien | 1.2 | Diana · ir_a_clases_por(Diana, Ana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), La Cuesta del Huerto, la casa de los Barry), día 6, 07:29:48–15:59:36 · se cumplió |
| ⚠ cuerpo, mano | 19% | **65%** | **73%** | 66% | 28% | 28% | 58% | bien | 3.7 | Diana · jugar_con(Diana, Ana), día 5, 16:21:48–16:51:48 · se cumplió |
| ⚠ otra | 55% | 12% | 44% | 64% | 20% | **81%** | 39% | bien | 1.1 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 8, 07:38:48–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo | 4% | **71%** | 4% | 65% | 56% | 7% | 71% | bien | 3.8 | Diana · leer(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 17:09:48–17:39:48 · se cumplió |
| ⚠ cuerpo, mano, cosas | 31% | **71%** | **69%** | **77%** | 21% | 30% | 64% | bien | 3.6 | Diana · jugar_con(Diana, Ana), día 6, 16:21:48–16:51:48 · se cumplió |
| ⚠ mano | 12% | 59% | **71%** | 34% | 14% | 5% | 36% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| ⚠ mano | 46% | 10% | **70%** | 24% | 11% | 4% | 11% | bien | 1.2 | Matthew · dejar_la_leche(Matthew), día 5, 06:29:36–06:33:06 · se cumplió |
| ⚠ mano | 5% | 10% | **69%** | 43% | 8% | 3% | 12% | bien | 3.8 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| ⚠ mano | 31% | 23% | **68%** | 56% | 13% | 6% | 15% | bien | 1.5 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:06 · se cumplió |
| ⚠ otra | 19% | 20% | 44% | 64% | 42% | **77%** | 27% | bien | 3.8 | Ana · jugar_con(Ana, Diana), día 5, 16:26–16:53 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **77%** | 11% | 37% | 22% | 15% | 4% | 10% | bien | 1.1 | Matthew · entrar_lena(Matthew), día 5, 11:21:12–11:33:54 · se cumplió |
| ⚠ mano | 15% | 9% | **66%** | 36% | 27% | 13% | 25% | bien | 1.0 | Ana · esperar(Ana, (una condición)), día 6, 07:40:36–07:49 · se cumplió |
| ⚠ lugar, cosas | **76%** | 6% | 21% | **72%** | 21% | 66% | 50% | bien | 1.0 | Ana · ir_a_hablar_con(Ana, Matthew), día 8, 15:42:30–15:43:18 · no se cumplió (se cortó o falló) |
| ⚠ mano | 43% | 33% | **65%** | 67% | 69% | 12% | 50% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| ⚠ cosas | 14% | 15% | 60% | **74%** | 40% | 5% | 51% | bien | 3.9 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:18–12:35:18 · se cumplió |
| ⚠ cosas | 22% | 54% | 2% | **72%** | 31% | 4% | 37% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| ⚠ mano | 45% | 12% | **63%** | 37% | 39% | 10% | 21% | bien | 3.7 | Ana · arrear_la_vaca(Ana), día 7, 08:24:30–08:40:18 · se cumplió |
| ⚠ mano | 40% | 14% | **63%** | 55% | 40% | 19% | 25% | bien | 3.8 | Matthew · arrear_la_vaca(Matthew), día 7, 08:26:06–08:42:18 · se cumplió |
| ⚠ mano | 21% | 6% | **62%** | 43% | 34% | 3% | 13% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| ⚠ lugar | **72%** | 11% | 45% | 53% | 23% | 32% | 28% | bien | 1.1 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 6, 07:38:12–15:42:30 · se cumplió |
| ⚠ lugar | **71%** | 20% | 48% | 56% | 22% | 9% | 51% | bien | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 28% | 15% | 60% | 56% | 34% | 4% | 22% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 60% | 46% | 59% | 69% | 42% | 6% | 58% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:50:24–07:57 · se cumplió |
| — | 10% | 10% | 59% | 52% | 44% | 15% | 29% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:02:54–18:32:54 · se cumplió |
| — | 36% | 53% | 35% | 67% | 25% | 3% | 24% | bien | 3.8 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 15:49:48–16:04:42 · no se cumplió (se cortó o falló) |
| — | 45% | 8% | 58% | 58% | 63% | 4% | 20% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| — | 18% | 16% | 50% | 66% | 50% | 8% | 32% | bien | 3.7 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 67% | 9% | 37% | 34% | 24% | 6% | 41% | bien | 1.3 | Ana · ir_a_clases(Ana, Tejas Verdes), día 5, 07:52:24–15:42:30 · se cumplió |
| — | 66% | 7% | 40% | 50% | 24% | 6% | 30% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 16:58:48–17:00:48 · no se cumplió (se cortó o falló) |
| — | 12% | 8% | 56% | 11% | 7% | 12% | 17% | bien | 1.4 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 11% | 8% | 55% | 12% | 7% | 13% | 21% | bien | 1.4 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:48:48 · se cumplió |
| — | 60% | 23% | 30% | 46% | 20% | 8% | 48% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 30% | 8% | 50% | 34% | 15% | 3% | 9% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 8, 07:31:24–07:48:48 · se cumplió |
| — | 53% | 17% | 46% | 33% | 20% | 37% | 42% | bien | 1.2 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 6, 07:38:12–07:49 · se cumplió |
| — | 36% | 9% | 45% | 24% | 9% | 3% | 7% | bien | 1.2 | Matthew · dejar_la_leche(Matthew), día 5, 17:31:54–17:35:24 · se cumplió |
| — | 22% | 20% | 44% | 42% | 11% | 5% | 13% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:36 · se cumplió |
| — | 29% | 9% | 44% | 29% | 10% | 3% | 10% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 7, 07:27:36–07:50:06 · se cumplió |
| — | 43% | 10% | 43% | 29% | 21% | 22% | 24% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:49–08:10:12 · se cumplió |
| — | 49% | 7% | 18% | 13% | 11% | 3% | 8% | bien | 1.1 | Ana · entrar_lena(Ana), día 5, 17:44:18–17:51:36 · se cumplió |
| — | 44% | 13% | 31% | 47% | 11% | 30% | 54% | bien | 1.6 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 27% | 11% | 36% | 16% | 11% | 11% | 7% | bien | 1.3 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 6, 07:49–08:10:12 · se cumplió |
| — | 35% | 12% | 36% | 37% | 16% | 19% | 14% | bien | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 6, 16:19:42–17:09:48 · se cumplió |
| — | 29% | 9% | 31% | 18% | 21% | 6% | 60% | bien | 1.3 | Diana · ir_a_clases(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:25–15:59:36 · se cumplió |
| — | 31% | 12% | 31% | 25% | 16% | 16% | 12% | bien | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 16:19:42–17:09:48 · se cumplió |
| — | 37% | 12% | 30% | 38% | 14% | 24% | 42% | bien | 1.4 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:48:48 · se cumplió |
| — | 33% | 9% | 12% | 10% | 11% | 4% | 11% | bien | 1.2 | Marilla · recoger_huevos(Marilla), día 5, 06:52:06–06:59:06 · se cumplió |
| — | 29% | 9% | 19% | 9% | 10% | 5% | 6% | bien | 1.2 | Ana · recoger_huevos(Ana), día 6, 18:35:18–18:40:24 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
