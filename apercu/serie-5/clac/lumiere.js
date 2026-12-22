// La lumière de Clac. Une photo est rejouée en lumière réelle : chaque source a sa montée en température, sa couleur, sa portée.
// Trois programmes : la chambre (lampe, bougie, voyant, texte peint au mur), les globes (cinq ampoules), la maison (fenêtres).
(() => {
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`;
  const TETE = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D uP, uD, uX; uniform vec2 uR, uS; uniform vec3 uC; uniform float uT;
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
  vec3 film(vec3 c){ c = max(c, 0.); c = c / (1. + c * .16); return pow(c, vec3(1. / 2.2)); }
  float al(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
  // filament : orange sombre quand il chauffe à peine, blanc chaud à plein régime
  vec3 fil(float t){ return t * t * t * mix(vec3(1.5, .42, .08), vec3(1.), smoothstep(.25, 1., t)); }
  vec2 ph(vec2 s){ return (s - .5) * uR / uC.z / uS + uC.xy; }`;
  const CHAMBRE = TETE + `
  uniform float uL, uB, uV, uK; uniform vec3 uEncre;
  const vec2 LA = vec2(.592, .262), ME = vec2(.3235, .4435);
  void main(){
    vec2 q = ph(v), e = clamp(q, .001, .999); float as = uS.x / uS.y; vec2 k = vec2(as, 1.);
    float haut = max(0., -q.y), hors = exp(-haut * 6.5) * exp(-max(0., -q.x) * 7.) * exp(-max(0., q.x - 1.) * 9.);
    vec3 P = lin(texture(uP, e).rgb); if (haut > 0.) { P = vec3(0.); for (int i = 0; i < 9; i++) P += lin(texture(uP, vec2(clamp(q.x + float(i - 4) * (.006 + haut * .02), .001, .999), .006 + float(i) * .003)).rgb) / 9.; } P *= hors; vec3 D = lin(texture(uD, vec2(e.x, haut > 0. ? min(.999, mod(haut, .14) < .07 ? .002 + mod(haut, .07) : .072 - mod(haut, .07)) : e.y)).rgb);
    float t = texture(uX, v).a * uV; float grain = dot(D, vec3(.36, .36, .28)) / .375;
    // la bougie
    float fr = .86 + .14 * sin(uT * 7.3) * sin(uT * 3.1 + 1.) + .05 * sin(uT * 17.); vec2 m = ME + vec2(sin(uT * 2.3) * .0012, -.018);
    float db = length((q - m) * k); vec3 B = vec3(1., .5, .17) * uB * fr * (.030 / (db * db + .014) + .34 * exp(-db * 1.7));
    // la lampe, vue par le texte peint
    float dl = length((q - LA) * k * vec2(1., 1.15)); vec3 LL = fil(uL) * (.15 / (dl * dl + .17) + .17);
    vec3 amb = vec3(.30, .40, .62) * .0105;
    vec3 c = P * fil(uL) * 1.06 + D * (amb + B * .62 + fil(uL) * .012);
    c = mix(c, uEncre * (.55 + .45 * grain) * (LL + B * 1.05 + amb * 2.2), t);
    // la flamme
    vec2 f = (q - ME) * k / .052; f.y = -f.y; if (uB > .01 && f.y > -.2 && f.y < 1.4 && abs(f.x) < .6) { float y = clamp(f.y / uB / fr, 0., 1.); float sw = sin(uT * 3.7 + f.y * 2.4) * .05 * y + sin(uT * 9.) * .02 * y; float w = .30 * pow(y, .5) * pow(1. - y, .72); float i = smoothstep(w, w * .35, abs(f.x - sw)) * step(0., f.y); vec3 fl = mix(vec3(.25, .45, 1.5), mix(vec3(3.2, 2.3, 1.1), vec3(3.4, 1.35, .3), smoothstep(.5, 1., y)), smoothstep(.02, .22, y)); c = mix(c, fl, i * smoothstep(0., .1, f.y) * uB); }
    c += vec3(1., .5, .16) * uB * fr * .010 / (db * db * 60. + .06);
    // voyants : ceux de l'interrupteur et du thermostat, tant qu'il y a du courant
    float dv = length((q - vec2(.8885, .5815)) * k); c += vec3(1., .33, .05) * uK * (1. - uL) * (smoothstep(.0042, .002, dv) * 1.6 + .000035 / (dv * dv + .0005) * (.8 + .2 * sin(uT * 2.)));
    float d1 = length((q - vec2(.8687, .1875)) * k), d2 = length((q - vec2(.8953, .2543)) * k); c += vec3(1., .08, .05) * uK * (.0000022 / (d1 * d1 + .0000035) + .0000022 / (d2 * d2 + .0000035)) * .8;
    c += (al(gl_FragCoord.xy + fract(uT) * 91.) - .5) * (.0006 + .010 * c); o = vec4(film(c), 1.);
  }`;
  const GLOBES = TETE + `
  uniform float uI[5];
  void main(){
    vec2 q = ph(v); vec3 P = lin(texture(uP, clamp(q, .001, .999)).rgb); vec2 k = vec2(uS.x / uS.y, 1.);
    vec3 G[5] = vec3[5](vec3(.142, .487, .275), vec3(.421, .583, .225), vec3(.603, .683, .182), vec3(.737, .745, .155), vec3(.846, .790, .12));
    float g = dot(P, vec3(.3, .6, .1)); vec3 c = mix(vec3(g), P, .5) * vec3(.35, .46, .66) * .11 * (1. - .6 * smoothstep(.5, 1., g)); vec3 S = vec3(0.); float pris = 0.;
    for (int i = 0; i < 5; i++) { float d = length((q - G[i].xy) * k), r = G[i].z * 1.02; float m = smoothstep(r * 1.05, r * .985, d) * (1. - pris); pris = max(pris, smoothstep(r * 1.05, r * .985, d)); vec3 f = fil(uI[i]); S += P * f * m * 1.15 + P * f * .30 * exp(-max(0., d - r) * 5.) * (1. - m) + vec3(1., .72, .42) * f * .012 / (d * d * 6. + .12); }
    c += S; c *= exp(-max(0., q.y - 1.) * 9.) * exp(-max(0., -q.y) * 5.); c += (al(gl_FragCoord.xy) - .5) * .003; o = vec4(film(c), 1.);
  }`;
  const MAISON = TETE + `
  uniform float uL;
  void main(){ vec2 q = ph(v); vec3 P = lin(texture(uP, clamp(q, .001, .999)).rgb) * exp(-max(0., -q.x) * 7.) * exp(-max(0., q.x - 1.) * 7.); vec3 c = P * fil(uL) * 1.25 + vec3(dot(P, vec3(.33))) * vec3(.2, .3, .5) * .05 + vec3(.0016, .0026, .0052); c += (al(gl_FragCoord.xy) - .5) * .002; o = vec4(film(c), 1.); }`;
  class Lumiere {
    constructor(cv, prog, noms) {
      this.cv = cv; const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) throw new Error('webgl2');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pr = this.pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, { chambre: CHAMBRE, globes: GLOBES, maison: MAISON }[prog])); gl.linkProgram(pr); gl.useProgram(pr);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; this.t = {}; noms.forEach((k, i) => { const t = gl.createTexture(); this.t[k] = [t, i]; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, c]) => gl.texParameteri(gl.TEXTURE_2D, a, c)); gl.uniform1i(this.l(k), i); });
      this.taille();
    }
    l(k) { return k in this.u ? this.u[k] : (this.u[k] = this.gl.getUniformLocation(this.pr, k)); }
    taille() { const d = Math.min(devicePixelRatio || 1, 1.75); this.w = this.cv.clientWidth; this.h = this.cv.clientHeight; this.d = d; this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d); this.gl.viewport(0, 0, this.cv.width, this.cv.height); }
    image(k, im) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + this.t[k][1]); gl.bindTexture(gl.TEXTURE_2D, this.t[k][0]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (k === 'uP') this.s = [im.naturalWidth, im.naturalHeight]; }
    // cadre : centre visé dans la photo (0 à 1) et échelle (pixels d'écran par pixel de photo) ; par défaut, la photo couvre l'écran
    couvre(x = .5, y = .5, z = 1) { const e = Math.max(this.w / this.s[0], this.h / this.s[1]) * z, mx = this.w / e / this.s[0] / 2, my = this.h / e / this.s[1] / 2; this.c = [Math.min(1 - mx, Math.max(mx, x)), Math.min(1 - my, Math.max(my, y)), e]; }
    versEcran(x, y) { return [(x - this.c[0]) * this.s[0] * this.c[2] + this.w / 2, (y - this.c[1]) * this.s[1] * this.c[2] + this.h / 2]; }
    rend(v = {}) { const gl = this.gl; gl.uniform2f(this.l('uR'), this.w, this.h); gl.uniform2f(this.l('uS'), ...this.s); gl.uniform3f(this.l('uC'), ...this.c); gl.uniform1f(this.l('uT'), (performance.now() / 1000) % 1000); for (const k in v) { const x = v[k]; if (Array.isArray(x)) (x.length === 3 ? gl.uniform3f(this.l(k), ...x) : gl.uniform1fv(this.l(k + '[0]'), x)); else gl.uniform1f(this.l(k), x); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }
  window.Lumiere = Lumiere;
})();
