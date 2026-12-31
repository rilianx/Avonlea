/* AFUERA, COMO EN EL JUEGO: el campo de Avonlea del juego original (dibujo_original.js), con su suelo, sus casas y sus árboles.
   Lo usan el playground (jugar.js) y la escena (aerea.js). Todo en px del mapa.
   Afuera.bloqueado(x, y)                      no se puede pisar: el agua, las casas, las cercas, los troncos, la bomba
   Afuera.camino(a, z, libre)                  por dónde se camina de a hasta z, rodeando lo que haya
   Afuera.porCamino(a, z)                      lo mismo, pero si es lejos, por el camino del pueblo
   Afuera.pintar(c, { ox, oy, vw, vh, t, foco, estacion }, poner, encima)
        el trozo de mapa que se ve; poner(L, enVista) agrega a la lista lo demás —{ y, d }: a qué altura, cómo se dibuja—;
        encima(): lo que va sobre todo */
'use strict';
const Afuera = (() => {
const { GG } = O, PUMP = O.PUMP_(), PUERTA = [GG.x, GG.y + 14];
const bloqueado = (x, y) => x < 16 || y < 40 || x > O.WW - 16 || y > O.WH - 8 || O.inLake(x, y, 6) || O.inBrook(x, y, 2) || O.inSea(x, y, 4) || O.inHouses(x, y, 2) || O.nearFence(x, y) || O.treesNear(x, y).some(t => Math.hypot(t.x - x, (t.y - y) * 1.6) < 11 * t.s) || Math.hypot(x - PUMP.x, y - PUMP.y) < 9;
const libreMapa = (x, y) => !bloqueado(x, y);
const ve = (a, b, lib) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let k = 1; k < n; k++) if (!lib(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; };
// (A* en una grilla —de 8 px, o 16 si es lejos— alrededor de las dos puntas; luego, recto donde se ve)
function camino(a, z, lib = libreMapa){
  if (!lib(...z)) { let m = null; for (let r = 6; r < 120 && !m; r += 6) for (let k = 0; k < 16; k++) { const q = [z[0] + Math.cos(k / 16 * 6.283) * r, z[1] + Math.sin(k / 16 * 6.283) * r]; if (lib(...q)) { m = q; break; } } if (m) z = m; }   // (si allá no se puede, lo más cerca que se pueda)
  if (ve(a, z, lib)) return [z];
  const M = 220, x0 = Math.min(a[0], z[0]) - M, y0 = Math.min(a[1], z[1]) - M, x1 = Math.max(a[0], z[0]) + M, y1 = Math.max(a[1], z[1]) + M;
  const st = (x1 - x0) * (y1 - y0) / 64 > 90000 ? 16 : 8, nx = Math.ceil((x1 - x0) / st), ny = Math.ceil((y1 - y0) / st), N = nx * ny;
  const cel = (x, y) => Math.max(0, Math.min(nx - 1, Math.round((x - x0) / st))) + nx * Math.max(0, Math.min(ny - 1, Math.round((y - y0) / st)));
  const pt = k => [x0 + (k % nx) * st, y0 + Math.floor(k / nx) * st];
  const ocup = new Int8Array(N).fill(-1), esLibre = k => { if (ocup[k] < 0) { const [x, y] = pt(k); ocup[k] = lib(x, y) ? 1 : 0; } return ocup[k] === 1; };
  const s = cel(...a), f = cel(...z); ocup[s] = 1; ocup[f] = 1;
  const gC = new Float32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), cerr = new Uint8Array(N), h = k => { const [x, y] = pt(k); return Math.hypot(x - z[0], y - z[1]) / st; };
  const heap = [[h(s), s]]; gC[s] = 0;
  const push = it => { heap.push(it); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; let i = 0; for (;;) { const l = 2 * i + 1, r2 = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r2 < heap.length && heap[r2][0] < heap[m][0]) m = r2; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
  let n = 0;
  while (heap.length && n++ < 60000) { const [, k] = pop(); if (cerr[k]) continue; cerr[k] = 1; if (k === f) break;
    const cx = k % nx, cy = Math.floor(k / nx);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= nx || y >= ny) continue; const q = x + nx * y;
      if (cerr[q] || !esLibre(q) || (dx && dy && (!esLibre(cx + dx + nx * cy) || !esLibre(cx + nx * (cy + dy))))) continue;
      const c = gC[k] + (dx && dy ? 1.414 : 1); if (c < gC[q]) { gC[q] = c; de[q] = k; push([c + h(q), q]); } } }
  if (de[f] < 0) return [z];
  const ps = []; for (let k = f; k !== s && k >= 0; k = de[k]) ps.unshift(pt(k)); ps[ps.length - 1] = z;
  const out = []; let cur = a, i = 0;   // (de cada punto, al más lejano que se ve)
  while (i < ps.length) { let j = ps.length - 1; while (j > i && !ve(cur, ps[j], lib)) j--; out.push(ps[j]); cur = ps[j]; i = j + 1; }
  return out; }
