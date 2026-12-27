/* GENERADO por tools/aerea/construir.js desde src/js (el dibujo del juego original): no editar a mano. */
// ---- src/js/00-base.js
/* Un día en Avonlea: a first look at a calm game inspired by "Anne of Green Gables" (L. M. Montgomery, 1908). No
   missions: Ana lives at Green Gables with Matthew and Marilla, and spends the days as she likes: watering the
   kitchen garden, picking berries and apples, cooking in the kitchen, visiting her bosom friend Diana at Orchard
   Slope across the brook, walking down to the Lake of Shining Waters, petting Pelusa the cat...
   - Seen from above and in front ("fake 3D"): everything is drawn in the order of its feet.
   - Drawn by hand: pencil outlines that wobble a little and "boil" (redrawn a few times a second, like hand-drawn
     animation), watercolour fills that do not quite meet the line, and paper grain over everything.
   - The day lasts an hour: morning, a golden evening, a night with lit windows and fireflies, dawn.
   - The seasons turn every two days: apple blossom in spring, berries and fireflies in summer, red leaves falling
     in autumn, snow and a frozen lake in winter (and everyone in scarves).
   - Indoors: the kitchen at Green Gables, and Diana's parlour at Orchard Slope, where they take tea by the fire.
   - A map of Avonlea (M), drawn on a sheet of paper, with where everyone is.
   - Optionally (✒), the conversations are written by Claude, with the game's journal of what has happened and what
     each one remembers; without it, or if it fails, the written lines are used.
   - What she has, what has grown and how fond everyone is of her are kept in the browser. */
(() => {
'use strict';
const cv = document.getElementById('cv'), g = cv.getContext('2d');
const MIN_S = 5;   // (a minute of the game lasts five real seconds: an hour, five minutes; a whole day, two hours)
const T = 32, K = 2.5, U = T * K, WW = 96 * U, WH = 84 * U, AX = 0, AW = WW, TAU = Math.PI * 2, KK = K * K;   // (U: the unit of distances outdoors; T: the size of things)
// the interiors, drawn in Tiled (src/mapas/*.tmj, put in here by tools/build.js): where each thing is in each room
const MAPAS = {"cocina":{"type":"map","version":"1.10","tiledversion":"1.10.2","orientation":"orthogonal","renderorder":"right-down","infinite":false,"width":13,"height":9,"tilewidth":32,"tileheight":32,"nextlayerid":2,"nextobjectid":8,"tilesets":[],"properties":[],"layers":[{"id":1,"name":"lugares","type":"objectgroup","draworder":"topdown","opacity":1,"visible":true,"x":0,"y":0,"objects":[{"id":1,"name":"estufa","type":"","x":96,"y":102.4,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":2,"name":"mesa","type":"","x":224,"y":166.4,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":3,"name":"puerta","type":"","x":208,"y":282,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":4,"name":"escalera","type":"","x":384,"y":150.4,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":5,"name":"aparador","type":"","x":44.8,"y":211.2,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":6,"name":"fregadero","type":"","x":294.4,"y":94.4,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":7,"name":"silla","type":"","x":232,"y":97.6,"width":0,"height":0,"rotation":0,"point":true,"visible":true}]}]},"parroquia":{"type":"map","version":"1.10","tiledversion":"1.10.2","orientation":"orthogonal","renderorder":"right-down","infinite":false,"width":13,"height":9,"tilewidth":32,"tileheight":32,"nextlayerid":2,"nextobjectid":7,"tilesets":[],"properties":[],"layers":[{"id":1,"name":"lugares","type":"objectgroup","draworder":"topdown","opacity":1,"visible":true,"x":0,"y":0,"objects":[{"id":1,"name":"puerta","type":"","x":208,"y":282,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":2,"name":"chimenea","type":"","x":96,"y":105.6,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":3,"name":"sillon","type":"","x":150,"y":150,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":4,"name":"te","type":"","x":256,"y":184,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":5,"name":"estante","type":"","x":360,"y":104,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":6,"name":"ventana","type":"","x":224,"y":40,"width":0,"height":0,"rotation":0,"point":true,"visible":true}]}]},"pieza":{"type":"map","version":"1.10","tiledversion":"1.10.2","orientation":"orthogonal","renderorder":"right-down","infinite":false,"width":13,"height":9,"tilewidth":32,"tileheight":32,"nextlayerid":2,"nextobjectid":6,"tilesets":[],"properties":[],"layers":[{"id":1,"name":"lugares","type":"objectgroup","draworder":"topdown","opacity":1,"visible":true,"x":0,"y":0,"objects":[{"id":1,"name":"ventana","type":"","x":147.2,"y":0,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":2,"name":"cama","type":"","x":296,"y":182.4,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":3,"name":"escritorio","type":"","x":243.2,"y":118.4,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":4,"name":"lavatorio","type":"","x":83.2,"y":115.2,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":5,"name":"armario","type":"","x":378,"y":100,"width":0,"height":0,"rotation":0,"point":true,"visible":true}]}]},"salita":{"type":"map","version":"1.10","tiledversion":"1.10.2","orientation":"orthogonal","renderorder":"right-down","infinite":false,"width":13,"height":9,"tilewidth":32,"tileheight":32,"nextlayerid":2,"nextobjectid":4,"tilesets":[],"properties":[],"layers":[{"id":1,"name":"lugares","type":"objectgroup","draworder":"topdown","opacity":1,"visible":true,"x":0,"y":0,"objects":[{"id":1,"name":"chimenea","type":"","x":326.4,"y":105.6,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":2,"name":"sofa","type":"","x":115.2,"y":144,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":3,"name":"te","type":"","x":236.8,"y":192,"width":0,"height":0,"rotation":0,"point":true,"visible":true}]}]},"salon":{"type":"map","version":"1.10","tiledversion":"1.10.2","orientation":"orthogonal","renderorder":"right-down","infinite":false,"width":13,"height":9,"tilewidth":32,"tileheight":32,"nextlayerid":2,"nextobjectid":8,"tilesets":[],"properties":[],"layers":[{"id":1,"name":"lugares","type":"objectgroup","draworder":"topdown","opacity":1,"visible":true,"x":0,"y":0,"objects":[{"id":1,"name":"escenario","type":"","x":208,"y":105.6,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":2,"name":"banco","type":"banco","x":108.8,"y":172.8,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":3,"name":"banco","type":"banco","x":307.2,"y":172.8,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":4,"name":"banco","type":"banco","x":108.8,"y":208,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":5,"name":"banco","type":"banco","x":307.2,"y":208,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":6,"name":"banco","type":"banco","x":108.8,"y":243.20000000000002,"width":0,"height":0,"rotation":0,"point":true,"visible":true},{"id":7,"name":"banco","type":"banco","x":307.2,"y":243.20000000000002,"width":0,"height":0,"rotation":0,"point":true,"visible":true}]}]}};
const mapaObjs = (mapa, nombre) => (MAPAS[mapa]?.layers || []).flatMap(l => l.objects || []).filter(o => o.name === nombre).map(o => ({ x: o.x, y: o.y }));
const lugar = (mapa, nombre) => { const o = mapaObjs(mapa, nombre)[0]; if (!o) throw new Error(`el mapa «${mapa}» no tiene «${nombre}»`); return o; };
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(18780228);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const $ = id => document.getElementById(id);

// ---- src/js/01-dibujo-a-mano.js
/* ---------- drawing by hand ----------
   Outlines are drawn twice, each time with its points nudged a little; the nudges change a few times a second
   (boil), and come from the shape's size, so a shape that moves keeps its wobble. */
let boil = 0;
// the season (0 spring, 1 summer, 2 autumn, 3 winter) and whether the outdoors is being drawn (for the scarves)
let S = 0, drawingOut = true;
const SEASONS = ['Primavera', 'Verano', 'Otoño', 'Invierno'], SICON = ['🌸', '☀', '🍂', '❄'];
const INK = 'rgba(70,42,26,.78)';
function sketch(c, pts, closed, seed, col = INK, w = 1){
  for (let pass = 0; pass < 2; pass++) {
    const r = rng(seed * 31 + pass * 977 + boil * 7919), amp = .45 + pass * .2;
    c.beginPath();
    pts.forEach(([x, y], i) => { const nx = x + (r() - .5) * amp * 2, ny = y + (r() - .5) * amp * 2; i ? c.lineTo(nx, ny) : c.moveTo(nx, ny); });
    if (closed) c.closePath();
    c.strokeStyle = col; c.lineWidth = w * (pass ? .6 : 1); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  }
}
const seedOf = (...v) => v.reduce((h, x) => Math.imul(h ^ Math.round(x * 4), 0x9E3779B1) >>> 0, 7);
// a watercolour shape (fill a hair off its line) with a pencil outline
function blob(c, pts, fill, line = true){
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + .6, y + .4) : c.moveTo(x + .6, y + .4)); c.closePath(); c.fillStyle = fill; c.fill();
  if (line) sketch(c, pts, true, seedOf(pts.length, pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[2] ? pts[2][0] - pts[0][0] : 0));
}
function ell(c, x, y, rx, ry, fill, line = false, rot = 0){
  if (rx <= 0 || ry <= 0) return;
  c.beginPath(); c.ellipse(x + (line ? .5 : 0), y + (line ? .4 : 0), rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
  if (line) {
    const n = rx > 60 ? 56 : rx > 6 ? 14 : 9, pts = [];
    for (let k = 0; k < n; k++) { const a = k / n * TAU; pts.push([x + Math.cos(a) * rx * Math.cos(rot) - Math.sin(a) * ry * Math.sin(rot), y + Math.cos(a) * rx * Math.sin(rot) + Math.sin(a) * ry * Math.cos(rot)]); }
    sketch(c, pts, true, seedOf(rx, ry, n), line === true ? INK : line);
  }
}
function line(c, pts, col, w, seed = 3){ sketch(c, pts, false, seedOf(seed, pts.length, pts[0][0] - pts[pts.length - 1][0]), col, w); }
// a few pencil hatches over a dark side
function hatch(c, x, y, w, h, seed, col = 'rgba(70,42,26,.22)'){
  const r = rng(seed + boil * 13); c.strokeStyle = col; c.lineWidth = .7; c.beginPath();
  for (let k = 0; k < w / 4; k++) { const hx = x + r() * w, hy = y + r() * h; c.moveTo(hx, hy); c.lineTo(hx + 4, hy - 4); }
  c.stroke();
}
// paper grain: drawn over the whole screen
const paper = document.createElement('canvas'); paper.width = paper.height = 256;
const pintarPapel = () => {   // (again if the phone takes it back: see olvidarDibujos)
  paper.width = paper.width; const p = paper.getContext('2d'), r = rng(5); for (let n = 0; n < 9000; n++) { p.fillStyle = r() < .5 ? `rgba(90,60,30,${r() * .12})` : `rgba(255,250,235,${r() * .15})`; p.fillRect(r() * 256, r() * 256, 1 + r(), 1 + r()); }
  p.strokeStyle = 'rgba(120,90,60,.06)'; for (let n = 0; n < 60; n++) { p.beginPath(); const x = r() * 256, y = r() * 256; p.moveTo(x, y); p.quadraticCurveTo(x + r() * 20 - 10, y + r() * 20 - 10, x + r() * 30 - 15, y + r() * 30 - 15); p.stroke(); } };
pintarPapel();

// ---- src/js/05-personas.js
/* ---------- people ----------
   Each is drawn at its feet, about 46 to 54 pixels tall, from the front, the back or the side. */
const SKIN_LINE = 'rgba(150,90,60,.7)';
const ANA_STATES = {
  rasgado: { desc: 'tiene el vestido rasgado (se le enganchó en una cerca)' },
  despeinada: { desc: 'tiene el sombrero torcido y el pelo revuelto', fix: 'Arreglarme el sombrero' },
};
// lying on the grass on her back, hands behind her head, one knee up, looking at the clouds (head to the left).
// Seen from above and in front, like everything: the face looks up at us, the top of her head to the left.
function drawLying(c, p, t){
  const L = LOOKS[p.look], x = p.x, y = p.y, br = Math.sin(t * 1.5 + x) * .5, shoe = '#5b3a28';
  c.save(); c.translate(x, y); c.scale(L.h, L.h);
  // the pressed grass and a soft shadow
  ell(c, 1, 3, 37, 10.5, 'rgba(40,70,30,.24)'); ell(c, -2, 2, 30, 7, 'rgba(40,70,30,.14)');
  // hair spread on the grass: Ana's braids (with their red ribbons), Diana's curls
  const braid = (pts, k) => { line(c, pts, L.hair, 3.6, 7 + k); const [ex, ey] = pts[pts.length - 1]; c.strokeStyle = L.hairD; c.lineWidth = .8; for (let s = 1; s < pts.length; s++) { const [ax, ay] = pts[s - 1], [bx, by] = pts[s]; for (let q = .25; q < 1; q += .35) { const sx = lerp(ax, bx, q), sy = lerp(ay, by, q); c.beginPath(); c.moveTo(sx - 1.3, sy - 1.2); c.lineTo(sx + 1.3, sy + 1); c.stroke(); } } ell(c, ex, ey, 2, 1.4, '#d9433b', true); };
  if (L.style === 'braids') { braid([[-27, -9], [-20, -16], [-10, -18.5], [-3, -17]], 0); braid([[-27, 3], [-20, 9], [-11, 11.5], [-4, 11]], 1); }
  if (L.style === 'curls') for (let k = 0; k < 7; k++) { const a = Math.PI * (.5 + k * .17), r = 9.6; ell(c, -25 + Math.cos(a) * r, -2.5 - Math.sin(a) * r, 2.6, 2.3, L.hair, k % 2 ? true : false); }
  // the far arm, bent behind her head (elbow up on the grass)
  const limb = (pts, col, w) => { if (col === L.skin) { c.strokeStyle = SKIN_LINE; c.lineWidth = w + 1.1; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); }
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); };
  limb([[-15, -6], [-22, -14]], L.dressD, 3.6); limb([[-22, -14], [-29, -8]], L.skin, 2.8);
  // legs: the far one stretched out, the near one with the knee up
  limb([[12, -3], [29, -4.5]], L.skin, 2.5); ell(c, 32, -5, 3.3, 2.2, shoe, true);
  limb([[11, 1], [16.5, -11], [26, 1.5]], L.skin, 2.7); ell(c, 29, 1.8, 3.4, 2.4, shoe, true);
  // the skirt, draped over the raised knee, with its hem and a bit of petticoat
  blob(c, [[-4, -7.5 - br * .3], [5, -9], [11, -13.5], [15.5, -15.5], [19, -13], [20.5, -6], [21.5, 4], [10, 6.5], [-4, 6.5]], L.dress);
  blob(c, [[19, -13], [20.5, -6], [21.5, 4], [19.6, 4], [18.6, -6], [17.4, -12.6]], L.dressD, false);
  blob(c, [[21.5, 4], [22.7, -1], [21.8, -6.5], [20.5, -6]], 'rgba(255,252,245,.9)', false);
  line(c, [[9, -6], [13.5, -2], [14, 4]], 'rgba(70,42,26,.28)', .8, 2);   // (a fold in the skirt)
  // the bodice (it rises and falls as she breathes), puffed sleeves, the collar
  blob(c, [[-18, -7 - br], [-4, -7.5 - br * .4], [-3, 6.5], [-18, 6.5 + br * .3]], L.dress);
  c.fillStyle = L.dressD; c.fillRect(-5, -7.4, 1.6, 13.6);
  ell(c, -15.5, -7.4 - br * .5, 4.4, 3, L.dress, true); ell(c, -15.5, 6.6, 4.4, 3, L.dress, true);
  blob(c, [[-19.5, -5.5], [-15, -4], [-14, 0], [-15, 4], [-19.5, 5.5]], L.collar || L.dressD);
  if (L.brooch) ell(c, -16, 0, 1.2, 1.2, '#d9a441', true);
  // the near arm, bent too, its elbow towards us
  limb([[-15, 6], [-22, 12.5]], L.dressD, 3.8); limb([[-22, 12.5], [-29, 3]], L.skin, 2.8);
  // her head: the front of the face, turned so the top of her head points left
  c.save(); c.translate(-25, -2.5); c.rotate(-Math.PI / 2);
  ell(c, 0, -1.2, 8.9, 9, L.hair, true);
  ell(c, 0, .6, 7.8, 8.1, L.skin, SKIN_LINE);
  if (L.style === 'bun') blob(c, [[-8.4, 1], [-7.4, -5.5], [0, -9], [7.4, -5.5], [8.4, 1], [5, -3.6], [0, -6], [-5, -3.6]], L.hair);
  else blob(c, [[-8.4, 2], [-7.8, -5.6], [-3, -9], [3, -9], [7.8, -5.6], [8.4, 2], [6, -2.6], [2, -4], [-1, -2.6], [-5, -4]], L.hair);
  // eyes: open most of the time, looking up at the sky, now and then closed, dreaming
  const dreaming = Math.sin(t * .35 + x * .01) > .55, open = !dreaming && p.blink <= 0;
  for (const ex of [-3.1, 3.1]) {
    if (open) { ell(c, ex, 1.4, 1.25, 1.7, '#3a2418'); ell(c, ex + .4, .7, .45, .55, '#fff'); }
    else { c.strokeStyle = '#3a2418'; c.lineWidth = .8; c.beginPath(); c.arc(ex, .9, 1.4, .25 * Math.PI, .75 * Math.PI); c.stroke(); }
  }
  ell(c, -4.8, 4.2, 1.9, 1.1, 'rgba(240,120,110,.4)'); ell(c, 4.8, 4.2, 1.9, 1.1, 'rgba(240,120,110,.4)');
  if (L.freckles) for (const [fx, fy] of [[-4.4, 3.2], [-3, 3.8], [-5.5, 3.7], [4.4, 3.2], [3, 3.8], [5.5, 3.7], [0, 3.1]]) ell(c, fx, fy, .35, .35, 'rgba(150,80,50,.55)');
  line(c, [[-1.6, 5.4], [0, 6.4], [1.6, 5.4]], '#b5604c', .85);
  if (L.bow) { ell(c, -4.6, -8.2, 2.6, 1.8, L.bow, true); ell(c, -1.2, -8.8, 2.6, 1.8, L.bow, true); }
  c.restore();
  // Ana's straw hat, put down on the grass beside her
  if (L.hat) { ell(c, -40, 9, 9, 3.6, '#ecd08a', true); ell(c, -40, 7.2, 5, 2.8, '#ecd08a', true); line(c, [[-44.6, 7.8], [-35.4, 7.8]], '#d9433b', 1.4); line(c, [[-35.4, 7.8], [-31, 10.5 + Math.sin(t * 2) * .6]], '#d9433b', 1.1); }
  // a few blades of grass in front, so that she lies in it and not on it
  if (S !== 3 && drawingOut) { c.strokeStyle = S === 2 ? 'rgba(150,120,50,.7)' : 'rgba(70,115,45,.75)'; c.lineWidth = .9; c.beginPath(); for (let k = 0; k < 14; k++) { const gx = -36 + k * 5.2 + (k % 3), gy = 9 + (k % 2) * 1.5; c.moveTo(gx, gy); c.lineTo(gx + 1 + (k % 2), gy - 3.5 - (k % 3)); } c.stroke(); }
  c.restore();
}
// ---- src/js/06-caras.js
/* ---------- faces, in the manner of the anime (Ghibli, the World Masterpiece Theater «Ana»): a few templates, and each
   character takes one and changes what makes it theirs (the colour of the eyes, the shape of the brows, the mouth).
   Eyes: the white, a big coloured iris, the pupil, a glint; a dark upper lid (with a flick of lashes for the girls).
   Templates: niña, niño, mujer, hombre, anciana, anciano (picked from the look: size, coat or beard, grey hair). ---------- */
const FACE_T = {
  nina: { ew: 1.95, eh: 2.15, lash: 1, brow: 'arco', bw: .42, mouth: .85, blush: .32, chin: 1 },
  nino: { ew: 1.75, eh: 1.95, lash: 0, brow: 'arco', bw: .6, mouth: .9, blush: .22, chin: .9 },
  mujer: { ew: 1.45, eh: 1.55, lash: .6, brow: 'arco', bw: .42, mouth: .85, blush: .2, chin: .9 },
  hombre: { ew: 1.25, eh: 1.35, lash: 0, brow: 'recta', bw: .8, mouth: .9, blush: .1, chin: .6 },
  anciana: { ew: 1.25, eh: 1.25, lash: .3, brow: 'arco', bw: .45, mouth: .8, blush: .16, arrugas: true, chin: .7 },
  anciano: { ew: 1.1, eh: 1.15, lash: 0, brow: 'recta', bw: .85, mouth: .85, blush: .1, arrugas: true, chin: .5 },
};
// what is each one's own (by look: 'ana', a character, or 'f:' and one of the village)
const FACE_OF = {
  ana: { iris: '#6f8ea0', ew: 2.15, eh: 2.35, brow: 'viva' }, diana: { iris: '#2e2018', ew: 1.8 }, marilla: { brow: 'severa', mouth: .8, labios: 'finos', iris: '#58646c' },
  matthew: { brow: 'timida', iris: '#6c7c8a' }, lynde: { brow: 'alzada', iris: '#4a3a2c' }, barry: { brow: 'severa' }, harrison: { brow: 'severa' },
  'f:gilbert': { iris: '#6a4a2a', brow: 'segura' }, 'f:josie': { brow: 'alzada' }, 'f:ruby': { iris: '#5a7aa8' }, 'f:phillips': { brow: 'severa' }, 'f:sraallan': { iris: '#6a8aa8' },
};
const greyish = h => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return Math.max(r, g, b) - Math.min(r, g, b) < 24 && r > 120; };
function faceOf(look, L){
  if (L._face) return L._face;
  const kid = L.h <= 1.02, man = !!(L.coat || L.beard || L.hatDark), old = L.style === 'old' || greyish(L.hair);
  const tpl = kid ? (man ? 'nino' : 'nina') : old ? (man ? 'anciano' : 'anciana') : man ? 'hombre' : 'mujer';
  return (L._face = { iris: '#5a3a28', ...FACE_T[tpl], tpl, ...(FACE_OF[look] || {}) });
}
// the brows: [inner end, outer end] heights over the eye, and how much they arch
const BROWS = { arco: [1.1, 1, .8], recta: [1, 1, .3], viva: [1.2, 1.1, 1], severa: [.45, 1.5, .25], timida: [2, .8, .5], alzada: [1.5, 1.4, 1.2], segura: [.8, 1.2, .4] };
function drawEye(c, F, cx, cy, wf, o, lk, open, L){   // (o: +1 the right eye, −1 the left: which way its outer corner is)
  const ew = F.ew * wf, eh = F.eh, ink = '#2a1a12';
  // the brow
  const [bi, bo, ba] = BROWS[F.brow] || BROWS.arco, by = cy - eh - 1.5;   // (thin, and set high)
  c.strokeStyle = L.hairD; c.lineWidth = F.bw; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - o * ew * .9, by - bi + 1); c.quadraticCurveTo(cx, by - ba - .5, cx + o * ew * 1.15, by - bo + 1); c.stroke();
  if (!open) { c.strokeStyle = ink; c.lineWidth = .85; c.beginPath(); c.moveTo(cx - ew, cy + .2); c.quadraticCurveTo(cx, cy + eh * .55, cx + ew, cy + .2); c.stroke(); return; }
  ell(c, cx, cy, ew, eh, '#fffdf8'); c.strokeStyle = 'rgba(90,55,40,.5)'; c.lineWidth = .3; c.beginPath(); c.ellipse(cx, cy, ew, eh, 0, 0, TAU); c.stroke();
  const ix = cx + lk * .6, iy = cy + eh * .06, ir = ew * .68, jr = eh * .68;
  ell(c, ix, iy, ir, jr, F.iris);
  ell(c, ix, iy + jr * .35, ir * .7, jr * .45, 'rgba(255,255,255,.22)');   // (lighter below)
  c.strokeStyle = 'rgba(30,25,25,.75)'; c.lineWidth = .35; c.beginPath(); c.ellipse(ix, iy, ir, jr, 0, 0, TAU); c.stroke();   // (the darker ring)
  ell(c, ix, iy, ir * .38, jr * .38, '#1a1414');
  ell(c, ix - ir * .4, iy - jr * .42, ir * .3 + .1, jr * .3 + .1, '#fff'); ell(c, ix + ir * .45, iy + jr * .4, ir * .12 + .05, jr * .12 + .05, 'rgba(255,255,255,.8)');
  // the upper lid, dark and a little heavier at the outer corner; the lashes flick out (the girls)
  c.strokeStyle = 'rgba(58,34,24,.9)'; c.lineWidth = .5 + F.lash * .1; c.beginPath(); c.moveTo(cx - o * ew * .95, cy - eh * .2); c.quadraticCurveTo(cx - o * ew * .1, cy - eh * 1.25, cx + o * ew, cy - eh * .3); c.stroke();
  if (F.lash > .5) { c.lineWidth = .4; c.beginPath(); c.moveTo(cx + o * ew * .95, cy - eh * .32); c.lineTo(cx + o * (ew + .45), cy - eh * .5); c.stroke(); }   // (only a hint of lashes)
  if (F.arrugas) { c.strokeStyle = 'rgba(120,70,50,.45)'; c.lineWidth = .4; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(cx + o * (ew + .5), cy + k * .5); c.lineTo(cx + o * (ew + 1.4), cy + k * .9); c.stroke(); } }
}
function drawBeard(c, L, hy, side, sh, p, t, F){
  const strands = (pts) => { c.strokeStyle = L.hairD; c.lineWidth = .4; c.globalAlpha = .55; for (const [a, b, e, f] of pts) { c.beginPath(); c.moveTo(a, b); c.lineTo(e, f); c.stroke(); } c.globalAlpha = 1; };
  if (side) {
    blob(c, [[-.5, hy + 1.5], [1, hy + 5], [3, hy + 8.2], [5.4, hy + 9.6], [6.6, hy + 8.8], [7.8, hy + 9.2], [8.2, hy + 6.6], [6.8, hy + 6.9], [5, hy + 7], [3, hy + 5.4], [1.6, hy + 2]], L.hair, false);
    strands([[2, hy + 5, 2.6, hy + 7], [4, hy + 7.4, 4.4, hy + 9], [6, hy + 8, 6.2, hy + 9.2]]);
    drawMouth(c, F, 6.4, hy + 5.8, p, t, .45); ell(c, 6.7, hy + 4.9, 1.6, .85, L.hair, false, .15); return;
  }
  blob(c, sh([[-7.9, hy + 1.2], [-7.6, hy + 6], [-5.4, hy + 9.6], [-3.4, hy + 11.6], [-1.6, hy + 10.8], [0, hy + 12.6], [1.6, hy + 10.8], [3.4, hy + 11.6], [5.4, hy + 9.6], [7.6, hy + 6], [7.9, hy + 1.2], [6.3, hy + 3], [4.6, hy + 5.8], [2.4, hy + 7.6], [0, hy + 7.9], [-2.4, hy + 7.6], [-4.6, hy + 5.8], [-6.3, hy + 3]]), L.hair, false);
  strands([[-5.6, hy + 6, -5, hy + 8.4], [-2.6, hy + 8.6, -2.2, hy + 10.4], [0, hy + 9, 0, hy + 11.2], [2.6, hy + 8.6, 2.2, hy + 10.4], [5.6, hy + 6, 5, hy + 8.4]].map(([a, b, e, f]) => sh([[a, b], [e, f]]).flat()));
  const [mx] = sh([[0, 0]])[0];
  drawMouth(c, F, mx, hy + 6.6, p, t, .6);
  for (const k of [-1, 1]) ell(c, mx + k * 1.5, hy + 5.1, 1.9, .95, L.hair, false, k * .18);   // (the moustache, over the lip)
}
// the faces: 'simple' (the first ones: dot eyes, a little smile; the default) or 'anime' (templates with irises, lids, brows)
const FACE_STYLE = /caras=anime/.test(location.search) ? 'anime' : 'simple';
function headShape(c, L, hy, d, tq, F){
  const ch = 1.6 + 1.4 * F.chin, fo = tq && d === 2 ? 1 : 0;
  c.beginPath();
  if (d === 1 || d === 3) {   // (profile, facing right: forehead, nose, a small chin, the jaw back to the ear)
    c.ellipse(0, hy, 8.2, 8.6, 0, Math.PI * .62, Math.PI * 2.08);
    c.quadraticCurveTo(8.6, hy + 1.6, 8.9, hy + 2.6); c.lineTo(8.1, hy + 3.4); c.quadraticCurveTo(7.8, hy + 6.4, 6.4, hy + 7.6 + ch * .3); c.quadraticCurveTo(3, hy + 9 + ch * .3, -1.5, hy + 7.6);
  } else {
    c.ellipse(0, hy, 8.2, 8.6, 0, Math.PI * .92, Math.PI * 2.08);
    c.quadraticCurveTo(8.3, hy + 5, 4.4 + fo, hy + 8.2 + ch * .5); c.quadraticCurveTo(fo, hy + 9.4 + ch, -4.4 + fo * 1.4, hy + 8.2 + ch * .5); c.quadraticCurveTo(-8.3 + fo * 1.2, hy + 5, -8.1, hy + 1.6);
  }
  c.closePath(); c.fillStyle = L.skin; c.fill();
  if (L.pencil) { c.strokeStyle = INK; c.lineWidth = .75; c.stroke(); c.save(); c.translate(.35, .25); c.strokeStyle = 'rgba(70,42,26,.35)'; c.lineWidth = .45; c.stroke(); c.restore(); }   // (pencil: a line, and a second lighter one a little off)
  else { c.strokeStyle = 'rgba(140,80,55,.75)'; c.lineWidth = .55; c.stroke(); }
}
const isTalking = p => bubbles.some(b => b.t < b.dur && personOf(b.q) === p);
function drawMouth(c, F, mx, my, p, t, wf = 1){
  const w = 1.4 * F.mouth * wf;
  if (isTalking(p)) { const o = .55 + Math.abs(Math.sin(t * 13)) * .75; ell(c, mx, my + .2, w * .75, o, '#7a2c26'); ell(c, mx, my + .2 + o * .45, w * .45, o * .4, '#d8746a'); return; }
  c.strokeStyle = F.labios === 'finos' ? '#9a5a4a' : '#b5604c'; c.lineWidth = .8; c.lineCap = 'round'; c.beginPath();
  if (F.labios === 'finos') { c.moveTo(mx - w * .8, my + .3); c.lineTo(mx + w * .8, my + .3); }
  else { c.moveTo(mx - w, my); c.quadraticCurveTo(mx, my + 1.2, mx + w, my); }
  c.stroke();
  if (F.arrugas) { c.strokeStyle = 'rgba(120,70,50,.35)'; c.lineWidth = .45; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(mx + k * (w + 1.6), my - 2.2); c.quadraticCurveTo(mx + k * (w + 2.2), my - .6, mx + k * (w + 1.4), my + .8); c.stroke(); } }
}
// ---- src/js/07-personajes-trazados.js
/* ---------- characters drawn by an image model and traced to paths (tools/trace.py): flat colours and contours,
   five views (front, 3/4 front, profile, 3/4 back, back; the other three mirrored), standing and in step. Where a look has
   a traced sheet it is drawn instead of the drawing in code (VEC_ON: the switch in the 🎯 panel, to compare). ---------- */
