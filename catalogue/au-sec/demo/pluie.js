// La pluie sur la vitre, entièrement calculée par la carte graphique. La buée est une petite image de 256 pixels qu'on essuie.
// Si la machine peine, la définition baisse, puis l'image se fige : la page, elle, reste fluide.
class Vitre {
  constructor(cv, img, o = {}) {
    const g = this.g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: true }); if (!g) throw 'pas de webgl2';
    this.cv = cv; this.img = img; this.force = o.force ?? .6; this.vise = o.vise || [.5, .5]; this.zoom = 1.12; this.ech = 1; this.dt = []; this.actif = true; this.t = 40;
    const S = (t, s) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw g.getShaderInfoLog(h); return h; };
    const p = this.p = g.createProgram(); g.attachShader(p, S(g.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); g.attachShader(p, S(g.FRAGMENT_SHADER, Vitre.FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw g.getProgramInfoLog(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['uImg', 'uBuee', 'uR', 'uI', 'uV', 'uT', 'uF', 'uZ']) this.u[n] = g.getUniformLocation(p, n);
    const tex = (i, mip) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); return t; };
    tex(0, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D);
    // la buée : blanc = embué, noir = essuyé
    const b = this.b = document.createElement('canvas'); b.width = 256; b.height = 160; this.c = b.getContext('2d'); this.c.fillStyle = '#fff'; this.c.fillRect(0, 0, 256, 160); tex(1, false); this.sale = true; this.doigt = null;
    g.uniform1i(this.u.uImg, 0); g.uniform1i(this.u.uBuee, 1); this.taille();
  }
  taille() { const c = this.cv, l = c.clientWidth, h = c.clientHeight, m = Math.min(1, 1500 / l) * Math.min(1.5, devicePixelRatio || 1) * this.ech; c.width = Math.max(2, Math.round(l * m)); c.height = Math.max(2, Math.round(h * m)); this.g.viewport(0, 0, c.width, c.height); }
  // passe la main, coordonnées en pixels de page dans la vitre
  essuie(x, y, r = .055) { const c = this.c, X = x / this.cv.clientWidth * 256, Y = y / this.cv.clientHeight * 160, R = r * 256; c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineCap = 'round'; const k = this.cv.clientHeight / this.cv.clientWidth * 1.6; c.save(); c.scale(1, 1 / k); for (const e of [1, .7, .4]) { c.lineWidth = R * 2 * e; c.beginPath(); c.moveTo((this.doigt || [X])[0], (this.doigt || [X, Y])[1] * k); c.lineTo(X + .01, Y * k); c.stroke(); } c.restore(); this.doigt = [X, Y]; this.sale = true; }
  dessine() { const g = this.g, u = this.u; if (this.sale) { g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, this.b); this.sale = false; } g.uniform2f(u.uR, this.cv.width, this.cv.height); g.uniform2f(u.uI, this.img.naturalWidth, this.img.naturalHeight); g.uniform2f(u.uV, this.vise[0], this.vise[1]); g.uniform1f(u.uT, this.t); g.uniform1f(u.uF, this.force); g.uniform1f(u.uZ, this.zoom); g.drawArrays(g.TRIANGLES, 0, 3); }
  image(now) {
    if (!this.actif || this.fige) { this.av = 0; return; }
    const d = this.av ? now - this.av : 16; this.av = now; this.t += Math.min(.05, d / 1000); this.n = (this.n || 0) + 1;
    if (this.n % 24 === 0) { this.c.fillStyle = 'rgba(255,255,255,.022)'; this.c.fillRect(0, 0, 256, 160); this.sale = true; }
    this.dessine();
    // cadence : on regarde la médiane sur 40 images
    if (d < 400) this.dt.push(d); if (this.dt.length === 40) { const m = this.dt.sort((a, b) => a - b)[20]; this.dt = []; if (m > 26) { if (this.ech > .45) { this.ech *= .66; this.taille(); } else if (m > 48) this.fige = true; } }
  }
}
Vitre.FS = `#version 300 es
precision highp float;
uniform sampler2D uImg, uBuee; uniform vec2 uR, uI, uV; uniform float uT, uF, uZ; out vec4 o;
vec3 h3(vec2 p){ vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); a += dot(a, a.yxz + 33.33); return fract((a.xxy + a.yzz) * a.zyx); }
float dome(vec2 d, float r){ float q = dot(d, d) / (r * r); return q < 1. ? (1. - q) * (1. - q * .35) : 0.; }
// gouttes posées : elles naissent, grossissent un peu, sèchent
float posees(vec2 p, float n, float quota, float t){ p *= n; vec2 i = floor(p), f = fract(p) - .5; vec3 h = h3(i + n); if (h.z > quota) return 0.; float vie = fract(h.x * 7.3 + t * (.018 + .03 * h.y)); float a = smoothstep(0., .06, vie) * (1. - smoothstep(.55, 1., vie)); float r = .09 + .20 * h.y * a; f -= (h.xy - .5) * (.94 - 2. * r); return dome(f, r) * a; }
// gouttes qui filent : elles hésitent, puis lâchent, et laissent un chapelet derrière elles
vec2 filent(vec2 p, float n, float quota, float t){ vec2 c = vec2(1., .30); vec2 q = p * n; float col = floor(q.x); float hc = h3(vec2(col, 7.)).x; q.y += t * (.16 + .20 * hc) * n * .33 + hc * 17.; vec2 u = q * c; vec2 i = floor(u); vec2 f = fract(u) - .5; vec3 h = h3(i + 31. + n); if (h.z > quota) return vec2(0.);
  float T = t * (.6 + h.x) + h.y * 6.28; float y = .30 * sin(T + .8 * sin(T) + .4 * sin(2.3 * T)); float x = (h.x - .5) * .5 + .10 * sin(p.y * n * 2.2 + h.y * 9.) ; vec2 d = vec2(f.x - x, (f.y - y) / c.y); d.y *= d.y > 0. ? .72 : 1.; float g = dome(d, .15 + .10 * h.y);
  float dessus = f.y - y; float tr = smoothstep(0., .04, dessus) * (1. - smoothstep(.06, .46, dessus)); float la = smoothstep(.13, .03, abs(f.x - x)); vec2 e = vec2(f.x - x, (fract(q.y * 1.7) - .5) / 1.7 ); float ch = dome(e, .035 + .06 * h3(vec2(floor(q.y * 1.7), col)).x) * tr; return vec2(max(g, ch * .75), la * tr); }
vec2 eau(vec2 p, float t){ float a = posees(p, 11., .35 + .5 * uF, t) * .8; float b = posees(p + 3.7, 26., .30 + .5 * uF, t * 1.3) * .3; vec2 c = filent(p, 5.5, .16 + .62 * uF, t); vec2 d = filent(p + 9.1, 9.5, .10 + .55 * uF, t * 1.25); return vec2(max(max(a, b), max(c.x, d.x * .8)), max(c.y, d.y)); }
void main(){
  vec2 uv = gl_FragCoord.xy / uR, p = gl_FragCoord.xy / uR.y; vec2 e = vec2(.0016, 0.);
  vec2 w = eau(p, uT); vec2 n = vec2(eau(p + e.xy, uT).x - w.x, eau(p + e.yx, uT).x - w.x);
  // cadrage façon object-fit: cover
  float ra = uR.x / uR.y, ri = uI.x / uI.y; vec2 s = (ra > ri ? vec2(1., ri / ra) : vec2(ra / ri, 1.)) / uZ; vec2 b = clamp(uV, s * .5, 1. - s * .5); vec2 iu = b + (uv - .5) * s;
  float mouille = smoothstep(.0, .05, w.x); float bu = texture(uBuee, uv).r; bu = bu * (1. - .85 * w.y) * (1. - mouille);
  vec2 r = iu + n * 1.5 * s;
  vec3 net = textureLod(uImg, r, mouille * .6).rgb;
  vec3 flou = textureLod(uImg, iu, 4.4).rgb * .6 + textureLod(uImg, iu + .01, 5.4).rgb * .4; flou = mix(flou, vec3(.70, .76, .74), .30 + .10 * uv.y);
  vec3 c = mix(net, flou, bu * .93);
  c += mouille * (max(0., n.y * 5.2) * .16 - max(0., -n.y * 5.2) * .13);
  c *= mix(1., .80, smoothstep(.55, 0., uv.y) * .9); o = vec4(c, 1.);
}`;
// Une averse légère, dessinée au trait. densite(x) et vent changent d'un endroit à l'autre.
class Averse {
  constructor(cv, o) { Object.assign(this, { n: 150, vent: .12, couleur: 'rgba(255,255,255,.5)', densite: () => 1 }, o); this.cv = cv; this.c = cv.getContext('2d'); this.g = Array.from({ length: this.n }, () => [Math.random(), Math.random(), .5 + Math.random(), Math.random()]); this.taille(); this.vu = false; new IntersectionObserver((E) => { this.vu = E[0].isIntersecting; }).observe(cv); }
  taille() { this.w = this.cv.width = this.cv.clientWidth; this.h = this.cv.height = this.cv.clientHeight; }
  image(now) { if (!this.vu) { this.av = 0; return; } const d = Math.min(.05, this.av ? (now - this.av) / 1000 : .016), { c, w, h } = this; this.av = now; c.clearRect(0, 0, w, h); c.strokeStyle = this.couleur; for (const p of [1, 2]) { c.lineWidth = p === 1 ? 1 : 1.6; c.beginPath(); for (const g of this.g) { if ((g[2] > 1) !== (p === 2)) continue; g[1] += d * (.9 + g[2] * .9); const v = typeof this.vent === 'function' ? this.vent(g[0]) : this.vent; if (g[1] > 1.1) { g[1] = -.12; g[0] = Math.random(); g[3] = Math.random(); } if (g[3] > this.densite(g[0])) continue; const x = g[0] * w + (g[1] - .5) * v * h * .35, y = g[1] * h, l = 14 + 26 * g[2]; c.moveTo(x, y); c.lineTo(x + v * l, y + l); } c.stroke(); } }
}
