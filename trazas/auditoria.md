# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

60 episodios · 18 para revisar · 127295 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|
| ⚠ mano, cosas | 18% | 22% | **70%** | **94%** | 13% | 9% | 67% | 1.9 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:54:36–06:55:36 · se cumplió |
| ⚠ lugar, cosas | **93%** | 36% | 31% | **81%** | 28% | 5% | 40% | 1.0 | Ana · quedarse(Ana, (una condición)), día 7, 10:23:18–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 68% | 22% | 32% | **92%** | 39% | 9% | 72% | 1.9 | Matthew · partir_lena(Matthew), día 5, 17:54:12–18:02:18 · no se cumplió (se cortó o falló) |
| ⚠ lugar, cosas, otra | **73%** | 11% | 49% | **89%** | 50% | **83%** | 40% | 1.1 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 8, 07:38:48–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ otra | 60% | 12% | 39% | 68% | 21% | **84%** | 35% | 1.1 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 8, 07:38:48–07:57:06 · no se cumplió (se cortó o falló) |
| ⚠ mano | 19% | 24% | **74%** | 32% | 16% | 4% | 23% | 2.1 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 15:49:48–16:04:42 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **84%** | 13% | 33% | 68% | 44% | 54% | 56% | 1.2 | Diana · ir_a_clases_por(Diana, Ana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), La Cuesta del Huerto, la casa de los Barry), día 6, 07:29:48–15:59:36 · se cumplió |
| ⚠ cosas | 24% | 8% | 19% | **80%** | 9% | 3% | 52% | 1.9 | Matthew · arreglar_cerca(Matthew), día 7, 06:38:18–07:00:48 · no se cumplió (se cortó o falló) |
| ⚠ lugar | **80%** | 29% | 43% | 19% | 15% | 4% | 8% | 1.1 | Matthew · entrar_lena(Matthew), día 5, 11:21:12–11:33:54 · se cumplió |
| ⚠ cosas | 21% | 35% | 27% | **78%** | 19% | 5% | 33% | 2.1 | Marilla · poner(Marilla, huevos, 12), día 5, 06:58:06–06:59:06 · se cumplió |
| ⚠ cosas | 13% | 21% | 31% | **77%** | 27% | 5% | 65% | 1.6 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:18–12:35:18 · se cumplió |
| ⚠ lugar | **78%** | 11% | 47% | 59% | 24% | 37% | 30% | 1.2 | Ana · ir_a_clases_con(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), Tejas Verdes), día 6, 07:38:12–15:42:30 · se cumplió |
| ⚠ mano | 20% | 7% | **65%** | 34% | 28% | 14% | 23% | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:40:36–07:49 · se cumplió |
| ⚠ lugar | **75%** | 9% | 37% | 37% | 33% | 6% | 43% | 1.3 | Ana · ir_a_clases(Ana, Tejas Verdes), día 5, 07:52:24–15:42:30 · se cumplió |
| ⚠ mano | 6% | 10% | **64%** | 7% | 6% | 2% | 10% | 1.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| ⚠ otra | 42% | 37% | 35% | 58% | 23% | **72%** | 54% | 1.4 | Ana · jugar_con(Ana, Diana), día 5, 16:26–16:53 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 6% | 17% | 34% | **71%** | 22% | 17% | 54% | 1.8 | Marilla · cocinar(Marilla), día 5, 11:19:06–12:05:18 · se cumplió |
| ⚠ mano | 36% | 25% | **61%** | 57% | 38% | 7% | 63% | 2.0 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 70% | 28% | 33% | 52% | 22% | 9% | 53% | 1.1 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 23% | 8% | 60% | 19% | 7% | 3% | 7% | 1.3 | Matthew · dejar_la_leche(Matthew), día 5, 06:29:36–06:33:06 · se cumplió |
| — | 21% | 10% | 59% | 35% | 7% | 3% | 11% | 1.6 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:06 · se cumplió |
| — | 12% | 8% | 59% | 10% | 8% | 11% | 15% | 1.3 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |
| — | 11% | 12% | 59% | 25% | 17% | 5% | 18% | 2.0 | Ana · leer(Ana, la pieza de Ana, arriba), día 5, 17:03–17:44:18 · se cumplió |
| — | 31% | 21% | 20% | 66% | 15% | 6% | 36% | 1.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:06–07:49:06 · se cumplió |
| — | 14% | 32% | 30% | 66% | 12% | 7% | 24% | 2.0 | Marilla · lavar_platos(Marilla), día 5, 12:35:18–12:55:18 · se cumplió |
| — | 53% | 10% | 56% | 62% | 60% | 5% | 18% | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| — | 9% | 9% | 54% | 11% | 7% | 12% | 14% | 1.4 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:48:48 · se cumplió |
| — | 18% | 18% | 54% | 25% | 18% | 9% | 16% | 1.6 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 47% | 16% | 45% | 61% | 21% | 42% | 63% | 1.6 | Diana · jugar_con(Diana, Ana), día 5, 16:21:48–16:51:48 · se cumplió |
| — | 16% | 7% | 52% | 9% | 5% | 3% | 8% | 1.4 | Matthew · dejar_la_leche(Matthew), día 5, 17:31:54–17:35:24 · se cumplió |
| — | 61% | 14% | 46% | 58% | 22% | 48% | 63% | 1.4 | Diana · jugar_con(Diana, Ana), día 6, 16:21:48–16:51:48 · se cumplió |
| — | 60% | 16% | 43% | 43% | 23% | 41% | 49% | 1.2 | Ana · encontrarse_en(Ana, Diana, el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes), 7.95), día 6, 07:38:12–07:49 · se cumplió |
| — | 22% | 8% | 48% | 54% | 62% | 4% | 22% | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 46% | 15% | 48% | 18% | 20% | 5% | 25% | 2.0 | Matthew · partir_lena(Matthew), día 6, 07:50:24–08:27 · se cumplió |
| — | 58% | 14% | 38% | 28% | 15% | 34% | 21% | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 5, 15:59:36–17:09:48 · se cumplió |
| — | 36% | 10% | 47% | 30% | 25% | 19% | 25% | 1.2 | Ana · esperar(Ana, (una condición)), día 6, 07:49–08:10:12 · se cumplió |
| — | 57% | 17% | 42% | 50% | 19% | 7% | 49% | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 13% | 14% | 46% | 19% | 12% | 10% | 20% | 1.6 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 10% | 19% | 45% | 54% | 30% | 13% | 64% | 1.6 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:02:54–18:32:54 · se cumplió |
| — | 55% | 9% | 17% | 32% | 18% | 6% | 14% | 2.0 | Matthew · partir_lena(Matthew), día 8, 07:55:12–08:28:18 · se cumplió |
| — | 17% | 19% | 45% | 36% | 34% | 9% | 66% | 1.8 | Marilla · cocinar(Marilla), día 6, 06:35–07:02:48 · no se cumplió (se cortó o falló) |
| — | 11% | 11% | 42% | 44% | 16% | 8% | 19% | 1.5 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:02:54–18:34:12 · se cumplió |
| — | 36% | 11% | 42% | 30% | 21% | 13% | 20% | 1.3 | Matthew · arrear_la_vaca(Matthew), día 7, 08:26:06–08:42:18 · se cumplió |
| — | 31% | 23% | 42% | 12% | 10% | 3% | 18% | 1.2 | Marilla · recoger_huevos(Marilla), día 5, 06:52:06–06:59:06 · se cumplió |
| — | 51% | 28% | 16% | 16% | 10% | 4% | 9% | 1.2 | Ana · entrar_lena(Ana), día 5, 17:44:18–17:51:36 · se cumplió |
| — | 12% | 8% | 41% | 13% | 8% | 4% | 10% | 2.1 | Matthew · arreglar_cerca(Matthew), día 8, 07:31:24–07:48:48 · se cumplió |
| — | 29% | 23% | 41% | 12% | 8% | 4% | 7% | 1.2 | Ana · recoger_huevos(Ana), día 6, 18:35:18–18:40:24 · se cumplió |
| — | 29% | 16% | 38% | 49% | 15% | 7% | 38% | 1.7 | Matthew · dormir(Matthew, la pieza de Matthew), día 5, 00:00–06:00 · se cumplió |
| — | 23% | 23% | 39% | 35% | 13% | 5% | 13% | 1.4 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:36 · se cumplió |
| — | 44% | 11% | 39% | 27% | 13% | 26% | 21% | 1.1 | Diana · visitar(Diana, Ana, La Cuesta del Huerto, la casa de los Barry), día 6, 15:59:36–17:09:48 · se cumplió |
| — | 31% | 20% | 34% | 46% | 12% | 5% | 18% | 2.0 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32:06–06:33:06 · se cumplió |
| — | 38% | 11% | 34% | 46% | 13% | 32% | 45% | 1.5 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:48:48 · se cumplió |
| — | 27% | 9% | 32% | 14% | 9% | 9% | 7% | 1.3 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 6, 07:49–08:10:12 · se cumplió |
| — | 5% | 13% | 32% | 15% | 10% | 4% | 9% | 2.0 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 9% | 21% | 32% | 32% | 16% | 4% | 43% | 2.0 | Diana · leer(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 17:09:48–18:04:48 · se cumplió |
| — | 25% | 13% | 31% | 24% | 26% | 14% | 16% | 1.3 | Ana · arrear_la_vaca(Ana), día 7, 08:24:30–08:40:18 · se cumplió |
| — | 37% | 9% | 24% | 32% | 12% | 28% | 39% | 1.5 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 9% | 7% | 24% | 8% | 10% | 3% | 9% | 2.1 | Matthew · arreglar_cerca(Matthew), día 7, 07:27:36–07:50:06 · se cumplió |
| — | 29% | 9% | 24% | 19% | 22% | 6% | 46% | 1.3 | Diana · ir_a_clases(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:25–15:59:36 · se cumplió |
| — | 21% | 7% | 15% | 23% | 14% | 14% | 33% | 2.0 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–06:00 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
