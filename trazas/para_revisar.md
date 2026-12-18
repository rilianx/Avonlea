# Para revisar: los episodios que marcó la auditoría

> Generado por `node tools/mundo/auditar.js`: los 7 episodios de trazas/relatos.md que la auditoría marcó, con el criterio que los marcó. Lo que cuenta como falla está en trazas/auditoria.md (la pauta).

## 1. Diana · prestar(Diana, Ana, un libro de cuentos, 1), día 6, 17:05:30–17:05:46 · no se cumplió (se cortó o falló)

Marcado por: cuerpo 93%, mano 73%, cosas 95%, otra 79%

**Diana · prestar(Diana, Ana, un libro de cuentos, 1)**, día 6, 17:05:30–17:05:46 · no se cumplió (se cortó o falló)

Debería verse:
- dónde: donde están las dos
- alrededor: Ana, de frente
- dura: 20s en total (si lo retoma, lo que le faltaba)
- al empezar (los primeros 5 s): de pie · mira: Ana · en la mano: libro de cuentos · sin gesto
- mientras (el resto): de pie · mira: Ana · en la mano: libro de cuentos · gesto: entregar
- el gesto «entregar»: estira los brazos con lo que lleva y lo pone en las manos de la otra, que lo recibe (una vez, 3 s)

Lo que pasó:
- al empezar: Diana en el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes) (cuadrante 2,3); lleva: libro de cuentos 1; Ana en el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes) (cuadrante 2,3)
- 17:05:30 Diana se ve: de pie · no mira nada en particular · las manos libres · sin gesto
- 17:05:30 Ana se ve (mientras): sentada · mira: Diana · nada en la mano (las manos, en el gesto) · gesto: merendar
- 17:05:48 (se corta: no pudo seguir)

## 2. Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió

Marcado por: cosas 94%, corte 86%

**Marilla · cocinar(Marilla)**, día 5, 11:19:02–11:54:06 · se cumplió

Debería verse:
- dónde: en la cocina, de pie junto a la estufa
- alrededor: la estufa con la olla encima; al lado, la leña apilada
- dura: 35 min en total (si lo retoma, lo que le faltaba)
- al empezar (los primeros 15 s): de pie · mira: estufa · en la mano: leño · gesto: echar_al_fuego
- mientras (el resto): de pie · mira: estufa · en la mano: cuchara · gesto: revolver
- al terminar (los últimos 10 s): de pie · mira: estufa · nada en la mano (las manos, en el gesto) · gesto: tapar_la_olla
- el gesto «echar_al_fuego»: abre la puertecita de la estufa, mete el leño y la cierra (una vez, 4 s)
- el gesto «revolver»: con la cuchara de palo, revuelve la olla en círculos; de vez en cuando prueba (se repite, una vuelta cada 3 s, todo el cuadro)
- el gesto «tapar_la_olla»: deja la cuchara en el borde y le pone la tapa a la olla (una vez, 2 s)

Lo que pasó:
- al empezar: Marilla en la cocina de Tejas Verdes; ahí hay: hogazas de pan 6, leños 3, prendas de ropa sucia 6, Biblia 1, periódico de Charlottetown 1, huevos 6
- 11:19:02 leños: en la cocina de Tejas Verdes 3 → 2
- 11:19:02 Marilla: cocinar, junto a estufa
- 11:19:02 Marilla se ve (al empezar): de pie · mira: estufa · en la mano: leño · gesto: echar_al_fuego
- 11:19:17 Marilla se ve (mientras): de pie · mira: estufa · en la mano: cuchara · gesto: revolver
- 11:33:54 leños: en la cocina de Tejas Verdes 2 → 6
- 11:53:52 Marilla se ve (al terminar): de pie · mira: estufa · nada en la mano (las manos, en el gesto) · gesto: tapar_la_olla
- 11:54:02 leños: en la cocina de Tejas Verdes 6 → 5
- 11:54:02 huevos: en la cocina de Tejas Verdes 6 → 4
- 11:54:02 Marilla se ve (al empezar): de pie · mira: estufa · en la mano: leño · gesto: echar_al_fuego