/* VEC:BEGIN (generado por tools/trace.py; no editar a mano) */
const VEC = {"ana":{"pal":["#4a2e1e","#b84f26","#903e1f","#fbd2ac","#eac6a5","#477a56","#355d40","#5f3924","#d73430","#efede2","#69808f","#f6aa8a","#fdfcfc"],"line":"#4a2e1e","h":46,"sw":1.5,"stand":{"frente":[{"c":-1,"d":"M31 -458l-46 0l-28 10l-47 40l-9 21l9 -4l-3 24l3 6l6 -8l8 33l-2 15l11 21l-3 12l3 14l-5 10l3 18l-13 32l2 13l-15 48l2 16l11 5l-13 48l12 4l41 5l1 19l-15 11l-10 14l2 17l8 11l11 3l28 0l9 -3l9 -12l11 13l27 2l14 -3l12 -14l1 -13l-6 -11l-15 -14l2 -21l38 -6l16 -7l-17 -45l5 -15l-8 -26l11 -10l0 -9l-8 -8l1 -9l-4 -7l2 -15l-6 -10l3 -17l-6 -11l3 -15l-4 -10l2 -13l8 -12l-1 -14l10 -31l1 -26l-4 -19l-8 -15l-29 -24z"},{"c":5,"d":"M-75 -220l-2 10l5 -1zM47 -232l1 15l3 -11zM-72 -232l-2 7l5 1zM43 -261l-3 0l-6 10l-9 7l-13 -6l-31 5l-5 -8l-9 -4l1 17l-5 8l2 14l-5 18l5 14l-7 10l-11 7l-6 11l-19 76l16 4l19 -2l3 4l60 0l4 -4l43 -2l9 -5l2 -10l-9 -35l-12 -17l1 -5l-8 -20l1 -8l-6 -11l-5 -39l4 -4l-3 -9l3 -6z"},{"c":1,"d":"M-68 -217l2 18l25 -2l-16 -14zM53 -226l-1 10l7 9l9 6l17 -2l-5 -14l-8 0zM-67 -246l-3 12l2 8l27 14l1 -19zM49 -253l2 20l27 10l4 -8l-5 -9l-8 -6zM0 -267l10 2l9 -4zM-61 -300l-8 13l5 12l-6 14l30 24l5 -9l-2 -13l-14 -14l17 -4l-23 -23zM62 -301l-12 14l-7 21l4 6l9 1l19 11l2 -14l-8 -11l5 -3l0 -10l-6 -12zM2 -324l-5 8l8 -3zM-94 -395l9 0l-7 17l1 7l4 2l2 -7l5 -2l-3 15l6 17l8 5l7 13l0 -17l-4 -3l2 -4l-6 -6l6 -5l11 -20l19 -20l0 26l11 -13l5 0l-4 -3l13 -18l6 28l13 -29l30 35l2 -5l-7 -22l2 -3l36 37l2 7l-2 -11l3 -16l6 21l-2 9l-8 2l-3 22l9 -14l5 5l9 -34l-5 -29l-10 -21l-25 -19l-22 -9l-20 2l-7 4l-6 -6l-9 0l-19 6l-24 14l-10 13l-21 15zM-69 -387l2 17l-3 8l-5 -9z"},{"c":3,"d":"M-40 -75l3 20l21 0l1 -19zM44 -76l-21 0l-5 11l1 9l23 0zM55 -200l-5 10l9 37l7 14l10 5l4 -6l5 -1l1 -12l-9 -20l-7 1l-11 -6zM-73 -206l-4 3l-16 50l0 11l8 7l15 -8l8 -26l-13 -14l0 -8l5 -7zM52 -207l-3 1l0 5zM-10 -265l13 12l5 -4l-11 -8zM-73 -334l-3 7l1 8l9 12l7 3l0 -11l-7 -3l0 -5l-8 -8zM11 -405l-9 22l-7 8l-5 -10l-1 -11l-16 19l4 3l-1 4l-18 0l-9 8l-2 -3l14 -11l-1 -14l-24 32l7 43l8 21l18 15l28 9l11 0l26 -9l19 -16l8 -18l3 6l3 0l13 -14l-2 -11l-8 7l-1 8l-2 -3l-3 5l-3 -1l7 -49l-24 -29l1 17l10 8l-15 -6l-14 2l-2 -2l7 -5zM16 -299l-11 7l-7 0l-9 -6l4 -2l13 4l6 -5zM2 -325l4 6l-8 7l-3 -6zM-24 -357l6 12l-2 19l-11 8l-4 12l-10 2l-4 -9l6 -5l8 1l2 -4l-9 -6l-7 -19l10 -10zM31 -360l14 1l10 11l-2 10l-12 14l10 3l6 6l-8 8l-7 -1l-2 -7l-13 -9l0 -14l-5 -8z"},{"c":7,"d":"M17 -57l5 13l-14 8l-6 8l3 16l11 10l35 -4l10 -11l-4 -23l-5 -4l-2 5l-20 -8l13 -1l-2 -7l-21 2zM-12 -57l-5 5l-9 -1l-6 3l7 2l0 4l-10 0l-12 5l-3 -4l-8 4l1 5l-5 6l0 5l7 17l32 5l16 -8l6 -9l-1 -12l-5 -6l-5 0l-8 -8zM18 -75l-3 3l2 6zM-89 -173l-6 20l0 11l5 8l8 1l-12 -9zM23 -274l-14 18l14 -12zM35 -279l6 2l-1 -5zM74 -310l-2 12l3 5l0 20l2 -13l-4 -10zM-76 -321l0 6l9 15l-1 8l2 -12zM-76 -338l-2 11l4 -7zM-67 -428l-23 20l-9 21l6 -16l21 -17z"},{"c":2,"d":"M-40 -182l-9 7l-7 0l6 2zM52 -215l6 20l-1 11l4 7l16 3l13 -8l2 -12l-9 -8l8 10l-4 10l-10 6l-13 -1l-6 -12l9 -12zM-68 -225l-4 17l3 10l-5 7l0 8l13 10l3 -2l-8 -1l-7 -9l6 -13l-2 -19l10 0l19 15l-2 3l-10 -1l11 8l1 -12l-1 -7zM51 -229l21 11l8 0l5 9l-4 -8l1 -7l-7 3l-14 -8zM78 -262l-3 16l-19 -12l-8 -1l0 3l28 13zM-16 -271l11 4l5 -2zM70 -273l7 8l-3 -8zM-32 -274l-18 3l11 9zM-69 -291l2 17l-5 17l6 9l26 16l3 -7l-4 3l-31 -25l7 -14l-5 -9zM-69 -309l4 5l-1 6l9 -3l12 13l-10 -16l-6 1zM73 -310l-9 4l-3 -6l-9 20l-12 9l2 16l7 -20l13 -15l7 4l5 11l-4 -11zM-81 -352l3 11l11 10l2 11l7 3l-3 -24l-3 -1l4 13l-2 2zM-81 -378l-5 8l4 -1zM-69 -386l-5 15l4 8zM-87 -396l-8 3l0 3l5 -1l-3 24l4 -1l-4 -10zM-34 -402l-18 19l-8 13l1 4l-10 8l5 5l-1 -5l8 -15l17 -18l3 15l-15 11l10 -6l18 0l-4 -6l5 -11l-9 12l-3 -1zM36 -405l7 23l-2 6l8 2l-5 -3l0 -18l25 28l-5 51l11 -15l-1 -4l10 -7l-6 -7l-5 13l-6 -1l3 -21l4 -3l4 1l3 -17l-6 -11l0 26l-3 -8zM-20 -393l11 -7l0 15l4 9l16 -31l21 27l-7 5l14 -1l-28 -35l-14 29l-5 -8l0 -20zM-56 -438l-10 9l0 4zM-12 -458l9 0l4 6l8 -3z"},{"c":6,"d":"M85 -133l-17 -2l12 38l-5 12l-8 4l-45 5l50 -4l28 -6zM59 -152l-1 3l8 12zM-51 -173l-10 3l-11 31l-10 7l-13 43l3 7l51 7l-2 -3l-19 1l-19 -6l19 -68zM-72 -244l-11 35l2 2l4 -2l0 -10l2 -2l5 4l1 -3l-6 -5l5 -10zM-34 -245l-3 12l4 -7zM44 -250l-2 5l3 9l-4 3l3 24l7 -5l-1 -4l-2 2l-4 -3l0 -12l7 0zM-33 -265l-3 8l5 -1l5 5zM44 -262l-9 -7l2 5l-12 16l-11 -5l-16 -1l-13 8l-7 -3l11 3l5 -4l18 -1l13 6l8 -6l7 -11zM40 -352l5 4l3 12l2 -5z"},{"c":0,"d":"M45 -55l-2 8l-12 0l10 2l9 5l-1 -3l3 -2l6 5l4 20l-2 8l-9 7l-33 4l29 0l10 -5l7 -9l1 -18zM-65 -34l0 18l12 14l36 2l9 -3l9 -12l14 13l-12 -10l-2 -16l7 -9l12 -8l-3 -8l-16 20l-11 -18l-5 0l-4 7l14 9l5 17l-10 13l-13 5l-32 -5l-9 -18l0 -5l9 -15l7 -1l1 4l12 -5l10 0l-7 -2l-1 -3l9 -5l-18 0l-14 10zM-30 -76l19 2l-4 -3zM-73 -208l-3 -1l-4 5zM-20 -274l-6 -2l-13 15zM35 -278l-5 4l-6 -1l-1 6l3 -4l8 4l-3 -6zM84 -341l-4 5l1 15l-6 11l8 -11zM-32 -342l-2 6l6 5l2 -9zM36 -344l-2 9l5 2l3 -7zM-48 -344l3 8l8 -13l10 -2l7 7l1 9l-1 -15l-7 -6l-12 2zM23 -346l2 3l6 -8l9 -2l12 11l-1 -8l-12 -8l-13 5z"},{"c":8,"d":"M-72 -190l2 8l6 6l15 0l8 -7l0 -8l-8 -8l-16 0zM89 -195l-7 -6l-14 1l-7 6l-2 9l7 8l15 -1l8 -7z"},{"c":12,"d":"M-10 -74l-2 21l5 3l7 13l5 -2l11 -14l-2 -21zM35 -270l6 2l-2 -3z"},{"c":9,"d":"M-19 -268l-9 9l13 11l12 -8zM36 -266l-11 -3l-16 15l16 5zM32 -275l2 4l8 0l-3 -6zM-39 -346l5 6l1 -4zM31 -350l2 8l2 -3z"},{"c":10,"d":"M-20 -273l-5 8l6 -4zM-37 -348l12 7l0 7l-6 5l-8 -12l-2 8l5 7l9 3l5 -3l0 -14l-5 -10zM32 -350l11 12l-7 6l-8 -14l-1 15l5 6l9 0l6 -4l-2 -16l-6 -7z"},{"c":4,"d":"M50 -211l-1 4l3 -1zM-15 -269l4 4l1 -3zM-25 -270l-7 4l2 4l6 -3l-3 -1zM28 -324l9 6l8 -5zM34 -359l17 8l-6 -7z"},{"c":11,"d":"M-3 -266l11 7l7 -8l-5 3zM-48 -313l3 7l12 -3l-1 -7l-9 -1zM40 -316l4 8l12 -5l-5 -7l-7 0z"}],"tq_frente":[{"c":-1,"d":"M-35 -458l-19 7l-19 11l-34 39l8 -1l-10 24l0 20l6 2l3 24l7 5l13 27l-4 16l5 9l-4 9l4 19l-13 33l4 11l-15 47l6 17l-17 52l63 9l0 24l-12 11l-4 8l1 17l12 13l22 5l16 -1l13 -5l6 -6l17 9l25 0l17 -9l5 -17l-8 -16l-19 -14l1 -20l51 -13l-19 -52l1 -16l-8 -21l11 -12l1 -11l-9 -9l-3 -9l1 -15l-7 -11l2 -17l-5 -9l2 -15l-3 -9l10 -29l-3 -16l19 -32l0 -27l6 3l3 -3l-8 -17l-12 -12l-35 -23l-19 -5z"},{"c":5,"d":"M-78 -224l-6 -3l-3 9l5 2zM-41 -249l-4 14l0 34l4 12l-9 12l-9 4l-15 52l-5 36l37 5l17 -4l40 2l63 -8l-13 -46l-20 -15l-2 -16l-4 -6l0 -17l-8 -16l0 -40l-12 -2l-16 7l-32 -1z"},{"c":1,"d":"M-78 -220l0 15l3 2l27 -2l-1 -5l-24 -13zM36 -227l3 15l12 4l15 -4l-1 -6l-24 -10zM-77 -248l0 16l29 14l0 -15zM33 -255l-1 11l7 9l19 8l7 -4l1 -6l-6 -9zM-2 -272l4 10l1 -4zM50 -290l-7 6l2 5l-11 1l-6 13l30 15l3 -4l-1 -12l-11 -13l7 -1l0 -7zM-75 -301l-4 3l-4 11l7 9l-6 12l2 7l32 17l0 -19l-15 -13l14 -2l-2 -17l-7 -7l-8 2zM-84 -316l4 8l1 -4zM-74 -327l12 7l-4 -5zM71 -364l-4 4l2 5zM85 -412l-12 -15l-13 -6l-10 -11l-16 -9l-20 -5l-13 6l-24 -6l-18 4l-29 16l-7 6l0 5l-19 18l3 3l-15 37l3 3l10 -10l-6 19l0 17l4 3l1 -4l3 0l0 11l3 5l19 -15l13 18l1 -39l-14 14l-3 -3l8 -16l12 -6l36 -36l2 2l-7 21l21 -24l0 23l19 -32l16 31l7 -31l14 29l6 -10l10 21l6 -9l3 9l1 -16l-3 -12l9 0z"},{"c":3,"d":"M-22 -76l-21 -4l-6 2l0 26l23 -5zM39 -80l-23 2l-1 24l22 -6zM40 -207l-4 4l3 12l4 4l-3 3l9 32l5 8l13 1l4 -5l0 -12l-6 -19l-9 0l-11 -9zM-85 -210l-15 48l0 15l6 4l10 0l5 -3l9 -27l-10 -15l3 -10l-2 -9zM-29 -271l6 6l6 -2l3 9l8 4l6 -5l-23 -14zM62 -337l-3 8l4 -2zM17 -411l-25 37l-14 1l-13 7l11 -11l15 -4l-1 -4l-5 -1l-10 10l-2 -2l3 -20l-22 21l-6 12l-4 23l2 28l-6 -3l-2 5l-6 -2l2 -7l-9 -5l9 0l-3 -7l-5 -1l-5 5l0 14l10 11l13 4l12 11l19 10l33 8l17 -4l27 -24l2 -11l-6 -3l-11 -16l-3 -20l7 -14l15 4l4 12l-2 4l-4 -3l-2 8l5 5l-6 1l-5 7l2 3l8 -1l11 -43l0 -9l-6 -12l-3 4l2 9l-7 -4l-13 1l6 -6l6 0l-9 -23l-7 20l-7 5zM2 -299l4 -2l11 4l10 -3l-8 8l-8 0zM-28 -318l10 4l-6 10l-11 -4l0 -5zM22 -324l7 6l-3 5zM-7 -358l4 7l-3 24l-12 10l-10 -10l-6 -15l10 -15z"},{"c":7,"d":"M-60 -42l-3 9l7 5l-2 16l18 10l25 -3l17 -12l0 -11l-10 -13l-24 -4l-20 11l-5 -9zM6 -42l0 26l8 7l25 3l7 -4l10 0l6 -7l-2 -22l-10 0l-8 -9l-13 0l-17 9l-4 -5zM37 -53l5 2l-1 -3zM-48 -50l6 4l13 -5l6 2l-3 -7l-10 0zM11 -61l5 10l10 0l-2 -6l-9 4zM-20 -69l-4 12l4 -3zM12 -270l-7 0l0 7l-10 10zM-44 -272l-5 8l3 3zM58 -273l4 18l0 -10zM-35 -279l3 5l0 -5zM52 -298l-2 3l7 2l0 17l2 -13l-2 -8zM-95 -334l-4 3l6 4l13 27zM63 -342l-3 1l5 11l-8 14l4 -1l5 -10zM62 -347l6 -3l-5 -1zM-105 -386l-3 6l4 -2zM-104 -403l5 1l-3 -4zM68 -433l18 22l-3 -8zM-63 -445l-10 5l-11 15z"},{"c":2,"d":"M78 -196l-9 9l-20 1l17 2l9 -5zM-77 -203l-2 15l9 11l13 0l-12 -2l-8 -6l2 -13l9 -5zM40 -211l5 20l-1 -6l7 -10zM-79 -236l4 11l-3 4l5 -3l24 13l1 -5l-25 -11zM33 -240l6 9l-4 7l6 -5l24 10l13 18l-1 -5l-8 -7l-4 -17l-7 5l-19 -8zM-79 -257l1 9l5 -1l23 12l4 -3zM28 -264l4 8l29 9l1 -7l-5 5l-8 -7zM-62 -275l12 10l8 -17l30 9l-25 -10l-13 -10l2 17zM56 -293l-7 0l-21 15l-2 9l3 0l5 -10l10 0l-2 -5l6 -6l8 2zM3 -299l8 6l8 0l7 -5l-2 -2l-10 4zM25 -321l1 7l2 -4zM58 -322l-4 0l2 8zM-94 -341l-3 6l-5 -5l2 8l6 -3zM66 -357l-3 5l6 1zM-96 -376l-9 11l-4 -3l1 5l5 -1l2 6zM-23 -403l-31 33l-11 4l-8 16l2 2l12 -15l3 2l-1 39l-5 -2l-4 -10l-5 -5l-19 16l4 7l8 4l-5 4l5 5l-2 5l5 -5l10 4l-15 -16l1 -16l5 -4l5 1l8 14l7 5l-3 -27l6 -31zM-26 -384l3 11l15 -2l-1 -5l-16 3l15 -15l3 2l-2 6l4 3l22 -31l12 30l6 -4l8 -21l10 24l-12 6l12 -5l7 7l-6 -7l7 -7l9 20l-2 3l5 2l7 -8l3 -8l-1 -22l5 1l3 -5l-3 -5l-1 7l-8 -2l4 12l-3 17l-3 -9l-6 9l-10 -21l-4 12l-16 -31l1 9l-8 22l-4 -1l-2 -12l-10 -18l-19 32l-4 -1l0 -14l-16 16l-2 -1l6 -18l-5 3zM-78 -431l-24 24l5 5l-7 16l10 -20l-3 -3l19 -18zM-1 -453l10 -6l15 1l3 4l2 -3l-22 -2z"},{"c":6,"d":"M-33 -80l43 2l4 -4zM73 -144l-15 2l8 6l14 45l-51 8l13 3l50 -12zM44 -161l2 10l7 7zM-59 -176l-9 3l-6 20l-6 9l-19 6l-14 44l1 8l29 6l39 0l-36 -5l5 -36zM32 -241l-3 13l4 10l-1 12l3 4l1 -27zM-83 -241l-9 27l2 3l6 -4l-4 -3l2 -7l8 0zM29 -257l-6 -9l-1 8l-8 11l-14 -7l-15 1l-13 8l-15 -13l-1 12l5 -4l10 6l32 2l16 -7l9 0z"},{"c":0,"d":"M67 -29l-8 -16l-18 -13l-16 0l2 7l-5 3l-11 -6l-11 14l-25 -17l2 9l-6 -2l-13 5l-9 -8l-15 14l-1 17l13 17l11 4l33 -1l13 -10l13 7l20 3l24 -8l6 -8zM-58 -45l6 10l20 -11l24 4l11 14l0 11l-18 14l-25 2l-19 -11l2 -16l-8 -5zM5 -42l3 -3l4 5l17 -9l13 0l8 9l11 1l2 22l-7 8l-10 0l-7 4l-25 -3l-9 -8zM36 -53l5 -3l2 5zM-97 -139l10 -3l-9 -1zM-65 -177l-4 1l-1 6zM-82 -253l3 5l1 -4zM20 -273l-2 3l9 6zM-32 -273l-4 -6l-8 4l2 2l6 -3zM60 -316l-4 3l-2 15zM-12 -342l-6 4l3 8l5 -4zM43 -337l3 2l7 -7l-9 -4zM-7 -355l-9 -2l-10 5l-7 15l2 3l6 -13l7 -5l6 0l7 6zM57 -353l-6 -6l-8 0l-8 12l9 -9l5 1l4 8z"},{"c":8,"d":"M-73 -199l-3 14l7 5l15 1l9 -8l0 -9l-6 -6l-14 -1zM75 -206l-6 -5l-17 4l-6 8l0 8l5 4l18 -1l7 -8z"},{"c":12,"d":"M-18 -77l-2 7l3 17l18 10l1 -6l9 -7l-1 -20z"},{"c":9,"d":"M-3 -44l1 3l3 -1zM9 -265l-8 10l13 7l6 -13zM-44 -263l16 17l16 -8l-21 -17zM-16 -344l-4 2l2 3zM-23 -348l-6 15l7 9l-3 -8z"},{"c":10,"d":"M10 -266l8 3l4 -3zM-36 -275l-7 3l0 7zM40 -346l-3 15l7 5l8 -11l-2 -2l-6 5l-1 -10zM-18 -351l-6 9l1 13l8 7l8 -5l1 -8l-4 -14zM-18 -347l9 7l-5 11l-8 -12zM44 -355l-3 7l11 4l-1 -7z"},{"c":4,"d":"M-83 -215l-1 5l4 0zM-22 -265l7 6l-2 -7zM-31 -274l11 2l-8 -4zM-61 -318l-6 4l5 1zM-8 -390l-6 3l4 1z"},{"c":11,"d":"M-19 -272l5 6l14 0l-2 -4zM-28 -317l-6 4l0 5l10 3l4 -8zM48 -321l1 8l5 1l0 -9z"}],"perfil":[{"c":-1,"d":"M-1 -459l-25 5l-21 10l-22 19l-12 22l-7 26l0 24l14 51l-6 12l1 15l-6 13l2 11l-5 8l-1 26l-5 9l1 13l-5 6l0 11l7 8l9 3l9 -1l9 -7l0 -14l12 -34l-1 -12l6 -10l6 -40l22 2l1 4l-6 4l-11 24l-14 58l-23 56l-16 51l27 8l38 4l-4 15l-12 6l-13 17l-1 18l5 7l29 10l42 1l12 -2l13 -9l5 -20l-14 -18l-33 -10l5 -15l59 -3l23 -7l-32 -108l-24 -62l-14 -19l5 -3l28 5l14 -13l9 -16l1 -9l7 -8l-8 -9l-1 -8l10 -40l3 5l4 -4l1 -22l5 0l0 -6l-15 -23l-17 -8l-20 -16l-25 -9z"},{"c":1,"d":"M-91 -206l-2 6l4 4l8 0zM-86 -232l-3 4l0 14l23 24l6 -14zM-15 -294l9 2l-3 -3zM37 -451l-21 -6l-36 3l-34 18l-18 20l0 9l-13 27l-3 17l3 3l-1 16l12 32l2 -12l3 0l4 20l-7 1l-6 13l5 7l-5 2l2 6l-6 11l3 10l-7 15l26 23l4 -2l2 -14l-17 -18l6 0l12 10l5 -12l-6 -13l-15 -13l9 1l13 10l3 -4l-3 -19l4 -3l3 -9l6 6l-1 9l13 2l8 -5l-15 -6l-10 -11l-6 3l-2 -4l27 -28l11 11l8 -32l-5 0l-18 16l-3 -2l21 -27l1 7l34 -35l-1 -4l-6 -1l21 -8l2 2l-11 22l2 1l25 -23l5 -1l-3 25l18 -19l9 26l6 -5l-2 -18l-4 -3l3 -3l3 4l-6 -14zM-62 -304l5 -2l6 10l-7 -3zM46 -433l1 3l-9 3l-20 24l0 -7l10 -10l-1 -5l9 -7z"},{"c":5,"d":"M-28 -257l-8 20l-11 47l-38 101l21 7l44 6l22 -4l35 5l3 -3l24 -2l9 -6l-9 -65l-15 -55l-11 -27l-4 -3l-3 -13l-4 -3l-6 11l-12 -1l-16 -12l-17 6zM-28 -227l5 19l17 -4l15 3l1 -17l5 0l-4 26l4 57l-10 19l-15 -2l-8 -10l-5 -63l-5 -3z"},{"c":3,"d":"M-26 -51l13 2l11 -4l9 -13l0 -7l-27 -2zM-2 -210l-13 3l-5 18l4 49l12 14l11 -3l6 -13l-3 -8l-3 -45l-3 -13zM80 -395l-18 16l3 5l-21 9l-1 -2l14 -12l5 -23l-32 24l-1 -7l5 -13l-14 14l-22 43l-3 23l-4 2l-9 -13l-6 1l-12 13l1 7l7 8l8 5l15 1l-10 12l2 5l33 8l1 -5l-8 -7l2 -2l40 9l9 -7l6 -10l-8 -7l3 -2l8 4l5 -11l-1 -6l6 -3l-1 -4l-3 1l-5 -5l9 -41zM37 -315l3 -3l9 0l6 9l-15 3zM-27 -324l5 -1l10 7l-3 11l-6 -5l2 -7l-7 -1zM63 -360l3 6l-4 9l2 12l-3 9l-7 4l-14 -15l1 -9l10 -13z"},{"c":7,"d":"M-51 -30l2 13l8 5l3 -15l6 -6l-3 22l13 8l50 0l11 -5l10 -11l-2 -22l-17 -9l-6 3l-31 2l-3 -5l-5 2l0 6l-9 5l-3 -3l5 -8l-5 -2l-5 3l-7 -3zM9 -66l-14 15l10 -1zM-89 -224l-2 12l3 -5zM-52 -232l-1 9l-8 13l1 4l7 -12zM26 -267l-2 -10l-4 9l-23 -6l18 7zM-15 -283l-15 -1l-11 -6l-2 19l-6 10l1 7l7 -17l1 -15zM77 -335l0 8l8 8zM97 -382l-7 9l5 0zM85 -384l0 7l3 2l1 -4zM101 -401l-7 2l2 8l0 -5zM-69 -423l-12 20l-7 30l7 -26zM38 -451l24 14l-13 -11zM-24 -454l-23 10l-19 18l12 -11z"},{"c":6,"d":"M-16 -76l50 1l-32 -3zM-28 -226l1 24l4 2l2 -6l11 -4l-13 3zM13 -227l-4 32l4 -12zM-6 -254l15 11l12 1l6 -11l5 4l29 76l13 87l-10 8l-26 3l32 -2l20 -6l3 -6l-19 -62l-38 -106l-8 -2l-8 15zM-29 -266l-20 73l-23 56l-16 51l27 8l39 3l-42 -6l-22 -8l39 -104l15 -59l4 -6l4 9l15 -5l-12 2z"},{"c":2,"d":"M-58 -206l0 6l-7 9l1 12l-6 7l-12 3l-14 -8l-1 -9l7 -9l-1 -4l-7 10l1 13l15 9l13 -3l6 -7l-1 -12zM-93 -210l13 14l7 1l-13 -15zM-88 -234l-2 9l4 -8l23 23l5 -4l-27 -22zM-70 -250l17 18l-3 -10zM-80 -270l-5 8l2 11l-5 11l8 -14l-3 -8zM-68 -278l17 18l4 -6zM63 -298l11 6l0 -3zM-39 -301l-7 11l1 4l4 -5l5 4l1 -9zM-32 -323l-14 16l7 -1l10 10l16 7l-8 6l10 -2l2 -6l-11 -1l-15 -12l-2 -9zM-26 -323l13 6l-9 -7zM-83 -334l5 22l6 6l-2 7l4 -8l4 3l-4 -20l-4 13zM80 -403l-7 11l7 -4l8 13zM66 -409l-5 1l-25 23l-4 -2l12 -22l-20 5l-1 2l5 -1l2 5l-35 36l-1 -7l-20 26l24 -16l3 9l-6 10l-2 15l-4 1l-9 -11l-9 9l11 -5l7 12l5 1l3 -23l22 -43l16 -17l3 1l-8 15l4 3l20 -17l9 -3l-6 25l-13 11l21 -9l-4 -4l9 -8l-7 3l-2 -2zM10 -373l0 5l-7 7l-1 -5zM94 -415l3 12l-6 -1l8 3zM46 -432l-16 5l-1 7l-10 10l-4 9l22 -26z"},{"c":0,"d":"M-15 -47l-6 -1l-5 9l11 -4zM-7 -49l31 1l6 -3l15 8l-10 -8l-29 -7l-2 8zM-53 -32l0 14l5 7l29 10l50 0l15 -8l7 -14l-5 -17l3 21l-12 12l-11 5l-50 0l-14 -9l2 -21l-4 8l0 9l-3 4l-10 -6l0 -16l12 -18l7 3l5 -3l1 -8l-13 6zM20 -266l15 7l-11 -12l3 4zM-16 -281l-8 6l-4 9l13 -12zM62 -344l-7 8l6 8zM65 -354l-12 0l-10 10l-2 9l3 1l2 -8l8 -8l9 0zM87 -375l-9 40l8 -22z"},{"c":9,"d":"M-23 -259l2 6l16 -3l20 11l5 0l4 -9l-5 -12l-25 -8l-7 3zM55 -349l-10 13l4 11l2 -15z"},{"c":8,"d":"M-95 -190l-1 11l9 7l15 0l7 -7l0 -8l-7 -7l-17 -1z"},{"c":10,"d":"M-18 -275l-9 10l3 5l9 -10zM60 -351l-8 11l1 17l7 -3l-8 -10l4 -4l-1 -3l7 -3z"},{"c":4,"d":"M-7 -275l-8 1l1 3zM-19 -317l-1 5l5 4l-1 -4l3 -4z"},{"c":11,"d":"M38 -315l2 8l14 -3l-5 -7z"}],"tq_espalda":[{"c":-1,"d":"M-17 -458l-24 7l-20 12l-22 25l-11 27l-2 16l3 21l23 43l-6 14l3 12l-6 9l1 15l-7 13l1 12l-5 13l1 9l-9 12l2 9l6 6l14 4l-5 24l5 17l-19 53l52 10l0 18l-20 16l-5 10l1 14l9 12l21 5l21 -1l17 -11l16 11l27 0l15 -7l7 -11l-4 -21l-18 -15l1 -21l58 -12l-17 -48l1 -13l-18 -62l2 -6l-12 -33l-15 -13l-4 -15l18 -16l8 -12l5 -32l15 -37l0 -23l-12 -26l-30 -25l-27 -10z"},{"c":1,"d":"M-79 -233l-9 16l24 15l4 -6l-1 -8zM9 -261l3 20l16 8l10 10l-2 3l-21 -9l-3 13l9 9l21 8l4 -9l-3 -8l0 -28l-29 -18zM-70 -284l-9 18l10 6l11 14l-3 2l-15 -11l-5 11l23 24l6 -12l-2 -9l5 -5l-1 -17zM-34 -451l-24 12l-22 25l-12 26l-3 20l3 3l3 20l18 31l2 -2l-3 -13l2 -2l3 3l6 19l-1 5l-6 -3l-7 17l11 5l17 18l5 -11l-2 -12l3 3l7 -2l10 6l12 -4l-13 -16l-4 -15l12 17l16 12l6 -3l1 -17l3 9l-3 21l3 7l11 9l11 2l11 11l2 -5l-3 -20l-27 -21l17 6l7 7l5 -2l1 -13l-4 0l-7 -28l10 -12l9 -35l3 0l-4 29l10 -5l7 -13l1 -14l3 -3l-2 -11l3 -3l-5 -29l-9 -13l-23 -18l-3 2l-21 -8l-13 4l-19 20l-4 -4l8 -14zM-68 -406l-5 18l-4 33l-4 -20l8 -25z"},{"c":5,"d":"M-42 -253l-9 13l-1 32l5 -19l4 0l-7 34l-39 106l18 6l12 -3l15 5l63 2l47 -6l5 -6l-8 -45l-5 -10l-6 -22l-10 -9l-8 5l-18 -4l-6 -7l5 -27l-6 -11l2 -21l-3 -10l-5 -3l-17 3l-19 -7zM47 -258l-3 13l5 11l-5 15l6 3l5 -2l0 7l7 0l7 -7l-9 -27l-6 -9z"},{"c":7,"d":"M-42 -59l-1 9l7 5l-15 8l-7 -5l-3 5l4 8l-2 18l18 9l21 1l10 -5l10 -11l0 -10l-9 -13l-15 -5l7 -8l-15 0zM46 -61l-8 9l-4 -3l-14 1l-5 7l3 3l-7 8l-5 1l-3 18l11 10l9 5l17 0l21 -12l-2 -14l5 -1l-7 -15l-6 -2l0 6l-7 -4l-1 -9zM33 -47l10 1l-3 2zM64 -303l-21 22l15 -12zM87 -382l-11 32l-8 -5l5 9l12 -20z"},{"c":3,"d":"M19 -76l1 21l23 0l0 -22zM-41 -76l1 19l24 3l-1 -22zM-55 -203l-6 3l1 8l-13 18l-5 25l5 7l19 -47l2 -11zM64 -211l-15 5l-3 7l14 53l7 10l12 3l7 -8l-1 -13l-16 -55zM-15 -281l5 7l16 -1l-1 -8l-8 -4zM62 -344l-7 22l-3 1l0 -7l-12 17l3 10l7 -1l7 6l6 -8l-4 -10l-6 -2l5 -4zM68 -353l-4 3l3 10l-4 14l4 0l3 -9zM68 -427l7 27l-6 43l8 1l8 -19l0 -23l-8 -20z"},{"c":2,"d":"M46 -207l-5 9l2 4zM-60 -207l-3 7l4 -3zM12 -215l4 18l4 -3l15 0l-14 -6zM-83 -243l-2 3l4 6l-8 15l1 9l-6 4l-3 12l8 11l13 3l3 5l1 -7l-14 -1l-9 -7l2 -15l5 -4l9 -1l-10 -8l10 -16l20 22l1 -7zM10 -244l5 8l-3 8l6 -3l19 8l-9 -9l-11 -3zM-16 -272l24 1l3 7l-2 2l5 -1l30 19l0 -7l-3 2l-10 -11l-17 -7l-7 -11l-2 6zM-44 -289l3 10l1 -7l12 6l4 -1l-10 -7l-7 2zM15 -296l27 21l2 17l2 -4l-5 -16l2 -6l-5 3l-7 -8zM-29 -316l12 24l6 5l-7 4l1 5l11 -10l13 4l-1 -23l0 15l-7 4l-15 -10zM60 -319l-6 3l4 1zM64 -339l-5 17l3 -2zM-95 -367l7 29l18 28l-6 17l3 12l-7 14l4 8l-4 6l7 -4l14 11l-10 -13l-11 -7l11 -19l20 22l2 14l1 -13l-4 -7l-26 -21l9 -20l5 5l-6 -23l-3 -1l3 13l-3 3l-14 -19l-9 -23zM54 -373l-10 35l-10 12l4 20l8 -17l9 -6l12 -26l4 -1l2 6l3 -3l-7 -3l-1 -5l-6 12l-11 7l-2 -6zM-68 -405l-4 5l-8 25l3 19l2 -32zM38 -452l20 15l9 13l1 -4l3 3l-18 -18zM10 -459l-34 2l-17 6l-17 11l24 -12l17 -3l2 2l-8 14l3 3l19 -21z"},{"c":6,"d":"M47 -183l-4 8l10 9l6 22l5 10l8 45l-9 9l-27 2l34 -1l34 -9l-16 -46l-17 3l-9 -8l-11 -42zM-54 -188l-40 103l51 9l60 0l-61 -2l-15 -5l-12 3l-19 -7zM44 -217l5 10l12 -3l-7 -1l1 -6zM-44 -227l-8 20l0 -17l-5 6l0 12l6 6l-2 9zM8 -251l-1 -3l-24 1l12 2l8 -3zM46 -261l15 16l9 27l-4 6l5 -2l-11 -36l-6 -8zM-29 -262l-14 5l-7 14l14 -15l10 4z"},{"c":0,"d":"M-23 -46l14 5l10 14l0 10l-11 12l-9 4l13 -4l7 -7l17 11l27 0l15 -7l7 -11l-4 -21l-18 -14l1 11l5 2l-2 -4l3 -2l10 9l4 9l-6 1l2 14l-22 13l-17 0l-21 -16l3 -18l12 -9l-3 -3l5 -7l-12 11l-4 8l-15 -19zM-8 -42l6 2l-3 3zM-44 -55l-20 18l-2 20l12 14l30 2l-28 -4l-9 -9l3 -14l-4 -6l1 -6l7 -3l3 5l14 -7l-7 -5zM45 -199l1 16l4 -3zM-52 -231l-6 13l0 12l0 -12l6 -7zM-18 -278l-13 15l14 -9z"},{"c":8,"d":"M14 -190l0 8l7 8l16 -1l8 -7l0 -8l-8 -9l-17 0zM-88 -208l-6 7l0 11l8 6l16 1l7 -10l-3 -9l-5 -6z"},{"c":12,"d":"M-11 -73l-1 18l7 4l3 8l7 2l12 -14l-1 -20zM-28 -279l-8 -1l-9 23l14 -7l5 -7z"},{"c":9,"d":"M-9 -52l3 6l0 -5zM-28 -261l8 7l27 -1l-6 -15l-18 1zM-27 -280l3 8l0 -8zM-37 -281l-4 1l0 6z"},{"c":4,"d":"M-15 -279l-1 5l5 0l0 -4zM67 -324l-6 2l1 4z"},{"c":11,"d":"M54 -297l-9 -1l-1 13l8 -5zM47 -295l5 2l-3 1zM61 -318l-2 3l4 8l3 -7z"}],"espalda":[{"c":-1,"d":"M-20 -459l-19 5l-24 14l-20 24l-9 25l-2 28l10 28l0 15l7 13l12 7l-1 16l3 7l-4 10l2 16l-16 33l4 9l-19 53l0 14l13 11l-14 48l55 10l1 16l-15 10l-10 14l2 19l8 9l14 5l29 -1l15 -14l9 12l26 3l18 -5l8 -9l3 -11l-6 -18l-15 -12l0 -21l38 -5l13 -6l-15 -45l9 -9l1 -13l-15 -54l3 -12l-15 -33l1 -14l-6 -10l1 -16l-3 -8l11 -9l6 -11l-1 -14l11 -30l-1 -26l-13 -36l-23 -21l-25 -10z"},{"c":1,"d":"M-63 -218l-1 8l5 9l26 1l-26 -19zM30 -260l2 22l23 13l-5 2l-11 -5l-5 1l4 18l27 10l2 -12l-9 -9l6 -3l2 -8l-3 -13zM20 -457l-17 2l-10 10l-5 -4l0 -6l-15 -2l-27 13l-25 26l-6 12l-8 30l5 30l15 19l-7 -32l0 -13l4 0l5 33l9 12l4 17l5 7l-3 3l-3 -5l-3 1l-2 16l16 14l-11 -2l-8 15l31 26l-2 2l-24 -12l3 10l-4 8l27 18l5 -6l-3 -16l3 -11l-5 -20l5 -5l-1 -28l3 -8l4 10l6 -1l-4 9l13 -2l8 -8l7 6l15 3l-8 -11l9 2l1 -11l3 6l-1 20l7 13l28 16l5 -3l0 -12l-7 -11l-15 -7l-10 -10l26 11l1 -7l-9 -20l1 -18l11 -16l5 -28l3 8l-5 28l3 0l7 -22l6 -4l3 -12l-3 -1l1 -14l-6 -20l-11 -20l-19 -16z"},{"c":5,"d":"M66 -222l4 6l5 -2l-2 -5zM-65 -224l-11 6l8 8l3 -2zM-70 -237l0 4l4 0l0 -4zM-27 -253l-4 18l3 17l-4 15l4 17l-8 12l-21 2l-24 89l40 6l108 -6l5 -14l-13 -60l-4 -11l-14 -8l-4 -7l1 -24l-11 -44l-13 -2l-7 3l-14 0l-3 -3z"},{"c":7,"d":"M18 -57l-2 15l-10 5l-3 20l5 8l12 6l20 0l15 -5l8 -21l-1 -7l-11 -8l-3 2l-7 -12zM-13 -66l-3 13l-24 0l-4 2l2 8l-7 7l-1 -5l-9 1l-4 21l5 -6l0 11l5 8l35 5l17 -15l-3 -19l-11 -7zM-96 -146l3 8l9 5zM83 -184l8 33l-1 10l1 -13zM-28 -284l9 5l0 -4zM-66 -289l3 11l-2 4l2 -6zM-84 -322l7 15l12 6l-15 -12zM81 -351l-9 13l1 8zM56 -440l16 18l11 31l-10 -31zM-55 -444l-8 4l-20 24l-11 39l6 -29l14 -20zM-23 -458l13 1l3 4l5 -4z"},{"c":3,"d":"M-40 -73l2 19l22 0l0 -21zM42 -75l-23 0l0 18l18 2l1 -6l4 4zM71 -207l-3 9l5 5l1 9l-10 13l9 30l8 5l7 -4l1 -10l-14 -57zM-71 -210l-5 2l-18 55l2 13l8 6l10 -5l12 -37l-4 -9l3 -15l-2 -7zM-11 -284l-1 12l25 -2l-7 -2l-1 -9l-6 -4zM72 -326l-7 3l-10 12l2 7l8 -5zM-81 -330l-1 9l3 8l8 8l8 1z"},{"c":6,"d":"M32 -78l-60 2l42 3zM62 -172l-8 1l6 14l13 63l-6 13l-31 4l41 -3l19 -7l-13 -41l-11 -13zM-60 -176l-14 39l-10 7l1 6l-6 8l-8 33l55 8l-35 -4l-5 -4l26 -91zM-66 -249l-15 31l4 7l5 0l-5 -7l13 -9l-7 -6l0 -4l6 -3zM66 -251l-2 6l6 8l-4 14l7 -1l3 4l-3 5l-7 -2l4 7l10 -6zM29 -253l-2 -4l-9 3zM-31 -255l1 3l6 -3l10 3z"},{"c":2,"d":"M-65 -186l6 9l18 3l-15 -2zM67 -200l5 14l-10 11l2 1l9 -10zM40 -197l19 -4l-18 -4zM-64 -209l2 12l-3 8l7 -9l7 -2l-8 0zM59 -222l7 7l-1 -8zM-63 -220l17 12l13 5l2 -11l-5 6l-18 -12zM33 -236l1 8l20 3zM-63 -241l-1 12l4 -6zM-64 -254l0 10l6 -2l21 11l-14 -14zM24 -279l1 8l6 7l-2 4l4 -1l30 16l0 -6l-4 1l-5 -5l-22 -9zM-64 -287l2 12l-5 8l8 -10l10 3zM33 -294l9 9l16 8l7 11l0 9l0 -10l-6 -12zM-20 -284l8 0l11 -6l13 5l3 6l3 -7l-13 -2l-7 -6l-8 8zM-28 -302l-3 7l1 27l1 -16l5 -1l4 -8l-8 -1zM21 -305l1 10l-9 -1l11 15l0 -19zM68 -371l-5 27l-10 16l-2 18l5 7l-2 -8l17 -21l0 -6l11 -17l-3 -6l-13 28l-2 -9zM-79 -372l2 24l5 21l-2 1l-9 -11l12 21l16 15l-8 -26l-9 -12zM-11 -455l0 6l4 3l10 -11l17 -1l36 17l-34 -17l-17 -1l-11 7z"},{"c":0,"d":"M-44 -55l-12 8l-10 14l2 19l16 13l27 1l-32 -5l-6 -9l1 -10l-6 5l4 -21l5 -3l5 1l1 5l5 -6l-1 -8l5 -3zM65 -35l-21 -23l3 14l4 -1l12 9l1 7l-6 19l-10 7l-28 1l-9 -4l-9 -11l3 -20l5 -5l5 0l0 -11l-13 20l-16 -20l0 11l11 7l4 19l-17 15l10 -4l8 -10l3 7l9 6l36 0l15 -16zM76 -136l6 6l2 -4zM63 -172l-3 -3l-10 1zM-19 -278l-12 12l2 4l13 -9zM14 -278l2 9l11 2l-9 -7l0 -6zM-85 -331l2 8l1 -7z"},{"c":8,"d":"M65 -198l-11 -1l-12 5l-2 13l8 6l18 -4l5 -11zM-58 -197l-4 14l6 6l16 2l10 -10l-4 -12l-6 -3z"},{"c":12,"d":"M-12 -73l-1 16l9 15l7 4l12 -16l-1 -18z"},{"c":9,"d":"M-1 -38l3 4l1 -3zM-27 -257l43 3l8 -4l-9 -11l-31 -1zM-25 -281l-3 12l7 -8zM20 -283l1 11l3 1l-1 -10z"},{"c":4,"d":"M38 -60l-1 3l3 2zM16 -268l9 10l3 -1zM-19 -269l-12 10l6 0zM-18 -283l0 7l5 4l1 -11zM6 -285l1 9l5 2l1 -9zM72 -330l-6 6l6 -3z"},{"c":10,"d":"M21 -268l3 6l1 -4z"}]},"step":{"frente":[{"c":-1,"d":"M33 -459l-45 0l-29 9l-44 38l-11 23l8 -1l0 28l7 -8l7 30l-1 18l10 20l-2 16l3 8l-3 8l2 16l-15 34l4 7l-21 49l-2 13l8 11l12 0l-11 45l17 4l31 1l0 32l-14 12l-7 14l4 17l8 10l8 4l31 0l13 -5l5 -7l0 -21l-18 -24l3 -39l22 0l-2 15l-6 11l1 20l16 21l20 2l21 -8l11 -15l-2 -17l-25 -22l0 -4l38 -5l29 -9l-17 -35l4 -15l-12 -25l19 -6l5 -8l0 -7l-15 -19l0 -13l-7 -9l0 -17l-8 -12l2 -12l-7 -13l1 -10l8 -13l0 -16l9 -27l0 -34l-7 -20l-13 -17l-18 -14z"},{"c":5,"d":"M-68 -237l-7 16l8 4l3 -11zM51 -263l-7 -1l-8 6l-1 6l-6 2l-10 -1l-3 -4l-33 5l-8 -8l-4 2l-1 16l3 15l-3 8l3 4l-2 8l4 13l-7 8l-21 1l-5 6l-7 27l-5 57l46 -2l12 -5l76 -9l33 0l-2 -13l-9 -17l-12 -9l-9 -19l-20 -65l4 -10l3 3l5 18l10 -7l-3 -7l-8 -4l3 -14z"},{"c":1,"d":"M80 -199l0 8l6 5zM70 -225l8 20l7 -5l1 3l11 -6zM-63 -225l5 18l28 -5l-2 -3l-20 -10zM60 -251l6 18l6 4l19 5l7 -4l-8 -16zM-60 -253l-4 7l1 9l30 14l0 -15zM65 -304l-3 8l-11 10l5 5l-1 17l3 5l9 0l22 11l2 -7l-11 -19l3 -4l-2 -12zM-60 -306l-6 17l6 10l-6 10l1 7l32 17l1 -33l-4 -1zM-51 -279l8 1l4 5l-6 0zM-63 -323l0 3l5 1zM6 -325l-7 5l3 4l5 -5zM80 -429l-15 -14l-25 -12l-20 -4l-14 8l-8 -6l-18 2l-31 15l-13 16l-18 13l-9 15l8 2l-6 21l7 2l-1 -4l5 -2l-2 14l6 18l6 0l9 14l-4 -21l-8 -15l3 -21l3 0l1 26l9 -18l23 -24l3 26l24 -36l0 22l6 7l11 -28l4 -1l11 18l16 15l0 -24l32 31l5 9l-1 -15l6 -3l0 24l-9 0l-3 27l9 -18l5 6l0 -12l8 -17l-2 -29z"},{"c":3,"d":"M-13 -95l-26 4l0 37l25 -4zM45 -102l-2 -3l-26 5l-4 17l3 3l12 -9l14 -1l2 -3l-3 -5zM-70 -216l-4 2l-23 56l0 10l9 7l10 -4l14 -44l1 -19zM64 -222l-7 4l6 36l13 31l9 7l6 0l6 -6l-1 -13l-9 -21l-8 -7l-3 -14zM-6 -268l11 8l9 -3l-3 -5zM-71 -335l-2 12l5 10l12 7l0 -9l-8 -5zM16 -407l-5 15l-12 14l-4 -4l-1 -14l-4 0l-14 15l3 7l-16 1l-12 8l-1 -2l15 -11l-1 -12l-19 22l2 3l-7 4l8 49l8 16l17 13l29 9l20 -2l21 -9l15 -14l8 -20l1 11l6 0l12 -16l-2 -11l-7 7l-1 9l-3 -3l-4 3l-2 -2l8 -44l-4 -8l-21 -21l0 12l10 12l-15 -6l-12 1l-2 -3l5 -5zM-7 -300l2 -4l6 4l19 -2l-13 8zM-47 -313l6 -7l13 3l-1 5l-8 6l-6 -1zM6 -327l3 6l-7 6l-4 -5zM34 -361l13 1l12 10l-12 23l0 6l6 -1l7 6l-5 8l-8 -2l-5 -10l-9 -1l2 -6l-5 -5l0 -8l-4 -4l3 -14zM-26 -361l7 5l6 19l-5 9l-11 7l-10 -9l-1 -6l-4 -1l-1 -10l6 -9z"},{"c":7,"d":"M-41 -54l2 5l2 -4zM-57 -39l-1 6l6 3l-1 17l6 7l36 1l14 -8l0 -19l-22 -15l-3 -8l-5 0l-5 8l-12 9l-3 -5zM17 -72l-10 6l2 7l8 -9zM14 -80l-3 5l3 -1zM28 -87l-2 2l9 6l-18 15l1 12l-4 11l14 11l23 -2l16 -12l5 -9l-1 -11l-16 -13l-15 -2l3 -5l-3 -3zM47 -95l-4 5l4 -1zM-13 -271l18 13l13 -5l-13 4zM42 -284l-20 9l20 -6zM47 -288l-3 4l5 7zM-68 -310l3 8l-2 10l3 -10zM78 -312l-4 4l7 15l-3 -6zM97 -380l-9 38l8 -23zM-68 -424l-17 12l-9 16zM65 -445l22 25l10 35l-8 -34l-9 -13zM-13 -458l-17 4l-20 10zM-1 -459l6 4l4 -3z"},{"c":2,"d":"M85 -209l-7 5l1 4zM-63 -216l-1 22l8 9l-6 -7l4 -14zM67 -231l12 10l23 8l9 8l0 9l-7 7l-17 4l11 1l13 -8l2 -12l-10 -10l-5 -9l1 -7l-8 7zM-64 -238l2 9l30 13l-1 -6l-26 -10zM58 -258l2 6l30 7l-16 -10zM-67 -261l5 6l-1 3l4 -2l24 14l3 -3l-17 -11zM80 -292l5 15l0 -9zM-64 -293l-3 2l3 13l-3 9l5 -9l-5 -10zM-6 -301l10 5l13 -3zM-58 -305l22 24l4 2l2 -5l-15 -12l-7 -11zM67 -317l-5 15l-13 13l-1 8l4 8l3 -8l-5 -5l10 -10l3 -6l4 -3l8 7l1 -2l-1 -7l-9 -1zM-80 -377l-2 3l3 14zM-94 -394l1 4l5 0l-2 20l5 4l2 -4l-7 -3l5 -21zM13 -413l-9 25l-6 4l-3 -7l2 11l10 -10l9 -18l20 25l-4 7l12 -1l14 7l-10 -12l1 -14l26 30l-8 41l4 3l7 -14l9 -6l-5 -6l-7 14l-4 2l4 -27l8 0l0 -24l-3 3l3 9l-3 8l-6 -11l-31 -30l2 24l-19 -16zM-5 -413l-24 36l-4 -1l1 -24l-21 22l-11 19l-2 -27l-2 3l-2 18l8 15l4 21l-4 0l-6 -13l-4 2l-3 -3l-1 -7l2 13l8 4l2 10l11 13l-9 -49l26 -30l2 13l-7 4l20 -1l-5 -3l2 -6l8 -7l9 -15l3 12zM-2 -459l6 7l9 -5l-8 3z"},{"c":6,"d":"M14 -101l-35 6l32 -3zM65 -172l10 24l12 9l7 13l4 17l-54 3l4 11l23 -2l41 -9l2 -2l-16 -33l-16 -3l-9 -10zM-63 -186l-16 45l-11 46l17 4l33 0l14 -3l-46 0l6 -56l7 -27l6 -7zM-26 -197l-10 13l6 -2zM49 -240l-2 8l8 23l-2 -8l4 -3zM58 -247l-1 8l6 3zM-65 -253l-8 13l-6 24l9 -1l-6 -6l8 -15l4 3l1 8zM56 -261l-5 -7l-8 -2l-14 17l-12 -6l-19 0l-12 8l-14 -15l-4 2l3 6l4 -1l8 8l29 -5l17 5l5 -1l1 -6l9 -8zM-20 -350l-1 6l-7 -1l6 7l4 -2z"},{"c":0,"d":"M-12 -67l-4 12l-18 0l-6 7l-3 -4l1 -6l-17 17l-4 17l12 19l21 5l18 -1l13 -5l5 -7l0 -21l-18 -24zM-58 -39l9 -5l5 5l8 -5l9 -12l5 0l3 8l23 16l0 19l-15 10l-36 -2l-8 -8l2 -17l-6 -3zM47 -90l-10 0l7 6l-4 4l9 0l13 5l10 11l1 11l-5 9l-12 11l-28 4l-15 -12l4 -11l-3 -10l20 -18l-9 -5l-14 11l0 -10l-7 21l2 12l16 21l29 0l12 -6l10 -11l-1 -21zM17 -74l2 4l-10 12l-3 -8zM-64 -187l6 1l-4 -4zM-63 -222l-5 6l4 0zM-25 -274l-8 5l0 3zM30 -276l12 6l-8 -7zM-26 -282l5 7l9 2zM88 -332l-8 19l7 -9zM-28 -344l-2 5l5 5l1 -8zM41 -346l-2 9l3 2l3 -4zM-16 -347l-4 -7l-9 -4l-7 2l-8 12l3 5l9 -14l7 0l8 6l-1 9zM28 -352l1 6l5 -7l9 -3l8 5l4 8l2 -5l-8 -10l-10 -2z"},{"c":8,"d":"M-58 -205l-2 13l8 8l17 -2l6 -7l0 -7l-7 -8l-16 0zM106 -209l-17 0l-8 10l1 8l7 5l15 -4l6 -6z"},{"c":9,"d":"M-27 -267l13 15l12 -8l-11 -9l-5 2l-7 -4zM33 -275l-17 15l13 6l11 -15zM43 -282l1 11l8 3zM-33 -347l-1 4l4 1l1 -4zM36 -350l-1 4l4 1l2 -2z"},{"c":10,"d":"M-36 -345l1 16l6 5l8 -1l4 -7l-1 -5l-9 5zM-33 -351l5 5l8 0l-5 -6zM37 -354l-4 4l-1 18l4 5l9 0l6 -5l2 -12zM36 -351l12 8l-6 9l-8 -12z"},{"c":4,"d":"M45 -100l-3 2l1 4zM24 -273l-17 4l-18 -2l4 3l23 -2l1 6zM-24 -273l10 4l-4 -6zM34 -323l1 3l10 0l0 -5zM82 -338l-3 2l1 4zM-9 -401l-4 7l7 -3z"},{"c":11,"d":"M-41 -319l-3 10l10 1l5 -8zM45 -319l-1 5l6 5l9 -4l-6 -8z"},{"c":12,"d":"M35 -277l9 4l-1 -6zM-26 -279l-2 5l4 -2z"}],"tq_frente":[{"c":-1,"d":"M35 -458l-54 0l-26 11l-46 34l12 0l-7 8l-9 23l7 -2l-5 15l1 11l5 3l5 26l4 -1l10 26l0 39l5 8l-7 38l-24 56l2 11l13 7l-14 48l56 8l0 33l-16 15l-2 18l3 9l9 9l14 5l36 -3l12 -14l0 -10l-6 -12l-20 -17l3 -33l3 -3l22 0l-8 19l5 20l9 13l23 5l22 -10l11 -13l0 -13l-6 -10l-23 -15l50 -11l-33 -78l21 2l11 -11l0 -8l-8 -9l-1 -14l-7 -9l1 -15l-8 -15l0 -16l-6 -10l0 -18l8 -17l-3 -16l16 -24l5 -19l-1 -12l7 3l0 -8l-11 -20l-38 -31z"},{"c":1,"d":"M69 -215l-1 5l7 2l1 -3zM-59 -232l-2 8l3 8l27 12l3 -4l0 -8l-5 -7zM61 -243l0 16l7 7l23 10l3 -11l-7 -11zM-61 -258l-3 9l3 9l7 0l20 13l5 -2l-4 -15l-25 -15zM12 -269l3 3l2 -2zM67 -290l-14 11l-2 14l3 12l31 14l2 -9l-5 -11l-16 -12l1 -2l13 4l-5 -18zM-66 -304l0 35l30 16l5 -2l-4 -17l-15 -11l3 -2l12 8l2 -3l-4 -10l1 -6l-25 -9zM44 -321l-3 3l3 1zM96 -417l-12 -12l-9 -1l-8 -13l-30 -14l-10 0l-5 8l-25 -9l-28 6l-16 8l-28 22l7 1l-12 11l-11 18l8 -1l-9 25l2 2l10 -12l2 2l-8 21l1 15l8 -4l1 16l7 14l1 -16l7 -6l10 -1l8 14l0 -32l-3 -1l-9 9l-3 -2l15 -24l0 4l6 -1l35 -36l3 1l-6 20l19 -22l3 4l-4 3l0 15l21 -34l16 32l5 -9l2 -25l14 34l4 -1l0 -10l3 0l10 33l3 -17l4 3l4 -5l0 -10l-6 -11l10 4z"},{"c":5,"d":"M-63 -231l-3 7l4 -1zM47 -258l-8 5l-3 -7l0 5l-9 11l-14 -6l-14 0l-10 6l-12 -6l-7 3l1 24l4 8l-2 12l6 11l-15 15l-22 -2l-9 39l-3 44l40 5l5 -4l60 -3l28 -6l5 -6l7 4l15 -4l-18 -53l0 18l-5 5l-14 3l-12 -9l1 -6l-5 -9l2 -16l-3 -8l0 -49l3 0l4 16l17 -6l-7 -12l1 -14z"},{"c":3,"d":"M-34 -90l-1 35l2 4l12 -5l9 1l6 -34zM46 -96l-21 1l-2 5l10 1zM-61 -213l-9 0l-18 40l-3 18l8 7l5 -2l19 -53zM57 -218l-16 6l1 59l9 11l10 -1l7 -7l-7 -61zM-11 -267l16 12l10 -6l-1 -5l-18 -8zM78 -385l-4 6l2 7l-5 -4l-13 3l1 -5l11 -2l-10 -24l-7 19l-7 5l-10 -27l-25 28l0 7l-14 0l-12 6l9 -11l13 -3l-1 -10l-15 13l0 -19l-22 23l-6 15l0 42l-2 2l-7 -3l-1 5l-3 -9l-10 -5l2 -4l7 2l0 -3l-9 -3l-4 6l1 14l10 10l11 2l27 20l40 10l17 -4l27 -24l1 -7l-10 -7l2 -9l8 2l4 -13l-6 1l-7 11l-4 0l-6 -27l8 -12l10 1l6 7l-1 15l9 -24l0 -12zM19 -299l25 -1l-9 8zM-19 -309l0 -5l6 -4l19 2l-3 8l-5 -2l-7 5zM44 -322l-1 10l-4 -6zM9 -358l4 4l-1 21l-3 9l-10 6l-16 -18l0 -8l10 -12z"},{"c":7,"d":"M14 -32l-5 -7l-14 -6l-5 -10l-11 4l-5 -3l-8 4l-2 9l15 -10l8 4l-10 4l-10 9l-5 0l-4 -13l-3 0l-5 6l-2 18l7 0l1 14l8 4l32 2l15 -6l4 -6zM19 -82l-2 14l4 3l5 -2l-1 17l8 9l20 2l24 -14l2 -17l-13 -13l-22 -1l-15 12l-2 -2l3 -6l-8 -6zM37 -90l7 2l5 -4zM17 -272l2 5l11 -2zM-19 -272l22 19l8 -2l8 -8l-14 10zM-14 -281l-6 1l2 3zM71 -305l-1 6l10 25zM-74 -318l6 14l-2 14l4 11l-1 -28zM93 -368l-6 14l-8 7l5 -1zM-45 -447l-41 30l7 4l-14 21l-1 6l6 2l-3 4l3 -4l-4 -8l14 -21l-5 -5z"},{"c":2,"d":"M-30 -184l-17 5l13 -1zM-59 -213l1 10l3 -5l5 4l16 -1zM60 -226l6 8l-2 9l5 7l2 16l15 5l15 -8l2 -13l-8 -9l0 -9l-3 10l9 7l0 11l-9 7l-16 0l-6 -7l0 -7l16 -12zM67 -213l3 -3l7 7l-7 2zM-66 -248l7 15l29 8l1 -3l-5 2l-20 -13l-7 0zM94 -223l-7 -11l0 -17l1 11l-3 3l-17 -11l-11 -1l2 14l2 -9l24 9zM-68 -268l6 8l-2 10l2 -8l4 -2l24 15l3 -8l-5 1zM-13 -281l7 6l21 4l3 7l-3 -9zM-35 -294l4 14l-4 4l-14 -7l15 11l4 9l-5 -10l2 -6l12 -1l2 -3zM-31 -287l6 3l-2 2zM69 -299l-23 20l5 21l1 -21l15 -12l5 1zM20 -299l10 6l13 -5l-1 -2l-11 4zM-68 -326l-1 13l3 8l5 -1l20 8l-1 -3l-11 -1l-11 -12l-3 -9l6 -11zM-78 -344l-5 6l-3 -2l2 6l5 -3zM-80 -377l-10 12l-3 -4l2 6l5 -3l2 2l-1 4zM12 -374l-6 -4l-9 1l-6 6zM100 -392l0 8l-5 6l-3 -4l-1 12l3 2l5 -8zM-84 -393l-7 4l3 4zM-12 -396l-25 27l-6 1l0 -4l-14 22l2 2l9 -9l4 2l-1 33l-7 -12l-4 -2l4 5l-3 6l14 10l0 -37l3 -16zM66 -402l-3 4l8 18l-13 6l13 -3l7 -9l6 12l1 14l-5 6l4 2l4 -12l-12 -34l0 10l-5 2zM94 -405l5 10l7 -5l-5 2zM58 -419l-1 23l-7 10l-16 -32l-5 13l-16 21l-2 -5l4 -16l-19 21l-2 -5l5 -16l-4 2l-4 25l18 -16l0 13l3 1l22 -31l15 30l10 -23l5 0zM-69 -422l-9 1l-4 4l7 2zM71 -442l1 8l5 3zM15 -453l7 3l5 -8l8 0l-10 0z"},{"c":6,"d":"M30 -98l-34 4l24 0zM70 -151l-4 9l5 -3zM42 -151l1 6l10 7l6 -1l-13 -4zM70 -186l-2 18l8 7l15 51l-14 5l-9 -3l-5 5l-27 5l34 0l29 -7l5 -5zM-60 -195l-14 33l2 4l-8 14l-13 47l24 6l34 2l-6 -3l-22 0l-9 -5l12 -80l3 -4l8 2l-8 -6zM37 -234l0 27l4 -9l20 -4l-11 -1l-7 4zM-66 -237l-4 16l7 4l2 -6l-5 0l-1 -5l5 -7zM50 -259l-5 -7l-8 -2l-11 20l-14 -7l-13 2l-13 8l-14 -13l-2 9l7 -2l12 6l10 -6l14 0l14 6l8 -10l1 -6l3 1l0 5z"},{"c":0,"d":"M-37 -66l0 10l-14 11l-4 10l3 21l13 12l34 2l15 -5l8 -9l1 -13l-10 -18l-11 -4l-5 -8l-3 1l5 5l-1 4l15 7l6 8l-1 21l-18 9l-32 -1l-9 -6l-1 -14l-7 0l4 -22l7 -3l4 13l5 0l10 -10l9 -2l-7 -3l-15 10zM-7 -94l3 6l1 -3zM53 -98l-1 3l-9 1l7 2l-6 5l-6 0l-1 -4l-11 7l-6 -5l-6 9l4 27l13 15l19 3l22 -10l11 -13l0 -13l-6 -10l-22 -13zM18 -82l4 -5l9 7l-2 7l15 -13l19 0l17 16l-2 17l-18 13l-23 2l-14 -12l2 -17l-4 3l-6 -4zM-58 -202l-3 7l4 -1zM61 -210l7 40l1 -19l-5 -19zM-64 -240l3 11l1 -6zM42 -275l-11 6l5 1zM-18 -276l-8 -3l-8 6l9 -3l7 3zM79 -320l-8 7l1 8zM1 -342l-2 10l4 1l3 -8zM62 -346l-3 7l2 6l3 -4zM83 -347l-5 2l-3 9zM10 -354l-16 0l-8 8l-1 10l13 -16l6 -1l8 7zM61 -358l-7 5l-2 8l9 -9l5 0l3 4l0 9l2 -13l-4 -4z"},{"c":8,"d":"M-53 -203l-4 8l3 11l9 3l18 -6l1 -10l-7 -7zM95 -208l-17 1l-7 8l1 10l6 4l18 -3l5 -12z"},{"c":9,"d":"M64 -207l3 11l1 -6zM28 -266l-5 0l-10 11l13 6l7 -11zM-29 -263l15 16l13 -8l-17 -12zM38 -271l9 6l-4 -9zM-10 -341l-3 7l9 11zM59 -349l-2 2l3 3z"},{"c":10,"d":"M4 -352l-6 2l-5 6l2 16l4 7l8 -3l4 -9l0 -12zM-3 -346l10 7l-4 9l-8 -10zM66 -353l-6 1l6 6l-4 14l-7 -13l-1 16l4 5l4 -1l6 -9z"},{"c":4,"d":"M23 -89l3 3l4 -1zM-22 -275l-9 4l2 7l10 -3zM-14 -279l-3 7l5 5l7 -7l-7 3l-2 -2l3 -3zM5 -316l-7 3l5 1z"},{"c":11,"d":"M-18 -314l5 8l8 -1l3 -5l-8 -5zM63 -320l-2 6l9 4l0 -7z"}],"perfil":[{"c":-1,"d":"M10 -459l-24 0l-26 7l-24 15l-19 22l-12 38l2 35l9 21l-2 16l-7 10l-1 14l-7 8l-15 51l-9 10l0 11l7 8l9 5l14 -3l5 -5l0 -12l11 -14l1 -11l9 -11l4 -18l10 -14l1 -12l27 5l-11 14l-56 164l2 7l38 8l-4 22l-21 14l-7 23l13 16l34 15l28 -2l7 -5l5 -9l-4 -21l-28 -21l13 -31l29 1l2 29l-10 23l2 12l8 9l22 5l20 -2l18 -8l14 -18l-1 -14l-7 -9l-13 -6l-25 -2l2 -22l45 -7l2 -5l-59 -144l0 -8l-14 -19l31 4l16 -17l15 -26l-8 -9l0 -9l12 -40l4 3l5 -11l0 -14l3 1l2 -6l-4 -12l-12 -14l-16 -7l-10 -11l-19 -10z"},{"c":1,"d":"M-112 -233l-3 8l2 4l7 0l3 -3zM-101 -260l-6 12l0 9l15 26l5 0l8 -15l-1 -7zM-44 -292l4 5l19 -1l-3 -4l-12 -5zM87 -417l-22 -12l-23 -18l-31 -11l-27 1l-24 7l-33 26l-6 9l1 8l-13 24l-3 27l9 30l4 1l2 -6l3 0l0 21l-12 11l-4 7l4 7l-12 17l23 30l11 -17l-4 -13l-13 -14l4 -2l15 17l9 -15l-2 -12l4 -1l3 -11l4 -1l-2 -6l-6 0l16 -18l11 -5l8 5l2 7l3 -1l1 -16l10 -15l-11 1l-17 13l-2 -2l22 -27l1 7l41 -38l-5 -3l-17 5l12 -24l13 -8l10 0l-11 4l0 5l-17 16l3 2l22 -6l-9 17l0 7l15 -15l15 -8l-5 24l8 -5l12 -15l3 15l8 14l4 -11l-6 -17l6 -1zM-73 -312l3 -1l9 11l-8 -3z"},{"c":5,"d":"M-34 -257l-6 11l2 4l-8 13l-18 68l-8 44l1 13l-4 6l33 7l29 -4l27 4l58 -7l-4 -31l-11 -32l-1 4l-3 -1l-3 8l4 3l-4 14l-15 6l-16 -8l-20 -50l-13 -17l-9 -21l3 -4l11 21l15 -11l14 -3l-6 -13l3 -3l7 13l0 15l18 39l7 6l4 -6l-3 -15l-23 -62l-4 -4l-12 6l-8 -11l-8 -4l-8 1l-10 7z"},{"c":3,"d":"M38 -89l-25 1l3 31l9 2l11 -12l4 -13zM-24 -89l-26 0l-7 28l11 8l12 -2zM13 -216l-17 10l2 14l27 57l16 4l8 -8l1 -10l-29 -61zM75 -394l-20 16l5 1l1 5l-11 1l-9 6l-2 -1l14 -12l4 -23l-30 22l-4 -10l-9 8l-19 37l-7 26l-8 2l-4 9l-4 -6l1 -6l-7 -5l6 -2l9 6l-5 -11l-7 0l-11 10l0 12l8 10l21 4l-5 6l0 9l28 8l-6 -11l37 10l8 -1l7 -6l5 -9l-7 -8l11 2l4 -14l7 -3l0 -4l-7 -3l-1 -8l11 -39l0 -15zM29 -313l4 -4l11 1l3 7l-11 6l-7 -6zM56 -359l5 6l-8 32l-6 3l-6 -7l0 -7l-7 0l1 -11l9 -13z"},{"c":7,"d":"M-78 -51l-5 17l6 11l8 -2l9 8l-2 4l8 6l35 4l13 -6l4 -19l-10 -14l-24 -7l9 -2l-1 -2l-18 1l-14 -12l-9 4zM-47 -49l-4 5l-12 1l10 -8zM42 -76l-2 8l-11 10l5 -3l6 3l-8 5l-11 -1l-3 7l-7 0l-3 8l3 4l9 3l5 15l24 4l23 -9l12 -13l1 -8l-1 -9l-8 -9l-25 1l-1 -6l-10 -2zM26 -51l-7 13l-1 -6zM-65 -254l-14 19l0 6zM14 -276l9 2l-4 -3zM-95 -279l-6 6l-1 9zM-54 -281l-12 20l8 -8zM-51 -295l-2 6l4 0zM71 -325l6 13l-6 6l-3 11l11 -18zM92 -383l-6 10l-6 -7l3 9l7 -1zM-83 -413l-9 19l-2 14zM-54 -443l-10 6l-11 13z"},{"c":6,"d":"M-34 -90l47 1l20 -3l-20 2l-26 -4zM51 -148l-3 14l5 -4zM17 -148l2 12l14 7l-9 -6zM6 -170l2 8l8 12zM-21 -225l8 23l10 11l-5 -12l20 -13l-6 0l-16 11zM16 -235l7 26l0 -14zM-39 -264l-27 72l-28 93l25 7l16 0l-18 -3l-5 -4l4 -5l-1 -13l8 -44l15 -56l11 -25l-1 -9l6 -7l11 6l10 -7l8 -1l8 3l8 12l12 -6l5 5l23 62l3 15l-5 7l-7 -6l8 17l1 -7l7 -3l11 32l6 30l-36 7l12 1l37 -7l2 -5l-18 -46l-3 -2l-5 -19l-36 -85l-7 -4l-1 7l-4 2l-18 -11l-9 0l-16 7z"},{"c":2,"d":"M-105 -255l-7 20l10 11l-3 3l14 11l1 9l-7 9l-6 2l-15 -5l-5 -5l-1 -10l10 -11l-2 -7l0 6l-9 10l0 11l16 13l14 -3l5 -5l3 -14l-6 -3l-15 -26zM-103 -262l-2 2l5 -1l21 25l0 -7l-16 -19zM-26 -282l3 5l9 0zM-80 -283l14 18l-2 -8zM-92 -289l-6 15l8 -11zM55 -297l1 5l9 3l1 -6zM-53 -313l5 -1l4 4l-7 12l3 10l8 -10l16 4l5 5l5 -3l-20 -6l-9 -11l0 -12zM-77 -331l-4 7l-5 -2l5 8l-2 11l-5 5l11 -8zM-20 -331l-7 -4l-12 9l8 -6zM51 -356l-7 1l-3 6zM48 -373l13 -1l-8 -3zM-80 -414l-11 30l12 -23zM90 -415l3 12l-5 -3l-1 4l6 7l2 -8zM43 -432l-18 6l-15 26l16 -6l6 4l-42 39l-1 -7l-21 26l18 -12l12 0l-10 15l-1 16l-6 0l3 7l10 -26l19 -37l14 -15l2 3l-3 9l3 3l27 -22l2 5l-4 15l3 3l18 -15l4 12l8 7l-8 -15l-2 -14l-19 21l-2 -2l6 -23l-15 8l-14 15l-4 -5l11 -20l-21 8l-5 -3l18 -17l1 -6zM3 -371l2 3l-7 5l-2 -2z"},{"c":0,"d":"M26 -50l-7 6l0 5zM-48 -49l-5 -1l-9 7zM39 -59l-6 -3l-5 7zM-79 -54l-7 23l13 16l16 9l18 6l19 0l11 -3l7 -7l3 -19l-4 -8l-20 -17l-10 -3l7 6l-9 2l26 10l8 11l0 10l-8 12l-10 4l-35 -4l-9 -7l1 -5l-7 -6l-8 2l-7 -9l5 -20l22 -16zM84 -57l-13 -9l-30 -2l9 1l0 5l6 2l7 -4l13 2l9 10l0 17l-13 14l-23 9l-24 -4l-5 -5l-1 -11l-8 -2l-5 -5l6 -11l7 0l-6 -8l-10 22l2 12l8 9l22 5l20 -2l13 -4l12 -9l6 -10l1 -14zM11 -21l3 -2l6 5l-3 2zM34 -92l8 5l-1 -4zM16 -274l-3 6l18 15l-4 -9zM-26 -281l-7 4l-6 12l5 1l-1 -4zM61 -282l-15 12l7 -3zM53 -356l-13 8l-5 13l3 2l10 -16l6 0l2 6l-7 7l0 5l5 4l6 -23zM81 -374l-11 48l13 -39zM-76 -425l-7 11l7 -7z"},{"c":9,"d":"M-32 -264l5 9l16 -7l9 0l18 11l3 -1l2 -8l-17 -12l-17 -4l-12 2zM51 -348l-3 0l-9 13l5 13l2 -20z"},{"c":8,"d":"M-118 -217l-5 7l5 14l15 5l11 -7l0 -12l-9 -8z"},{"c":4,"d":"M-18 -288l-7 4l2 4zM-29 -322l6 13l2 -8zM28 -395l-5 4l2 3z"},{"c":10,"d":"M-26 -276l-5 1l-2 10zM51 -347l-7 15l3 12l6 -4l-5 -7z"},{"c":11,"d":"M31 -313l0 4l5 5l10 -5l0 -3l-7 -4z"}],"tq_espalda":[{"c":-1,"d":"M20 -459l-43 5l-34 18l-20 23l-13 37l6 35l20 32l-4 9l2 15l-5 9l1 17l-5 14l2 10l-6 10l0 9l-9 10l0 7l8 10l16 4l-7 25l7 16l-17 46l10 4l38 4l1 32l-16 12l-8 12l2 19l7 9l13 5l33 -1l13 -13l-1 -19l-15 -20l5 -41l21 -1l-12 19l1 20l10 19l13 5l11 0l21 -9l10 -13l-3 -20l-19 -17l0 -3l51 -3l9 -4l-14 -36l5 -18l-22 -61l0 -12l-11 -28l-16 -10l-5 -12l21 -18l13 -32l-2 -8l14 -34l-1 -29l-14 -25l-25 -20z"},{"c":1,"d":"M29 -200l5 2l-2 -3zM28 -231l-3 15l5 8l10 7l17 2l0 -13zM-64 -284l-7 14l4 7l9 3l11 14l-3 1l-18 -12l-5 13l2 9l-6 16l2 3l4 -1l-3 -7l2 -2l15 17l4 0l4 -11l-10 -13l12 9l3 -9l-2 -9l8 -12l-2 -10zM59 -332l-3 0l-5 8zM-36 -448l-30 23l-15 25l-7 19l-1 15l9 29l14 23l4 -4l-2 -6l5 0l5 15l-10 5l-2 14l10 4l15 14l4 -3l3 -17l22 6l4 -10l-11 -13l-2 -12l11 16l16 13l7 2l3 -14l4 4l1 29l26 18l-11 -1l-14 -8l-1 16l7 11l13 4l14 11l3 -13l-8 -13l6 -11l-3 -17l-29 -24l7 1l19 14l1 -15l-2 -9l-5 -6l0 -13l5 -4l7 -16l7 -30l2 9l-5 22l16 -16l3 -40l-8 -27l-15 -15l-26 -11l-24 -1l-21 20l-3 -5l4 -13zM-63 -407l-9 48l-3 -17z"},{"c":5,"d":"M57 -261l2 34l11 13l5 -1l7 -7l-7 -7l1 -11l-9 -18zM-31 -261l-10 20l3 10l-7 8l1 6l7 3l3 -18l4 -2l-3 28l-17 55l-10 55l39 2l10 -4l17 0l24 -6l66 2l-8 -32l-15 -19l-7 -26l-6 0l-11 9l-10 0l-12 -6l-4 -9l4 -6l0 -18l-5 -10l3 -14l-7 -20l-20 2l-10 -6l-8 2l-5 -7z"},{"c":7,"d":"M-48 -42l7 7l-6 7l-6 -5l0 10l7 14l12 7l33 -4l11 -10l0 -9l-5 -8l-13 -9l1 -9l-20 -1l-6 12l-8 -6zM19 -88l0 8l4 -1l6 5l-7 6l-1 -5l-8 4l-2 5l16 29l30 -1l16 -15l2 -6l-11 -21l-10 2l-7 -11l-18 3l-6 -4zM-70 -165l0 12l5 6l-6 -12zM89 -200l13 40l1 12l-4 6l2 1l4 -15zM-68 -263l-6 12l0 14zM-15 -284l8 10l4 0l-5 -3l0 -8zM-67 -314l3 5l-4 9l2 15l-5 14l6 -13l-2 -13l4 -9zM79 -355l4 5l-1 -5zM92 -359l-10 19l3 -1zM-90 -365l6 24l8 14l-8 -14zM74 -432l16 19l7 26l-4 -20zM-42 -445l-28 21l-16 34l19 -35zM1 -458l-12 1l6 3z"},{"c":3,"d":"M-5 -94l-26 4l1 38l24 0l3 -28zM53 -99l-23 0l-6 3l0 8l26 -2zM-45 -215l-6 10l-2 12l-11 12l-4 16l4 16l6 -2l9 -17l11 -33l0 -8zM80 -216l-20 13l19 54l4 5l10 0l9 -4l0 -7l-16 -50zM-7 -283l1 7l21 0l0 -9l-10 -4zM77 -353l-10 24l-5 1l-12 15l0 8l6 5l12 3l6 -8l-3 -9l8 -7l2 -18l-4 -1l-9 24l-5 -3l0 -5l5 3zM73 -429l10 33l-4 39l5 1l8 -7l2 -31l-6 -20z"},{"c":2,"d":"M30 -207l-1 6l20 2l-9 -1zM-47 -217l-3 7l-6 2l2 12l-5 7l-14 1l-9 -3l7 5l12 1l9 -8zM-73 -225l3 8l7 3l0 -3zM-75 -231l-4 15l-9 10l4 13l-2 -13l10 -10l-3 -3zM25 -232l25 12l7 6l-2 -5l-14 -10l-12 -5zM-67 -262l0 4l19 12l-10 -13zM-39 -263l2 4l1 -3zM-65 -289l10 13l15 10l2 -5zM-36 -276l7 -11l6 3l8 -2l-19 -4zM25 -298l26 21l5 13l-6 -17l4 -4l-4 -19l0 23zM-21 -320l3 11l11 13l-3 10l14 -4l10 3l8 24l24 10l-26 -18l-2 -31l-3 -1l-1 13l-8 0l-17 -15zM-62 -326l2 8l-5 5l5 7l4 0zM83 -329l-3 2l1 9l-4 7zM76 -341l-9 23l5 -4zM84 -349l-3 0l0 8zM-63 -406l-10 24l1 21l2 -24zM-19 -454l-11 2l-12 8zM-12 -457l-4 21l15 -17l21 -5l31 10l13 11l11 17l5 19l-3 40l-17 17l3 -31l-6 29l-7 16l-5 4l0 13l4 4l7 -14l10 -6l13 -27l3 -40l-10 -36l-18 -16l-22 -9l-25 -2l-12 6zM59 -333l-2 6l-6 4l2 -7z"},{"c":6,"d":"M31 -102l-46 7l14 1zM72 -167l2 14l15 19l9 31l-49 1l7 6l56 -5l2 -4l-12 -28l-8 -6l-8 0l-6 -7zM58 -200l5 14l-3 6l5 -1l6 11l-9 -29zM58 -225l2 15l14 -4l-4 2l-7 -12zM-31 -234l-5 20l-3 3l-7 -8l9 10l1 7l-12 34l-19 30l-14 39l10 5l46 1l-37 -3l11 -55l15 -49zM-40 -236l-6 12l7 -7zM19 -255l-29 0l8 3zM58 -266l-1 4l9 2l13 24l-3 7l7 5l-4 8l5 -2l1 -5l-13 -34zM-15 -258l-8 -9l-13 7l11 -3l5 6z"},{"c":0,"d":"M-51 -43l-5 9l0 15l7 11l9 6l35 1l9 -4l8 -10l-1 -19l-16 -19l-2 11l13 9l5 8l0 9l-12 11l-33 4l-15 -11l-5 -21l7 4l5 -6l-7 -6l5 -6l11 6l2 -14zM22 -98l-14 27l10 29l16 9l16 -1l16 -8l9 -10l1 -15l-3 -8l-19 -17l-6 3l5 9l13 1l0 6l10 14l-2 6l-17 16l-23 2l-10 -3l-9 -15l0 -7l-3 0l-2 -6l3 -6l8 -4l1 5l6 -5l-5 -4l-4 1l-3 -5l11 -15zM96 -140l5 4l-2 -5zM-8 -275l-7 -1l-7 9z"},{"c":8,"d":"M33 -197l-5 7l0 8l5 7l18 1l7 -7l1 -9l-9 -8zM-81 -212l-4 6l3 13l9 4l16 -3l2 -11l-7 -9l-8 -4z"},{"c":9,"d":"M-34 -269l-3 6l4 -1zM-19 -263l8 6l30 -2l-6 -13l-25 0z"},{"c":12,"d":"M-12 -281l-16 -2l-5 9l0 8l11 -2z"},{"c":4,"d":"M100 -147l-15 6l7 2zM14 -272l5 9l1 -5z"},{"c":11,"d":"M55 -287l11 -9l-11 -2zM76 -320l-4 6l1 7l6 -9z"},{"c":10,"d":"M-13 -272l-8 6l2 2z"}],"espalda":[{"c":-1,"d":"M29 -458l-46 1l-30 14l-25 26l-13 36l-1 15l11 31l-1 14l5 10l14 11l-3 10l3 12l-5 11l3 15l-13 25l0 17l-20 47l-3 18l7 11l13 2l-11 38l18 6l25 0l1 34l-16 12l-5 18l6 16l6 6l9 2l34 -1l13 -10l0 -22l-19 -21l5 -39l26 0l-12 26l5 25l10 13l22 3l19 -8l11 -17l-3 -17l-20 -19l0 -6l37 0l20 -4l-13 -40l11 -5l3 -15l-21 -59l1 -10l-14 -26l0 -16l-5 -10l-1 -19l14 -21l0 -17l11 -22l-2 -41l-11 -27l-13 -15z"},{"c":1,"d":"M-58 -224l-1 14l6 10l24 -3l-4 -6zM45 -225l6 18l11 7l13 -1l5 -6l0 -4l-28 -15zM-57 -249l0 18l26 16l4 -7l-2 -11zM-32 -450l-29 21l-11 18l-9 26l-3 23l12 31l8 3l-7 -34l0 -14l3 -5l5 37l3 11l7 5l4 17l-5 4l-3 24l7 -1l13 10l-4 3l-10 -8l-7 5l-3 13l30 23l5 -10l-3 -16l5 -34l4 0l0 4l5 -1l-5 8l8 1l20 -11l4 5l16 6l3 -4l-5 -4l5 -2l1 -10l8 40l19 7l8 8l-5 2l-21 -10l-1 9l4 14l29 14l3 -14l-6 -9l3 -8l-1 -14l-5 -9l-21 -13l3 -3l14 9l5 -2l-9 -27l0 -10l13 -31l4 -22l1 21l-8 30l10 -16l4 -15l6 -3l3 -22l-9 -34l-15 -21l-31 -18l-14 -5l-9 3l-12 10l-4 -4l0 -8z"},{"c":5,"d":"M-21 -258l-7 22l3 17l-3 14l3 22l-8 8l-17 2l-12 46l-5 34l31 3l18 -6l43 -5l54 0l6 -4l-6 -35l-10 -31l-11 -3l-6 -7l0 -9l-3 -3l2 -10l-8 -14l2 -14l-11 -26l-33 4z"},{"c":7,"d":"M-55 -40l-4 15l5 1l0 13l5 6l38 3l9 -5l4 -7l-1 -15l-16 -12l-1 -10l-24 1l-3 13l-6 -7zM50 -94l-5 8l-27 3l-1 5l6 -3l1 3l-16 9l7 16l-1 6l5 7l-1 5l6 4l20 3l17 -9l-3 -8l11 -5l0 -9l-8 -14l-10 1l-6 -12zM-94 -144l6 10l10 2l-9 -4zM25 -278l-7 4l5 0zM81 -333l0 11l-10 17l10 -13zM-77 -340l4 21l0 -18zM87 -345l-8 8l4 0zM-68 -422l-11 20l-2 15zM73 -431l11 17l9 33l-6 -28zM14 -459l-14 1l5 4z"},{"c":3,"d":"M-14 -93l-27 4l-2 8l3 30l24 -1zM47 -96l-26 0l-3 3l1 7l6 2l4 -3l16 0zM-66 -211l-6 5l-21 55l3 11l9 6l11 -6l12 -35l-4 -11l4 -14zM81 -214l-1 13l7 15l-8 14l11 28l9 3l6 -9l-1 -10l-18 -50zM-10 -284l8 9l22 -1l1 -9l-4 2l-9 -7zM-73 -330l3 17l11 10l4 -1l0 -5l-9 -4l-4 -11zM79 -332l-4 12l-12 9l3 7l5 -2l7 -10z"},{"c":6,"d":"M38 -99l-57 6l35 -1l3 -3zM70 -174l15 52l1 17l-10 7l-29 1l4 3l52 -1l3 -4l-27 -72zM-51 -177l-7 3l-3 17l-14 24l-11 38l3 3l15 4l26 -1l-26 -4l7 -44l12 -38zM51 -198l-1 5l3 2zM-61 -249l-14 29l2 5l9 4l3 -1l3 -13zM75 -251l-3 5l6 11l-2 16l8 4l4 -8zM-26 -262l1 8l4 -5l22 5l33 -4l4 6l-2 -10l-30 7z"},{"c":2,"d":"M80 -206l-4 6l7 4zM51 -206l2 12l8 -5zM-60 -210l3 12l-4 12l7 6l-5 -6l5 -14zM45 -234l0 8l16 2l19 12l-5 -10zM-59 -234l4 9l27 19l0 -10l-5 2l-20 -12zM-59 -257l2 7l26 15l5 -7l-6 5l-6 -8zM40 -264l0 5l4 -1l22 10l-7 -8zM-60 -274l9 -6l13 8l-12 -11l-8 3zM47 -289l20 12l-8 -9zM-11 -286l17 -6l17 7l1 -2l-18 -9l-5 6zM-21 -298l-5 9l1 18l-3 8l5 -9l2 -17l5 -5l-4 1zM-55 -303l-5 13l1 6zM31 -305l1 9l-5 2l5 4l1 13l4 6zM77 -374l-4 21l-13 31l0 10l7 17l-5 -16l17 -22l-1 -5l10 -9l0 -8l-3 -1l-5 16l-11 17zM-69 -380l-1 18l7 34l-3 2l-4 -3l11 16l8 4l-3 -19l-7 -5l-3 -11zM21 -458l-6 -1l-10 6l-6 -5l-8 0l8 1l2 11l13 -11z"},{"c":0,"d":"M-12 -60l-2 19l16 12l0 18l-13 10l-40 -4l-4 -6l0 -13l-5 -1l0 -8l9 -12l9 5l1 -13l-3 0l-14 11l-5 14l2 13l10 13l37 2l16 -8l5 -13l-7 -20l-14 -13zM16 -87l-11 20l1 13l9 20l14 8l13 0l19 -8l9 -10l2 -15l-5 -12l-16 -15l-5 2l3 8l11 0l10 17l0 9l-11 5l3 8l-18 10l-17 -1l-10 -7l-5 -22l-5 -6l3 -10l6 1l7 -6l-8 -1l4 -6zM-58 -251l-3 1l1 15z"},{"c":8,"d":"M54 -193l-1 9l6 7l17 0l8 -11l-1 -6l-8 -6l-11 0zM-57 -196l0 13l7 6l16 -2l7 -6l0 -9l-8 -7l-14 0z"},{"c":9,"d":"M-19 -262l11 4l26 0l15 -4l-16 -12l-25 2zM31 -284l-5 7l7 2zM-20 -284l-3 13l5 -4z"},{"c":10,"d":"M23 -271l13 8l-3 -7zM-10 -272l-6 0l-8 9z"},{"c":12,"d":"M-18 -283l1 7l3 -1l0 -6z"}]},"src":{"w":1354,"h":1162,"figs":[["stand","frente",116.0,447.0,0.11358024691358025],["stand","tq_frente",406.0,448.0,0.11330049261083744],["stand","perfil",654.5,445.0,0.11358024691358025],["stand","tq_espalda",935.0,448.0,0.11302211302211303],["stand","espalda",1215.5,447.0,0.11302211302211303],["step","frente",112.5,1106.0,0.115],["step","tq_frente",391.5,1107.0,0.1141439205955335],["step","perfil",659.5,1101.0,0.11557788944723618],["step","tq_espalda",925.5,1109.0,0.11302211302211303],["step","espalda",1208.0,1109.0,0.11302211302211303]]}}};
/* VEC:END */
const VEC_LOOK = { ana: 'ana', marilla: 'marilla', matthew: 'matthew' }, VEC_VIEW = ['espalda', 'tq_espalda', 'perfil', 'tq_frente', 'frente'], vecCache = new Map();
let VEC_ON = /calcos|ana=(video|hojas)/.test(location.search);   // (by default the drawings in code; ?calcos for the traced ones)
function vecDraw(c, p, t){
  const V = tracedOK(p.look, 'hojas') && VEC[VEC_LOOK[p.look]]; if (!V) return false;
  const q8 = facing8(p), flip = q8 >= 5, vi = flip ? 8 - q8 : q8, L = LOOKS[p.look];
  // walking: standing, in step, standing, in step (front and back: the other foot, mirrored)
  const ph = p.moving ? Math.floor((((p.walk || 0) % 1) + 1) % 1 * 4) : 0, step = ph % 2 === 1, mir = ph === 3 && (vi === 0 || vi === 4);
  const layers = (step ? V.step : V.stand)[VEC_VIEW[vi]]; if (!layers) return false;
  const bob = p.moving ? -Math.abs(Math.sin(p.walk * TAU)) * 1.2 : Math.sin(t * 2 + p.x) * .25;
  if (!p.noShadow) ell(c, p.x, p.y, 11 * L.h, 4, 'rgba(30,40,20,.26)');
  c.save(); c.translate(p.x, p.y + bob); const k = L.h * .1; c.scale(k * (flip !== mir ? -1 : 1), k);
  c.lineJoin = 'round'; c.lineWidth = V.sw; for (const ly of layers) { let P = vecCache.get(ly); if (!P) vecCache.set(ly, P = new Path2D(ly.d)); c.fillStyle = c.strokeStyle = ly.c < 0 ? V.line : V.pal[ly.c]; c.fill(P, 'evenodd'); if (ly.c >= 0) c.stroke(P); }
  c.restore(); return true;
}
const RIG = {}, CKIT = {}, CANIM = {}; function rigDraw(){ return false; }
// ---- src/js/09-personaje-por-piezas.js
/* ---------- a character in separate pieces (tools/trace_kit.py): a body without a head (that could be another one's),
   a head with its neck (with its expressions), arms straight and bent, a braid, the hat; and whole poses (sitting,
   crouching, lying, running). The head sits on the body's neck; the face blinks and talks over its own drawing. ---------- */
