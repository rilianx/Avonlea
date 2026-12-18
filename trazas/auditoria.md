# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

73 episodios · 36 para revisar · 167452 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ mano, cosas | 3% | 57% | **69%** | **92%** | 44% | 11% | 83% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 11:19:06–11:54:06 · se cumplió |
| ⚠ cuerpo, cosas, otra | 19% | **81%** | 34% | **75%** | 47% | **77%** | 68% | bien | 3.4 | Marilla · dar_recado(Marilla, Ana, (una condición), 12h), día 6, 07:25:42–07:26:42 · se cumplió |
| ⚠ mano, cosas | 9% | 41% | **81%** | **80%** | 21% | 28% | 25% | bien | 3.4 | Ana · dejar_de_seguir(Ana), día 11, 08:07:18–08:07:24 · se cumplió |
| ⚠ lugar, cosas | **91%** | 37% | 26% | **78%** | 29% | 8% | 50% | bien | 0.9 | Ana · quedarse(Ana, (una condición)), día 7, 10:21:18–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo | 22% | **80%** | 47% | 66% | 29% | 32% | 53% | bien | 3.6 | Ana · recibir(Ana, Diana), día 5, 16:17:42–16:18 · se cumplió |
| ⚠ mano | 6% | 14% | **80%** | 37% | 13% | 3% | 13% | bien | 3.8 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:54:36–06:55:36 · se cumplió |
| ⚠ mano | 13% | 13% | **80%** | 47% | 8% | 3% | 12% | bien | 3.6 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32:06–06:33:06 · se cumplió |
| ⚠ cuerpo, mano, cosas | 22% | **79%** | **67%** | **76%** | 60% | 8% | 57% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:18 · no se cumplió (se cortó o falló) |
| ⚠ otra | 60% | 11% | 29% | 64% | 18% | **88%** | 46% | bien | 1.1 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 10, 07:37:06–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ lugar, cosas | **89%** | 12% | 50% | **82%** | 26% | 4% | 55% | bien | 1.1 | Matthew · entrar_lena(Matthew), día 8, 17:55:54–18:00:12 · no se cumplió (se cortó o falló) |
| ⚠ mano, cosas | 14% | 12% | **68%** | **86%** | 26% | 5% | 33% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:06–07:49:06 · se cumplió |
| ⚠ lugar, cosas | **87%** | 39% | 40% | **82%** | 52% | 5% | 41% | bien | 3.8 | Matthew · partir_lena(Matthew), día 5, 17:54:12–18:02:18 · no se cumplió (se cortó o falló) |
| ⚠ lugar, cosas, otra | **87%** | 22% | 23% | **71%** | 54% | **72%** | 58% | bien | 1.1 | Diana · ir_a_clases_por(Diana, Ana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), La Cuesta del Huerto, la casa de los Barry), día 11, 07:26:54–15:59:36 · se cumplió |
| ⚠ cosas | 23% | 27% | 60% | **84%** | 33% | 5% | 62% | bien | 3.8 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:18–12:35:18 · se cumplió |
| ⚠ lugar, cosas | **85%** | 31% | 20% | **80%** | 30% | 46% | 73% | bien | 0.9 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 15:59:36–16:17:42 · no se cumplió (se cortó o falló) |
| ⚠ cuerpo, mano, cosas | 37% | **72%** | **62%** | **83%** | 44% | 4% | 37% | bien | 3.8 | Matthew · arreglar_cerca(Matthew), día 7, 06:35:30–07:02:54 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **84%** | 25% | 37% | 67% | 53% | 62% | 54% | bien | 1.1 | Diana · ir_a_clases_por(Diana, Ana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), La Cuesta del Huerto, la casa de los Barry), día 6, 07:26–15:59:36 · se cumplió |
| ⚠ mano | 14% | 45% | **73%** | 30% | 12% | 4% | 27% | bien | 3.8 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| ⚠ mano, cosas | 4% | 15% | **68%** | **82%** | 38% | 4% | 25% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:18–12:55:18 · se cumplió |
| ⚠ cuerpo | 3% | **72%** | 4% | 68% | 49% | 7% | 77% | bien | 3.8 | Diana · leer(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:31–19:01 · se cumplió |
| ⚠ lugar, cosas, otra | **82%** | 15% | 32% | **82%** | 39% | **82%** | 37% | bien | 1.1 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 10, 07:37:06–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ lugar, mano, cosas | **80%** | 17% | **61%** | **79%** | 72% | 7% | 30% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:57:36–08:29:06 · se cumplió |
| ⚠ mano, cosas | 24% | 23% | **70%** | **70%** | 30% | 4% | 33% | bien | 3.2 | Marilla · poner(Marilla, huevos, 12), día 5, 06:58:06–06:59:06 · se cumplió |
| ⚠ cuerpo, cosas | 15% | **67%** | 2% | **73%** | 34% | 4% | 46% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| ⚠ mano | 18% | 13% | **68%** | 62% | 51% | 13% | 25% | bien | 3.7 | Ana · arrear_la_vaca(Ana), día 7, 08:54:36–09:12:36 · se cumplió |
| ⚠ lugar | **78%** | 15% | 49% | 21% | 18% | 4% | 8% | bien | 1.1 | Matthew · entrar_lena(Matthew), día 5, 11:21:12–11:33:54 · se cumplió |
| ⚠ mano | 16% | 8% | **67%** | 23% | 18% | 11% | 20% | bien | 1.3 | Ana · esperar(Ana, (una condición)), día 6, 07:39–07:45:12 · se cumplió |
| ⚠ mano | 32% | 31% | **66%** | 61% | 15% | 6% | 16% | bien | 1.5 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:06 · se cumplió |
| ⚠ cosas | 52% | 10% | 58% | **75%** | 69% | 4% | 20% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| ⚠ mano | 21% | 10% | **65%** | 50% | 22% | 21% | 21% | bien | 3.8 | Matthew · arrear_la_vaca(Matthew), día 7, 08:57:30–09:17:18 · se cumplió |
| ⚠ lugar, mano | **75%** | 31% | **64%** | 55% | 28% | 45% | 38% | bien | 1.1 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 11, 07:39:12–15:42:30 · se cumplió |
| ⚠ cuerpo, cosas | 16% | **63%** | 2% | **71%** | 33% | 3% | 44% | bien | 3.7 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| ⚠ lugar | **74%** | 19% | 35% | 58% | 50% | 6% | 18% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:33–07:41:06 · se cumplió |
| ⚠ mano | 17% | 56% | **63%** | 47% | 17% | 41% | 23% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 8, 16:51–16:51:18 · se cumplió |
| ⚠ mano | 4% | 10% | **63%** | 60% | 8% | 3% | 11% | bien | 3.8 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| ⚠ mano | 28% | 20% | **61%** | 65% | 50% | 8% | 32% | bien | 3.7 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 46% | 21% | 60% | 38% | 16% | 17% | 10% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 11, 07:46:06–08:07:24 · se cumplió |
| — | 16% | 47% | 60% | 44% | 22% | 25% | 45% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 5, 16:17:42–16:18 · se cumplió |
| — | 13% | 21% | 60% | 36% | 13% | 41% | 21% | bien | 3.7 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 11, 16:50–16:50:18 · se cumplió |
| — | 40% | 28% | 60% | 52% | 57% | 10% | 25% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 24% | 7% | 59% | 47% | 51% | 3% | 17% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 67% | 24% | 27% | 55% | 20% | 7% | 48% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 12% | 7% | 57% | 13% | 8% | 12% | 21% | bien | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:48:48 · se cumplió |
| — | 29% | 20% | 56% | 56% | 34% | 4% | 24% | bien | 3.8 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 65% | 21% | 42% | 64% | 21% | 9% | 48% | bien | 1.0 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 29% | 20% | 55% | 59% | 49% | 11% | 46% | bien | 3.8 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:01:12–18:32:30 · se cumplió |
| — | 26% | 9% | 54% | 26% | 15% | 3% | 8% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 7, 07:29:48–07:47:12 · se cumplió |
| — | 64% | 8% | 29% | 29% | 26% | 5% | 30% | bien | 1.3 | Ana · ir_a_clases(Ana, Tejas Verdes), día 5, 07:52:24–15:42:30 · se cumplió |
| — | 9% | 4% | 53% | 7% | 6% | 8% | 13% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 13% | 25% | 52% | 58% | 18% | 50% | 40% | bien | 3.8 | Ana · jugar_con(Ana, Diana), día 5, 16:18–16:48 · se cumplió |
| — | 22% | 39% | 51% | 61% | 24% | 43% | 49% | bien | 3.8 | Diana · jugar_con(Diana, Ana), día 5, 16:18–16:48 · se cumplió |
| — | 15% | 33% | 51% | 42% | 15% | 39% | 32% | bien | 3.8 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 7, 16:35:54–16:36:12 · se cumplió |
| — | 26% | 49% | 48% | 60% | 13% | 19% | 26% | bien | 3.7 | Diana · recibir(Diana, Ana), día 7, 16:35:54–16:36:12 · se cumplió |
| — | 39% | 10% | 51% | 20% | 10% | 4% | 11% | bien | 1.3 | Matthew · dejar_la_leche(Matthew), día 5, 06:29:36–06:33:06 · se cumplió |
| — | 60% | 10% | 40% | 41% | 21% | 39% | 28% | bien | 1.2 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 6, 07:36:30–15:42:30 · se cumplió |
| — | 24% | 9% | 50% | 16% | 9% | 3% | 8% | bien | 1.3 | Matthew · dejar_la_leche(Matthew), día 5, 17:31:54–17:35:24 · se cumplió |
| — | 59% | 20% | 43% | 44% | 24% | 44% | 30% | bien | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 16:18–17:06 · se cumplió |
| — | 53% | 10% | 49% | 13% | 13% | 3% | 9% | bien | 1.2 | Marilla · recoger_huevos(Marilla), día 6, 13:28:18–13:36:12 · se cumplió |
| — | 39% | 13% | 48% | 35% | 21% | 18% | 25% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:45:12–08:06:24 · se cumplió |
| — | 56% | 11% | 34% | 35% | 19% | 31% | 43% | bien | 1.2 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 6, 07:36:30–07:45:12 · se cumplió |
| — | 56% | 14% | 35% | 29% | 16% | 28% | 45% | bien | 1.2 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 11, 07:39:12–07:46:06 · se cumplió |
| — | 52% | 9% | 24% | 42% | 17% | 25% | 51% | bien | 1.8 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:48:48 · se cumplió |
| — | 27% | 8% | 42% | 14% | 10% | 9% | 6% | bien | 1.3 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 6, 07:45:12–08:06:24 · se cumplió |
| — | 46% | 10% | 25% | 50% | 13% | 31% | 56% | bien | 1.4 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 41% | 8% | 33% | 48% | 28% | 16% | 48% | bien | 1.0 | Diana · ir_a(Diana, (una condición)), día 5, 15:59:36–16:17:42 · no se cumplió (se cortó o falló) |
| — | 34% | 37% | 31% | 44% | 24% | 3% | 26% | bien | 3.8 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 15:49:48–16:04:42 · no se cumplió (se cortó o falló) |
| — | 20% | 25% | 37% | 44% | 16% | 3% | 22% | bien | 3.7 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 17:06:18–17:27:36 · se cumplió |
| — | 32% | 15% | 33% | 43% | 13% | 5% | 17% | bien | 1.3 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:36 · se cumplió |
| — | 43% | 9% | 25% | 10% | 11% | 4% | 11% | bien | 1.2 | Marilla · recoger_huevos(Marilla), día 5, 06:52:06–06:59:06 · se cumplió |
| — | 8% | 13% | 31% | 29% | 17% | 3% | 19% | bien | 3.8 | Diana · cenar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 18:01–18:31 · se cumplió |
| — | 37% | 12% | 31% | 18% | 7% | 4% | 8% | bien | 1.1 | Matthew · entrar_lena(Matthew), día 5, 17:47:54–17:54:12 · se cumplió |
| — | 21% | 10% | 27% | 25% | 21% | 3% | 12% | bien | 3.9 | Matthew · arreglar_cerca(Matthew), día 8, 07:30:12–07:47:42 · se cumplió |
| — | 30% | 9% | 24% | 17% | 24% | 7% | 38% | bien | 1.3 | Diana · ir_a_clases(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:25–15:59:36 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