## 3. Ana · quedarse(Ana, (una condición)), día 7, 10:20:42–12:00:06 · no se cumplió (se cortó o falló)

Marcado por: lugar 89%, cosas 78%

**Ana · quedarse(Ana, (una condición))**, día 7, 10:20:42–12:00:06 · no se cumplió (se cortó o falló)

Debería verse:
1. Ana se queda en el mismo lugar
2. no se mueve de ahí hasta que se cumple lo que espera

Lo que pasó:
- al empezar: Ana en la iglesia
- 10:20:42 Ana está en la iglesia
- 10:20:42 Ana se ve: de pie · no mira nada en particular · las manos libres · sin gesto
- 12:00:06 Ana sale hacia la cocina de Tejas Verdes
- 12:00:06 (se corta: ahora Ana hace comer › ir a)

## 4. Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió

Marcado por: cosas 87%

**Marilla · comer(Marilla, la cocina de Tejas Verdes)**, día 5, 12:05:13–12:35:13 · se cumplió

Debería verse:
- dónde: en la cocina de Tejas Verdes, sentada a la mesa
- alrededor: en la mesa, un plato servido
- dura: 30 min en total (si lo retoma, lo que le faltaba)
- al empezar (los primeros 10 s): sentada · mira: mesa · nada en la mano (las manos, en el gesto) · gesto: sentarse
- mientras (el resto): sentada · mira: mesa · en la mano: cuchara · gesto: comer
- al terminar (los últimos 10 s): sentada · mira: mesa · nada en la mano (las manos, en el gesto) · gesto: apartar_el_plato
- las cosas, justo al terminar: +1 platos sucios en la cocina de Tejas Verdes
- el gesto «sentarse»: corre la silla, se sienta y la acerca a la mesa (una vez, 3 s)
- el gesto «comer»: lleva lo que tiene en la mano del plato a la boca, mastica, y vuelve a bajarla (se repite, una vuelta cada 4 s, todo el cuadro)
- el gesto «apartar_el_plato»: empuja el plato vacío un poco hacia el centro de la mesa y deja las manos sobre el mantel (una vez, 2 s)

Lo que pasó:
- al empezar: Marilla en la cocina de Tejas Verdes; ahí hay: hogazas de pan 6, leños 5, prendas de ropa sucia 6, Biblia 1, periódico de Charlottetown 1, huevos 4
- 12:05:13 Marilla: comer, junto a mesa
- 12:05:13 Marilla se ve (al empezar): sentada · mira: mesa · nada en la mano (las manos, en el gesto) · gesto: sentarse
- 12:05:23 Marilla se ve (mientras): sentada · mira: mesa · en la mano: cuchara · gesto: comer
- 12:33:13 platos sucios: en la cocina de Tejas Verdes 0 → 1
- 12:35:03 Marilla se ve (al terminar): sentada · mira: mesa · nada en la mano (las manos, en el gesto) · gesto: apartar_el_plato
- 12:35:13 platos sucios: en la cocina de Tejas Verdes 1 → 2

## 5. Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió

Marcado por: cosas 86%

**Marilla · poner(Marilla, huevos, 12)**, día 5, 06:43:02–06:44:06 · se cumplió

Debería verse:
- dónde: donde va huevos
- alrededor: el sitio donde se deja huevos
- dura: 1 min en total (si lo retoma, lo que le faltaba)
- al empezar (los primeros 5 s): de pie · no mira nada en particular · en la mano: huevos · sin gesto
- mientras (el resto): agachada · no mira nada en particular · en la mano: huevos · gesto: dejar
- al terminar (los últimos 5 s): de pie · no mira nada en particular · las manos libres · sin gesto
- el gesto «dejar»: se agacha con lo que lleva, lo deja con cuidado en su sitio y suelta las manos (se repite, una vuelta cada 3 s, todo el cuadro)

