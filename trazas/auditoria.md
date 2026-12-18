# La auditoría: el primer filtro de los relatos

> Generado por `node tools/mundo/auditar.js` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.

40 episodios · 8 para revisar · 85781 tokens de entrada

| para revisar | lugar (≥71%) | cuerpo (≥60%) | mano (≥61%) | cosas (≥70%) | tiempo | otra (≥70%) | corte (≥86%) | orden (código) | animable | episodio |
|---|---|---|---|---|---|---|---|---|---|---|
| ⚠ cosas | 3% | 58% | 59% | **94%** | 42% | 11% | 84% | bien | 3.7 | Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió |
| ⚠ cosas | 32% | 11% | 9% | **89%** | 68% | 5% | 57% | bien | 3.7 | Ana · cenar(Ana, la cocina de Tejas Verdes), día 5, 18:01:48–18:33:06 · se cumplió |
| ⚠ cosas | 14% | 19% | 30% | **84%** | 73% | 6% | 47% | bien | 3.4 | Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió |
| ⚠ lugar, cosas | **85%** | 14% | 5% | **80%** | 35% | 7% | 40% | bien | 1.1 | Ana · quedarse(Ana, (una condición)), día 7, 10:25:12–12:00:06 · no se cumplió (se cortó o falló) |
| ⚠ cosas | 2% | 8% | 8% | **84%** | 63% | 3% | 33% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 07:29:02–07:49:06 · se cumplió |
| ⚠ cosas | 3% | 17% | 10% | **83%** | 54% | 3% | 37% | bien | 3.9 | Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió |
| ⚠ lugar, cosas | **81%** | 52% | 38% | **76%** | 44% | 6% | 69% | bien | 3.8 | Matthew · partir_lena(Matthew), día 6, 07:50:24–07:57 · se cumplió |
| ⚠ cosas | 2% | 13% | 7% | **74%** | 49% | 3% | 28% | bien | 3.8 | Marilla · lavar_platos(Marilla), día 5, 12:35:13–12:55:18 · se cumplió |
| — | 4% | 36% | 29% | 65% | 48% | 8% | 44% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 11:54:06–12:05:13 · no se cumplió (se cortó o falló) |
| — | 36% | 20% | 25% | 59% | 34% | 4% | 25% | bien | 3.5 | Matthew · poner(Matthew, baldes de leche, 4), día 5, 06:32–06:33:06 · se cumplió |
| — | 18% | 7% | 2% | 58% | 28% | 3% | 14% | bien | 3.8 | Marilla · dormir(Marilla, la pieza de Marilla), día 5, 00:00–01:00 · se cumplió |
| — | 56% | 7% | 8% | 33% | 73% | 5% | 32% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 17:00:48–17:31:54 · se cumplió |
| — | 54% | 10% | 4% | 34% | 21% | 8% | 35% | bien | 1.2 | Ana · quedarse(Ana, (una condición)), día 5, 08:04:18–15:30:06 · se cumplió |
| — | 11% | 32% | 44% | 44% | 15% | 24% | 14% | bien | 3.7 | Ana · devolver(Ana, Diana, un libro de cuentos, 1), día 8, 16:48:54–16:49:18 · se cumplió |
| — | 16% | 42% | 8% | 49% | 13% | 27% | 27% | bien | 3.7 | Diana · recibir(Diana, Ana, un libro de cuentos, 1), día 8, 16:48:57–16:49:24 · se cumplió |
| — | 51% | 6% | 3% | 40% | 12% | 19% | 41% | bien | 1.5 | Ana · charlar(Ana, Matthew), día 6, 15:45:48–15:49:48 · se cumplió |
| — | 4% | 7% | 8% | 50% | 8% | 4% | 11% | bien | 3.9 | Diana · desayunar(Diana, La Cuesta del Huerto, la casa de los Barry), día 5, 07:00–07:25 · se cumplió |
| — | 21% | 16% | 9% | 50% | 36% | 8% | 23% | bien | 3.7 | Ana · desayunar(Ana, la cocina de Tejas Verdes), día 5, 07:00–07:26:24 · se cumplió |
| — | 49% | 7% | 4% | 40% | 10% | 23% | 48% | bien | 1.4 | Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió |
| — | 46% | 9% | 4% | 37% | 13% | 7% | 38% | bien | 1.1 | Diana · quedarse(Diana, (una condición)), día 5, 07:54:36–15:30:06 · se cumplió |
| — | 45% | 13% | 13% | 38% | 62% | 5% | 24% | bien | 3.8 | Matthew · ordeñar(Matthew), día 5, 06:00–06:29:36 · se cumplió |
| — | 15% | 7% | 2% | 43% | 30% | 3% | 25% | bien | 3.7 | Ana · dormir(Ana, la pieza de Ana, arriba), día 5, 00:00–01:00 · se cumplió |
| — | 38% | 20% | 10% | 42% | 56% | 13% | 21% | bien | 3.8 | Matthew · comer(Matthew, la cocina de Tejas Verdes), día 5, 12:01:24–12:33:18 · se cumplió |
| — | 40% | 8% | 10% | 36% | 18% | 9% | 28% | bien | 1.2 | Diana · ir_a(Diana, (una condición)), día 5, 16:17–16:18:33 · no se cumplió (se cortó o falló) |
| — | 6% | 29% | 6% | 32% | 12% | 20% | 12% | bien | 3.8 | Ana · recibir(Ana, Diana, un libro de cuentos, 1), día 5, 16:18:33–16:18:58 · se cumplió |
| — | 8% | 13% | 10% | 38% | 22% | 4% | 17% | bien | 3.9 | Ana · tomar(Ana, leños, 4), día 10, 17:59:11–18:00:12 · no se cumplió (se cortó o falló) |
| — | 37% | 5% | 4% | 33% | 21% | 7% | 34% | bien | 1.4 | Marilla · ir_a(Marilla, la cocina de Tejas Verdes), día 5, 06:00–06:02:05 · se cumplió |
| — | 36% | 7% | 4% | 35% | 19% | 6% | 32% | bien | 1.5 | Matthew · ir_a(Matthew, el corral de Tejas Verdes), día 5, 06:00–06:04:32 · se cumplió |
| — | 26% | 13% | 13% | 34% | 27% | 3% | 15% | bien | 3.9 | Marilla · cocinar(Marilla), día 5, 06:00–06:37:06 · se cumplió |
| — | 12% | 24% | 13% | 29% | 9% | 4% | 34% | bien | 3.9 | Matthew · tomar(Matthew, leños, 4), día 5, 11:28:48–11:29:48 · se cumplió |
| — | 6% | 24% | 8% | 29% | 12% | 11% | 10% | bien | 3.9 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 10, 16:56:42–16:57:06 · se cumplió |
| — | 6% | 18% | 5% | 29% | 17% | 9% | 12% | bien | 3.8 | Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 5, 16:18:33–16:18:54 · se cumplió |
| — | 4% | 18% | 4% | 26% | 12% | 3% | 13% | bien | 3.9 | Marilla · tomar(Marilla, huevos, 12), día 5, 06:39:33–06:40:36 · se cumplió |
| — | 3% | 7% | 7% | 25% | 6% | 6% | 8% | bien | 3.9 | Marilla · cenar(Marilla, la cocina de Tejas Verdes), día 5, 18:00:03–18:30:03 · se cumplió |
| — | 25% | 5% | 3% | 18% | 12% | 12% | 8% | bien | 1.2 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 11, 07:48:30–08:09:42 · se cumplió |
| — | 11% | 9% | 3% | 23% | 18% | 5% | 17% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 6, 07:38:30–07:57:06 · se cumplió |
| — | 14% | 9% | 4% | 21% | 15% | 10% | 17% | bien | 1.1 | Ana · esperar(Ana, (una condición)), día 10, 07:39:06–07:45:12 · se cumplió |
| — | 22% | 5% | 3% | 16% | 8% | 9% | 7% | bien | 1.3 | Ana · acompañar(Ana, Diana, (una condición), (una condición)), día 10, 07:45:12–08:06:24 · se cumplió |
| — | 14% | 6% | 4% | 8% | 8% | 8% | 13% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 6, 15:42:30–15:49:48 · se cumplió |
| — | 13% | 5% | 3% | 8% | 7% | 7% | 12% | bien | 1.2 | Ana · ir_a_hablar_con(Ana, Matthew), día 5, 15:42:30–15:49:48 · se cumplió |

## La pauta

- **lugar** (lugar) · calibrado, marca desde 71%: falla si la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta
- **cuerpo** (postura y gesto) · calibrado, marca desde 60%: falla si la postura, la mirada o el gesto registrados contradicen lo que debería verse
- **mano** (lo que tiene en la mano) · calibrado, marca desde 61%: falla si tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea
- **cosas** (las cosas) · calibrado, marca desde 70%: falla si las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible
- **tiempo** (el orden y el tiempo) · sin calibrar: solo pista: falla si lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)
- **otra** (la otra persona) · calibrado, marca desde 70%: falla si si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción
- **corte** (el corte) · calibrado, marca desde 86%: falla si hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse

Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.
