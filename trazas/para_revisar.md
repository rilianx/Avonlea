# Para revisar: los episodios que marcó la auditoría

> Generado por `node tools/mundo/auditar.js`: los 6 episodios de trazas/relatos.md que la auditoría marcó, con el criterio que los marcó. Lo que cuenta como falla está en trazas/auditoria.md (la pauta).

## 1. Matthew · desayunar(Matthew, la cocina de Tejas Verdes), día 9, 07:02:12–07:29:23 · no se cumplió (se cortó o falló)

Marcado por: cosas 70%, orden (platos sucios cambia 96 s antes del final)

**Matthew · desayunar(Matthew, la cocina de Tejas Verdes)**, día 9, 07:02:12–07:29:23 · no se cumplió (se cortó o falló)

Debería verse:
- dónde: en la cocina de Tejas Verdes, sentada a la mesa
- alrededor: en la mesa, un plato, una taza y el pan
- dura: 25 min en total (si lo retoma, lo que le faltaba)
- al empezar (los primeros 10 s): sentada · mira: mesa · nada en la mano (las manos, en el gesto) · gesto: sentarse
- mientras (el resto): sentada · mira: mesa · en la mano: taza · gesto: comer
- al terminar (los últimos 10 s): sentada · mira: mesa · nada en la mano (las manos, en el gesto) · gesto: apartar_el_plato
- las cosas, justo al terminar: +1 platos sucios en la cocina de Tejas Verdes
- el gesto «sentarse»: corre la silla, se sienta y la acerca a la mesa (una vez, 3 s)
- el gesto «comer»: lleva lo que tiene en la mano del plato a la boca, mastica, y vuelve a bajarla (se repite, una vuelta cada 4 s, todo el cuadro)
- el gesto «apartar_el_plato»: empuja el plato vacío un poco hacia el centro de la mesa y deja las manos sobre el mantel (una vez, 2 s)

Lo que pasó:
- al empezar: Matthew en el granero (cuadrante 0,1); ahí hay: leños 2
- 07:02:12 Matthew sale hacia la cocina de Tejas Verdes
- 07:02:12 Matthew se ve: caminando · mira: adelante · las manos libres · sin gesto
- 07:02:48 Matthew está en el gallinero (cuadrante 1,1)
- 07:03:30 Matthew está en el corral de Tejas Verdes (cuadrante 2,1)
- 07:04:24 Matthew está en Tejas Verdes (cuadrante 3,2)
- 07:05 Matthew está en Tejas Verdes (cuadrante 4,2)
- 07:05:16 Matthew: desayunar, junto a mesa
- 07:05:16 Matthew se ve (al empezar): sentada · mira: mesa · nada en la mano (las manos, en el gesto) · gesto: sentarse
- 07:05:18 Matthew está en la cocina de Tejas Verdes
- 07:05:26 Matthew se ve (mientras): sentada · mira: mesa · en la mano: taza · gesto: comer
- 07:26:23 panes de mantequilla: en la cocina de Tejas Verdes 4 → 3
- 07:26:23 platos sucios: en la cocina de Tejas Verdes 0 → 1
- 07:27:47 panes de mantequilla: en la cocina de Tejas Verdes 3 → 2
- 07:27:47 platos sucios: en la cocina de Tejas Verdes 1 → 2
- 07:29:24 (se corta: no pudo seguir)

## 2. Marilla · cocinar(Marilla), día 5, 11:19:02–11:54:06 · se cumplió

Marcado por: cosas 95%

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

## 3. Marilla · poner(Marilla, huevos, 12), día 5, 06:43:02–06:44:06 · se cumplió

Marcado por: cosas 84%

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

## 4. Marilla · comer(Marilla, la cocina de Tejas Verdes), día 5, 12:05:13–12:35:13 · se cumplió

Marcado por: cosas 83%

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

## 5. Ana · quedarse(Ana, (una condición)), día 7, 10:24–12:00:06 · no se cumplió (se cortó o falló)

Marcado por: lugar 78%

**Ana · quedarse(Ana, (una condición))**, día 7, 10:24–12:00:06 · no se cumplió (se cortó o falló)

Debería verse:
1. Ana se queda en el mismo lugar
2. no se mueve de ahí hasta que se cumple lo que espera

Lo que pasó:
- al empezar: Ana en la iglesia
- 10:24 Ana está en la iglesia
- 10:24 Ana se ve: de pie · no mira nada en particular · las manos libres · sin gesto
- 12:00:06 Ana sale hacia la cocina de Tejas Verdes
- 12:00:06 (se corta: ahora Ana hace comer › ir a)

## 6. Ana · guiar(Ana, Dolly), día 7, 07:31:30–07:32:30 · se cumplió

Marcado por: cosas 75%

**Ana · guiar(Ana, Dolly)**, día 7, 07:31:30–07:32:30 · se cumplió

Debería verse:
- dónde: donde está Dolly
- alrededor: Dolly, quieta
- dura: 1 min en total (si lo retoma, lo que le faltaba)
- al empezar (los primeros 5 s): de pie · mira: Dolly · en la mano: cuerda · sin gesto
- mientras (el resto): de pie · mira: Dolly · en la mano: cuerda · gesto: atar_la_cuerda
- el gesto «atar_la_cuerda»: se acerca despacio, le pasa la cuerda por el cuello y hace un nudo (una vez, 6 s)

Lo que pasó:
- al empezar: Ana en la huerta (cuadrante 6,2); ahí hay: lechugas 12, ramo de flores 3
- 07:31:30 Ana: guiar
- 07:31:30 Ana se ve (al empezar): de pie · mira: Dolly · en la mano: cuerda · sin gesto
- 07:31:30 Ana está en la huerta (cuadrante 6,2)
- 07:31:30 📰 Ana se entera: Dolly se escapó a la huerta
- 07:31:35 Ana se ve (mientras): de pie · mira: Dolly · en la mano: cuerda · gesto: atar_la_cuerda
- 07:32:30 Ana sale hacia el corral de Tejas Verdes (cuadrante 2,0)
- 07:32:30 ⇄ Dolly: en la huerta → con Ana
