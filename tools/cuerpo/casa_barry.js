/* ---------- LA CUESTA DEL HUERTO: la casa de los Barry ----------
   Está en el mismo plano que Tejas Verdes, lejos al este (X, Y: su esquina): así todo lo que camina, se sienta o mira por una
   ventana funciona igual en las dos. El frente, al sur, al camino que viene del puente; la cocina sale al norte, a la huerta. Abajo: la salita de las visitas —la chimenea de ladrillo, el
   sofá verde, el papel rosado de florcitas—, el vestíbulo con la escalera y la cocina, grande, con su puerta de atrás.
   Arriba: la pieza de Diana —y la camita de Minnie May—, el pasillo y la pieza de los Barry. Los nombres llevan «barry» o «diana»: no se repiten */
var CasaBarry = (() => {
  const X = 3042, Y = 100, m = (x, y) => [X + x, Y + y], r = (x, y, w, h) => ({ x: X + x, y: Y + y, w, h });
  const plano = { pisos: ['abajo', 'arriba'],
    piezas: {
      salita_barry: { piso: 0, ...r(0, 0, 110, 150) }, escalera_barry: { piso: 0, ...r(110, 0, 60, 150) }, cocina_barry: { piso: 0, ...r(170, 0, 120, 150) },
      pieza_diana: { piso: 1, ...r(0, 0, 110, 150) }, pasillo_barry: { piso: 1, ...r(110, 0, 60, 150) }, pieza_barry: { piso: 1, ...r(170, 0, 120, 150) } },
    puertas: [['escalera_barry', 'salita_barry', m(110, 46)], ['escalera_barry', 'cocina_barry', m(170, 118)], ['escalera_barry', 'pasillo_barry', m(155, 64)], ['pasillo_barry', 'pieza_diana', m(110, 46)], ['pasillo_barry', 'pieza_barry', m(170, 46)]],
    afuera: { escalera_barry: { a: 'cuesta_del_huerto', en: m(128, 150) }, cocina_barry: { a: 'cuesta_del_huerto', en: m(246, 0) } } };
  const q = (lugar, id, cosa, piso, x, y, giro, o = {}) => ({ lugar, id, cosa, piso, en: m(x, y), giro, ...o });
  const amueblado = [
    // (la cocina: la estufa contra el muro del este; la mesa larga al medio, para cinco; la loza azul)
    q('cocina_barry', 'estufa', 'estufa', 0, 277, 40, 0, { alto: 22, tubo: 80, respaldo: true, frente: 90, lejos: 13 }),
    q('cocina_barry', 'mesa', 'mesa', 0, 226, 78, 0, { alto: 25, ma: 28, mb: 16, mantel: 'cuadros' }),
    q('cocina_barry', 'silla_diana', 'silla', 0, 210, 105, 90), q('cocina_barry', 'silla_minnie_may', 'silla', 0, 242, 105, 90), q('cocina_barry', 'silla_sra_barry', 'silla', 0, 242, 53, -90), q('cocina_barry', 'silla_sr_barry', 'silla', 0, 210, 53, -90), q('cocina_barry', 'silla', 'silla', 0, 189, 78, 0),
    q('cocina_barry', 'fregadero', 'fregadero', 0, 282, 92, -90, { alto: 24, frente: 90, bomba: true }),
    q('cocina_barry', 'alacena', 'caja', 0, 192, 6, 0, { a: 30, b: 9, alto: 44, color: '#7a8f9e', tapa: '#93a8b5', frente: 0 }), q('cocina_barry', 'repisas', 'estante', 0, 192, 5, 0, { a: 30, z0: 50 }),
    q('cocina_barry', 'ventana', 'ventana', 0, 288, 92, -90, { frente: 90, lejos: 16, maceta: true }),
    q('cocina_barry', 'alfombra', 'alfombra', 0, 246, 15, 0, { a: 32, b: 18, colores: ['#4a6a8a', '#e9dcc0', '#8aa6b5', '#4a6a8a', '#d8c08a'] }),
    // (la salita: la chimenea, al oeste; frente a ella, el sofá verde del cojín amarillo; la mesa redonda del té, con dos sillas; las flores de la Sra. Barry en todas las ventanas)
    q('salita_barry', 'chimenea', 'chimenea', 0, 7, 84, 90, { a: 44 }),
    q('salita_barry', 'sofa', 'sofa', 0, 60, 141, 180, { largo: 50, color: '#5f7e52', tapa: '#7f9e6e' }),
    q('salita_barry', 'mesa', 'mesa', 0, 62, 48, 0, { alto: 24, ma: 12, mb: 11, mantel: 'encaje' }), q('salita_barry', 'silla_ana', 'silla', 0, 62, 70, 90), q('salita_barry', 'silla_diana', 'silla', 0, 62, 26, -90),
    q('salita_barry', 'ventana', 'ventana', 0, 62, 2, 0, { frente: 0, lejos: 14, maceta: true }), q('salita_barry', 'cuadro', 'cuadro', 0, 108, 92, -90, { a: 18, z0: 40, h: 15 }),
    q('salita_barry', 'alfombra', 'alfombra', 0, 50, 92, 0, { a: 58, b: 38, colores: ['#7a5a8a', '#d9a441', '#efe0c8', '#7a5a8a', '#c98fa0', '#efe0c8'] }),
    q('escalera_barry', 'mesa', 'mesa', 0, 117, 22, 0, { alto: 24, ma: 5, mb: 9 }),
    // (la pieza de Diana: la cama grande —donde saltaron las dos, y era la de las visitas…—, la camita de Minnie May, el baúl de los juguetes, sus libros)
    q('pieza_diana', 'cama', 'cama', 1, 28, 24, 180, { largo: 52, cabeza: -1, alto: 14, frente: 0, colcha: ['#c96a7a', '#fdf1d2'] }),
    q('pieza_diana', 'cama_minnie_may', 'cama', 1, 26, 124, 0, { largo: 48, cabeza: -1, alto: 11, frente: 180, colcha: ['#e8c05a', '#fffaf0'] }),
    q('pieza_diana', 'ventana', 'ventana', 1, 2, 78, 90, { frente: -90, lejos: 16 }), q('pieza_diana', 'ventana_norte', 'ventana', 1, 78, 2, 0, { frente: 0, lejos: 14, maceta: true }),
    q('pieza_diana', 'estante', 'caja', 1, 104, 92, -90, { a: 26, b: 9, alto: 40, color: '#8a5a3a', tapa: '#a8744a' }), q('pieza_diana', 'espejo', 'espejo', 1, 108, 124, -90),
    q('pieza_diana', 'baul', 'caja', 1, 84, 140, 0, { a: 26, b: 12, alto: 14, color: '#6a5a8a', tapa: '#7e6ea0' }), q('pieza_diana', 'silla', 'silla', 1, 78, 32, -90, { color: '#8a5a3a' }),
    q('pieza_diana', 'alfombra', 'alfombra', 1, 62, 78, 0, { a: 44, b: 32, colores: ['#c96a7a', '#fdf1d2', '#e8a0aa', '#c96a7a', '#fdf1d2'] }),
    q('pieza_barry', 'cama', 'cama', 1, 258, 32, 180, { largo: 52, cabeza: -1, alto: 16, frente: 0, colcha: ['#5a7a6a', '#f2eee4'] }),
    q('pieza_barry', 'cama_sr_barry', 'cama', 1, 212, 32, 180, { largo: 52, cabeza: -1, alto: 16, frente: 0, colcha: ['#8a7a5a', '#f2eee4'] }),
    q('pieza_barry', 'comoda', 'caja', 1, 228, 143, 180, { a: 30, b: 10, alto: 30, color: '#6a4630', tapa: '#7e5a3c' }), q('pieza_barry', 'espejo', 'espejo', 1, 228, 148, 180), q('pieza_barry', 'silla', 'silla', 1, 190, 130, -90),
    q('pieza_barry', 'ventana', 'ventana', 1, 288, 92, -90, { frente: 90, lejos: 16, maceta: true }), q('pieza_barry', 'alfombra', 'alfombra', 1, 224, 84, 0, { a: 40, b: 28, colores: ['#5a7a6a', '#e9dcc0', '#9ab0a0', '#5a7a6a'] }) ];
  const v = (id, nombre, piso, pieza, o, mi) => ({ id, nombre, piso, pieza, ojo: [X + o[0], Y + o[1], o[2]], mira: [X + mi[0], Y + mi[1], mi[2]] });
  const vistas = [ v('barry_salita', 'la salita, hacia la chimenea', 0, 'salita_barry', [102, 20, 62], [18, 92, 18]), v('barry_sofa', 'la salita, hacia el sofá', 0, 'salita_barry', [84, 8, 66], [50, 132, 10]), v('barry_cocina', 'la cocina de los Barry', 0, 'cocina_barry', [178, 142, 74], [256, 54, 12]),
    v('barry_diana', 'la pieza de Diana', 1, 'pieza_diana', [102, 142, 66], [26, 40, 10]), v('barry_diana2', 'la pieza de Diana, desde la ventana', 1, 'pieza_diana', [70, 10, 66], [50, 130, 8]), v('barry_padres', 'la pieza de los Barry', 1, 'pieza_barry', [180, 140, 64], [264, 36, 10]) ];
  return { X, Y, W: 290, H: 150, plano, amueblado, vistas, buhardillas: {}, chimenea: [X + 7, Y + 84], porche: { de: X + 84, a: X + 206, fondo: 30, alto: 64 }, paisaje: null,
    hojas: [{ pieza: 'escalera_barry', en: m(128, 150), ang: 174 }, { pieza: 'cocina_barry', en: m(246, 0), ang: 174 }],
    estilo: { muro: '#f3e6cf', muroSombra: '#e2d2b4', techo: '#a4623f', techoSombra: '#8d5234', techoBajo: '#5f3a28', marco: '#fdf6e6', cruz: '#7a4a32', vidrio: '#aacbd6', postigo: '#8a4f38', puerta: '#7a4a32', teja: 'rgba(70,30,15,.4)', flores: true },
    colores: { suelo: ['#b7875a', '#a8764c'], papel: ['#f0d9d6', '#dbe5cf'], dibujito: ['rgba(190,95,115,.6)', 'rgba(110,150,90,.55)'], friso: ['#f4ead6', '#f1ead8'], cielo: ['#f7efe6', '#f4f1e4'], falda: ['#f0d9d6', '#dbe5cf'], costado: '#f0e4cc', escalon: '#b07c4e', porche: '#c29a6c', jamba: '#8a5a3c', marcoMadera: '#6e432c' },
    // (afuera: por dónde se llega —delante del porche—, lo que ocupa, y hasta dónde es «cerca de la casa», en el mundo)
    frente: [3040, 180], entera: { en: [3057, 296, 0], giro: 0, huella: { c: [0, 0], h: [151, 98], blando: .3 } }, lejos: (x, y) => x < 2780 || x > 3340 || y < 90 || y > 530 };
})();
if (typeof module === 'object' && module.exports) module.exports = CasaBarry;
