/* LAS FOTOS DE LOS ERRORES: el botón 📷 de las escenas (cuerpo/escena.html, aerea/aerea.html). Para la escena, saca el cuadro tal como se
   ve, y deja marcar con el dedo lo que está mal, elegir de qué se trata y escribir una nota. Debajo de cada foto quedan escritos los
   datos para volver a ese momento (la escena, el segundo, la cámara, qué hacía cada quien). Se van juntando, y al terminar la escena
   se descargan todas en un solo .zip, con fotos.json; también antes, desde el contador.
     Foto.poner({ barra, lienzo, titulo, pausado, pausar(v), datos(): { t, lineas: [], enlace, … } }) → { fin() } */
const Foto = (() => {
  const TIPOS = ['se ve algo de atrás', 'mano o brazo mal', 'atraviesa algo', 'salta o aparece', 'flota', 'pose rara', 'cara o boca', 'pelo o ropa', 'mala cámara'], ROJO = '#e0281e';
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt) e.textContent = txt; return e; };
  const BOT = 'font:15px Georgia,serif;color:#3a2414;background:#f3e6cc;border:1px solid #b59a7a;border-radius:12px;padding:7px 12px;min-height:38px;cursor:pointer;flex:none';
  const mmss = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
  // ---- un .zip sin comprimir (las fotos ya vienen comprimidas)
  const TABLA = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = TABLA[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(L){ const partes = [], indice = []; let pos = 0; const T = new TextEncoder(), d = new Date(), hora = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dia = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
    const cab = (firma, campos) => { const b = new Uint8Array(campos.reduce((n, [, t]) => n + t, 4)), v = new DataView(b.buffer); v.setUint32(0, firma, true); let p = 4; for (const [x, t] of campos) { t === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true); p += t; } return b; };
    for (const { nombre, bytes } of L) { const n = T.encode(nombre), com = [[20, 2], [0x800, 2], [0, 2], [hora, 2], [dia, 2], [crc(bytes), 4], [bytes.length, 4], [bytes.length, 4], [n.length, 2], [0, 2]], a = cab(0x04034b50, com);
      partes.push(a, n, bytes); indice.push(cab(0x02014b50, [[20, 2], ...com, [0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]]), n); pos += a.length + n.length + bytes.length; }
    const largo = indice.reduce((s, b) => s + b.length, 0); return new Blob([...partes, ...indice, cab(0x06054b50, [[0, 2], [0, 2], [L.length, 2], [L.length, 2], [largo, 4], [pos, 4], [0, 2]])], { type: 'application/zip' }); }
  const bytesDe = url => Uint8Array.from(atob(url.split(',')[1]), x => x.charCodeAt(0));

  function poner(op){
    const fotos = [], faltan = () => fotos.some(f => !f.bajada), bajadas = () => { for (const f of fotos) f.bajada = true; }; let abierta = false;
    const b = el('button', '', '📷 foto'), n = el('button', 'display:none'); b.title = 'sacar una foto de un error'; n.title = 'las fotos juntadas: descargarlas'; op.barra.prepend(b, n);
    const contar = () => { n.style.display = fotos.length ? '' : 'none'; n.textContent = '🖼 ' + fotos.length; };
    const nombre = f => `${op.titulo}_${String(f.n).padStart(2, '0')}_${mmss(f.datos.t).replace(':', 'm')}s.jpg`;
    const velo = () => { abierta = true; const v = el('div', 'position:fixed;inset:0;z-index:50;background:#1d140d;display:flex;flex-direction:column;gap:6px;padding:8px;box-sizing:border-box;touch-action:none;color:#f6efdf;font:15px Georgia,serif'); document.body.append(v); return v; };
    const fila = () => el('div', 'display:flex;gap:6px;overflow-x:auto;flex:none;align-items:center;touch-action:pan-x;scrollbar-width:none');
    const boton = (F, t, f) => { const x = el('button', BOT, t); x.onclick = f; F.append(x); return x; };
    // ---- la foto con sus marcas y, abajo, los datos
    function componer(f){ const C = el('canvas'), g = C.getContext('2d'), w = C.width = f.c.width, k = Math.max(1, w / 560), ren = [], F = `${15 * k}px Georgia, serif`; g.font = F;
      const L = [`${op.titulo} · foto ${f.n} · ${mmss(f.datos.t)} (${f.datos.t.toFixed(1)} s)${f.tipos.size ? ' · ' + [...f.tipos].join(', ') : ''}`, ...(f.nota ? ['«' + f.nota + '»'] : []), ...f.datos.lineas];
      for (const l of L) { let r = ''; for (const p of l.split(' ')) { if (r && g.measureText(r + ' ' + p).width > w - 20 * k) { ren.push(r); r = p; } else r = r ? r + ' ' + p : p; } ren.push(r); }
      C.height = f.c.height + Math.ceil((ren.length * 20 + 14) * k); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, C.height); g.drawImage(f.c, 0, 0); trazos(g, f, w); g.font = F; g.fillStyle = '#3a2414'; ren.forEach((r, i) => g.fillText(r, 10 * k, f.c.height + (i * 20 + 22) * k));
      return C.toDataURL('image/jpeg', .9); }
    function trazos(g, f, w){ g.lineCap = g.lineJoin = 'round'; for (const [col, a] of [['#fff', .011], [ROJO, .006]]) { g.strokeStyle = col; g.lineWidth = Math.max(3, w * a); for (const t of f.marcas) { g.beginPath(); t.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (t.length === 1) g.lineTo(t[0][0] + .1, t[0][1]); g.stroke(); } } }
    const archivos = () => fotos.map(f => ({ nombre: nombre(f), bytes: bytesDe(f.url ||= componer(f)) }));
    function descargar(){ if (!fotos.length) return; const ficha = fotos.map(f => ({ archivo: nombre(f), foto: f.n, tipos: [...f.tipos], nota: f.nota, marcas: f.marcas.map(t => t.map(([x, y]) => [+(x / f.c.width).toFixed(3), +(y / f.c.height).toFixed(3)])), ...f.datos }));
      const a = el('a'); a.href = URL.createObjectURL(zip([...archivos(), { nombre: 'fotos.json', bytes: new TextEncoder().encode(JSON.stringify(ficha, null, 1)) }])); a.download = `fotos_${op.titulo}_${fotos.length}.zip`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); bajadas(); }
    // ---- marcar lo que está mal
    b.onclick = () => { if (abierta) return; const corria = !op.pausado(); op.pausar(true);
      const c = el('canvas'), f = { n: (fotos.at(-1)?.n || 0) + 1, c, datos: op.datos(), marcas: [], tipos: new Set(), nota: '' }; c.width = op.lienzo.width; c.height = op.lienzo.height; c.getContext('2d').drawImage(op.lienzo, 0, 0);
      const v = velo(), caja = el('div', 'flex:1;min-height:0;display:flex;align-items:center;justify-content:center'), m = el('canvas', 'position:static;width:auto;height:auto;max-width:100%;max-height:100%;touch-action:none;cursor:crosshair'), g = m.getContext('2d'); m.width = c.width; m.height = c.height; caja.append(m);
      const pinta = () => { g.drawImage(c, 0, 0); trazos(g, f, c.width); }; pinta();
      const en = e => { const r = m.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * m.width, (e.clientY - r.top) / r.height * m.height]; }; let t = null, dedo = null;
      m.onpointerdown = e => { if (dedo != null) return; dedo = e.pointerId; try { m.setPointerCapture(dedo); } catch (x) {} f.marcas.push(t = [en(e)]); pinta(); }; m.onpointermove = e => { if (t && e.pointerId === dedo) { t.push(en(e)); pinta(); } }; m.onpointerup = m.onpointercancel = e => { if (e.pointerId === dedo) t = dedo = null; };
      const T = fila(); for (const x of TIPOS) { const q = boton(T, x, () => { f.tipos.has(x) ? f.tipos.delete(x) : f.tipos.add(x); q.style.background = f.tipos.has(x) ? '#e9a08f' : '#f3e6cc'; }); }
      const nota = el('input', 'font:16px Georgia,serif;padding:8px 10px;border-radius:10px;border:1px solid #b59a7a;background:#fffaf0;color:#3a2414;flex:none'); nota.placeholder = '¿qué está mal? (si quieres)';
      const cerrar = () => { v.remove(); abierta = false; if (corria) op.pausar(false); }, B = fila(); boton(B, '✔ guardar y seguir', () => { f.nota = nota.value.trim(); fotos.push(f); contar(); cerrar(); }).style.background = '#bfe0a8'; boton(B, '↩ borrar marca', () => { f.marcas.pop(); pinta(); }); boton(B, '✖ descartar', cerrar);
      v.append(el('div', 'flex:none', `Marca con el dedo lo que está mal · ${mmss(f.datos.t)}`), caja, T, nota, B); };
    // ---- las juntadas
    function ver(final){ if (abierta || !fotos.length) return; const corria = !final && !op.pausado(); if (corria) op.pausar(true); const v = velo(), L = el('div', 'flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start'), cerrar = () => { v.remove(); abierta = false; contar(); if (corria) op.pausar(false); };
      const armar = () => { L.textContent = ''; for (const f of fotos) { const d = el('div', 'position:relative;width:min(300px,100%)'), i = el('img', 'width:100%;border-radius:6px;display:block'), x = el('button', BOT + ';position:absolute;right:4px;top:4px', '🗑'); i.src = f.url ||= componer(f); x.title = 'quitar esta foto'; x.onclick = () => { fotos.splice(fotos.indexOf(f), 1); fotos.length ? armar() : cerrar(); }; d.append(i, x); L.append(d); } }; armar();
      const B = fila(); boton(B, '⬇ descargar todas', descargar).style.background = '#bfe0a8';
      if (navigator.canShare?.({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] })) boton(B, '📤 compartir', () => navigator.share({ files: archivos().map(a => new File([a.bytes], a.nombre, { type: 'image/jpeg' })) }).then(bajadas, () => {}));
      boton(B, '✖ cerrar', cerrar); v.append(el('div', 'flex:none', final ? 'Terminó la escena: aquí están tus fotos.' : 'Las fotos hasta ahora'), L, B); }
    n.onclick = () => ver(false);
    addEventListener('beforeunload', e => { if (faltan()) e.preventDefault(); });   // (que no se pierdan al cerrar)
    return { fin(){ if (abierta || !faltan()) return; descargar(); ver(true); }, fotos };
  }
  // (qué versión de la página es: el commit, si viene en la dirección)
  const version = () => location.pathname.match(/\/([0-9a-f]{40})\//)?.[1].slice(0, 7) || 'local';
  return { poner, version, mmss };
})();
