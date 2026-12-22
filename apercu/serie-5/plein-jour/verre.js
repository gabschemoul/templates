// Le verre. On lui donne une scène (vidéo, texte) et une cloison d'acier : chaque vantail a son verre, qui dévie vraiment la lumière.
// Verres : 0 clair, 1 cannelé, 2 dépoli, 3 martelé, 4 armé.
(() => {
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D uV, uX; uniform vec2 uR, uS, uP; uniform vec3 uC, uFond, uEncre; uniform float uT, uD, uVid, uTxt, uFer, uBas, uOmb; uniform vec4 uL[6]; uniform vec3 uAc; uniform int uN; uniform float uCol, uX0, uX1, uY0, uY1;
  float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); } vec2 h2(vec2 q){ return vec2(h(q), h(q + 19.7)); }
  // la scène, en pixels d'écran
  vec3 scene(vec2 p, float l){ vec2 q = (p - uR * .5) / uC.z / uS + uC.xy; vec3 c = mix(uFond, pow(textureLod(uV, clamp(q, .002, .998), l).rgb, vec3(2.2)), uVid); float t = textureLod(uX, p / uR, l * .8).a * uTxt; return mix(c, uEncre, t); }
  vec3 flou(vec2 p, float r, float l){ vec3 c = vec3(0.); float a0 = h(p) * 6.283; for (int i = 0; i < 14; i++) { float a = a0 + float(i) * 2.39996, d = sqrt((float(i) + .5) / 14.) * r; c += scene(p + vec2(cos(a), sin(a)) * d, l); } return c / 14.; }
  vec2 cel(vec2 p){ vec2 g = floor(p), f = fract(p), m = vec2(0.); float b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 k = vec2(x, y), r = k + .15 + .7 * h2(g + k) - f; float d = dot(r, r); if (d < b) { b = d; m = r; } } return m; }
  vec3 verre(int t, vec2 p){
    vec3 c; float ref = 0.;
    if (t == 1) { float W = 30. * uD, x = fract(p.x / W) * 2. - 1.; float pe = sin(x * 1.5708); vec2 d = vec2(-pe * W * 1.75, 0.); c = vec3(scene(p + d * 1.045, 1.2).r, scene(p + d, 1.2).g, scene(p + d * .955, 1.2).b); c *= .80 + .26 * sqrt(max(0., 1. - x * x)); ref = .34 * smoothstep(.16, 0., abs(x + .52)) + .10 * smoothstep(.10, 0., abs(x - .66)); c *= 1. - .30 * smoothstep(.86, 1., abs(x)); }
    else if (t == 2) { c = flou(p, 74. * uD, 4.2); float g = h(floor(p / (1.25 * uD))); c = mix(c, vec3(dot(c, vec3(.33))), .12) * .80 + .155; c *= .955 + .09 * g; }
    else if (t == 3) { vec2 q = p / (25. * uD); vec2 m = cel(q); vec2 m2 = cel(q * 2.3 + 7.); float r = length(m); vec2 d = (m * (1. - .5 * r) * 46. + m2 * 9.) * uD; c = vec3(scene(p + d * 1.03, 1.6).r, scene(p + d, 1.6).g, scene(p + d * .97, 1.6).b); c *= .86 + .22 * (1. - smoothstep(.1, .75, r)); ref = .42 * smoothstep(.16, .03, length(m - vec2(.16, .2))) + .12 * smoothstep(.45, .7, r) * step(0., m.y); }
    else { vec2 d = vec2(sin(p.y / (190. * uD)) + sin(p.x / (240. * uD) + p.y / (310. * uD)), sin(p.x / (210. * uD))) * 1.4 * uD; float fil = 0.; if (t == 4) { float M = 21. * uD; vec2 q = (p + d * .6) / M; vec2 f = abs(fract(q) - .5) * M; float a = min(f.x, f.y); fil = smoothstep(1.35 * uD, .5 * uD, a); d += (1. - smoothstep(0., 3.4 * uD, a)) * 2.2 * uD; c = scene(p + d, 0.); float br = .5 + .5 * sin((f.x < f.y ? q.y : q.x) * 6.283 * 3.); c = mix(c, vec3(.10, .115, .11) + .22 * br * br, fil * .92); } else c = scene(p + d, 0.); }
    // teinte de tranche, et reflet de la pièce où l'on se trouve
    vec2 u = p / uR; float b = u.x * 1.2 - u.y * .55 - uP.x * .35; float w = smoothstep(.02, .06, fract(b * 1.35)) * smoothstep(.40, .31, fract(b * 1.35)); w += .6 * smoothstep(.44, .46, fract(b * 1.35)) * smoothstep(.52, .49, fract(b * 1.35));
    c = c * vec3(.935, .985, .955); c += w * .020 * (t == 2 ? .4 : 1.); return c + ref * vec3(.20, .22, .22);
  }
  vec3 acier(float x, float l, vec3 c){ float a = abs(x) / l; float n = 1. - smoothstep(1. - 1.2 / l, 1., a); vec3 f = uAc + .05 * smoothstep(.30, .16, abs(x / l + .55)) + .012 * smoothstep(1., -1., x / l); return mix(c, f, n); }
  void main(){
    vec2 p = v * uR; vec3 c = scene(p, 0.); float F = uFer * uD; float dedans = step(uX0, p.x) * step(p.x, uX1) * step(uY0, p.y) * step(p.y, uY1);
    if (dedans > .5) {
      // vantaux posés les uns sur les autres : (bord gauche, bord droit, verre, colonnes)
      for (int i = 0; i < uN; i++) { vec4 L = uL[i]; if (p.x < L.x || p.x > L.y) { float s = L.x - p.x; if (i > 0 && s > 0. && s < 60. * uD) c *= 1. - uOmb * .42 * exp(-s / (17. * uD)); continue; }
        c = verre(int(L.z + .5), p); float lc = (L.y - L.x) / max(1., L.w); float x = mod(p.x - L.x + lc * .5, lc) - lc * .5; bool bord = p.x - L.x < F * 1.7 || L.y - p.x < F * 1.7;
        c *= 1. - .34 * exp(-max(0., abs(x) - F) / (5. * uD)) * step(.5, uFer); if (!bord) c = acier(x, F, c);
        float yb = uY1 - (uY1 - uY0) * uBas; if (uBas > 0.) c = acier(p.y - yb, F, c); c = acier(p.y - uY0, F * 1.7, c); c = acier(p.y - uY1, F * 1.7, c); c = acier(p.x - L.x - F * .9, F * 1.7, c); c = acier(p.x - L.y + F * .9, F * 1.7, c); }
    }
    c += (h(p + fract(uT)) - .5) * .006; o = vec4(pow(max(c, 0.), vec3(1. / 2.2)), 1.);
  }`;
  class Verre {
    constructor(cv, o = {}) {
      this.cv = cv; this.o = o; const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: true }); if (!gl) throw new Error('webgl2');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; this.tx = ['uV', 'uX'].map((n, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, c]) => gl.texParameteri(gl.TEXTURE_2D, a, c)); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1i(gl.getUniformLocation(p, n), i); return t; });
      this.s = [16, 9]; this.c = [.5, .5, 1]; this.fond = [1, 1, 1]; this.encre = [1, 1, 1]; this.txt = document.createElement('canvas'); this.pt = [.5, .5]; this.vid = 0; this.vt = 0; this.acier = [.012, .013, .014]; this.taille();
    }
    l(n) { return n in this.u ? this.u[n] : (this.u[n] = this.gl.getUniformLocation(this.p, n)); }
    taille() { this.w = this.cv.clientWidth; this.h = this.cv.clientHeight; this.d = Math.min(devicePixelRatio || 1, this.o.dpr || 1.5); this.cv.width = Math.round(this.w * this.d); this.cv.height = Math.round(this.h * this.d); this.gl.viewport(0, 0, this.cv.width, this.cv.height); }
    tex(i, src) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tx[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); }
    image(src) { this.s = [src.videoWidth || src.naturalWidth, src.videoHeight || src.naturalHeight]; this.tex(0, src); this.vid = 1; }
    couvre(x = .5, y = .5, z = 1) { const W = this.w * this.d, H = this.h * this.d, e = Math.max(W / this.s[0], H / this.s[1]) * z, mx = W / e / this.s[0] / 2, my = H / e / this.s[1] / 2; this.c = [Math.min(1 - mx, Math.max(mx, x)), Math.min(1 - my, Math.max(my, y)), e]; }
    ecrit(els, cadre) { const x = this.txt, c = x.getContext('2d'), d = this.d; x.width = this.cv.width; x.height = this.cv.height; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; els.forEach((el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = c.measureText(el.textContent); c.fillText(el.textContent, r.left - cadre.left, r.top - cadre.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); }); this.tex(1, x); }
    // vantaux : [{ g, d, v, n }] en pixels CSS ; cadre : { x0, x1, y0, y1 }
    rend(vx, { cadre, fer = 5, bas = .24, txt = 1, ombre = 1 } = {}) { const gl = this.gl, d = this.d, k = cadre || { x0: 0, x1: this.w, y0: 0, y1: this.h }; const f = (n, x) => gl.uniform1f(this.l(n), x); gl.uniform2f(this.l('uR'), this.cv.width, this.cv.height); gl.uniform2f(this.l('uS'), ...this.s); gl.uniform2f(this.l('uP'), ...this.pt); gl.uniform3f(this.l('uC'), ...this.c); gl.uniform3f(this.l('uFond'), ...this.fond); gl.uniform3f(this.l('uEncre'), ...this.encre); gl.uniform3f(this.l('uAc'), ...this.acier); f('uT', (performance.now() / 1000) % 60); f('uD', d); f('uVid', this.vid); f('uTxt', txt); f('uFer', fer); f('uBas', bas); f('uOmb', ombre); f('uX0', k.x0 * d); f('uX1', k.x1 * d); f('uY0', k.y0 * d); f('uY1', k.y1 * d); gl.uniform1i(this.l('uN'), vx.length); const a = new Float32Array(24); vx.forEach((q, i) => a.set([q.g * d, q.d * d, q.v, q.n], i * 4)); gl.uniform4fv(this.l('uL[0]'), a); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }
  window.Verre = Verre;
})();
