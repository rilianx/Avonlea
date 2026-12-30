/* LAS GALLINAS, en el playground 3D (jugar.html, después de diversiones3d.js): andan sueltas frente al gallinero, picotean, y se corren si alguien
   les pasa por encima. Al echarles maíz (el gesto 'echar', de gestos.js; el balde, en lugares3d.js), los granos vuelan, caen, y ellas
   corren a comérselos: las mismas reglas que en el 2D (tools/aerea/jugar.js). */
'use strict';
const GALLINAS3 = (() => {
const rnd = (a, b) => a + Math.random() * (b - a), LUGAR = [-575, -470, 132, 214], GRANOS = [], POR_PUÑADO = 16;
const L = Array.from({ length: 6 }, (_, k) => ({ id: 'gallina' + k, cosa: 'gallina', en: [rnd(LUGAR[0], LUGAR[1]), rnd(LUGAR[2], LUGAR[3]), 0], giro: rnd(0, 360), gallo: k === 0, blanca: k % 3 === 1, dyn: {}, nombre: k ? 'la gallina' : 'el gallo', emoji: k ? '🐔' : '🐓', espera: rnd(0, 3), ph: rnd(0, 6), va: null }));
COSAS.push(...L);
const lejos = h => Math.hypot(h.en[0] - JUG.x, h.en[1] - JUG.y) > 900;
// (un paso hacia (x, y), doblando de a poco; true: llegó)
function anda(h, x, y, v, dt){ const dx = x - h.en[0], dy = y - h.en[1], d = Math.hypot(dx, dy); if (d < 1.5) { h.anda = null; return true; }
  const g = Math.atan2(dy, dx) * 180 / Math.PI, dg = ((g - h.giro + 540) % 360) - 180; h.giro += Math.max(-420 * dt, Math.min(420 * dt, dg)); const p = Math.min(d, v * dt) * Math.max(.15, Math.cos(dg * Math.PI / 180)), nx = h.en[0] + dx / d * p, ny = h.en[1] + dy / d * p;
  if (COSAS.some(m => m.huella && m.cosa !== 'gallina' && Math.abs(m.en[0] - nx) < 150 && Math.abs(m.en[1] - ny) < 100 && aCosa(m, nx, ny) < 4)) { h.va = null; h.anda = null; return true; }
  h.en[0] = nx; h.en[1] = ny; h.anda = ((h.anda || 0) + dt * v / 12) % 1; h.pica = 0; return false; }
function paso(h, dt){
  if (h.grano && !GRANOS.includes(h.grano)) h.grano = null;
  if (!h.grano) { let m = 170; for (const q of GRANOS) if (q.en && !L.some(z => z.grano === q)) { const d = Math.hypot(q.x - h.en[0], q.y - h.en[1]); if (d < m) { m = d; h.grano = q; } } h.come = 0; }
  if (h.grano) { const q = h.grano, dx = h.en[0] - q.x, dy = h.en[1] - q.y, d = Math.hypot(dx, dy) || 1;   // (se para a un cuello del grano)
    if (!h.come && !anda(h, q.x + dx / d * 9, q.y + dy / d * 9, 48, dt)) return;
    h.anda = null; h.giro = Math.atan2(-dy, -dx) * 180 / Math.PI; h.come += dt; h.pica = Math.min(1, Math.abs(Math.sin(h.come * 9)) * 1.3); if (h.come > .55) { GRANOS.splice(GRANOS.indexOf(q), 1); h.grano = null; h.va = null; h.espera = .4; } return; }
  const P = CUERPOS.find(P => !P.lejos && P.area === 'afuera' && Math.hypot(P.x - h.en[0], P.y - h.en[1]) < 17);   // (alguien encima: se corre)
  if (P) { const dx = h.en[0] - P.x, dy = h.en[1] - P.y, d = Math.hypot(dx, dy) || 1; h.va = [P.x + dx / d * 40, P.y + dy / d * 40, 60]; }
  if (h.va) { if (anda(h, h.va[0], h.va[1], h.va[2], dt)) { h.va = null; h.espera = rnd(1.5, 6); } return; }
  h.ph += dt; h.anda = null; const c = Math.sin(h.ph * 1.1); h.pica = c > .2 ? Math.max(0, Math.min(1, .55 + Math.sin(h.ph * 11) * .7)) * Math.min(1, (c - .2) * 5) : 0;   // (de a ratos, picotea el pasto)
  if ((h.espera -= dt) <= 0) h.va = [rnd(LUGAR[0], LUGAR[1]), rnd(LUGAR[2], LUGAR[3]), 15]; }
function vuelan(dt){ for (let i = GRANOS.length - 1; i >= 0; i--) { const q = GRANOS[i]; if ((q.t += dt) > 60) { GRANOS.splice(i, 1); continue; } if (q.en) continue;
  q.vz -= 170 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.z <= 0) { q.z = 0; if (q.vz < -30) { q.vz *= -.25; q.vx *= .3; q.vy *= .3; } else q.en = true; } } }
function puñado(P){ for (let i = 0; i < POR_PUÑADO; i++) { const a = (P.rumbo + rnd(-38, 38)) * Math.PI / 180, v = rnd(26, 62); GRANOS.push({ x: P.x + Math.sin(a) * 9, y: P.y + Math.cos(a) * 9, z: rnd(18, 23), vx: Math.sin(a) * v, vy: Math.cos(a) * v, vz: rnd(12, 42), t: 0, en: false }); } }
const antes = GANCHO.cuadro; GANCHO.cuadro = dt => { antes(dt); vuelan(dt); for (const h of L) if (!lejos(h)) paso(h, dt); };
GANCHO.granos = () => GRANOS;
return { L, GRANOS, puñado, LUGAR }; })();
/* echarles maíz: por el balde, frente a la que esté más cerca, tres puñados, y el balde a su lugar */
function echarMaiz3(){ alzada(() => conUtiles3('echar', () => { const P = yo, h = GALLINAS3.L.reduce((a, b) => Math.hypot(a.en[0] - P.x, a.en[1] - P.y) < Math.hypot(b.en[0] - P.x, b.en[1] - P.y) ? a : b), a = rumboA({ x: h.en[0], y: h.en[1] }, P) * Math.PI / 180, x = h.en[0] + Math.sin(a) * 42, y = h.en[1] + Math.cos(a) * 42;
  irAfuera(x, y, (a * 180 / Math.PI + 180) % 360, () => { const uno = n => { alMedio('echar', .5, () => GALLINAS3.puñado(P)); accion('echar'); P.sigue = () => n > 1 ? uno(n - 1) : conUtiles3(null, () => {}); }; uno(3); }); }))(); }
