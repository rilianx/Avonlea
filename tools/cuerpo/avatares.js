/* ---------- los avatares: lo que cambia de un personaje a otro sobre el esqueleto común ----------
   tipo (las medidas: nina, nina_anime, nino, mujer, hombre), escala, cabezaGrande, y el aspecto: colores (los de
   src/datos/personajes.json), estilo de pelo (trenzas, rizos, moño, viejo, corto), ropa (falda y su largo, delantal,
   mangas, abrigo), sombrero, pecas, barba. */
(function (raiz, fabrica) { const A = fabrica(); if (typeof module === 'object' && module.exports) module.exports = A; else raiz.Avatares = A; })(this, function () {
// (Ana, Diana y Gilbert, a la manera del anime; ?ana=normal los muestra con el cuerpo de antes)
const ANA_NORMAL = typeof location !== 'undefined' && /[?&]ana=normal/.test(location.search);
return {
  ana:     ANA_NORMAL ? { nombre: 'Ana', tipo: 'nina', look: { hair: '#c0582e', hairD: '#8f3b1d', estilo: 'trenzas', dress: '#5c8c63', dressD: '#436b4a', collar: '#fbf6ea', hat: 'paja', freckles: true, skin: '#f6d6bb', scarf: '#d9433b', falda: true, largo: .35, globo: true, mangas: 'cortas', medias: '#7a5a44' } }
    : { nombre: 'Ana', tipo: 'nina_anime', look: { hair: '#cf4a22', hairD: '#8f2f16', estilo: 'trenzas', lamina: 'ana', ojos: '#4f929b', dress: '#4f9468', dressD: '#37704c', collar: '#fbf6ea', hat: 'paja', freckles: true, skin: '#fce0cb', scarf: '#d9433b', falda: true, largo: .35, globo: true, mangas: 'cortas', medias: '#7a5a44' } },
  diana:   { nombre: 'Diana', tipo: ANA_NORMAL ? 'nina' : 'nina_anime', look: { hair: '#2b2a2c', hairD: '#121113', estilo: 'aros', lamina: 'diana', scarf: '#a8312b', ojos: '#33241e', dress: '#d98aa0', dressD: '#b56a82', collar: '#fff4f6', skin: '#f9d7b6', falda: true, largo: .3, mangas: 'cortas', medias: '#f4efe4' } },
  marilla: { nombre: 'Marilla', tipo: 'mujer', look: { hair: '#43312f', hairD: '#1f1514', estilo: 'moño', lamina: 'marilla', ojos: '#2f231f', dress: '#7a6e7e', dressD: '#5d5361', apron: '#f4efe4', brooch: true, skin: '#f1bd94', falda: true, largo: .92, cejas: true } },
  lynde:   { nombre: 'la Sra. Lynde', tipo: 'mujer', escala: 1.02, gordura: .85, cabezaGrande: 1.05, look: { hair: '#9b948c', hairD: '#6a645d', estilo: 'moño', dress: '#8a5a62', dressD: '#6c444b', collar: '#f4efe4', apron: '#f4efe4', brooch: true, skin: '#efc8aa', falda: true, largo: .92, vuelo: 1.25, cejas: true } },
  matthew: { nombre: 'Matthew', tipo: 'hombre', look: { hair: '#9c5f42', hairD: '#6d3f2a', estilo: 'viejo', lamina: 'bigote', ojos: '#4a2f22', dress: '#4d4a54', dressD: '#37353c', hat: 'oscuro', hatAtras: 20, skin: '#eeb587', cejas: true } },
  prueba:  { nombre: 'Prueba (jeans)', tipo: 'mujer', look: { hair: '#3a2a22', hairD: '#24180f', estilo: 'moño', dress: '#e8705e', dressD: '#c4564a', pantalon: '#4a6894', zapatos: '#efeee8', skin: '#efcaa8', mangas: 'cortas', corta: true, cejas: true } },   // (para probar las medidas: ropa ajustada)
  gilbert: { nombre: 'Gilbert', tipo: ANA_NORMAL ? 'nino' : 'nino_anime', look: { hair: '#54241f', hairD: '#2e100e', estilo: 'corto', lamina: 'gilbert', ojos: '#2f211c', dress: '#5a6e8a', dressD: '#3e5068', skin: '#f9cba4', cejas: true } },
};
});