Lo que pasó:
- al empezar: Marilla en la cocina de Tejas Verdes; ahí hay: hogazas de pan 3, leños 3, panes de mantequilla 2, prendas de ropa sucia 6, Biblia 1, periódico de Charlottetown 1, baldes de leche 2; lleva: huevos 6
- 06:43:02 Marilla: poner huevos
- 06:43:02 Marilla se ve (al empezar): de pie · no mira nada en particular · en la mano: huevos · sin gesto
- 06:43:06 Marilla está en la cocina de Tejas Verdes
- 06:43:07 Marilla se ve (mientras): agachada · no mira nada en particular · en la mano: huevos · gesto: dejar
- 06:43:57 Marilla se ve (al terminar): de pie · no mira nada en particular · las manos libres · sin gesto
- 06:44:02 huevos: en la cocina de Tejas Verdes 0 → 6
- 06:44:02 huevos: con Marilla 6 → 0

## 6. Ana · ir_a_hablar_con(Ana, Matthew), día 8, 17:04:06–17:07:36 · no se cumplió (se cortó o falló)

Marcado por: cosas 73%

**Ana · ir_a_hablar_con(Ana, Matthew)**, día 8, 17:04:06–17:07:36 · no se cumplió (se cortó o falló)

Debería verse:
1. Ana va hasta donde está Matthew
2. llega a su mismo lugar
3. conversan

Lo que pasó:
- al empezar: Ana en la cocina de Tejas Verdes; ahí hay: hogazas de pan 6, leños 4, panes de mantequilla 3, Biblia 1, periódico de Charlottetown 1, huevos 6, ramo de flores 1; Matthew en el campo de heno
- 17:04:06 Ana sale hacia el campo de heno
- 17:04:06 Ana se ve: caminando · mira: adelante · las manos libres · sin gesto
- 17:04:06 Matthew se ve: caminando · no mira nada en particular · las manos libres · sin gesto
- 17:04:18 Ana está en Tejas Verdes (cuadrante 4,2)
- 17:04:30 Matthew se ve: caminando · mira: adelante · las manos libres · sin gesto
- 17:04:42 Ana está en Tejas Verdes (cuadrante 5,2)
- 17:07:36 Ana está en el campo de heno
- 17:07:36 (se corta: no pudo seguir)

## 7. Ana · charlar(Ana, Matthew), día 5, 15:45:48–15:49:48 · se cumplió

Marcado por: lugar 71%

**Ana · charlar(Ana, Matthew)**, día 5, 15:45:48–15:49:48 · se cumplió

Debería verse:
1. Ana está en el mismo lugar que con quien habla
2. se dicen las líneas de una charla (cada uno lo suyo; alguien puede decir dos seguidas)
3. mientras hablan, ninguno se va

Lo que pasó:
- al empezar: Ana en el campo de heno; Matthew en el campo de heno
- 15:45:48 Ana está en el campo de heno
- 15:45:48 Ana: charlar
- 15:45:48 Ana se ve: de pie · no mira nada en particular · las manos libres · sin gesto
- 15:45:48 Matthew se ve: de pie · no mira nada en particular · las manos libres · sin gesto
- 15:45:48 💬 como_te_fue: Matthew le pregunta a Ana cómo le fue, y Ana le cuenta.
- 15:45:48 Matthew: «Bueno, Ana... ¿cómo te fue hoy?»
- 15:46:48 Ana: «¡Oh, Sr. Cuthbert! Pasaron tantas cosas que no sé por dónde empezar.»
- 15:47:48 Ana: «Primero, el camino estaba lleno de rocío, y cada gota era como un diamante pequeñito…»
- 15:48:48 Matthew: «Bueno, bueno. Cuéntame.»
- 15:49:48 Ana sale hacia la pieza de Ana, arriba en Tejas Verdes