// walking, frame by frame, as a video model drew her (tools/trace_video.py): a cycle per view; standing, its quietest frame
let ANIM_ON = true;
// Ana's drawing: 'mano' (in code, a big head in pencil with the anime's features; the body as always), 'video' (traced
// from a video), 'hojas' (traced from the sheets), 'codigo' (the first drawing in code)
let ANA_STYLE = (location.search.match(/ana=(video|mano|hojas|codigo)/) || [, VEC_ON ? 'video' : 'codigo'])[1];   // (the default: the drawing in code; ?ana=video etc. to choose)
// big heads for everyone (as in the anime's chibi moments): the drawn in code ones scale their head about the neck; the
// traced from video ones are warped (above the neck, bigger; a little below, blending in). ?cabezas=0 for the plain ones
// HEAD_M: how many times a real (anime) head; the 🙂 slider in the game, or ?cabezas=N. The drawn in code ones already
// have a head about twice a real one, so they get HEAD_M / 2 (never smaller than theirs)
let HEAD_M = (() => { const q = location.search.match(/cabezas=([\d.]+)/); if (q) return +q[1] || 1; try { const v = +localStorage.getItem('avonlea-cabezas2'); if (v >= 1) return v; } catch (e) {} return 1; })();
const setHeadM = v => { HEAD_M = clamp(+v || 1, 1, 5); try { localStorage.setItem('avonlea-cabezas2', HEAD_M); } catch (e) {} };
const NECK = -345, NECK_BAND = 26;   // (the neck on the video figures, in their units ×10: below it nothing changes; over the band above it (the chin) it grows to the full size)
const bigCache = new WeakMap();
function bigAnim(A){
  let B = bigCache.get(A); if (B && B._m === HEAD_M) return B;
  const BIG_KV = HEAD_M;
  const warpFrame = fr => {
    const abs = fr.map(ly => ({ c: ly.c, p: ly.p.map(q => { if (!A.delta) return q.slice(); const o = [q[0], q[1]]; let x = q[0], y = q[1]; for (let i = 2; i < q.length; i += 2) o.push(x += q[i], y += q[i + 1]); return o; }) }));
    let sx = 0, n = 0; for (const ly of abs) for (const q of ly.p) for (let i = 0; i < q.length; i += 2) if (q[i + 1] < NECK) { sx += q[i]; n++; }
    const cx = n ? sx / n : 0;   // (the head's middle, this frame)
    for (const ly of abs) for (const q of ly.p) for (let i = 0; i < q.length; i += 2) {
      const u = NECK - q[i + 1]; if (u <= 0) continue;   // (height above the neck; the size grows smoothly over the band, so the outline doesn't break)
      const b = NECK_BAND, k = u < b ? 1 + (BIG_KV - 1) * u / b : BIG_KV, uu = u < b ? u + (BIG_KV - 1) * u * u / (2 * b) : b + (BIG_KV - 1) * b / 2 + BIG_KV * (u - b);
      q[i] = cx + (q[i] - cx) * k; q[i + 1] = NECK - uu;
    }
    return abs;
  };
  const views = {}; for (const [v, V] of Object.entries(A.views)) views[v] = { ...V, stand: warpFrame(V.stand), walk: V.walk.map(warpFrame) };
  B = { ...A, delta: 0, views, _m: HEAD_M }; bigCache.set(A, B); return B;
}
const tracedOK = (look, kind) => VEC_ON && (look === 'ana' ? ANA_STYLE === kind : kind !== 'video' || ANIM_ON);
// the same drawings for others, recoloured: which traced one each takes, and which of its colours are hair and dress
// (the rest, skin, apron, boots, eyes, line, stay). The look of each one gives the new colours.
const ANIM_SLOTS = { ana: { hair: 3, hairD: 8, dress: 2, dressD: 4 } };
const ANIM_LIKE = { 'f:ruby': 'ana', 'f:jane': 'ana', 'f:josie': 'ana' };
const animCache = {};
const shadeHex = (h, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
function animOf(look){
  if (CANIM[VEC_LOOK[look]]) return CANIM[VEC_LOOK[look]];
  const base = ANIM_LIKE[look]; if (!base || !CANIM[base]) return null;
  if (!animCache[look]) {
    const A = CANIM[base], S_ = ANIM_SLOTS[base], L = LOOKS[look], pal = A.pal.slice();
    pal[S_.hair] = L.hair; pal[S_.hairD] = shadeHex(L.hairD || L.hair, .78); pal[S_.dress] = L.dress; pal[S_.dressD] = shadeHex(L.dressD || L.dress, .8);
    animCache[look] = { ...A, pal };
  }
  return animCache[look];
}
function animDraw(c, p, t){
  let A = tracedOK(p.look, 'video') && animOf(p.look); if (!A || p.sit || p.lie || p.crouch) return false; if (HEAD_M > 1) A = bigAnim(A);
  const q8 = facing8(p), flip = q8 >= 5, vi = flip ? 8 - q8 : q8, V = A.views[VEC_VIEW[vi]], L = LOOKS[p.look]; if (!V) return false;
  braidFlick(p, t, 2);   // (only for its measure of speed)
  const fr = p.moving ? V.walk[Math.floor((((p.walk || 0) % 1) + 1) % 1 * V.walk.length)] : V.stand;
  if (!p.noShadow) ell(c, p.x, p.y, 11 * L.h, 4, 'rgba(30,40,20,.26)');
  c.save(); c.translate(p.x, p.y); const k = L.h * .1; c.scale(k * (flip ? -1 : 1), k); rigLayers(c, A, fr, A.delta ? rigPathD : rigPath); c.restore(); return true;
}
function kitDraw(c, p, t){
  const K = tracedOK(p.look, 'hojas') && CKIT[VEC_LOOK[p.look]]; if (!K) return false;
  const q8 = facing8(p), flip = q8 >= 5, vi = flip ? 8 - q8 : q8, view = VEC_VIEW[vi], L = LOOKS[p.look], B = K.body[view], Hd = K.head[view];
  const d = vi === 0 || vi === 1 ? 0 : vi === 2 ? 1 : 2, fl = braidFlick(p, t, d), side = vi === 2, fb = vi === 0 || vi === 4;
  const run = clamp(((p._spd || 0) - 34) / 46, 0, 1);
  if (!p.noShadow) ell(c, p.x, p.y, (p.lie ? 22 : 11) * L.h, 4, 'rgba(30,40,20,.26)');
  c.save(); c.translate(p.x, p.y); const k = L.h * .1; c.scale(k * (flip ? -1 : 1), k);
  // whole poses: lying (from the side), sitting, crouching, running fast
  const pose = p.lie ? 'acostada' : p.sit ? 'sentada' : p.crouch ? 'agachada' : p.moving && run > .75 ? 'corriendo' : null;
  if (pose && K.pose[pose]) {
    const P = K.pose[pose], sv = p.lie || side || !P.frente ? 'perfil' : 'frente';
    if (pose === 'corriendo') c.translate(0, -Math.abs(Math.sin(p.walk * TAU)) * 22);
    if (p.lie) c.translate(0, 30);
    rigLayers(c, K, P[sv]); c.restore(); return true;
  }
  const w = p.moving ? Math.sin(p.walk * TAU) : 0, bob = p.moving ? -Math.abs(w) * 12 : Math.sin(t * 2 + p.x) * 2.5;
  const out = run * 1.05, b2 = Math.sin(p.walk * TAU), wind = Math.sin(t * 1.3) * .6 + Math.sin(t * 3.1) * .3;
  const lift = [Math.max(0, w), Math.max(0, -w)];
  ['footL', 'footR'].forEach((f, i) => { c.save(); if (fb) c.translate(0, -lift[i] * 26); else c.translate((i ? -w : w) * 28, -lift[i] * 14); rigLayers(c, K, B[f]); c.restore(); });
  c.translate(0, bob);
  const [nx, ny] = B.neck;
  // the braid gesture: the bent arm goes up (and down again); where its fist is, the braid's end is
  const ease = g => g * g * (3 - 2 * g), raise = fl >= 0 ? -1.9 * (fl < .45 ? ease(fl / .45) : fl < .7 ? 1 : 1 - ease((fl - .7) / .3)) : 0;
  let hand = null;
  if (fl >= 0) { const A_ = K.arm[fb ? 'doblado_frente' : 'doblado_lado'], [hx0, hy0] = A_.hand, [sx, sy] = B.sh[1], cs = Math.cos(raise), sn = Math.sin(raise); hand = [sx + hx0 * cs - hy0 * sn, sy + hx0 * sn + hy0 * cs]; }
  const drawArm = (i, ang) => {
    const [sx, sy] = B.sh[i]; let arm = K.arm[fb ? 'recto_frente' : 'recto_lado'];
    c.save(); c.translate(sx, sy);
    if (fl >= 0 && i === 1) { arm = K.arm[fb ? 'doblado_frente' : 'doblado_lado']; ang = raise; }   // (bent, raised: the hand up at the braid)
    c.rotate(ang); if (fb && i === 0) c.scale(-1, 1); rigLayers(c, K, arm.l); c.restore();
  };
  const swing = p.moving ? w * .35 : Math.sin(t * 1.1 + p.x) * .03;
  const braid = (i, th) => {
    const x0 = nx + Hd.br[i][0], y0 = ny + Hd.br[i][1], len = K.braid.len, sn = Math.sin(th), cs = Math.cos(th), sway = (wind + (p.moving ? w : 0)) * 14 * Math.max(.2, cs);
    if (fl >= 0 && i === (side ? 0 : 1) && fl < .62) { const [hx, hy] = hand; rigBraid(c, K, x0, y0, (x0 + hx) / 2 + 20, (y0 + hy) / 2 + 30, hx, hy); return; }
    rigBraid(c, K, x0, y0, x0 + sn * len * .5, y0 + cs * len * .5 + Math.abs(sn) * len * .22, x0 + sn * len + sway, y0 + cs * len);
  };
  const flung = fl >= .62 ? (fl - .62) / .38 : -1, thL = -out * (1 + .25 * b2), thR = out * (1 - .25 * b2);
  const thFl = flung >= 0 ? (side ? -1 : 1) * lerp(1.62, .9, flung * flung) : null;
  // the head (an expression from the front, if she has one now), its eyes closing, its mouth talking
  const ex = vi === 4 && p.face && K.expr[p.face], HL = ex ? ex.l : Hd.l, MK = ex ? ex.marks : Hd.marks;
  const head = () => {
    c.save(); c.translate(nx, ny); rigLayers(c, K, HL);
    if (MK) {
      const fill = (x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); };
      if (p.blink > 0) for (const [x, y, rx, ry] of MK.eyes) { fill(x, y, rx, ry, K.pal[3]); c.strokeStyle = K.line; c.lineWidth = Math.max(4, ry * .2); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - rx * .8, y); c.quadraticCurveTo(x, y + ry * .55, x + rx * .8, y); c.stroke(); }
      if (isTalking(p) && MK.mouth) { let [x, y, rx, ry] = MK.mouth; const o = .45 + Math.abs(Math.sin(t * 13)) * .55; if (side) { x -= rx * .4; rx *= .55; ry = Math.min(ry, 6); }
        fill(x, y, rx + 3, ry + 3, K.pal[3]); fill(x, y + 2, rx * .8, (ry + 8) * o, '#9a3a32'); fill(x, y + 2 + (ry + 8) * o * .45, rx * .5, (ry + 8) * o * .45, '#e07a70'); }
    }
    if (L.hat && K.hat[view]) { c.translate(Hd.hat[0], Hd.hat[1] + 8); if (p.askew) c.rotate(-.32); c.scale(1.3, 1.3); rigLayers(c, K, K.hat[view].l); }   // (the hats came a little small for the head)
    c.restore();
  };
  if (!fb) drawArm(0, -swing);
  if (side) braid(0, thFl ?? -(out * (1.1 + .3 * Math.sin(p.walk * TAU * 2))) - .1);
  else if (p.braidBack && fl < 0 && vi >= 3) braid(1, thR);
  if (vi <= 1) { rigLayers(c, K, B.torso); if (fb) drawArm(0, swing); braid(0, thL); braid(1, thR); drawArm(1, -swing); head(); }   // (from behind: the braids on the back, the head over them)
  else {
    head(); rigLayers(c, K, B.torso);   // (the collar over the neck)
    if (fb) drawArm(0, swing);
    if (!side) { braid(0, thL); if (!(p.braidBack && fl < 0 && vi >= 3)) braid(1, thFl ?? thR); }
    drawArm(1, fl >= 0 ? 0 : -swing);
  }
  c.restore(); return true;
}
// eight ways of facing (0 up, 1 up-right, 2 right … 7 up-left): taken from the way one is going; standing, from the four
// that the rest of the game sets (dir: 0 up, 1 right, 2 down, 3 left). The diagonals are three-quarter views: the face
// (or the back of the head) turned a little, drawn facing right and mirrored for the left.
function facing8(p){
  if (p._fx != null) {
    const dx = p.x - p._fx, dy = p.y - p._fy, m = Math.hypot(dx, dy);
    if (m > .25 && m < 30 && p.moving) {
      const a = Math.atan2(dy, dx), q = ((Math.round(a / (Math.PI / 4)) + 2) % 8 + 8) % 8, cur = p.dir8 ?? q;
      const off = Math.abs(((a - (cur - 2) * Math.PI / 4) % TAU + TAU + Math.PI) % TAU - Math.PI);   // (a little stickiness: no flicker between two)
      if (off > Math.PI / 8 + .12) p.dir8 = q; else p.dir8 = cur;
    } else if (p.dir !== p._fd) p.dir8 = [0, 2, 4, 6][p.dir] ?? 4;
  } else p.dir8 = [0, 2, 4, 6][p.dir] ?? 4;
  p._fx = p.x; p._fy = p.y; p._fd = p.dir;
  if (!p.moving && p.dir8 % 2 === 0 && p.dir8 !== [0, 2, 4, 6][p.dir]) p.dir8 = [0, 2, 4, 6][p.dir] ?? 4;   // (turned on purpose to face someone)
  return p.dir8;
}
// Ana's gesture (from the anime): walking, or bending down, a braid falls forward over her shoulder; when she stops she
// takes it and throws it back with her hand. (braidBack: it is behind now; flick: the gesture, 1.1 s.)
function braidFlick(p, t, d){
  const dt = clamp(t - (p._bt ?? t), 0, .1); p._bt = t;
  if (dt > 0) { const m = p._bx == null ? 0 : Math.hypot(p.x - p._bx, p.y - p._by); p._spd = lerp(p._spd || 0, m < 40 ? m / dt : 0, .15); } p._bx = p.x; p._by = p.y;
  if (p.flick) { const g = (t - p.flick) / 1.1; if (g < 1 && !p.moving && !p.sit && d !== 0) return g; p.flick = 0; p.braidBack = g >= .6; }
  if (p.moving) { p._bw = (p._bw || 0) + dt; p._bstill = 0; if (p.braidBack && p._bw > 5 + (p.n || 0) % 3) { p.braidBack = false; p._bw = 0; } }   // (walking: it slips forward again)
  else if (p.crouch) p.braidBack = false;
  else if (!p.braidBack && !p.sit && !p.carry && d !== 0 && (p._bstill = (p._bstill || 0) + dt) > (p._bwait ??= .5 + Math.random() * 1.2)) { p.flick = t; p._bstill = 0; p._bwait = undefined; p._bw = 0; }
  return -1;
}
// where the hand is along the gesture: down by the side → at the braid → lifting it → over the shoulder → down again
function flickHand(g, side){
  const P = side ? [[1, -13], [4, -22], [5, -31], [-3, -34], [1, -13]] : [[7.5, -14], [7, -23], [9, -32], [4, -37], [7.5, -14]], T_ = [0, .28, .5, .66, 1];
  let i = 0; while (i < 3 && g > T_[i + 1]) i++; const k = (g - T_[i]) / (T_[i + 1] - T_[i]), e = k * k * (3 - 2 * k);
  return [lerp(P[i][0], P[i + 1][0], e), lerp(P[i][1], P[i + 1][1], e)];
}
// the head the image model drew (the sheets' kit), on a body drawn in code: with the game's pencil around it; it blinks,
// talks, makes faces, wears the hat, as in the kit
const KHS = 1;   // (the kit's head, at its own size: the big head scaling (HEAD_M) makes it bigger)
const kitBraidRoots = vi => { const H = CKIT.ana?.head[VEC_VIEW[vi]]; return H && H.br.map(([x, y]) => [x * .1 * KHS, -23.4 + y * .1 * KHS]); };
function kitHeadOn(c, p, t, vi, L){
  const K = CKIT.ana, view = VEC_VIEW[vi], Hd = K && K.head[view]; if (!Hd) return false;
  const ex = vi === 4 && p.face && K.expr[p.face], HL = ex ? ex.l : Hd.l, MK = ex ? ex.marks : Hd.marks;
  c.save(); c.translate(0, -23.4); c.scale(.1 * KHS, .1 * KHS);
  rigLayers(c, K, HL);
  const P = rigPath(HL[0]); c.strokeStyle = INK; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(P); c.translate(3, 2); c.strokeStyle = 'rgba(70,42,26,.35)'; c.lineWidth = 4; c.stroke(P); c.translate(-3, -2);   // (pencil around)
  if (MK) {
    const fill = (x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); };
    if (p.blink > 0) for (const [x, y, rx, ry] of MK.eyes) { fill(x, y, rx, ry, K.pal[3]); c.strokeStyle = K.line; c.lineWidth = Math.max(4, ry * .2); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - rx * .8, y); c.quadraticCurveTo(x, y + ry * .55, x + rx * .8, y); c.stroke(); }
    if (isTalking(p) && MK.mouth) { let [x, y, rx, ry] = MK.mouth; const o = .45 + Math.abs(Math.sin(t * 13)) * .55; if (vi === 2) { x -= rx * .4; rx *= .55; ry = Math.min(ry, 6); }
      fill(x, y, rx + 3, ry + 3, K.pal[3]); fill(x, y + 2, rx * .8, (ry + 8) * o, '#9a3a32'); fill(x, y + 2 + (ry + 8) * o * .45, rx * .5, (ry + 8) * o * .45, '#e07a70'); }
  }
  if (L.hat && K.hat[view]) { c.translate(Hd.hat[0], Hd.hat[1] + 8); if (p.askew) c.rotate(-.32); c.scale(1.3, 1.3); rigLayers(c, K, K.hat[view].l); }
  c.restore(); return true;
}
// crying at the table with her head on it (cap. 3: «se dejó caer en una silla, extendió los brazos sobre la mesa y,
// hundiendo la cara en ellos, se puso a llorar»): seen from in front of the table, the hunched back and shoulders, the
// arms folded on the cloth, the head down on them (the parting of the hair, the braids fallen to each side), the hat
// left beside her; the shoulders shake with each sob. Drawn after the table (sortY), as it lies on it.
function drawLlorando(c, p, t, parte){
  const L = LOOKS[p.look], x = p.x, y = p.y + 4, k = L.h || 1;   // (y: the far edge of the table, where she leans)
  const sob = Math.max(0, Math.sin(t * 6.5)) * 1.8 + Math.sin(t * 19) * .3, sy = y - sob;
  c.save(); c.translate(x, sy); c.scale(k, k); c.translate(-x, -sy);
  if (parte === 'espalda') { c.restore(); return; }   // (behind the table nothing shows: only her head, on it)
  ell(c, x - 11, y + 12, 3.2, 2.4, L.skin, true); ell(c, x + 11, y + 12.5, 3.2, 2.4, L.skin, true);   // (just her fingers, peeping out under her head)
  // the braids, fallen to each side over the arms, tied with their ribbons
  for (const s of [-1, 1]) {
    const B = [[x + s * 9, sy + 3], [x + s * 14, y + 7], [x + s * 16, y + 13], [x + s * 19, y + 18]];
    line(c, B, L.hairD, 4, s + 7); line(c, B, L.hair, 2.4, s + 9);
    for (let i = 1; i < 4; i++) { const [bx, by] = B[i]; line(c, [[bx - 1.6, by - 1.2], [bx + 1.6, by + .6]], L.hairD, .8, i); }   // (the plait)
    ell(c, x + s * 19.5, y + 19.5, 2.4, 1.6, L.scarf || '#d9433b', true);
  }
  // the head, face down on the arms: the top of it, red, with the parting down the middle
  ell(c, x, sy + 5, 11, 9, L.hair, true);
  ell(c, x - 3, sy + 1, 6, 4, 'rgba(255,220,180,.18)');
  line(c, [[x, sy - 5.5], [x + .5, sy + 2], [x, sy + 9]], L.hairD, 1.4, 5);
  for (const s of [-1, 1]) line(c, [[x + s * 2, sy - 4], [x + s * 8, sy + 1], [x + s * 10, sy + 8]], L.hairD, .9, s + 3);
  c.restore();
  // her hat, left on the table beside her
  if (L.hat && !game.wm?.sinSombrero) { ell(c, x + 36, y + 13, 12, 4.4, '#e6c477', true); ell(c, x + 36, y + 10, 6.5, 3.6, '#ecd08a', true); line(c, [[x + 30, y + 10.5], [x + 42, y + 10.5]], L.scarf || '#d9433b', 1.6, 2); }
}
function drawPerson(c, p, t){
  if (p.llora && p.sit) return drawLlorando(c, p, t, 'encima');
  if (p.enCama && game.scene === 'ga') return drawEnCama(c, p, t);   // (in her bed: face down crying, or under the sheets)   // (crying at the table, the head on it: a pose of its own)
  if (p.look === 'ana') { const La = LOOKS.ana; La.big = ANA_STYLE === 'mano' ? HEAD_M : 0; La.pencil = ANA_STYLE === 'mano'; if (La.hair0 == null) { La.hair0 = La.hair; La.hairD0 = La.hairD; } const green = !!game.wm?.perm?.pelo_verde; La.hair = green ? '#5a8a3a' : La.hair0; La.hairD = green ? '#3e6a26' : La.hairD0; La.style = game.wm?.perm?.pelo_corto ? 'corto' : 'braids'; La.hat = !game.wm?.sinSombrero;
    const cam = !!game.wm?.camison; La.camison = cam; if (La.dress0 == null) { La.dress0 = La.dress; La.dressD0 = La.dressD; } La.dress = cam ? '#f4efe2' : La.dress0; La.dressD = cam ? '#d8cfbc' : La.dressD0; if (cam) La.hat = false;   // (in her nightgown, from bed until she dresses)
    if (typeof CKIT !== 'undefined' && CKIT.ana) { const K = CKIT.ana; K.pal0 ||= K.pal.slice(); K.pal[5] = cam ? '#f4efe2' : K.pal0[5]; K.pal[6] = cam ? '#d8cfbc' : K.pal0[6]; } } else if (LOOKS[p.look]) LOOKS[p.look].big = Math.max(1, HEAD_M / 2);   // (green after the dye; short, without braids, after Marilla cuts it)
  if (CACHE_ON && c === G0 && !CACHE.dentro && cachePersona(c, p, t)) return;   // (after her look is set up: a quiet pose, from a kept image: see 66-cache-dibujos.js)
  if (animDraw(c, p, t) || kitDraw(c, p, t)) return;
  if (p.lie) { drawLying(c, p, t); return; }
  if (rigDraw(c, p, t) || vecDraw(c, p, t)) return;
  const q8 = facing8(p), flip = q8 >= 5, side = q8 === 2 || q8 === 6, tq = q8 % 2, d = side ? (flip ? 3 : 1) : (q8 <= 1 || q8 === 7) ? 0 : 2, vi = flip ? 8 - q8 : q8;
  const L = LOOKS[p.look], x = p.x, y = p.y, w = Math.sin(p.walk * TAU), sitting = p.sit;
  const hb = (pts, col = L.hair) => { if (FACE_STYLE === 'simple' && !L.pencil) { blob(c, pts, col); return; } if (L.pencil) { blob(c, pts, col, true); return; } blob(c, pts, col, false); c.strokeStyle = 'rgba(70,35,20,.7)'; c.lineWidth = .5; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([a, b], k) => k ? c.lineTo(a + .6, b + .4) : c.moveTo(a + .6, b + .4)); c.closePath(); c.stroke(); };   // (hair: a thin clean line, as in the anime)
  const fl = L.style === 'braids' ? braidFlick(p, t, d) : -1;   // (-1, or how far along the gesture of throwing a braid back is)
  const bob = p.moving ? Math.abs(Math.sin(p.walk * TAU)) * 1.6 : Math.sin(t * 2 + x) * .35, wind = Math.sin(t * 1.3) * .6 + Math.sin(t * 3.1) * .3;
  if (!p.noShadow) ell(c, x, y, 11 * L.h, 4, 'rgba(30,40,20,.26)');
  c.save(); c.translate(x, y - bob + (sitting ? 9 : 0) + (p.crouch ? 5 : 0)); c.scale(L.h * (flip ? -1 : 1), L.h);
  const hy = -32;
  const bstroke = () => { const bw = (L.pencil ? 3 : 3.6 / Math.sqrt(L.big || 1)); if (L.pencil) { c.strokeStyle = INK; c.lineWidth = bw + 1.1; c.stroke(); } c.strokeStyle = L.hair; c.lineWidth = bw; c.stroke(); };   // (a braid's body; in pencil, with the line around it)
  const braid = (bx, by, len, k, th = 0) => {
    const sn = Math.sin(th), cs = Math.cos(th), sway = (wind + (p.moving ? w : 0)) * k * Math.max(.2, cs);
    const ex = bx + sn * len + sway, ey = by + cs * len, cx = bx + sn * len * .5 + k * .5, cy = by + cs * len * .5 + Math.abs(sn) * len * .22;   // (straight out it still sags a little)
    c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(cx, cy, ex, ey); bstroke();
    c.strokeStyle = L.hairD; c.lineWidth = L.pencil ? .55 : .9; for (let s = .3; s < 1; s += L.pencil ? .17 : .23) { const u = 1 - s, sx = u * u * bx + 2 * u * s * cx + s * s * ex, sy = u * u * by + 2 * u * s * cy + s * s * ey; c.beginPath(); c.moveTo(sx - 1.6 * cs, sy - 1 - 1.6 * sn); c.lineTo(sx + 1.6 * cs, sy + .6 + 1.6 * sn); c.stroke(); }
    ell(c, ex + sn * 1, ey + cs, 2, 1.3, '#d9433b');
  };
  const braidTo = (bx, by, tx, ty) => {   // (a braid whose end is held: from the head to the hand)
    c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + tx) / 2 + 2, (by + ty) / 2 + 3, tx, ty); bstroke();
    c.strokeStyle = L.hairD; c.lineWidth = L.pencil ? .55 : .9; for (let s = .3; s < 1; s += .23) { const sx = lerp(bx, tx, s), sy = lerp(by, ty, s) + 2 * Math.sin(s * Math.PI); c.beginPath(); c.moveTo(sx - 1.6, sy - 1); c.lineTo(sx + 1.6, sy + .6); c.stroke(); }
    ell(c, tx, ty + 1, 2, 1.3, '#d9433b');
  };
  // running, the braids fly out to the sides (more the faster); thrown back, one flies out level a moment
  const run = clamp(((p._spd || 0) - 34) / 46, 0, 1), bob2 = Math.sin(p.walk * TAU), out = run * 1.05;
  const flung = fl >= .62 ? (fl - .62) / .38 : -1;   // (after the throw: level, then dropping behind the shoulder)
  if (L.style === 'braids' && d === 2 && run > .25 && p.braidBack && fl < 0) braid(6 + tq * 1.4, hy + 4, 12, 1.4, out * (1 + .25 * bob2));   // (behind her, showing at the side)
  // legs and shoes
  if (!sitting) {
    const l = p.moving ? w * 3 : 0, shoe = '#5b3a28';
    if (side) { c.fillStyle = L.coat ? L.dressD : L.skin; c.fillRect(-2 - l, -10, 2.4, 7); c.fillRect(l, -10, 2.4, 7); ell(c, -1 - l, -3, 3.2, 2.2, shoe, true); ell(c, 1 + l, -3, 3.2, 2.2, shoe, true); }
    else { const o = tq * 1.2, f = tq && d === 2 ? 1.2 : 0; c.fillStyle = L.coat ? L.dressD : L.skin; c.fillRect(-4.2 + o, -10, 2.2, 7); c.fillRect(2 + o * .5, -10, 2.2, 7); ell(c, -3.2 + o + f, -3 + (p.moving ? w * 1.4 : 0), 3, 2.4, shoe, true); ell(c, 3.2 + o * .5 + f, -3 - (p.moving ? w * 1.4 : 0), 3, 2.4, shoe, true); }
  } else { ell(c, -6, -3, 3.2, 2.2, '#5b3a28', true); ell(c, 6, -3, 3.2, 2.2, '#5b3a28', true); }
  // the dress (or Matthew's coat and trousers)
  const sw = p.moving ? w * 1.4 : wind * .35, wide = sitting ? 4 : 0;
  if (L.coat) blob(c, [[-5.5, -25], [5.5, -25], [7 + sw * .5, -9], [-7 + sw * .5, -9]], L.dress);
  else blob(c, [[-5, -24], [5, -24], [9 + sw + wide, -8], [-9 + sw - wide, -8]], L.dress);
  if (L.apron && d !== 0) blob(c, [[-3.5, -20], [3.5, -20], [5.5 + sw, -9], [-5.5 + sw, -9]], L.apron);
  if (!L.coat) { c.fillStyle = L.dressD; c.fillRect(-8 + sw - wide, -9.5, 16 + wide * 2, 1.6); }
  if (p.torn) { const tear = [[1.5 + sw, -9.4], [3.6 + sw, -15], [4.8 + sw, -11.6], [6.6 + sw, -16], [8.2 + sw, -9.4]]; blob(c, tear, 'rgba(252,246,232,.95)', false); line(c, tear, INK, .7, 3); }
  // arms (holding a watering can or a basket if she carries one)
  const a = p.moving ? w * 4 : 0;
  c.strokeStyle = L.coat ? L.dressD : L.skin; c.lineWidth = 3; c.lineCap = 'round';
  const arm = (x0, y0, x1, y1) => { c.strokeStyle = L.coat ? L.dress : L.dressD; c.lineWidth = 3.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo((x0 + x1) / 2, (y0 + y1) / 2); c.stroke(); c.strokeStyle = L.skin; c.lineWidth = 2.6; c.beginPath(); c.moveTo((x0 + x1) / 2, (y0 + y1) / 2); c.lineTo(x1, y1); c.stroke(); };
  if (p.pet) { arm(4, -21, 10, -12 + Math.sin(t * 8) * 1.2); arm(-4, -21, -6, -13); }
  else if (side) { if (fl < 0) arm(1, -21, 1 + a, -13); }
  else if (sitting) { arm(-5, -21, -3, -12); arm(5, -21, 3, -12); }
  else if (tq) { arm(-4.6, -21, -6 + a * .5, -14); if (fl < 0) arm(5.6, -21, 7.4 - a * .5, -13.5); }
  else { arm(-5.5, -21, -7.5, -14 + a * .4); if (fl < 0) arm(5.5, -21, 7.5, -14 - a * .4); }
  if (p.carry === 'can') { const hx = side ? 2 + a : 8, hy = -12; blob(c, [[hx - 1, hy], [hx + 7, hy], [hx + 6, hy + 7], [hx, hy + 7]], '#9db3bf'); line(c, [[hx + 7, hy + 2], [hx + 11, hy - 2]], 'rgba(70,90,100,.9)', 1.4); }
  // collar, brooch
  if (d !== 0) blob(c, [[-5, -24.5], [5, -24.5], [3, -21.5], [0, -23], [-3, -21.5]], L.collar || L.dressD, false);
  if (L.brooch && d === 2) ell(c, tq * 1.6, -22, 1.3, 1.3, '#d9a441', true);
  // a knitted scarf out of doors in winter, its end in the wind
  if (S === 3 && drawingOut) {
    blob(c, [[-5.8, -26], [5.8, -26], [5.4, -21.6], [-5.4, -21.6]], L.scarf);
    if (d !== 0) { const ex = side ? -3 : 2.5; blob(c, [[ex, -22], [ex + 3, -22], [ex + 3.4 + wind * 1.4, -14.5], [ex + .4 + wind * 1.4, -14.5]], L.scarf); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(ex + .4 + wind * 1.4, -16.5, 3, 1); }
  }
  // hair behind, then the head (a big head, scaled about the neck, for the drawing 'a mano')
  const HS = L.big || 1, hsOut = ([x, y]) => [x * HS, (y + 24) * HS - 24];
  const BR = L.pencil ? kitBraidRoots(vi)?.map(hsOut) : null;   // (with the kit's head: the braids from where it has them; they are not made bigger with it)
  c.save(); if (HS !== 1 && !BR) { c.translate(0, -24); c.scale(HS, HS); c.translate(0, 24); }
  if (L.style === 'braids' && d === 2) {
    braid(...(BR ? BR[0] : [-6 + tq * 1.4, hy + 4]), 12, 1.4, -out * (1 + .25 * bob2));
    const [bx, byy] = BR ? BR[1] : [6 + tq * 1.4, hy + 4];
    if (fl >= 0) { if (fl < .62) braidTo(bx, byy, ...(BR ? hsOut(flickHand(fl, false)) : flickHand(fl, false))); else braid(bx, byy - 2, 12 * (1 - Math.max(0, flung - .5) * 1.4), 0, lerp(1.62, .9, flung * flung)); }   // (the hand takes it and throws it over the shoulder: out level, then behind)
    else if (!p.braidBack) braid(bx, byy, 12, 1.4, out * (1 - .25 * bob2));
  }
  if (BR) {   // (the kit's head; from the side the braid behind it, from behind the braids down the back)
    if (side) braid(...BR[0], 13, -1.8, -out * (1.1 + .3 * Math.sin(p.walk * TAU * 2)) - .1);
    c.save(); c.translate(0, -24); c.scale(HS, HS); c.translate(0, 24); kitHeadOn(c, p, t, vi, L); c.restore();
    if (d === 0) { braid(...BR[0], 13, 1.8, -out * (1 + .25 * bob2)); braid(...BR[1], 13, 1.8, out * (1 - .25 * bob2)); }
  } else {
  if (L.style === 'curls' && d !== 0) for (const sx of [-7.5, 7.5]) for (let k = 0; k < 3; k++) ell(c, sx + (sx > 0 ? -k * .4 : k * .4), hy + 3 + k * 3.4, 2.6, 2.2, L.hair, true);
  const SF = FACE_STYLE === 'simple' && !L.pencil;   // (the simple face)
  if (SF) ell(c, 0, hy, 8.2, 8.6, L.skin, SKIN_LINE); else headShape(c, L, hy, d, tq, faceOf(p.look, L));
  if (d === 0) {
    const bo = -tq * 2.8;   // (three-quarter from behind: the hair a little to the far side)
    if (tq) { ell(c, 7.4, hy + 1.5, 1.5, 2, L.skin, true); ell(c, 6, hy + 4.2, 1.6, 1.1, 'rgba(240,120,110,.35)'); }
    ell(c, bo, hy - 1, 8.6 - tq * .6, 8.6, L.hair, true);
    if (L.style === 'braids') { braid(-4 + bo, hy + 3, 13, 1.8, -out * (1 + .25 * bob2)); braid(4 + bo, hy + 3, 13, 1.8, out * (1 - .25 * bob2)); }
    if (L.style === 'bun') ell(c, bo, hy - 3, 4, 3.4, L.hairD, true);
    if (L.style === 'curls') for (let k = -2; k <= 2; k++) ell(c, k * 3 + bo, hy + 6, 2.6, 2.6, L.hair, true);
  } else if (side) {
    if (SF) hb([[-8.5, hy - 1], [-6, hy - 8], [2, hy - 9.2], [7.5, hy - 4], [5, hy - 5], [-1, hy - 4], [-3, hy + 3], [-8, hy + 4]]);
    else hb([[-8.9, hy + 1], [-9, hy - 3.5], [-7.4, hy - 7.6], [-3, hy - 9.9], [2, hy - 9.6], [7.5, hy - 4], [5, hy - 5], [-1, hy - 4], [-3, hy + 3], [-8, hy + 4.5]]);
    if (L.style === 'braids') {
      if (fl >= 0) { if (fl < .62) braidTo(3, hy + 5, ...flickHand(fl, true)); else braid(-6, hy + 2, 13, 0, -lerp(1.65, .25, flung * flung)); }
      else if (p.braidBack || run > .5) braid(-6, hy + 3, 13, -1.8, -out * (1.1 + .3 * Math.sin(p.walk * TAU * 2))); else braid(-1.5, hy + 8, 9, 1.4, -out * .6);   // (forward, over the shoulder: below the jaw)
    }
    if (L.style === 'bun') ell(c, -7, hy - 3, 3.4, 3.4, L.hairD, true);
    if (L.style === 'curls') for (let k = 0; k < 3; k++) ell(c, -7, hy + 2 + k * 3.4, 2.6, 2.2, L.hair, true);
    if (SF) {
      if (p.blink <= 0) { ell(c, 4.6, hy + 1, 1.1, 1.6, '#3a2418'); ell(c, 4.9, hy + .4, .4, .5, '#fff'); } else line(c, [[3.6, hy + 1.4], [5.6, hy + 1.4]], '#3a2418', .9);
      ell(c, 8.2, hy + 2.6, 1.1, 1, 'rgba(200,130,100,.9)'); ell(c, 3, hy + 4, 1.8, 1.1, 'rgba(240,120,110,.35)');
      if (isTalking(p) && !L.beard) ell(c, 6.6, hy + 5.6, .7, .5 + Math.abs(Math.sin(t * 13)) * .5, '#8a3a30');
      if (L.freckles) for (const [fx, fy] of [[1.5, hy + 3], [3, hy + 3.4], [2.2, hy + 4.3]]) ell(c, fx, fy, .35, .35, 'rgba(150,80,50,.55)');
      if (L.beard) blob(c, [[1, hy + 2], [8, hy + 3], [6, hy + 9], [0, hy + 8]], L.hair);
    } else {
    const F = faceOf(p.look, L);
    if (F.tpl === 'nina') hb([[-1, hy - 5], [2, hy - 6], [5.5, hy - 5.5], [7.6, hy - 3], [6.2, hy - 2.4], [5.2, hy - 3.8], [3.8, hy - 1.8], [2.6, hy - 4]]);   // (the fringe, in points)
    drawEye(c, F, 4.8, hy + 1.8, .6, -1, .7, p.blink <= 0, L);
    ell(c, 3.6, hy + 5, 2, 1.1, `rgba(240,120,110,${F.blush})`);
    if (!L.beard) drawMouth(c, F, 6.8, hy + 6.4, p, t, .5);
    if (L.freckles) for (const [fx, fy] of [[1.5, hy + 3], [3, hy + 3.4], [2.2, hy + 4.3]]) ell(c, fx, fy, .35, .35, 'rgba(150,80,50,.55)');
    if (L.beard) drawBeard(c, L, hy, true, null, p, t, F);
    }
  } else {
    // front: hair (and fringe), eyes that blink, cheeks, freckles, a smile
    // (three-quarter: everything on the face moves toward the side it looks to; the far eye and cheek narrower,
    // a little hair on the far side, and the nose shows)
    const fo = tq * 2.2, sh = pts => pts.map(([px, py]) => [px + fo * (1 - Math.abs(px) / 12), py]);
    if (tq) hb([[-8.6, hy + 3], [-8.6, hy - 4], [-6, hy - 6], [-5.2, hy + 4]]);
    if (L.style === 'bun') hb(sh([[-8.6, hy + 1], [-7.5, hy - 6], [0, hy - 9.6], [7.5, hy - 6], [8.6, hy + 1], [5, hy - 4], [0, hy - 6.5], [-5, hy - 4]]));
    else if (L.style === 'old') hb(sh([[-8.8, hy + 4], [-8.4, hy - 4], [-5, hy - 8.5], [5, hy - 8.5], [8.4, hy - 4], [8.8, hy + 4], [6.5, hy - 2], [-6.5, hy - 2]]));
    else if (L.h <= 1.02 && !SF) hb(sh([[-8.6, hy + 2], [-8.2, hy - 6], [-3, hy - 9.6], [3, hy - 9.6], [8.2, hy - 6], [8.6, hy + 2], [7, hy - 1], [6, hy - 3.8], [4.2, hy - 1.6], [2.6, hy - 4.8], [.6, hy - 2.2], [-1.2, hy - 5], [-3.2, hy - 1.8], [-4.8, hy - 4.6], [-6.6, hy - 1.2]]));   // (children: a fringe in points, as in the anime)
    else hb(sh([[-8.6, hy + 2], [-8, hy - 6], [-3, hy - 9.5], [3, hy - 9.5], [8, hy - 6], [8.6, hy + 2], [6, hy - 3], [2, hy - 4.5], [-1, hy - 3], [-5, hy - 4.5]]));
    const open = p.blink <= 0, lk = p.lookAround || 0;
    if (SF) {
      for (const ex of [-3.2, 3.2]) {
        const far = tq && ex < 0, exx = ex + fo + (far ? .6 : 0), wf = far ? .75 : 1;
        if (open) { ell(c, exx + lk, hy + 1.2, 1.3 * wf, 1.8, '#3a2418'); ell(c, exx + lk + .4, hy + .4, .45 * wf, .55, '#fff'); }
        else line(c, [[exx - 1.2 * wf, hy + 1.5], [exx, hy + 2.3], [exx + 1.2 * wf, hy + 1.5]], '#3a2418', .9);
      }
      ell(c, -5 + fo * .8, hy + 4, 1.9 * (tq ? .6 : 1), 1.1, 'rgba(240,120,110,.38)'); ell(c, 5 + fo * .7, hy + 4, 1.9, 1.1, 'rgba(240,120,110,.38)');
      if (tq) ell(c, 3.4 + fo, hy + 3.2, .9, .6, 'rgba(200,130,100,.85)');
      if (L.freckles) for (const [fx, fy] of [[-4.5, hy + 3], [-3.2, hy + 3.6], [-5.6, hy + 3.5], [4.5, hy + 3], [3.2, hy + 3.6], [5.6, hy + 3.5]]) if (!(tq && fx < -5)) ell(c, fx + fo * .8, fy, .35, .35, 'rgba(150,80,50,.55)');
      if (L.beard) blob(c, sh([[-6, hy + 3], [6, hy + 3], [4, hy + 10], [0, hy + 11.5], [-4, hy + 10]]), L.hair);
      else if (isTalking(p)) ell(c, fo, hy + 5.6, 1.1, .5 + Math.abs(Math.sin(t * 13)) * .6, '#8a3a30');
      else line(c, [[-1.4 + fo, hy + 5.2], [fo, hy + 6.1], [1.4 + fo, hy + 5.2]], '#b5604c', .8);
    } else {
    const F = faceOf(p.look, L), sp = F.ew > 1.6 ? 3.7 : 3.3;
    if (F.tpl === 'nina') for (const k of [-1, 1]) if (!(tq && k < 0)) hb([[k * 8.7 + fo * .2, hy - 3], [k * 7.2 + fo * .2, hy - 2], [k * 7.6 + fo * .3, hy + 5.5], [k * 8.9 + fo * .2, hy + 4]], L.pencil ? L.hairD : L.hair);   // (locks down the cheeks)
    for (const ex of [-sp, sp]) { const far = tq && ex < 0; drawEye(c, F, ex + fo + (far ? .5 : 0), hy + 2, far ? .72 : 1, Math.sign(ex), lk, open, L); }
    ell(c, -5 + fo * .8, hy + 5.2, 1.8 * (tq ? .6 : 1), 1, `rgba(240,120,110,${F.blush})`); ell(c, 5 + fo * .7, hy + 5.2, 1.8, 1, `rgba(240,120,110,${F.blush})`);
    if (tq) ell(c, 3.4 + fo, hy + 4.4, .8, .55, 'rgba(200,130,100,.7)'); else { c.strokeStyle = 'rgba(170,100,80,.6)'; c.lineWidth = .5; c.beginPath(); c.moveTo(.6, hy + 4.2); c.lineTo(.1, hy + 4.9); c.stroke(); }   // (the nose: a touch)
    if (L.freckles) for (const [fx, fy] of [[-1.7, hy + 4.4], [-2.8, hy + 4.9], [-4, hy + 4.6], [-3.3, hy + 5.6], [1.7, hy + 4.4], [2.8, hy + 4.9], [4, hy + 4.6], [3.3, hy + 5.6]]) if (!(tq && fx < -3.5)) ell(c, fx + fo * .8, fy, .3, .3, 'rgba(150,80,50,.6)');
    if (L.beard) drawBeard(c, L, hy, false, sh, p, t, F);
    else drawMouth(c, F, fo, hy + 7, p, t, tq ? .85 : 1);
    }
  }
  if (L.bow && d !== 0) { const bo = tq && d === 2 ? 1.6 : 0; ell(c, -5 + bo, hy - 7, 2.6, 1.8, L.bow, true); ell(c, -1.6 + bo, hy - 7.6, 2.6, 1.8, L.bow, true); }
  // hats: Ana's straw hat with its ribbon in the breeze, Matthew's dark one
  if (L.hat) {
    const by = hy - 6.5, rt = side || tq ? -7 : 6;   // (the ribbon flies behind)
    ell(c, 0, by + 1, 13, 4.2, '#ecd08a', true); ell(c, 0, by - 2, 7.4, 5, '#ecd08a', true);
    if (p.askew) { c.translate(0, by); c.rotate(-.32); c.translate(-3, -by); }
    c.fillStyle = '#d9433b'; c.fillRect(-7.2, by - 1.4, 14.4, 2.4);
    line(c, [[rt, by], [rt + 4 * Math.sign(rt), by + 3], [rt + (6 + wind * 2) * Math.sign(rt), by + 6 + Math.sin(t * 4) * 1.2]], '#d9433b', 1.8, 9);
  }
  if (L.hatDark && (typeof game === 'undefined' || game.scene === 'out')) { const by = hy - 7;   // (indoors, the hat comes off)
    ell(c, 0, by + 1, 11, 3.4, '#2f2b30', true); blob(c, [[-6, by], [6, by], [5, by - 6], [-5, by - 6]], '#3a353c'); }
  }
  c.restore();
  if (fl >= 0) { const [hx, hyy] = hsOut(flickHand(fl, side)), sx = side ? 1 : 5.5; arm(sx, -21, hx, hyy); ell(c, hx, hyy, 1.7, 1.6, L.skin); }   // (with a big head the hand goes as far out as the head is big)
  c.restore();
}
// Toby, the dog
function drawDog(c, p, t){
  const w = Math.sin(p.walk * TAU), sit = p.sitT > 1.2 || p.petted > 0;
  ell(c, p.x, p.y, 9, 3.2, 'rgba(30,40,20,.24)');
  c.save(); c.translate(p.x, p.y - (p.moving ? Math.abs(w) * 1.2 : 0)); c.scale(p.dir === 3 ? -1 : 1, 1);
  const FUR = '#f4ead8', FUR_D = '#d8c6a6', EAR = '#9b6a44', l = p.moving ? w * 2.5 : 0;
  c.strokeStyle = FUR_D; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath();
  if (sit) { c.moveTo(4, -6); c.lineTo(5, -1); c.moveTo(1, -6); c.lineTo(1.5, -1); }
  else { c.moveTo(-5, -6); c.lineTo(-5 - l, -1); c.moveTo(-2, -6); c.lineTo(-2 + l, -1); c.moveTo(3, -6); c.lineTo(3 + l, -1); c.moveTo(5.5, -6); c.lineTo(5.5 - l, -1); }
  c.stroke();
  ell(c, sit ? -1 : 0, -8, sit ? 6 : 8, sit ? 6 : 4.6, FUR, true);
  const wag = Math.sin(t * (p.moving || p.petted > 0 ? 16 : 9)) * (sit ? .6 : .9);
  line(c, [[-7, sit ? -6 : -10], [-11, -13 + wag * 3], [-10 + wag * 2, -17]], FUR_D, 2.6, 4);
  const hx = sit ? 4 : 8, hy = sit ? -16 : -13 + (p.sniff > 0 ? 5 : 0);
  ell(c, hx, hy, 5, 4.4, FUR, true); ell(c, hx + 4.6, hy + 1.6, 2.2, 1.6, FUR);
  ell(c, hx + 6.2, hy + 1, 1, .9, '#3a2418');
  if (p.petted > 0) line(c, [[hx + .8, hy - .4], [hx + 2.8, hy - .4]], '#3a2418', .9); else ell(c, hx + 1.8, hy - .6, .9, 1.1, '#3a2418');
  ell(c, hx - 2.4, hy - 1, 2, 3.6, EAR, true, .4 + Math.sin(t * 3) * .05);
  c.restore();
}

