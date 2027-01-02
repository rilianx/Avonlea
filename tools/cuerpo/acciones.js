/* ---------- EL ÁRBOL DE LAS ACCIONES ----------
   Cada rama: [nombre, [hojas o ramas]]. Cada hoja: 'nombre=clave', o 'nombre=manera:clave|manera:clave' si la misma acción
   se hace de varias maneras (de pie, sentada, con otra cosa en la mano): en la página salen como botones.
   Las claves: g/… un gesto del juego (gestos.js, gestos_sola.js) · p/… una postura · t/… una transición · r/… recoger del suelo ·
   x/… tomar una cosa de su lugar · b/… un paso de baile · a/caminar/… una manera de andar · m/… un movimiento grabado.
   Lo que exista y no esté puesto en una rama aparece solo, en «Sin clasificar». */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f; else raiz.ArbolDeAcciones = f; })(this, function (E, GE, M) {
const TILDES = { leon: 'león', petalos: 'pétalos', arbol: 'árbol', muneca: 'muñeca', tragico: 'trágico', alla: 'allá', reirse: 'reírse', te: 'té' };
const limpio = k => k.split('_').map(x => TILDES[x] || x).join(' '), DONDE = { '': 'de pie', _de_pie: 'de pie', _sentada: 'sentada', _en_el_suelo: 'en el suelo', _de_guata: 'de guata', _apoyada: 'apoyada en un árbol' };
// g('hablar'): el gesto con todas sus maneras; la primera, la del nombre pelado
const g = (k, nombre, primera) => { const L = Object.entries(DONDE).filter(([s]) => GE.GESTOS[k + s]).map(([s, d]) => `${s ? d : primera || d}:g/${k + s}`); return `${nombre || limpio(k)}=` + (L.length > 1 ? L.join('|') : 'g/' + k); };
const gs = (...L) => L.map(k => g(k)), linea = (...L) => L.map(k => g('linea_' + k, limpio(k).replace('izq', '(a la izquierda)')));
const con = (nombre, pre, L) => `${nombre}=` + L.map(([c, n]) => `${n}:${pre}/${c}`).join('|');
const ANDAR = { caminar: [['Lo normal', ['normal', 'erguida', 'timida', 'decidida', 'apurada', 'de_paseo']], ['Con ánimo', ['pasarela', 'saltarina', 'pesada', 'cansada', 'mareada']]] };
const anda = m => { const T = Object.entries(E.ESTILOS[m]), hoja = ([e, v]) => `${v.nombre.replace('🎞 ', '').replace(/[=|:]/g, ' ')}=a/${m}/${e}`, ya = new Set((ANDAR[m] || []).flatMap(x => x[1]));
  const R = (ANDAR[m] || []).map(([n, L]) => [n, L.filter(e => E.ESTILOS[m][e]).map(e => hoja([e, E.ESTILOS[m][e]]))]), otras = T.filter(([e, v]) => !ya.has(e) && !v.bn && !v.jugando), j = T.filter(([, v]) => v.jugando), b = T.filter(([, v]) => v.bn);
  if (otras.length) R.push([m === 'correr' ? 'Maneras de correr' : 'Otras', otras.map(hoja)]); if (j.length) R.push(['Jugando', j.map(hoja)]); if (b.length) R.push(['Capturadas de personas', b.map(hoja)]); return R; };
const COSAS = [['libro', 'el libro'], ['cesta', 'la cesta'], ['leche', 'el balde'], ['escoba', 'la escoba'], ['botella', 'la botella'], ['regadera', 'la regadera']];
return [
['Caminar', anda('caminar')],
['Correr', anda('correr')],
['Sentarse, acostarse, pararse', [
  ['En una silla', ['sentarse=t/sentarse', 'levantarse=t/levantarse', 'quedarse sentada=p/sentada']],
  ['En el suelo', ['sentarse en el suelo=t/sentarse_en_el_suelo', 'pararse del suelo=t/pararse_del_suelo', 'quedarse sentada en el suelo=p/sentada_suelo', 'sentarse apoyada en un árbol=t/sentarse_apoyada', 'pararse, de apoyada=t/pararse_apoyada', 'quedarse apoyada=p/apoyada']],
  ['Acostarse', ['acostarse=t/acostarse', 'incorporarse=t/incorporarse', 'quedarse acostada=p/acostada', 'echarse de guata=t/echarse_de_guata', 'pararse, de guata=t/pararse_de_guata', 'quedarse de guata=el mentón en las manos:p/boca_abajo|la cara en las manos:g/mirar_de_guata|leyendo:g/leer_de_guata']],
  ['Agacharse', ['agacharse=t/agacharse', 'enderezarse=t/enderezarse', 'quedarse agachada=p/agachada', 'arrodillarse=bajar y pararse:r/arrodillarse|con la mano en el suelo:r/arrodillada|con las manos en la rodilla:r/rodilla']],
  ['De pie', ['quedarse de pie=p/de_pie', 'sosteniendo algo=p/sosteniendo']]]],
['Tomar, dejar y dar', [
  ['Del suelo', [g('recoger', 'recoger'), g('dejar', 'dejar en el suelo'), 'recoger un libro=en cuclillas:r/bajar|doblándose:r/doblarse|quieta, en cuclillas:r/cuclillas|quieta, doblada:r/doblada']],
  ['De su lugar', [con('tomar', 'x', COSAS), con('devolver', 'x/dejar', COSAS), g('tomar_de_su_lugar', 'tomar algo chico'), g('dejar_en_su_lugar', 'dejar algo chico')]],
  ['De la mesa o la alacena', gs('tomar_de_la_mesa', 'poner_en_la_mesa', 'sacar_de_la_alacena', 'buscar_en_las_repisas', 'subirse_al_banquito', 'buscar_arriba', 'buscar_la_botella')],
  ['A otra persona', gs('entregar', 'recibir')]]],
['En la casa', [
  ['Cocinar', gs('revolver', 'amasar', 'batir', 'colar', 'avivar')],
  ['Comer y beber', [g('comer', 0, 'a la mesa'), g('beber', 'tomar té', 'a la mesa'), 'tomar cordial=de a poco:g/tomar_cordial|un sorbo:g/un_sorbo|un trago:g/un_trago|un sorbo lento:g/un_sorbo_lento']],
  ['Servir la mesa', gs('arreglar_la_mesa', 'servir', 'servirse', 'servir_y_dar', 'servir_te')],
  ['Limpiar y lavar', gs('barrer', 'fregar', 'lavar_ropa', 'planchar')],
  ['Labores y lectura', [g('leer', 0, 'sentada'), g('coser', 0, 'sentada'), g('tejer', 0, 'sentada'), g('fumar_pipa', 0, 'sentada')]],
  ['Descansar y dormir', [...gs('descansar', 'dormir', 'llorar_en_la_cama'), g('rezar', 'rezar')]],
  ['Puertas y ventanas', gs('abrir_la_puerta', 'cerrar_la_puerta', 'mirar_la_puerta', 'mirar_desde_la_puerta', 'mirar_por_la_ventana', 'esperar_nerviosa', 'otear')],
  ['Arreglarse', gs('arreglarse', 'ponerse_el_sombrero', 'sacarse_el_sombrero', 'medirse_el_vestido', 'lucir_el_vestido', 'echarse_la_trenza', 'saludarse_en_el_vidrio')]]],
['En la granja', [
  ['Animales', gs('ordeñar', 'dar_de_comer', 'acodarse')],
  ['Campo y huerta', gs('azadonar', 'regar', 'hachar', 'clavar')],
  ['La calesa', gs('enganchar', 'subir_a_la_calesa', 'bajar_de_la_calesa', 'atar_la_cuerda', 'soltar_la_cuerda')]]],
['Hablar', [
  ['Conversar', [...gs('hablar', 'escuchar', 'asentir', 'negar'), g('conversar_sentada', 'conversar a la mesa')]],
  ['Gestos al contar algo', linea('contar', 'preguntar', 'entusiasmarse', 'secretear', 'alzar_la_voz', 'indicar', 'mostrar', 'mostrar_izq', 'mirar_alla', 'mirar_alla_izq', 'dudar')],
  ['Gestos al escuchar', linea('atender', 'asentir', 'negar', 'contagiarse', 'arrimarse', 'asomarse')],
  ['Cortesía', [...linea('reverencia', 'inclinarse', 'ofrecer_asiento', 'manos_juntas'), ...gs('pedir_perdon', 'perdonar')]],
  ['Retar y quejarse', linea('reprender', 'quejarse')]]],
['Sentir', [
  ['Alegría', [...linea('reirse', 'aguantar', 'enternecerse'), g('reirse', 'reírse sola'), ...gs('admirar', 'aplaudir', 'sobresaltarse')]],
  ['Pena y vergüenza', [...linea('apenarse', 'cabeza_gacha', 'timidez', 'mano_en_la_boca'), ...gs('suspirar', 'llorar_a_la_mesa', 'abrazarse_las_rodillas')]],
  ['Consolar y cuidar', [...linea('consolar', 'compadecer'), ...gs('acudir_preocupada', 'cuidar_de_rodillas', 'llevar_del_brazo', 'ayudar_a_sentarse', 'dar_la_mano', 'soltar_la_mano')]],
  ['Sentirse mal', [...linea('mano_en_la_frente'), 'marearse=de pie:g/marearse|a la mesa:g/marearse_sentada|en el suelo:g/marearse_en_el_suelo', ...gs('mareada_en_el_sofa', 'dejarse_llevar', 'sentarse_ayudada')]],
  ['Pensar y mirar', [g('soñar', 'soñar despierta', 'junto a la ventana').replace('|sentada:', '|en una silla:'), ...gs('pensar', 'estirarse', 'buscar_con_la_vista', 'mirar_irse')]]]],
['Jugar sola', [
  ['En el agua', gs('pies_en_el_agua', 'salpicar', 'chapotear', 'mirarse_en_el_agua', 'beber_del_manantial', 'botar_un_barquito', 'tirar_una_piedrita', 'secarse_al_fuego')],
  ['Flores', gs('oler_una_flor', 'oler_un_ramo', 'besar_un_brote', 'trenzar_una_corona', 'ponerse_la_corona', 'deshojar_una_margarita', 'soplar_un_diente_de_leon', 'recibir_petalos')],
  ['Árboles y cielo', gs('abrazar_el_arbol', 'hablarle_al_arbol', 'revisar_la_rama', 'escuchar_el_bosque', 'sentir_el_viento', 'mirar_las_nubes', 'mirar_de_guata', 'dar_las_gracias', 'mostrar_a_lo_lejos')],
  ['Animalitos', gs('mariposa_en_el_dedo', 'mirar_hormigas', 'llamar_al_gatito', 'imitar_a_la_gallina', 'dirigir_la_orquesta', 'aletear_como_abeja', 'acechar', 'estirar_el_dedo', 'seguir_con_la_mirada')],
  ['Imaginar', gs('te_imaginario', 'mecer_la_muneca', 'reverencia_de_dama', 'mano_al_beso', 'lanzar_besos', 'abanicarse', 'desmayo_tragico', 'doncella_de_los_lirios', 'mirarse_el_vestido', 'peinar_el_pelo_negro', 'mandar', 'rezar_de_monja', 'asustarse_de_un_fantasma')],
  ['Cuentos y palabras', gs('recitar', 'cantar', 'contar_un_cuento', 'escribir_una_carta', 'escribir_en_la_tierra', 'abrazar_el_libro', 'contar_con_los_dedos', 'quedarse_callada', 'barbilla_en_las_manos')],
  ['Brincar', gs('girar_y_girar', 'en_un_pie', 'rayuela', 'saltar_la_cuerda', 'esconderse')],
  ['Bailar', Object.keys(GE.PASOS).map(k => `${limpio(k)}=b/${k}`)]]],
['Movimientos grabados', [
  ['Andar y correr', ['quieta', 'caminar', 'caminar formal', 'caminar agachada', 'trotar', 'correr', 'correr (robot)', 'con un farol']],
  ['Saltar y caerse', ['saltar', 'caerse', 'caerse (robot)', 'rodar', 'golpe en la cabeza', 'nadar', 'bailar']],
  ['Con las manos', ['saludar', 'decir que sí', 'decir que no', 'pulgar arriba', 'tocar algo', 'tomar de la mesa', 'arreglar de rodillas', 'empujar', 'lanzar', 'echar', 'llevar las riendas']],
  ['Sentarse y conversar', ['sentarse', 'sentada', 'conversar sentada', 'levantarse', 'agachada', 'conversar']]].map(([n, L]) => [n, L.filter(k => M[k]).map(k => `${k}=m/${k}`)])]];
});