// (si es lejos y hay un camino del pueblo que pase cerca de las dos puntas, por ahí; si no, a campo traviesa)
function porCamino(a, z){
  if (Math.hypot(z[0] - a[0], z[1] - a[1]) < 300) return camino(a, z);
  const cerca = (q, P) => { let m = null; for (let i = 1; i < P.length; i++) { const [u, v] = [P[i - 1], P[i]], x = v[0] - u[0], y = v[1] - u[1], f = Math.max(0, Math.min(1, ((q[0] - u[0]) * x + (q[1] - u[1]) * y) / (x * x + y * y || 1))), p = [u[0] + x * f, u[1] + y * f], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!m || d < m.d) m = { d, p, i: i - 1 + f }; } return m; };
  const c = O.paths.filter(P => P.length > 1).map(P => ({ P, A: cerca(a, P), Z: cerca(z, P) })).sort((x, y) => x.A.d + x.Z.d - y.A.d - y.Z.d)[0]; if (!c || c.A.d > 160 || c.Z.d > 160) return camino(a, z);
  const { P, A, Z } = c, entre = P.filter((_, i) => i > Math.min(A.i, Z.i) && i < Math.max(A.i, Z.i)); if (A.i > Z.i) entre.reverse();
  return [...camino(a, A.p), ...entre, Z.p, ...(Z.d > 2 ? camino(Z.p, z) : [])]; }
// (¿la tapa un árbol que está delante?: para elegir dónde pararse)
const tapada = P => O.treesNear(P.x, P.y + 60).some(tr => tr.y > P.y + 4 && Math.abs(tr.x - P.x) < 34 * tr.s && tr.y - P.y < 90 * tr.s);
function pintar(c, { ox, oy, vw, vh, t, foco, estacion }, poner, encima){
  O.otroCuadro(); O.estacion(estacion); O.afuera(true); O.anaEn(foco.x, foco.y);
  O.sueloPintar(c, ox, oy, vw, vh, t, { baldosas: true, fijo: true, vivo: true });
  const enVista = (x, y, m = 80) => x > ox - m && x < ox + vw + m && y > oy - m && y < oy + vh + m * 2, L = [];
  for (const o of [...O.props, ...O.trees, ...O.bushes]) if (enVista(o.x, o.y, 170)) L.push({ y: o.kind === 'bridge' ? o.y - 40 : o.y, ref: o, d: () => { if (!o.ph || !api.arbol?.(c, o)) O.drawProp(c, o, t, 0); } });   // (arbol: los de otro mes, naturaleza2d.js)
  // (el puente, debajo de quien lo cruza)
  poner(L, enVista); L.sort((a, b) => a.y - b.y).forEach(o => o.d()); encima?.();
  c.globalAlpha = .55; c.fillStyle = c.createPattern(O.paper, 'repeat'); c.fillRect(ox, oy, vw, vh); c.globalAlpha = 1; }
const api = { PUERTA, bloqueado, camino, porCamino, tapada, pintar }; return api;
})();