// ---- src/js/11-cocina-tejas-verdes.js
/* ---------- the kitchen at Green Gables ---------- */
const KIT = { w: 13 * T, h: 9 * T };   // the room, its own little world
const STOVE = lugar('cocina', 'estufa'), TABLE = lugar('cocina', 'mesa'), KDOOR = lugar('cocina', 'puerta');   // (src/mapas/cocina.tmj)
// the places at the table (x, y, facing; and where one walks to before sitting down): Ana and a guest behind it, the Cuthberts at the ends
const SEATS = { ana: [TABLE.x - 16, TABLE.y - 44, 2], lynde: [TABLE.x + 20, TABLE.y - 44, 2], matthew: [TABLE.x - 54, TABLE.y + 2, 1], marilla: [TABLE.x + 54, TABLE.y + 2, 3] };
const seatFrom = q => q[1] < TABLE.y ? [q[0], q[1]] : [q[0], q[1] + 16];
function sitSeat(p, q, dt, sp){
  if (p.mealSat) { p.moving = false; return; }
  const snap = () => { p.x = q[0]; p.y = q[1]; p.dir = q[2]; p.sit = true; p.mealSat = true; p.moving = false; p.nav = null; };
  if (game.scene !== 'gg') return snap();
  const [ax, ay] = seatFrom(q); if (walkPath(p, ax, ay, sp, dt)) snap();
}
function mealSit(){
  if (ana.meal) { ana.sit = false; ana.meal = null; return; }
  const q = SEATS.ana; ana.goto = null; ana.lie = false; ana.x = q[0]; ana.y = q[1]; ana.dir = q[2]; ana.sit = true; ana.vx = ana.vy = 0;
  ana.meal = { next: TT + 2.5, rounds: 0, logged: false }; toby.goal = null; toby.until = 0;
}
// Ana goes to the kitchen (and, with «mesa», sits down to eat): from the yard she walks to the door and in, and to her
// chair; from upstairs or from far away, a fade (if someone came to fetch her, they come back with her). Not a jump
// that leaves her standing: «a_cocina» and «a_la_mesa» of the script (src/js/21-escenas-dialogo.js)
let ANA_MESA_PEND = 0;   // (when «a la mesa» was asked for, on her way: it holds a minute)
function anaIrDespues(gt){ let n = 0; const t = setInterval(() => { if (++n > 120) return clearInterval(t); if (menuOpen() || game.talk || amb.cur) return; clearInterval(t); ana.goto = gt; }, 250); }   // (when the scene is over)
function anaSentarAComer(){
  const q = SEATS.ana; ANA_MESA_PEND = 0; if (ana.meal) return;
  if (navigator.webdriver || dist(ana.x, ana.y, q[0], q[1]) < 30) return mealSit();
  anaIrDespues({ x: q[0], y: q[1] + 8, scene: 'gg', alLlegar: () => { if (!ana.meal) mealSit(); } });
}
function anaACocina(){
  const dentro = () => { for (const [k, p] of Object.entries(PEOPLE)) if (p.trajo) { p.trajo = false; if (p.where !== 'gg') { p.where = 'gg'; [p.x, p.y] = seatFrom(SEATS[k] || [KDOOR.x + 60, KIT.h * .6]); p.nav = null; p.moving = false; p.target = null; } }
    if (ANA_MESA_PEND && TT - ANA_MESA_PEND < 60) anaSentarAComer(); else ANA_MESA_PEND = 0; };
  if (game.scene === 'gg') return;
  ana.enCama = null; ana.meal = null; ana.goto = null;
  const lejos = !dlgDonde('casa', 'ana'), quien = Object.keys(PEOPLE).find(k => PEOPLE[k].trajo);
  if (game.scene === 'out' && !lejos && !quien && !navigator.webdriver) return anaIrDespues({ x: GG.x, y: GG.y + 24, scene: 'out', alLlegar: () => { goIn('gg', [KDOOR.x + 40, KIT.h * .6]); dentro(); } });
  fundido(game.scene === 'ga' ? 'Ana baja a la cocina…' : quien ? `Ana vuelve con ${NAMES[quien]} a Tejas Verdes…` : 'Ana vuelve a la cocina…', () => { goIn('gg', [KDOOR.x + 40, KIT.h * .6]); dentro(); });
}
// lunch, and Ana far away, outdoors: Marilla sends Matthew to look for her (he walks to where she is; then the script:
// «matthew_busca_almuerzo», src/datos/guion.txt). Once a day
function almuerzoBuscar(){
  const hr = hourNow(), H = dlgHechos(), hoy = today() + 1, M = PEOPLE.matthew;
  if (hr < 12.2 || hr > 13.1 || !H.desayuno_prueba || H.llamada_almuerzo === hoy || H.matthew_busca === hoy) return;
  if (game.scene !== 'out' || dlgDonde('casa', 'ana') || game.road || ana.onCart || !M || ausente('matthew') || M.story || game.tripWith === 'matthew' || M.where === 'camino' || M.where === 'br') return;   // (his farm work waits: src/js/59-agentes.js)
  dlgHecho('matthew_busca'); M.busca = { hasta: TT + 900, hecho: 'matthew_llega_almuerzo' };
  logEv('Marilla mandó a Matthew a buscar a Ana para el almuerzo.', ['matthew', 'marilla']);
}
// sitting at the table at mealtime, they talk: a little conversation every so often, while she stays
function mealTick(){
  const m = ana.meal; if (!m) return;
  if (!ana.sit || game.scene !== 'gg') { ana.meal = null; return; }
  if (amb.cur || game.talk || TT < m.next || m.rounds >= 4) return;
  const hr = hourNow(), parts = Object.keys(PEOPLE).filter(k => sceneOf(k) === 'gg' && PEOPLE[k].mealSat);
  m.next = TT + 30; if (!parts.length || !MEAL(hr)) return;
  const w = mealWord(hr); m.rounds++;
  if (!m.logged) { m.logged = true; logEv(`Ana se sentó a ${w.verb} con ${parts.map(k => NAMES[k]).join(' y ')} (${w.menu}).`, parts); }
  const ls = [{ q: 'ana', t: dichoNuevo('comida_ana') }, ...parts.slice(0, 2).map(k => ({ q: k, t: pick(LINES[k]) || '' }))].filter(l => l.t); if (!ls.length) return; sceneStart({ parts, lines: ls, out: {}, scene: 'gg', resumen: '' }, false);   // (what was said at the table today is not said again: silence)
}
function drawKitchen(c, t, night){
  // floor boards, the back wall with a window and shelves, a rag rug
  c.fillStyle = '#c99a63'; c.fillRect(0, 0, KIT.w, KIT.h);
  c.strokeStyle = 'rgba(110,70,40,.35)'; c.lineWidth = 1; for (let y = 2.4 * T; y < KIT.h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(KIT.w, y); c.stroke(); for (let x = (y / 14 % 2) * 40; x < KIT.w; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } }
  blob(c, [[0, 0], [KIT.w, 0], [KIT.w, 2.4 * T], [0, 2.4 * T]], '#efe4c8');
  c.strokeStyle = 'rgba(120,100,80,.2)'; for (let x = 10; x < KIT.w; x += 10) { c.beginPath(); c.moveTo(x, 2); c.lineTo(x, 2.4 * T - 2); c.stroke(); }
  blob(c, [[KIT.w / 2 - 34, 10], [KIT.w / 2 + 34, 10], [KIT.w / 2 + 34, 52], [KIT.w / 2 - 34, 52]], night > .3 ? '#3b4a72' : '#bfe0ea');
  c.strokeStyle = '#7a5536'; c.lineWidth = 3; c.beginPath(); c.moveTo(KIT.w / 2, 10); c.lineTo(KIT.w / 2, 52); c.moveTo(KIT.w / 2 - 34, 31); c.lineTo(KIT.w / 2 + 34, 31); c.stroke();
  blob(c, [[KIT.w / 2 - 36, 60], [KIT.w / 2 - 24, 60], [KIT.w / 2 - 26, 70], [KIT.w / 2 - 34, 70]], '#a0522d'); ell(c, KIT.w / 2 - 30, 57, 9, 5, '#5c8c4a', true); ell(c, KIT.w / 2 - 33, 52, 4, 3, '#c54a3c', true); ell(c, KIT.w / 2 - 26, 51, 4, 3, '#d8584a', true); ell(c, KIT.w / 2 + 30, 58, 6, 4, '#f2c14e', true);   // (the apple-scented geranium, red: Bonny, cap. 4)
  for (const sx of [10.5 * T]) { blob(c, [[sx - 34, 30], [sx + 34, 30], [sx + 34, 34], [sx - 34, 34]], '#8a6040'); for (let k = 0; k < 4; k++) ell(c, sx - 24 + k * 16, 25, 5, 5, ['#e8d9b8', '#d9a441', '#b5604c', '#9db3bf'][k], true); }
  ell(c, 7 * T, 6.8 * T, 70, 30, '#b9655a', true); ell(c, 7 * T, 6.8 * T, 52, 21, '#d9a441'); ell(c, 7 * T, 6.8 * T, 32, 12, '#5c8c63');
  // the stove: black iron with a kettle (steam when she cooks)
  blob(c, [[STOVE.x - 30, STOVE.y - 40], [STOVE.x + 30, STOVE.y - 40], [STOVE.x + 30, STOVE.y], [STOVE.x - 30, STOVE.y]], '#3a3436');
  blob(c, [[STOVE.x - 30, STOVE.y - 40], [STOVE.x + 30, STOVE.y - 40], [STOVE.x + 26, STOVE.y - 52], [STOVE.x - 26, STOVE.y - 52]], '#4a4446');
  ell(c, STOVE.x - 10, STOVE.y - 50, 9, 4, '#6a6266', true); ell(c, STOVE.x + 12, STOVE.y - 56, 8, 7, '#9a9aa2', true);
  blob(c, [[STOVE.x - 10, STOVE.y - 22], [STOVE.x + 10, STOVE.y - 22], [STOVE.x + 10, STOVE.y - 8], [STOVE.x - 10, STOVE.y - 8]], `rgba(255,${130 + 50 * Math.sin(t * 6)},60,.9)`);
  blob(c, [[STOVE.x + 18, STOVE.y - 40], [STOVE.x + 26, STOVE.y - 40], [STOVE.x + 26, -10], [STOVE.x + 18, -10]], '#2d2829');
  if (game.cooking) for (let k = 0; k < 5; k++) { const q = ((t * .6 + k / 5) % 1); ell(c, STOVE.x + 12 + Math.sin(q * 7) * 4, STOVE.y - 64 - q * 40, 3 + q * 7, 2 + q * 5, `rgba(255,255,255,${.5 * (1 - q)})`); }
  // the door out
  blob(c, [[KDOOR.x - 18, KIT.h], [KDOOR.x - 18, KIT.h - 6], [KDOOR.x + 18, KIT.h - 6], [KDOOR.x + 18, KIT.h]], '#7a4f32');
}
// the dresser with the everyday plates, the dry sink with its basin and bucket, a chair by the window
function drawAparador(c){
  const { x, y } = KX.aparador; ell(c, x + 4, y + 2, 34, 6, 'rgba(40,25,15,.22)');
  blob(c, [[x - 30, y], [x + 30, y], [x + 30, y - 76], [x - 30, y - 76]], '#8a5e3c'); blob(c, [[x - 26, y - 40], [x + 26, y - 40], [x + 26, y - 72], [x - 26, y - 72]], '#5a3a24');
  for (const yy of [y - 62, y - 50]) { line(c, [[x - 26, yy + 6], [x + 26, yy + 6]], '#8a5e3c', 2, yy); for (let k = 0; k < 4; k++) ell(c, x - 18 + k * 12, yy, 5, 5, ['#f6f8fa', '#e8eef2', '#dfe8f0', '#f6f8fa'][k], true); }
  blob(c, [[x - 28, y - 36], [x - 1, y - 36], [x - 1, y - 4], [x - 28, y - 4]], '#9a6a44'); blob(c, [[x + 1, y - 36], [x + 28, y - 36], [x + 28, y - 4], [x + 1, y - 4]], '#9a6a44'); ell(c, x - 4, y - 20, 1.6, 1.6, '#3a2418'); ell(c, x + 4, y - 20, 1.6, 1.6, '#3a2418');
}
function drawFregadero(c){
  const { x, y } = KX.fregadero; ell(c, x, y + 2, 30, 5, 'rgba(40,25,15,.2)');
  blob(c, [[x - 28, y], [x + 28, y], [x + 28, y - 24], [x - 28, y - 24]], '#8a5e3c'); blob(c, [[x - 30, y - 24], [x + 30, y - 24], [x + 28, y - 30], [x - 28, y - 30]], '#a07450');
  ell(c, x, y - 28, 14, 4, '#c8ccd0', true); ell(c, x, y - 28, 11, 2.6, 'rgba(150,190,220,.8)'); blob(c, [[x + 18, y - 30], [x + 26, y - 30], [x + 25, y - 40], [x + 19, y - 40]], '#8a8a90');
  if (!(game.mesa?.dia === today() && game.mesa.sucia === false) && hourNow() > 9) for (let k = 0; k < 2; k++) ell(c, x - 18 + k * 5, y - 32 - k * 1.5, 5, 2, '#ece6d8', true);   // (dishes waiting)
}
function drawSilla(c, x, y){ blob(c, [[x - 10, y], [x + 10, y], [x + 10, y - 12], [x - 10, y - 12]], '#8a6040'); blob(c, [[x - 10, y - 12], [x + 10, y - 12], [x + 9, y - 32], [x - 9, y - 32]], '#7a5536'); for (const o of [-4, 4]) line(c, [[x + o, y - 14], [x + o, y - 30]], '#5a3a24', 1, o); }
function drawTable(c){
  ell(c, TABLE.x, TABLE.y + 2, 46, 8, 'rgba(40,25,15,.22)');
  for (const [cx, cy] of [[-52, -8], [52, -8]]) { blob(c, [[TABLE.x + cx - 9, TABLE.y + cy], [TABLE.x + cx + 9, TABLE.y + cy], [TABLE.x + cx + 9, TABLE.y + cy - 24], [TABLE.x + cx - 9, TABLE.y + cy - 24]], '#8a6040'); }
  blob(c, [[TABLE.x - 42, TABLE.y - 18], [TABLE.x + 42, TABLE.y - 18], [TABLE.x + 42, TABLE.y - 12], [TABLE.x - 42, TABLE.y - 12]], '#7a5536');
  c.fillStyle = '#6a4a30'; c.fillRect(TABLE.x - 38, TABLE.y - 12, 4, 12); c.fillRect(TABLE.x + 34, TABLE.y - 12, 4, 12);
  blob(c, [[TABLE.x - 44, TABLE.y - 40], [TABLE.x + 44, TABLE.y - 40], [TABLE.x + 42, TABLE.y - 18], [TABLE.x - 42, TABLE.y - 18]], '#f6efe0');
  for (let k = -3; k <= 3; k++) line(c, [[TABLE.x + k * 12, TABLE.y - 39], [TABLE.x + k * 12, TABLE.y - 19]], 'rgba(200,80,70,.35)', 1, k);
  const M = game.mesa?.dia === today() ? game.mesa : null;
  if (M?.puesta) for (let k = 0; k < 3; k++) { const x = TABLE.x - 30 + k * 30, y = TABLE.y - 28; ell(c, x, y, 7, 3, '#ffffff', true); line(c, [[x + 9, y - 2], [x + 9, y + 2]], '#a8a8b0', 1, k); }   // (laid: three places)
  else if (M?.sucia !== false) { ell(c, TABLE.x - 14, TABLE.y - 30, 8, 4, '#fffaf0', true); ell(c, TABLE.x + 16, TABLE.y - 32, 5, 4, '#9db3bf', true); }
  if (game.inv.tarta + game.inv.compota > 0) ell(c, TABLE.x - 14, TABLE.y - 32, 6, 3, '#7a4a8a', true);
  // a meal on the table: bread, butter and the jam (for dinner), the porridge (for breakfast)
  const F = game.comida?.dia === today() ? game.comida.que : null;
  if (F) {
    ell(c, TABLE.x - 4, TABLE.y - 30, 10, 4.6, '#c8955a', true); ell(c, TABLE.x - 4, TABLE.y - 32, 8, 3, '#dcae72');   // (the loaf)
    if (F === 'cena') { ell(c, TABLE.x + 18, TABLE.y - 29, 5, 2.4, '#f3e08a', true); blob(c, [[TABLE.x - 26, TABLE.y - 26], [TABLE.x - 18, TABLE.y - 26], [TABLE.x - 18, TABLE.y - 35], [TABLE.x - 26, TABLE.y - 35]], '#b0305a'); }   // (butter, the crab-apple jam)
    else { for (const dx of [-28, 28]) { ell(c, TABLE.x + dx, TABLE.y - 28, 7, 3, '#ffffff', true); ell(c, TABLE.x + dx, TABLE.y - 28.6, 4.6, 1.8, '#e2cfa0'); } }   // (two bowls of porridge)
  }
  // what Marilla left on the table for Ana
  if (game.table === 'tarta') { ell(c, TABLE.x + 2, TABLE.y - 30, 10, 4.4, '#d9a46a', true); ell(c, TABLE.x + 2, TABLE.y - 31, 8, 3, '#6a3a6e'); }
  else if (game.table === 'compota') { blob(c, [[TABLE.x - 3, TABLE.y - 28], [TABLE.x + 5, TABLE.y - 28], [TABLE.x + 5, TABLE.y - 38], [TABLE.x - 3, TABLE.y - 38]], '#e0a24a'); }
  else if (game.table === 'te') { ell(c, TABLE.x + 2, TABLE.y - 32, 7, 6, '#f2ede2', true); line(c, [[TABLE.x + 8, TABLE.y - 33], [TABLE.x + 13, TABLE.y - 37]], INK, 1.4); }
}

