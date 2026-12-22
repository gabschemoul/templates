// Le mur : des carreaux de 10 x 10 cm, un par un. Chacun a son émail, son petit défaut d'aplomb, son reflet de fenêtre. On peut les faire tomber, les reposer, faire les joints.
(() => {
  const BRUIT = `float h1(float n){ return fract(sin(n) * 43758.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float br(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 p){ return br(p) * .5 + br(p * 2.1 + 7.) * .27 + br(p * 4.3 + 3.) * .15 + br(p * 8.7) * .08; }
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); } vec3 film(vec3 c){ c = max(c, 0.); c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }`;
  const VT = `#version 300 es
  precision highp float; in vec3 aP; in vec3 aN; in vec2 aC; in vec4 aS; uniform vec2 uG; uniform float uD, uTombe, uPose; uniform int uJeu; uniform float uOmbre;
  out vec3 vP, vN, vL; out vec2 vC; out vec4 vS; out vec2 vU; out float vZ;
  mat3 rot(vec3 a, float t){ float c = cos(t), s = sin(t), k = 1. - c; return mat3(c + a.x * a.x * k, a.y * a.x * k + a.z * s, a.z * a.x * k - a.y * s, a.x * a.y * k - a.z * s, c + a.y * a.y * k, a.z * a.y * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, c + a.z * a.z * k); }
  void main(){
    vec2 c = aC + .5 - uG * .5; vec3 l = aP * vec3(.482, .482, .055); vec3 d = vec3(0.); mat3 R = mat3(1.); float e = 1.;
    if (uJeu == 0) { float t0 = aS.x * .42 + (1. - aC.y / uG.y) * .30 + aS.y * aS.y * .1; float t = max(0., uTombe * 1.25 - t0) * 3.2; if (t > 0.) { d.y = -5.2 * t * t; d.x = (aS.z - .5) * 1.6 * t; d.z = min(t * 3., 1.) * (.35 + aS.w * 1.5) + t * aS.w * 1.2; R = rot(normalize(vec3(-1., (aS.z - .5) * .8, (aS.y - .5) * 1.1)), t * (1.6 + aS.y * 3.4)); } }
    else { float N = uG.x * uG.y, i = (aC.y * uG.x + (mod(aC.y, 2.) < 1. ? aC.x : uG.x - 1. - aC.x)) / N; float t = clamp((uPose * 1.07 - i) * N / (uG.x * 1.15), 0., 1.); e = step(.0001, t); float k = 1. - pow(1. - t, 3.); d.z = (1. - k) * 2.6 - .03 * sin(k * 3.14) ; d.y = (1. - k) * -.9; d.x = (1. - k) * (aS.x - .5) * .9; R = rot(normalize(vec3(1., aS.x - .5, .2)), (1. - k) * (.75 + aS.y * .5)); }
    vec3 p = R * l + vec3(c, 0.) + d; if (uOmbre > .5) { vec3 q = R * l; p = vec3(c + d.xy + q.xy * (1.25 + d.z * .30) + vec2(.16, -.22) * d.z, .004); vZ = d.z; }
    p *= vec3(1.); vP = p; vN = R * aN; vL = l; vC = aC; vS = aS; vU = aP.xy; vZ = d.z; float w = uD - p.z; vec2 s = p.xy / (uG * .5) * uD; s *= uG / uGv; gl_Position = vec4(s * e, (p.z * -.05) * w, w); if (e < .5) gl_Position = vec4(9., 9., 9., 1.);
  }`.replace('uniform vec2 uG;', 'uniform vec2 uG, uGv;');
  const LUM = `uniform vec3 uF; uniform float uD, uT;
  // la pièce vue dans l'émail : une fenêtre à six carreaux, le ciel derrière, le sol et les murs autour
  vec3 piece(vec3 p, vec3 r, float fl){ float z = max(r.z, .04); vec2 q = p.xy + r.xy / z * 7. - uF.xy; vec2 a = abs(q) - vec2(2.1, 2.9); float f = 1. - smoothstep(-fl, fl * 1.4, max(a.x, a.y)); vec2 m = vec2(abs(q.x), abs(abs(q.y) - .97)); f *= smoothstep(.03, .10 + fl, m.x) * smoothstep(.03, .10 + fl, m.y);
    vec3 ciel = mix(vec3(1., .96, .88), vec3(.80, .92, 1.08), clamp(q.y * .16 + .5, 0., 1.)) * 9.5; vec3 mur = mix(vec3(.20, .15, .11), vec3(.42, .43, .45), smoothstep(-.7, .8, r.y)) * (.75 + .5 * exp(-dot(q, q) * .012)); return mix(mur, ciel, f); }`;
  const FT = `#version 300 es
  precision highp float; precision highp int; in vec3 vP, vN, vL; in vec2 vC; in vec4 vS; in vec2 vU; in float vZ; out vec4 o; uniform sampler2D uM; uniform vec2 uG, uGv; uniform float uVoile, uLaser; ${BRUIT} ${LUM}
  void main(){
    vec3 n0 = normalize(vN); float id = vS.x * 91. + vC.x * 7.3 + vC.y * 3.1; vec3 em = lin(texelFetch(uM, ivec2(vC + .5), 0).rgb); vec3 terre = vec3(.42, .20, .11) * (.75 + .5 * fb(vU * 5. + id));
    vec3 V = normalize(vec3(0., 0., uD) - vP), c; float a = 1.;
    float dist = length(vec3(uF.xy * .55, 5.) - vP); float jour = 30. / (dist * dist + 8.);
    if (abs(vL.z) > .054 && vL.z > 0.) {
      // bord irrégulier, taillé au marteau
      vec2 u = vU; float bx = .992 - .035 * fb(vec2(u.y * 2.2 + id, id)) - .02 * br(vec2(u.y * 9. + id, 3.)), by = .992 - .035 * fb(vec2(u.x * 2.2 - id, id * 2.)) - .02 * br(vec2(u.x * 9. - id, 5.)); vec2 bd = vec2(bx, by) - abs(u); float b = min(bd.x, bd.y); a = clamp(b / fwidth(b) + .5, 0., 1.);
      vec2 w = mat2(.94, .34, -.34, .94) * u * 1.35 + id; float e = .015; float z0 = fb(w), zx = fb(w + vec2(e, 0.)), zy = fb(w + vec2(0., e)); vec2 pente = vec2(z0 - zx, z0 - zy) / e * .055;
      vec2 fin = mat2(.8, .6, -.6, .8) * u * 4.2 + id; float f0 = fb(fin); vec2 gf = vec2(f0 - fb(fin + vec2(.09, 0.)), f0 - fb(fin + vec2(0., .09))) / .09; pente += mat2(.8, -.6, .6, .8) * gf * .042; pente += sign(u) * vec2(smoothstep(.10, 0., bd.x), smoothstep(.10, 0., bd.y)) * .55; pente += (vS.yz - .5) * .15;
      vec3 t = normalize(cross(vec3(0., 1., 0.), n0) + 1e-4), bt = cross(n0, t); vec3 n = normalize(n0 + t * pente.x + bt * pente.y);
      float ton = .74 + .52 * vS.w; float nu = fb(u * 1.1 + id * 1.7); vec3 ec = em * ton * (.66 + .72 * nu); ec = mix(ec, em * .55, smoothstep(.55, .8, fb(u * 3. - id)) * .5); ec = mix(ec, terre * 1.5, smoothstep(.055, .0, b) * .72); float cr = smoothstep(.80, .83, br(u * 7. + id * 3.)) * smoothstep(.16, .05, b); ec = mix(ec, terre, cr); ec *= 1. - .45 * smoothstep(.79, .86, br(u * 15. + id * 5.)) * step(.62, vS.x);
      float nl = max(0., dot(n, normalize(vec3(uF.xy * .55, 5.) - vP))); vec3 r = reflect(-V, n); float F = .055 + .945 * pow(1. - max(dot(n, V), 0.), 5.); float brill = 1. - .9 * cr;
      float sale = uVoile * smoothstep(.25, .75, fb(vec2(vP.x * .9 + vP.y * .35, vP.y * 2.6 - vP.x * .5) + 4.) + .25);
      c = ec * (vec3(.30, .32, .36) + vec3(1.05, .98, .90) * nl * jour) + piece(vP, r, .10 + .25 * vS.y + sale * 2.) * F * brill * (1. - .75 * sale); c = mix(c, vec3(.62, .60, .56) * (.35 + nl * jour * .7), sale * .62);
    } else c = terre * (.30 + .9 * max(0., dot(n0, normalize(vec3(.5, .8, .6)))) * jour);
    c += vec3(1., .05, .03) * uLaser * (exp(-pow((vP.y + uGv.y * .5 - 1.0) * 26., 2.)) + exp(-pow((vP.x - .5 * mod(uG.x, 2.)) * 26., 2.))) * 1.6;
    if (a < .02) discard; o = vec4(film(c), a);
  }`;
  const VM = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, .9995, 1.); }`;
  const FM = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform vec2 uG, uGv; uniform vec3 uJ; uniform float uPose, uJoint, uLaser, uNu; ${BRUIT} ${LUM}
  // le mur nu : vieux plâtre, empreintes des anciens carreaux, colle fraîche peignée, puis le joint
  void main(){
    vec2 P = v * uGv * .5, g = P + uG * .5; vec3 p = vec3(P, 0.); vec2 f = fract(g), c = floor(g); float jo = 1. - smoothstep(.0, .035, min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)));
    float e = .02; float a0 = fb(P * 1.3), n1 = fb(P * 5.), id = h2(c);
    #define H(q) (fb((q) * 6.) * .5 + fb((q) * 1.7) * .9)
    vec2 pe = vec2(H(P) - H(P + vec2(e, 0.)), H(P) - H(P + vec2(0., e))) / e * .16;
    vec3 al = mix(vec3(.50, .43, .35), vec3(.64, .58, .49), a0); al = mix(al, vec3(.36, .22, .16), smoothstep(.60, .72, fb(P * .55 + 9.)) * .8); al *= .82 + .3 * n1;
    float reste = smoothstep(.42, .5, id) * smoothstep(.5, .56, fb(g * 1.9 + id * 9.)) * step(.06, min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)));   // vieille colle restée au mur
    float an = id * 6.28 * .12 + .3, st = sin((f.x * cos(an) + f.y * sin(an)) * 42.); al = mix(al, vec3(.56, .55, .52), reste); pe += reste * vec2(cos(an), sin(an)) * cos((f.x * cos(an) + f.y * sin(an)) * 42.) * .5; al = mix(al, al * .72, jo * (1. - reste) * .7);
    // colle fraîche, un rang d'avance
    float li = uPose * 1.07 * uG.y + .9; float fr = smoothstep(.0, .12, li + (fb(vec2(P.x * 1.4, 2.)) - .5) * .7 - g.y) * step(.0005, uPose); vec2 ce = vec2(P.x, P.y + 7.); float arc = sin(P.x * 1.15) * .16; float s = (P.y + arc) * 30.; al = mix(al, vec3(.47, .47, .46) * (.86 + .14 * sin(s)), fr); pe = mix(pe, vec2(arc * 2., 1.) * cos(s) * .75 + pe * .4, fr);
    vec3 n = normalize(vec3(pe, 1.)); vec3 L = vec3(uF.xy * .55, 5.) - p; float d2 = dot(L, L); float nl = max(0., dot(n, normalize(L + vec3(-2., 2.5, -2.4)))); float jour = 30. / (d2 + 8.);
    vec3 col = al * (vec3(.20, .21, .24) + vec3(1.12, 1., .86) * nl * jour);
    float pr = clamp((uPose * 1.07 - (c.y * uG.x + (mod(c.y, 2.) < 1. ? c.x : uG.x - 1. - c.x)) / (uG.x * uG.y)) * uG.x * uG.y / (uG.x * 1.15), 0., 1.);
    float plein = max(uNu, smoothstep(.9, 1., pr)); float jf = uNu > .5 ? 1. : smoothstep(0., .06, uJoint * 1.12 - .06 - (P.x / uGv.x + .5) * .8 - (.5 - P.y / uGv.y) * .2 - (fb(P * .8) - .5) * .10);
    vec3 creux = col * .30, plat = lin(uJ) * (.84 + .3 * n1) * (vec3(.30, .32, .36) + vec3(1.05, .98, .9) * jour); col = mix(col, mix(creux, plat, jf), plein);
    col += vec3(1., .05, .03) * uLaser * (exp(-pow((P.y + uGv.y * .5 - 1.0 + pe.y * .03) * 26., 2.)) + exp(-pow((P.x - .5 * mod(uG.x, 2.) + pe.x * .03) * 26., 2.))) * (1.1 + .5 * n1);
    o = vec4(film(col), 1.);
  }`;
  const FO = `#version 300 es
  precision highp float; in vec3 vP, vN, vL; in vec2 vC, vU; in vec4 vS; in float vZ; out vec4 o; void main(){ vec2 a = abs(vU); float f = .06 + min(vZ, 2.) * .30; float m = (1. - smoothstep(1. - f, 1., a.x)) * (1. - smoothstep(1. - f, 1., a.y)); o = vec4(.03, .02, .02, m * smoothstep(.02, .25, vZ) * .62 / (1. + vZ * .7)); }`;
  class Mur {
    constructor(cv, o = {}) {
      this.cv = cv; this.o = o; const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) throw new Error('webgl2');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pg = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); ['aP', 'aN', 'aC', 'aS'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
      this.pt = pg(VT, FT); this.po = pg(VT, FO); this.pm = pg(VM, FM);
      const fa = []; const face = (n, a, b) => { const v = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; v.forEach(([x, y]) => fa.push(...[0, 1, 2].map((i) => n[i] + a[i] * x + b[i] * y), ...n)); }; face([0, 0, 1], [1, 0, 0], [0, 1, 0]); face([1, 0, 0], [0, 1, 0], [0, 0, 1]); face([-1, 0, 0], [0, 0, 1], [0, 1, 0]); face([0, 1, 0], [0, 0, 1], [1, 0, 0]); face([0, -1, 0], [1, 0, 0], [0, 0, 1]); face([0, 0, -1], [0, 1, 0], [1, 0, 0]);
      this.vg = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vg); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(fa), gl.STATIC_DRAW); this.nv = fa.length / 6; this.vi = gl.createBuffer(); this.vq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      this.tm = [gl.createTexture(), gl.createTexture()]; this.f = [0, 1]; this.s = { tombe: 0, pose: 0, joint: 0, voile: 0, laser: 0 }; this.taille();
    }
    // module en pixels : le nombre de colonnes est choisi pour que le motif tienne, jamais de carreau coupé sur les côtés
    taille() {
      const gl = this.gl, w = this.w = this.cv.clientWidth, h = this.h = this.cv.clientHeight, d = Math.min(devicePixelRatio || 1, this.o.dpr || 1.6); this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); gl.viewport(0, 0, this.cv.width, this.cv.height);
      this.nx = this.o.colonnes(w, h); this.m = w / this.nx; this.vy = h / this.m; this.ny = Math.ceil(this.vy) + (this.o.bas ? 0 : 0); const D = []; let g = 7; const al = () => (g = (g * 16807) % 2147483647) / 2147483647; for (let y = 0; y < this.ny; y++) for (let x = 0; x < this.nx; x++) D.push(x, y, al(), al(), al(), al());
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vi); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW); this.motifs.forEach((_, i) => this.motif(i));
    }
    get motifs() { return this.o.motifs; }
    motif(i) { const gl = this.gl, d = new Uint8Array(this.nx * this.ny * 4); for (let y = 0; y < this.ny; y++) for (let x = 0; x < this.nx; x++) { const c = this.o.motifs[i](x, y, this.nx, this.ny), k = (y * this.nx + x) * 4; d[k] = parseInt(c.slice(1, 3), 16); d[k + 1] = parseInt(c.slice(3, 5), 16); d[k + 2] = parseInt(c.slice(5, 7), 16); d[k + 3] = 255; } gl.bindTexture(gl.TEXTURE_2D, this.tm[i]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.nx, this.ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
    commun(P) { const gl = this.gl, s = this.s; gl.useProgram(P.p); gl.uniform2f(P.u('uG'), this.nx, this.ny); gl.uniform2f(P.u('uGv'), this.nx, this.vy); gl.uniform1f(P.u('uD'), 15); gl.uniform3f(P.u('uF'), this.f[0], this.f[1], 1); gl.uniform1f(P.u('uTombe'), s.tombe); gl.uniform1f(P.u('uPose'), s.pose); gl.uniform1f(P.u('uJoint'), s.joint); gl.uniform1f(P.u('uVoile'), s.voile); gl.uniform1f(P.u('uLaser'), s.laser); }
    carreaux(P, jeu, omb) { const gl = this.gl; this.commun(P); gl.uniform1i(P.u('uJeu'), jeu); gl.uniform1f(P.u('uOmbre'), omb); gl.bindTexture(gl.TEXTURE_2D, this.tm[jeu]); gl.bindBuffer(gl.ARRAY_BUFFER, this.vg); [0, 1].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); gl.vertexAttribDivisor(i, 0); }); gl.bindBuffer(gl.ARRAY_BUFFER, this.vi); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(2, 1); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 24, 8); gl.vertexAttribDivisor(3, 1); gl.drawArraysInstanced(gl.TRIANGLES, 0, omb ? 6 : this.nv, this.nx * this.ny); }
    rend() {
      const gl = this.gl, s = this.s, a = s.tombe < 1, b = s.pose > 0; gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.colorMask(true, true, true, false); gl.depthMask(false); this.commun(this.pm); gl.uniform1f(this.pm.u('uNu'), s.tombe <= 0 ? 1 : 0); gl.uniform3f(this.pm.u('uJ'), ...(s.tombe <= 0 ? this.o.joint || [.80, .78, .72] : this.o.joint2 || [.93, .90, .83])); gl.bindBuffer(gl.ARRAY_BUFFER, this.vq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 0); [1, 2, 3].forEach((i) => gl.disableVertexAttribArray(i)); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if ((a && s.tombe > 0) || (b && s.pose < 1)) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); if (a) this.carreaux(this.po, 0, 1); if (b && s.pose < 1) this.carreaux(this.po, 1, 1); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); }
      gl.depthMask(true); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.CULL_FACE); if (b) this.carreaux(this.pt, 1, 0); if (a) this.carreaux(this.pt, 0, 0); gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    }
  }
  // chiffres posés en carreaux : 3 de large, 5 ou 7 de haut
  const C5 = { 0: '757'.length && ['111', '101', '101', '101', '111'], 1: ['110', '010', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'], x: ['000', '101', '010', '101', '000'] };
  const haut = (g) => [g[0], g[1], g[1], g[2], g[3], g[3], g[4]];
  // chaque ligne prend la hauteur de ses signes ; un « x » seul sur sa ligne n'en fait que trois
  Mur.lettres = (lignes, sept) => {
    const X3 = ['101', '010', '101'], G = lignes.map((l) => (l === 'x' ? [X3] : [...l].map((c) => (c === ' ' ? null : sept ? (c === 'x' ? ['000', '000', '101', '010', '101', '000', '000'] : haut(C5[c])) : C5[c]))));
    const W = Math.max(...G.map((l) => l.reduce((a, g) => a + (g ? 4 : 2), -1))), h = G.map((l) => l.find((g) => g).length), H = h.reduce((a, x) => a + x + 1, -1);
    return { W, H, dans: (x, y) => { let r = H - 1 - y; if (r < 0 || y < 0) return false; let i = 0; while (i < G.length && r > h[i]) { r -= h[i] + 1; i++; } if (i >= G.length || r >= h[i]) return false; let cx = 0; for (const g of G[i]) { if (!g) { cx += 2; continue; } if (x >= cx && x < cx + 3) return g[r][x - cx] === '1'; cx += 4; } return false; } };
  };
  window.Mur = Mur;
})();
