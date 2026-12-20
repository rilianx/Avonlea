/* El verificador de movimientos bruscos: en cada cuadro mira dónde quedó cada parte del cuerpo (la cadera en el mundo;
   la cabeza, el pecho, las manos, los codos, las rodillas, los tobillos y las puntas de los pies, respecto a la cadera,
   pero en los ejes del mundo —así un giro del cuerpo entero también cuenta—) y calcula su aceleración: la segunda
   diferencia de tres cuadros seguidos, en largos de pierna por segundo al cuadrado (así vale igual para Ana que para
   Matthew). Es brusco lo que pasa de lo que se ve al correr derecho, con margen (medido en las maneras de todas:
   el tronco y la cabeza, hasta ~150; las manos y los pies, hasta ~280): tronco 250, brazos y piernas 500.
   También el giro del cuerpo: andando (más de 2 de velocidad), girar más de 420°/s es brusco —nadie se da vuelta así
   corriendo—. Si la cadera salta más de dos piernas en un cuadro es que se la puso en otro lado a propósito (al
   volver a un estado guardado): se empieza de nuevo, sin anotar.
   Bruscos.vigia() → { cuadro(r, { dt, rumbo, v, estado }) → los de este cuadro [{ parte, cuanto, estado }], limpiar() } */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else raiz.Bruscos = f(); })(this, function () {
const UMBRAL = { cadera: 250, cabeza: 250, pecho: 250, mano: 500, codo: 500, rodilla: 500, tobillo: 500, punta: 500 }, GIRO = 420;
const partes = r => ({ cadera: r.cadera, cabeza: r.cabeza, pecho: r.pecho, mano0: r.mano[0], mano1: r.mano[1], codo0: r.codo[0], codo1: r.codo[1], rodilla0: r.rodilla[0], rodilla1: r.rodilla[1],
  tobillo0: r.tobillo[0], tobillo1: r.tobillo[1], punta0: r.punta[0], punta1: r.punta[1] });
const NOMBRE = { mano0: 'mano izquierda', mano1: 'mano derecha', codo0: 'codo izquierdo', codo1: 'codo derecho', rodilla0: 'rodilla izquierda', rodilla1: 'rodilla derecha',
  tobillo0: 'tobillo izquierdo', tobillo1: 'tobillo derecho', punta0: 'pie izquierdo', punta1: 'pie derecho' };
function vigia(){
  let hist = [], rumbo0 = null;
  return {
    limpiar(){ hist = []; rumbo0 = null; },
    cuadro(r, o = {}){
      const dt = o.dt || 1 / 30, L = r.m.L, P = partes(r), rel = {};
      for (const [k, p] of Object.entries(P)) rel[k] = k === 'cadera' ? p : [p[0] - P.cadera[0], p[1] - P.cadera[1], p[2] - P.cadera[2]];
      const ult = hist[hist.length - 1];
      if (ult && Math.hypot(rel.cadera[0] - ult.rel.cadera[0], rel.cadera[1] - ult.rel.cadera[1]) > 2 * L) { hist = []; rumbo0 = null; }
      hist.push({ rel, dt }); if (hist.length > 3) hist.shift();
      const out = [];
      if (hist.length === 3) { const [a, b, c] = hist, h = (b.dt + c.dt) / 2;
        for (const k of Object.keys(rel)) { const q = k.replace(/\d$/, ''), acc = Math.hypot(...[0, 1, 2].map(n => (c.rel[k][n] - 2 * b.rel[k][n] + a.rel[k][n]) / (h * h))) / L;
          if (acc > UMBRAL[q]) out.push({ parte: NOMBRE[k] || k, cuanto: Math.round(acc), estado: o.estado || '' }); } }
      if (o.rumbo != null) { if (rumbo0 != null && (o.v || 0) > 2) { const w = Math.abs(((o.rumbo - rumbo0 + 540) % 360) - 180) / dt;
          if (w > GIRO) out.push({ parte: 'giro del cuerpo', cuanto: Math.round(w), estado: o.estado || '' }); }
        rumbo0 = o.rumbo; }
      return out;
    },
  };
}
return { vigia, UMBRAL, GIRO };
});