// ---- src/js/12-salita-cuesta-del-huerto.js
/* ---------- the parlour at Orchard Slope (Diana's house): a fire, a sofa, tea and raspberry cordial ---------- */
const FIRE = lugar('salita', 'chimenea'), SOFA = lugar('salita', 'sofa'), TEA = lugar('salita', 'te');   // (src/mapas/salita.tmj)
function drawParlour(c, t, night){
  c.fillStyle = '#b7875a'; c.fillRect(0, 0, KIT.w, KIT.h);
  c.strokeStyle = 'rgba(100,60,35,.35)'; c.lineWidth = 1; for (let y = 2.4 * T; y < KIT.h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(KIT.w, y); c.stroke(); for (let x = (y / 14 % 2) * 40 + 20; x < KIT.w; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } }
  // striped wallpaper with little roses, a picture, a window with lace curtains (snow outside in winter)
  blob(c, [[0, 0], [KIT.w, 0], [KIT.w, 2.4 * T], [0, 2.4 * T]], '#f3e0df');
  for (let x = 6; x < KIT.w; x += 16) { c.fillStyle = 'rgba(200,130,140,.25)'; c.fillRect(x, 2, 5, 2.4 * T - 4); if ((x / 16 | 0) % 2) for (let y = 12; y < 2.4 * T; y += 22) ell(c, x + 2.5, y, 1.6, 1.6, 'rgba(210,90,110,.5)'); }
  c.fillStyle = '#7a5536'; c.fillRect(0, 2.4 * T - 6, KIT.w, 6);
  const wx = 5.8 * T;
  blob(c, [[wx - 30, 12], [wx + 30, 12], [wx + 30, 54], [wx - 30, 54]], night > .3 ? '#34416a' : S === 3 ? '#e4eef4' : '#bfe0ea');
  if (S === 3) for (let k = 0; k < 9; k++) ell(c, wx - 24 + ((k * 23 + t * 6) % 48), 14 + ((k * 17 + t * 9) % 38), 1.2, 1.2, '#fff');
  c.strokeStyle = '#7a5536'; c.lineWidth = 3; c.beginPath(); c.moveTo(wx, 12); c.lineTo(wx, 54); c.moveTo(wx - 30, 33); c.lineTo(wx + 30, 33); c.stroke();
  for (const sd of [-1, 1]) blob(c, [[wx + sd * 34, 8], [wx + sd * 20, 8], [wx + sd * 26, 36], [wx + sd * 36, 58]], 'rgba(255,252,245,.9)');
  blob(c, [[1.6 * T - 18, 16], [1.6 * T + 18, 16], [1.6 * T + 18, 48], [1.6 * T - 18, 48]], '#c9a04a'); blob(c, [[1.6 * T - 13, 21], [1.6 * T + 13, 21], [1.6 * T + 13, 43], [1.6 * T - 13, 43]], '#9fb8a0');
  ell(c, 1.6 * T, 30, 5, 6, '#e8cdb2', true);
  // a rag rug
  ell(c, 6.6 * T, 6.4 * T, 92, 36, '#7a5a8a', true); ell(c, 6.6 * T, 6.4 * T, 72, 26, '#d9a441'); ell(c, 6.6 * T, 6.4 * T, 46, 15, '#efe0c8');
  // the fireplace: bricks, a mantel with a clock and candlesticks, and the fire
  const fx = FIRE.x, fy = FIRE.y;
  blob(c, [[fx - 44, fy], [fx + 44, fy], [fx + 44, fy - 70], [fx - 44, fy - 70]], '#a8553e');
  c.strokeStyle = 'rgba(80,30,20,.35)'; c.lineWidth = 1; for (let y = fy - 64; y < fy; y += 8) { c.beginPath(); c.moveTo(fx - 43, y); c.lineTo(fx + 43, y); c.stroke(); }
  blob(c, [[fx - 52, fy - 70], [fx + 52, fy - 70], [fx + 52, fy - 78], [fx - 52, fy - 78]], '#7a5536');
  blob(c, [[fx - 24, fy], [fx - 24, fy - 34], [fx, fy - 44], [fx + 24, fy - 34], [fx + 24, fy]], '#2a2224');
  for (let k = 0; k < 5; k++) { const q = Math.sin(t * 7 + k * 2.1); ell(c, fx - 12 + k * 6, fy - 10 - Math.abs(q) * 5, 5, 9 + q * 3, k % 2 ? 'rgba(255,190,70,.95)' : 'rgba(240,110,50,.95)'); }
  ell(c, fx, fy - 4, 18, 3, '#5b3a28', true);
  blob(c, [[fx - 8, fy - 78], [fx + 8, fy - 78], [fx + 8, fy - 96], [fx - 8, fy - 96]], '#8a6040'); ell(c, fx, fy - 88, 5, 5, '#fffaf0', true);
  for (const sx of [-36, 36]) { c.fillStyle = '#d9a441'; c.fillRect(fx + sx - 1.5, fy - 92, 3, 14); ell(c, fx + sx, fy - 95 - Math.abs(Math.sin(t * 5 + sx)), 1.6, 3, '#ffd27a'); }
  // the door out
  blob(c, [[KDOOR.x - 18, KIT.h], [KDOOR.x - 18, KIT.h - 6], [KDOOR.x + 18, KIT.h - 6], [KDOOR.x + 18, KIT.h]], '#7a4f32');
}
function drawSofa(c){
  const x = SOFA.x, y = SOFA.y, V = '#7f9e6e', VD = '#5f7e52';
  ell(c, x, y + 4, 62, 8, 'rgba(40,25,15,.22)');
  blob(c, [[x - 56, y - 22], [x + 56, y - 22], [x + 52, y - 50], [x - 52, y - 50]], V);
  for (const k of [-1, 0, 1]) ell(c, x + k * 32, y - 38, 6, 6, VD);
  blob(c, [[x - 54, y - 2], [x + 54, y - 2], [x + 54, y - 22], [x - 54, y - 22]], VD);
  blob(c, [[x - 50, y - 18], [x + 50, y - 18], [x + 48, y - 28], [x - 48, y - 28]], V);
  for (const sd of [-1, 1]) blob(c, [[x + sd * 50, y], [x + sd * 62, y], [x + sd * 62, y - 34], [x + sd * 50, y - 34]], V);
  c.fillStyle = '#5b3a28'; c.fillRect(x - 58, y, 4, 4); c.fillRect(x + 54, y, 4, 4);
  ell(c, x - 30, y - 30, 9, 6, '#f2c94c', true);
}
function drawTea(c){
  const x = TEA.x, y = TEA.y;
  ell(c, x, y + 2, 34, 7, 'rgba(40,25,15,.22)');
  c.fillStyle = '#6a4a30'; c.fillRect(x - 2, y - 24, 4, 24); c.fillRect(x - 14, y - 2, 28, 3);
  ell(c, x, y - 26, 32, 12, '#8a6040', true); ell(c, x, y - 28, 30, 10.5, '#fffaf0', true);
  // teapot, two cups, and the bottle of raspberry cordial
  ell(c, x - 12, y - 32, 7, 6, '#9db3bf', true); line(c, [[x - 19, y - 33], [x - 24, y - 37]], 'rgba(70,90,100,.9)', 1.6);
  ell(c, x + 4, y - 27, 4, 2.4, '#fff', true); ell(c, x + 14, y - 30, 4, 2.4, '#fff', true);
  blob(c, [[x + 20, y - 30], [x + 25, y - 30], [x + 25, y - 42], [x + 23.5, y - 46], [x + 21.5, y - 46], [x + 20, y - 42]], '#c83a4a');
  c.fillStyle = '#fffaf0'; c.fillRect(x + 20.5, y - 38, 4, 4);
}

