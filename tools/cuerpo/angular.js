/* EL GRAN ANGULAR (el plano «angular»): lo ya pintado se curva como por un lente muy abierto —el centro, donde está la cara,
   se agranda; hacia los bordes todo se comba— y se mece despacio, como cuando a una le da vueltas la cabeza.
   Angular.pon(g, t, cuanto): t, el reloj en segundos; cuanto, 0 a 1. Lo hace la tarjeta gráfica (WebGL); si no hay, la
   imagen queda como estaba. A quien pidió menos movimiento en su aparato no se le mece. */
(function (raiz, f) { raiz.Angular = f(); })(typeof self !== 'undefined' ? self : this, function () {
let G = null; const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
// (v: de -1 a 1; r2: 0 en el centro, 1 en la esquina. Afuera se gira más que adentro)
const FS = `precision highp float;varying vec2 v;uniform sampler2D T;uniform float asp,k,giro,gira;void main(){vec2 p=vec2(v.x*asp,v.y);float r2=dot(p,p)/(asp*asp+1.);
float e=(1.+k*r2)/(1.+k)*(1.-abs(gira)*.5),a=giro*r2+gira;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p*e;gl_FragColor=texture2D(T,vec2(p.x/asp,p.y)*.5+.5);}`;
function arma(){
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) return { no: true };
  const pr = gl.createProgram(); for (const [q, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(q); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return { no: true }; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [p, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, x);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); return { cv, gl, u: n => gl.getUniformLocation(pr, n) }; }
function pon(g, t, cuanto = 1){
  if (!(cuanto > .01)) return; if (!G || G.gl?.isContextLost()) G = arma(); if (G.no) return; const { cv, gl, u } = G, c = g.canvas;
  if (cv.width !== c.width || cv.height !== c.height) { cv.width = c.width; cv.height = c.height; gl.viewport(0, 0, c.width, c.height); }
  const m = quieto ? 0 : cuanto; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.uniform1f(u('asp'), c.width / c.height); gl.uniform1f(u('k'), cuanto * (.62 + (quieto ? 0 : .1 * Math.sin(t * 1.3)))); gl.uniform1f(u('giro'), m * .16 * Math.sin(t * 1.7)); gl.uniform1f(u('gira'), m * .035 * Math.sin(t * 1.1 + 1));
  gl.drawArrays(gl.TRIANGLES, 0, 3); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(cv, 0, 0); g.restore(); }
return { pon }; });
