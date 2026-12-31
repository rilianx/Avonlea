/* ---------- los cuerpos base ----------
   tipo: las medidas de partida (nina, nino, mujer, hombre). Además: escala, gordura (0…1), cabezaGrande, y medidas: { … }
   para fijar una a mano. look: colores, pelo (trenzas, rizos, moño, viejo, corto, calvo) y ropa. */
(function (raiz, A) { if (typeof module === 'object' && module.exports) module.exports = A; else raiz.Personajes = A; })(this, {
  nina:   { nombre: 'Niña',   tipo: 'nina',   look: { hair: '#7a4a2c', hairD: '#57331d', estilo: 'trenzas', dress: '#6f93b5', dressD: '#50718f', skin: '#f3d0b4', falda: true, largo: .35, mangas: 'cortas', medias: '#f4efe4' } },
  nino:   { nombre: 'Niño',   tipo: 'nino',   look: { hair: '#5a3a26', hairD: '#3e2818', estilo: 'corto', dress: '#7a9a6a', dressD: '#5b784d', skin: '#eac6a8' } },
  mujer:  { nombre: 'Mujer',  tipo: 'mujer',  look: { hair: '#3a2a22', hairD: '#24180f', estilo: 'moño', dress: '#c97b63', dressD: '#a45d48', pantalon: '#4a6894', zapatos: '#efeee8', skin: '#e3b48f', mangas: 'cortas', cejas: true } },
  hombre: { nombre: 'Hombre', tipo: 'hombre', look: { hair: '#4a3a30', hairD: '#2f241d', estilo: 'corto', dress: '#6a6472', dressD: '#4d4854', skin: '#d9a883', cejas: true } },
});