// ---- src/js/15-pieza-de-ana.js
/* ---------- Ana's room: the east gable (the narrow bed, the muslin curtains, the Snow Queen outside the window) ---------- */
const STAIRS = lugar('cocina', 'escalera');
const GA = { win: lugar('pieza', 'ventana').x, bed: lugar('pieza', 'cama'), table: lugar('pieza', 'escritorio'), wash: lugar('pieza', 'lavatorio'), armario: lugar('pieza', 'armario') };   // (src/mapas/pieza.tmj)
function drawStairsUp(c){
  const x0 = 11.2 * T, x1 = 12.8 * T, yb = 4.6 * T, yt = 2.3 * T;
  blob(c, [[x0, yb], [x1, yb], [x1, yt], [x0, yt + 10]], '#a67c52');
  for (let k = 0; k < 7; k++) { const y = yb - 4 - k * 11; c.fillStyle = k % 2 ? '#c9a070' : '#b88c5e'; c.fillRect(x0 + 2 + k * 1.2, y - 7, x1 - x0 - 4 - k * 1.2, 7); line(c, [[x0 + 2, y], [x1 - 2, y]], 'rgba(70,42,26,.4)', 1, k); }
  line(c, [[x0 - 3, yb + 2], [x0 - 3, yt + 6]], '#6a4a30', 3); for (let k = 0; k < 4; k++) line(c, [[x0 - 3, yb - k * 24], [x0 - 3, yb - 14 - k * 24]], '#7a5536', 4, k);
  ell(c, (x0 + x1) / 2, yt + 6, 26, 6, 'rgba(30,20,15,.7)');
}
function drawAnaRoom(c, t, night){
  c.fillStyle = '#d2a878'; c.fillRect(0, 0, KIT.w, KIT.h);
  c.strokeStyle = 'rgba(110,70,40,.3)'; c.lineWidth = 1; for (let y = 2.4 * T; y < KIT.h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(KIT.w, y); c.stroke(); for (let x = (y / 14 % 2) * 40 + 20; x < KIT.w; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } }
  blob(c, [[0, 0], [KIT.w, 0], [KIT.w, 2.4 * T], [0, 2.4 * T]], '#f6f2e8');   // whitewashed, like in the book
  c.strokeStyle = 'rgba(160,150,130,.18)'; for (let x = 14; x < KIT.w; x += 36) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x + 3, 2.4 * T - 4); c.stroke(); }
  c.fillStyle = '#9a7a56'; c.fillRect(0, 2.4 * T - 5, KIT.w, 5);
  // the window, and the Snow Queen cherry tree outside it (in blossom, green, red and gold, or bare in the snow)
  const wx = GA.win;
  blob(c, [[wx - 42, 10], [wx + 42, 10], [wx + 42, 60], [wx - 42, 60]], night > .3 ? '#2d3a66' : S === 3 ? '#e4eef4' : '#bfe0ea');
  c.save(); c.beginPath(); c.rect(wx - 42, 10, 84, 50); c.clip();
  c.fillStyle = '#6a4a32'; c.fillRect(wx + 8, 32, 7, 40);
  const bl = S === 0 ? ['#fffaf2', '#fbdde3'] : S === 1 ? ['#6fa84e', '#5c9a4c'] : S === 2 ? ['#d8873a', '#c8583a'] : null;
  if (bl) { ell(c, wx + 6, 26, 36, 20, bl[0]); ell(c, wx - 16, 36, 20, 13, bl[1]); ell(c, wx + 28, 38, 18, 12, bl[0]); }
  else { for (const [a, b, d, e] of [[wx + 11, 36, wx - 18, 20], [wx + 11, 34, wx + 30, 18], [wx + 11, 42, wx - 8, 34]]) line(c, [[a, b], [d, e]], '#6a4a32', 2, d); ell(c, wx - 18, 20, 6, 2.4, '#f6f8fb'); ell(c, wx + 30, 18, 6, 2.4, '#f6f8fb'); }
  if (night > .3) for (let k = 0; k < 6; k++) ell(c, wx - 36 + k * 14, 16 + (k * 7) % 14, 1, 1, 'rgba(255,255,220,.8)');
  c.restore();
  c.strokeStyle = '#8a6a48'; c.lineWidth = 3; c.beginPath(); c.moveTo(wx, 10); c.lineTo(wx, 60); c.moveTo(wx - 42, 35); c.lineTo(wx + 42, 35); c.stroke();
  for (const sd of [-1, 1]) blob(c, [[wx + sd * 46, 8], [wx + sd * 28, 8], [wx + sd * 34, 40], [wx + sd * 48, 64]], 'rgba(255,253,246,.92)');
  // a row of pegs on the wall (empty: her hat is kept in the wardrobe, and the dress with puffed sleeves comes later,
  // from Matthew, if it comes)
  const px = 1.3 * T;
  blob(c, [[px - 22, 20], [px + 30, 20], [px + 30, 25], [px - 22, 25]], '#7a5536');
  for (const k of [-12, 6, 22]) ell(c, px + k, 22, 2.2, 2.2, '#5a3a24', true);
  // the looking-glass over the little table
  ell(c, GA.table.x, 34, 14, 19, '#c9a04a', true); ell(c, GA.table.x, 34, 10.5, 15.5, '#cfe2ea');
  // a hooked mat
  ell(c, 6.4 * T, 7 * T, 84, 30, '#a8554a', true); ell(c, 6.4 * T, 7 * T, 64, 21, '#efe0c8'); ell(c, 6.4 * T, 7 * T, 42, 13, '#5c8c63');
  // the stairs going down
  blob(c, [[KDOOR.x - 26, KIT.h], [KDOOR.x - 20, KIT.h - 22], [KDOOR.x + 20, KIT.h - 22], [KDOOR.x + 26, KIT.h]], '#5b3a28');
  for (let k = 0; k < 3; k++) line(c, [[KDOOR.x - 24 + k * 2, KIT.h - 4 - k * 6], [KDOOR.x + 24 - k * 2, KIT.h - 4 - k * 6]], 'rgba(230,200,160,.5)', 1.4, k);
  line(c, [[KDOOR.x - 30, KIT.h - 4], [KDOOR.x - 30, KIT.h - 30]], '#6a4a30', 3); line(c, [[KDOOR.x + 30, KIT.h - 4], [KDOOR.x + 30, KIT.h - 30]], '#6a4a30', 3);
}
// Ana in her bed (drawn after it): «boca_abajo», thrown face down on the quilt, crying into the pillow, her shoulders
// shaking; «tapada», under the sheets up to her head, only her red hair on the pillow
function drawEnCama(c, p, t){
  const L = LOOKS[p.look], x = GA.bed.x, y = GA.bed.y;
  if (p.enCama === 'tapada') {
    blob(c, [[x - 58, y - 30], [x - 50, y - 41], [x - 10, y - 47], [x + 28, y - 45], [x + 40, y - 38], [x + 40, y - 30]], '#e9dcc4');
    const cols = ['#d9433b', '#d9a441', '#5c8c63', '#7f9ec0', '#a58ad8', '#f2c94c'];
    for (let k = 0; k < 9; k++) { c.fillStyle = cols[(k * 3) % cols.length]; c.globalAlpha = .55; c.fillRect(x - 52 + k * 10, y - 41 + Math.abs(k - 4) * .6, 9, 9); } c.globalAlpha = 1;
    ell(c, x + 50, y - 36, 12, 6, '#fbf6ea', true);   // (the pillow)
    ell(c, x + 47, y - 39, 8.5, 6.5, L.hair, true); line(c, [[x + 41, y - 37], [x + 36, y - 33]], L.hairD, 2.6, 3);   // (only her hair shows)
    return;
  }
  const sob = Math.max(0, Math.sin(t * 6.5)) * 1.6, dy = -sob;
  ell(c, x + 50, y - 36, 12, 6, '#fbf6ea', true);   // (the pillow)
  for (const s of [0, 1]) { line(c, [[x - 46, y - 34 + s * 4], [x - 14, y - 36 + s * 3]], '#4a3a30', 3.4, s + 4); ell(c, x - 49, y - 34 + s * 4, 4, 2.6, '#5b3a28', true); }   // (legs and shoes: she threw herself down shoes and all)
  blob(c, [[x - 16, y - 30], [x - 14, y - 43 + dy], [x + 10, y - 47 + dy], [x + 34, y - 45 + dy], [x + 38, y - 32], [x + 10, y - 29]], L.dress);   // (her dress, her back)
  blob(c, [[x + 28, y - 44 + dy], [x + 44, y - 47 + dy], [x + 46, y - 42 + dy], [x + 30, y - 38 + dy]], L.dressD || L.dress);   // (the arm round the pillow)
  ell(c, x + 47, y - 44 + dy, 3, 2.4, L.skin, true);
  ell(c, x + 48, y - 37 + dy, 9.5, 7.5, L.hair, true);   // (her head, face down in the pillow)
  for (const s of [-1, 1]) { line(c, [[x + 44, y - 33 + dy], [x + 38 + s * 4, y - 26], [x + 36 + s * 6, y - 20]], L.hair, 2.6, s + 6); ell(c, x + 36 + s * 6, y - 19, 2.2, 1.5, L.scarf || '#d9433b', true); }
}
function drawAnaBed(c){
  const x = GA.bed.x, y = GA.bed.y;
  ell(c, x, y + 3, 80, 9, 'rgba(40,25,15,.22)');
  blob(c, [[x - 70, y], [x + 70, y], [x + 70, y - 14], [x - 70, y - 14]], '#8a6040');
  blob(c, [[x + 62, y - 6], [x + 74, y - 6], [x + 74, y - 60], [x + 62, y - 60]], '#7a5536');
  blob(c, [[x - 74, y - 6], [x - 62, y - 6], [x - 62, y - 36], [x - 74, y - 36]], '#7a5536');
  blob(c, [[x - 64, y - 14], [x + 62, y - 14], [x + 62, y - 32], [x - 64, y - 32]], '#f6efe0');
  const cols = ['#d9433b', '#d9a441', '#5c8c63', '#7f9ec0', '#a58ad8', '#f2c94c'];
  for (let k = 0; k < 9; k++) for (let q = 0; q < 2; q++) { c.fillStyle = cols[(k * 2 + q * 3) % cols.length]; c.globalAlpha = .8; c.fillRect(x - 62 + k * 10, y - 30 + q * 8, 9, 7); } c.globalAlpha = 1;
  ell(c, x + 46, y - 36, 17, 7, '#fffaf0', true);
}
function drawAnaTable(c, t){
  const x = GA.table.x, y = GA.table.y;
  ell(c, x, y + 2, 30, 6, 'rgba(40,25,15,.22)');
  for (const cx of [-22, 22]) blob(c, [[x + cx - 3, y], [x + cx + 3, y], [x + cx + 3, y - 20], [x + cx - 3, y - 20]], '#7a5536');
  blob(c, [[x - 28, y - 20], [x + 28, y - 20], [x + 24, y - 30], [x - 24, y - 30]], '#8a6040');
  for (let k = 0; k < 3; k++) blob(c, [[x - 20, y - 31 - k * 4], [x - 4, y - 31 - k * 4], [x - 4, y - 35 - k * 4], [x - 20, y - 35 - k * 4]], ['#7f9ec0', '#a8554a', '#d9a441'][k]);
  blob(c, [[x + 8, y - 31], [x + 12, y - 31], [x + 12, y - 46], [x + 8, y - 46]], '#fffaf0'); { const h = hourNow() % 24; if (h >= 19.5 || h < 5.5) ell(c, x + 10, y - 49 - Math.abs(Math.sin(t * 6)) * 1.5, 2, 4, '#ffd27a'); }   // (the candle: lit only at night)
}
// the wardrobe, against the back wall: where her hat is kept when she takes it off (it shows on its peg, then)
function drawAnaArmario(c){
  const x = GA.armario.x, y = GA.armario.y, w = 22, h = 72;
  ell(c, x, y + 2, 26, 5, 'rgba(40,25,15,.22)');
  blob(c, [[x - w, y], [x + w, y], [x + w, y - h], [x - w, y - h]], '#8a5f3a'); blob(c, [[x - w - 3, y - h], [x + w + 3, y - h], [x + w + 3, y - h - 6], [x - w - 3, y - h - 6]], '#6e4a2c');
  line(c, [[x, y - 4], [x, y - h + 4]], '#5a3a20', 1.2); for (const dx of [-5, 5]) ell(c, x + dx, y - h / 2, 1.6, 1.6, '#e8c870', true);
  if (game.wm?.sinSombrero) { ell(c, x + w - 6, y - h - 12, 11, 4, '#ecd08a', true); ell(c, x + w - 6, y - h - 15, 6, 3.4, '#ecd08a', true); line(c, [[x + w - 12, y - h - 14], [x + w, y - h - 14]], '#d9433b', 1.4); }
}
function drawAnaWash(c){
  const x = GA.wash.x, y = GA.wash.y;
  ell(c, x, y + 2, 28, 6, 'rgba(40,25,15,.22)');
  for (const cx of [-18, 18]) blob(c, [[x + cx - 3, y], [x + cx + 3, y], [x + cx + 3, y - 22], [x + cx - 3, y - 22]], '#7a5536');
  blob(c, [[x - 24, y - 22], [x + 24, y - 22], [x + 20, y - 30], [x - 20, y - 30]], '#8a6040');
  ell(c, x - 6, y - 32, 11, 4, '#f6efe0', true); blob(c, [[x + 8, y - 30], [x + 18, y - 30], [x + 17, y - 46], [x + 9, y - 46]], '#9db3bf'); line(c, [[x + 18, y - 40], [x + 22, y - 38]], 'rgba(70,90,100,.9)', 1.6);
}
// Ana says something out loud (a bubble), when nobody else is talking
function anaSays(text){ if (amb.cur) return; bubbles = [{ q: 'ana', text, t: 0, dur: lineDur(text) }]; sfx.blip(); }
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---- lo que el resto del juego les daría (aquí, vacío o fijo)
var CACHE_ON = false, bubbles = [];
let game = { inv: {}, table: null, scene: 'gg' }, TT = 0, PEOPLE = {}, ana = {}, diana = {}, toby = {};
const NAMES = {}, hourNow = () => 15, today = () => 0;
const KX = { aparador: lugar('cocina', 'aparador'), fregadero: lugar('cocina', 'fregadero'), silla: lugar('cocina', 'silla') };
const LOOKS = { ana: { hair: '#c0582e', hairD: '#8f3b1d', style: 'braids', dress: '#5c8c63', dressD: '#436b4a', collar: '#fbf6ea', hat: true, freckles: true, skin: '#f6d6bb', h: 1, scarf: '#d9433b' }, matthew: {"hair":"#c9c4bb","hairD":"#8e8a82","style":"old","beard":true,"dress":"#4d4a54","dressD":"#37353c","coat":true,"hatDark":true,"skin":"#eac6a8","h":1.22,"scarf":"#9a6a44"}, marilla: {"hair":"#5a4636","hairD":"#3b2d22","style":"bun","dress":"#7a6e7e","dressD":"#5d5361","apron":"#f4efe4","brooch":true,"skin":"#eecaae","h":1.18,"scarf":"#5c8c63"}, diana: {"hair":"#2e2420","hairD":"#16100c","style":"curls","dress":"#d98aa0","dressD":"#b56a82","collar":"#fff4f6","bow":"#f6e7a8","skin":"#f3d0b4","h":1,"scarf":"#f2e3a0"}, barry: {"hair":"#3b2a22","hairD":"#24180f","style":"bun","dress":"#5a6a8e","dressD":"#465474","collar":"#f4efe4","brooch":true,"skin":"#f0cdb0","h":1.18,"scarf":"#a58ad8"}, lynde: {"hair":"#9b948c","hairD":"#6a645d","style":"bun","dress":"#8a5a62","dressD":"#6c444b","collar":"#f4efe4","apron":"#f4efe4","brooch":true,"skin":"#efc8aa","h":1.12,"scarf":"#c0582e"}, harrison: {"hair":"#a8743e","hairD":"#784e26","style":"old","beard":true,"dress":"#6b5636","dressD":"#4f3f26","coat":true,"skin":"#ecbf9c","h":1.12,"scarf":"#7a8a5a"}, shearer: {"hair":"#8e8a84","hairD":"#5e5a54","style":"old","dress":"#4a5a6a","dressD":"#36424e","coat":true,"hatDark":true,"skin":"#e6c0a0","h":1.2,"scarf":"#a8554a"} };
window.ORIGINAL = { T, KIT, INK, blob, ell, line, hatch, rng, paper, drawPerson, LOOKS, drawKitchen, drawTable, drawAparador, drawFregadero, drawSilla, drawStairsUp, drawParlour, TABLE, STOVE, KDOOR, SEATS, KX, STAIRS,
  hervir: v => { boil = v; }, estacion: v => { S = v; }, afuera: v => { drawingOut = v; }, cocinando: v => { game.cooking = v; } };
})();
