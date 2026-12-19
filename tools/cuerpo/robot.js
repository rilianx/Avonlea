// Movimientos libres (CC0) pasados al esqueleto común: los del robot de los ejemplos de three.js
// (RobotExpressive, de Tomás Laulhé, CC0 1.0). En cada cuadro se toma hacia dónde apunta cada hueso del robot y se
// buscan los ángulos del esqueleto común que más se le parecen; así sirven para cualquier avatar, aunque el robot
// tenga otras proporciones. Escribe tools/cuerpo/movimientos.js.   (node tools/cuerpo/robot.js)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const E = require('./esqueleto.js'), { Rx, Ry, Rz, mul, ap } = E.v, RAD = Math.PI / 180;
const THREE = 'https://cdn.jsdelivr.net/npm/three@0.160.0', MODELO = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/models/gltf/RobotExpressive/RobotExpressive.glb';
const FPS = 15, CLIPS = { Idle: 'quieta', Walking: 'caminar', Running: 'correr', Wave: 'saludar', Yes: 'decir que sí', No: 'decir que no', Jump: 'saltar', Sitting: 'sentarse', Standing: 'levantarse', ThumbsUp: 'pulgar arriba', Dance: 'bailar', Death: 'caerse' };
const HUESOS = ['Hips', 'Neck', 'Head', 'UpperArm.L', 'LowerArm.L', 'Palm2.L', 'UpperArm.R', 'LowerArm.R', 'Palm2.R', 'UpperLeg.L', 'LowerLeg.L', 'LowerLeg.L_end', 'Foot.L_end', 'UpperLeg.R', 'LowerLeg.R', 'LowerLeg.R_end', 'Foot.R_end'];
async function muestrear(){
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent(`<script type="importmap">{"imports":{"three":"${THREE}/build/three.module.js","three/addons/":"${THREE}/examples/jsm/"}}</script>
  <script type="module">
  import * as T from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
  window.muestrear = async (url, clips, huesos, fps) => {
    const g = await new GLTFLoader().loadAsync(url), esc = g.scene, B = {};
    esc.traverse(o => { if ((o.isBone || /_end$/.test(o.name)) && !B[o.name]) B[o.name] = o; });   // (three les quita los puntos a los nombres)
    const mix = new T.AnimationMixer(esc), out = {};
    esc.updateMatrixWorld(true);
    const q0 = new T.Quaternion(); B.Head.getWorldQuaternion(q0); const adelante = new T.Vector3(0, 0, 1).applyQuaternion(q0.clone().invert());
    for (const nombre of clips) {
      const clip = g.animations.find(a => a.name === nombre), acc = mix.clipAction(clip); mix.stopAllAction(); acc.reset().play();
      const n = Math.max(2, Math.round(clip.duration * fps)), cuadros = [];
      for (let i = 0; i < n; i++) {
        mix.setTime(i / fps); esc.updateMatrixWorld(true);
        const falta = huesos.filter(h => !B[h.replace(/[.]/g, '')]); if (falta.length) throw new Error('faltan: ' + falta + ' / hay: ' + Object.keys(B)); const f = {}; for (const h of huesos) { const v = new T.Vector3(); B[h.replace(/[.]/g, '')].getWorldPosition(v); f[h] = [v.x, v.y, v.z]; }
        const q = new T.Quaternion(); B.Head.getWorldQuaternion(q); const hf = adelante.clone().applyQuaternion(q); f.mira = [hf.x, hf.y, hf.z];
        cuadros.push(f);
      }
      out[nombre] = cuadros;
    }
    return out;
  };
  window.listo = true;
  </script>`);
  await p.waitForFunction(() => window.listo, null, { timeout: 60000 });
  const r = await p.evaluate(([u, c, h, f]) => window.muestrear(u, c, h, f), [MODELO, Object.keys(CLIPS), HUESOS, FPS]);
  await b.close(); return r;
}
// del robot (y arriba, z hacia la cámara) al mundo del esqueleto (z arriba, y al norte)
const mundo = v => [v[0], -v[2], v[1]];
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
const tr = A => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];
// los ángulos de un miembro (adelante, afuera, doblez) que mejor dan las dos direcciones u (arriba) y w (abajo)
function miembro(u, w, s, signoDoblez){
  const dirs = (ad, af, k) => { const Ra = mul(Rx(ad), Ry(-s * af)); return [ap(Ra, [0, 0, -1]), ap(mul(Ra, Rx(signoDoblez * k)), [0, 0, -1])]; };
  const err = q => { const [a, b] = dirs(...q); return (a[0] - u[0]) ** 2 + (a[1] - u[1]) ** 2 + (a[2] - u[2]) ** 2 + (b[0] - w[0]) ** 2 + (b[1] - w[1]) ** 2 + (b[2] - w[2]) ** 2; };
  let q = [Math.atan2(u[1], -u[2]) / RAD, Math.asin(Math.max(-1, Math.min(1, s * u[0]))) / RAD, Math.acos(Math.max(-1, Math.min(1, dot(u, w)))) / RAD], e = err(q);
  for (const paso of [16, 8, 4, 2, 1, .5]) for (let it = 0, mejoro = true; mejoro && it < 40; it++) {
    mejoro = false;
    for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { const z = q.slice(); z[i] += d * paso; if (i === 2) z[2] = Math.max(0, Math.min(150, z[2])); const ez = err(z); if (ez < e - 1e-7) { e = ez; q = z; mejoro = true; } }
  }
  return q;
}
function aPose(f, reposo){
  const W = k => mundo(f[k]);
  const derecha = norm([W('UpperLeg.R')[0] - W('UpperLeg.L')[0], W('UpperLeg.R')[1] - W('UpperLeg.L')[1], 0]), arriba = [0, 0, 1];
  const fwd = [-derecha[1], derecha[0], 0], cuerpo = v => [dot(v, derecha), dot(v, fwd), v[2]];
  const esp = cuerpo(res(W('Neck'), W('Hips'))), inclinar = Math.atan2(esp[1], esp[2]) / RAD;
  const hom = cuerpo(res(W('UpperArm.R'), W('UpperArm.L'))), girar = Math.atan2(-hom[1], hom[0]) / RAD;
  const Rs = mul(Rx(-inclinar), Rz(-girar)), RsT = tr(Rs), enTronco = v => ap(RsT, cuerpo(v));
  const brazos = ['L', 'R'].map((k, l) => { const s = l ? 1 : -1; return miembro(norm(enTronco(res(W('LowerArm.' + k), W('UpperArm.' + k)))), norm(enTronco(res(W('Palm2.' + k), W('LowerArm.' + k)))), s, 1); });
  const piernas = ['L', 'R'].map((k, l) => {
    const s = l ? 1 : -1, [ad, af, ro] = miembro(norm(cuerpo(res(W('LowerLeg.' + k), W('UpperLeg.' + k)))), norm(cuerpo(res(W('LowerLeg.' + k + '_end'), W('LowerLeg.' + k)))), s, -1);
    const pie = cuerpo(res(W('Foot.' + k + '_end'), W('LowerLeg.' + k + '_end'))), incl = Math.atan2(pie[2], Math.hypot(pie[0], pie[1])) / RAD;
    return [ad, af, ro, Math.max(-45, Math.min(45, incl - (ad - ro)))];
  });
  const mira = ap(RsT, cuerpo(mundo(f.mira))), cabeza = [Math.atan2(mira[0], mira[1]) / RAD, -Math.atan2(mira[2], Math.hypot(mira[0], mira[1])) / RAD];
  const bajo = Math.min(...['LowerLeg.L_end', 'LowerLeg.R_end', 'Foot.L_end', 'Foot.R_end', 'Hips', 'Neck', 'Head', 'Palm2.L', 'Palm2.R', 'LowerLeg.L', 'LowerLeg.R'].map(k => W(k)[2]));   // (lo más bajo del cuerpo: si sube, está en el aire)
  const r1 = x => Math.round(x * 10) / 10;
  const pose = { inclinar: r1(inclinar), girar: r1(girar), cabeza: cabeza.map(r1), brazos: brazos.map(b => b.map(r1)), piernas: piernas.map(b => b.map(r1)) };
  const subir = (bajo - reposo.bajo) / reposo.pierna; if (subir > .05) pose.subirL = r1(subir * 100) / 100;
  return pose;
}
(async () => {
  const datos = await muestrear(), out = {};
  const f0 = datos.Idle[0], W0 = k => mundo(f0[k]);
  const reposo = { bajo: Math.min(...['LowerLeg.L_end', 'LowerLeg.R_end', 'Foot.L_end', 'Foot.R_end'].map(k => W0(k)[2])), pierna: Math.hypot(...res(W0('UpperLeg.L'), W0('LowerLeg.L'))) + Math.hypot(...res(W0('LowerLeg.L'), W0('LowerLeg.L_end'))) };
  for (const [k, nombre] of Object.entries(CLIPS)) out[nombre] = { fps: FPS, cuadros: datos[k].map(f => aPose(f, reposo)) };
  const txt = `// generado por tools/cuerpo/robot.js: movimientos del robot de los ejemplos de three.js (RobotExpressive,\n// de Tomás Laulhé, CC0 1.0), pasados a ángulos del esqueleto común. No editar a mano.\n(function (raiz, M) { if (typeof module === 'object' && module.exports) module.exports = M; else raiz.Movimientos = M; })(this, ${JSON.stringify(out)});\n`;
  fs.writeFileSync(path.join(__dirname, 'movimientos.js'), txt);
  for (const [k, v] of Object.entries(out)) console.log(k.padEnd(14), v.cuadros.length, 'cuadros');
})();
