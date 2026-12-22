// La vitre : gouttes qui grossissent, se rejoignent et coulent, buée qu'on essuie du doigt, réfraction de la scène (photo et titre) dans l'eau.
// Tout est calculé ici, sans bibliothèque. Expose window.Vitre.
(() => {
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  uniform sampler2D uA, uB, uTexte, uEau, uBuee; uniform vec2 uR, uTA, uTB, uPan; uniform float uMix, uTexteA, uTexteY, uZoom, uT, uDpr, uBu, uBlanc, uPhare, uGrave; uniform vec2 uLampe;
  vec2 couvre(vec2 uv, vec2 t){ float a = uR.x / uR.y, b = t.x / t.y; vec2 s = a > b ? vec2(1., b / a) : vec2(a / b, 1.); return (uv - .5) * s / uZoom + .5 + uPan; }
  vec3 photo(vec2 uv, float l){ vec3 a = textureLod(uA, couvre(uv, uTA), l).rgb; if (uMix > 0.) { vec2 q = couvre(uv, uTB); vec3 b = textureLod(uB, q, l).rgb * .82; vec2 d = (q - uLampe) * uTB / uTB.y; float r = length(d);
      b += uPhare * (vec3(1., .94, .8) * .0022 / (r * r + .0016) + vec3(.55, .68, .9) * exp(-r * 4.) * .3 + vec3(1., .95, .85) * exp(-abs(d.y) * 55.) * exp(-abs(d.x) * 1.6) * .5); a = mix(a, min(b, 1.4), uMix); } return a; }
  float texte(vec2 uv, float l){ return textureLod(uTexte, uv + vec2(0., uTexteY), l).a * uTexteA; }
  vec3 scene(vec2 uv, float f){
    vec3 c; float t;
    if (f < .02) { c = photo(uv, 0.); t = texte(uv, 0.); }
    else { float r = f * 26. * uDpr; c = vec3(0.); t = 0.; vec2 px = 1. / uR;
      for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, d = sqrt((float(i) + .5) / 12.) * r; vec2 q = uv + vec2(cos(a), sin(a)) * d * px; c += photo(q, 4.4 * f); t += texte(q, 3. * f); }
      c /= 12.; t /= 12.; }
    return mix(c, vec3(.955, .97, .94), t);
  }
  void main(){
    vec2 uv = vec2(v.x, 1. - v.y);
    vec4 e = texture(uEau, uv); float g = clamp(e.a * 11. - 4.6, 0., 1.);
    float b = smoothstep(.02, .85, texture(uBuee, uv).a) * uBu * (1. - uGrave * smoothstep(.25, .75, textureLod(uTexte, uv, 1.2).a));
    vec3 fond = scene(uv, b);
    float l = dot(fond, vec3(.3, .6, .1));
    fond = mix(fond, vec3(.80, .85, .80) * (.42 + .72 * l), b * .42);
    fond = mix(fond, vec3(.60, .69, .76) * (.62 + .5 * l), b * uBlanc);
    // ombre portée sous la goutte
    float om = clamp(texture(uEau, uv - vec2(0., 5. * uDpr / uR.y)).a * 11. - 4.6, 0., 1.);
    fond *= 1. - .22 * om * (1. - g);
    if (g > 0.) {
      vec2 n = e.rg * 2. - 1.; float d = length(n);
      vec2 r = uv - n * vec2(uR.y / uR.x, 1.) * (.16 + .3 * e.b) * (.55 + .45 * d);
      vec3 c = scene(clamp(r, .002, .998), 0.);
      c *= 1.06 - .5 * pow(d, 5.);                       // bord sombre
      float s = smoothstep(.34, 0., length(n - vec2(-.34, -.5))); c += s * .42;   // éclat du ciel
      c += smoothstep(.5, 1., n.y) * .10 * (1. - d * .5);
      fond = mix(fond, c, g);
    }
    float gr = fract(sin(dot(gl_FragCoord.xy + uT, vec2(12.9898, 78.233))) * 43758.5453); fond += (gr - .5) * .035;
    vec2 w = v - .5; fond *= 1. - dot(w, w) * .55;
    o = vec4(fond, 1.);
  }`;
  const R = (a, b) => a + Math.random() * (b - a);

  class Vitre {
    constructor(cv, o) {
      this.cv = cv; this.o = o; this.force = o.force ?? .6; this.gouttes = []; this.mix = 0; this.texteY = 0; this.texteA = 1; this.zoom = 1; this.voile = o.voile ?? .62; this.pan = [0, 0]; this.actif = true; this.doigt = null; this.n = 0;
      const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pr = this.pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      this.u = new Proxy({}, { get: (c, k) => (k in c ? c[k] : (c[k] = gl.getUniformLocation(pr, k))) });
      this.tx = {}; ['uA', 'uB', 'uTexte', 'uEau', 'uBuee'].forEach((k, i) => { const t = gl.createTexture(); this.tx[k] = [t, i]; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); const mip = i < 3; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, k === 'uB' ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1i(this.u[k], i); });
      this.dim = { uA: [1, 1], uB: [1, 1] };
      const c = () => { const x = document.createElement('canvas'); return [x, x.getContext('2d')]; };
      [this.eau, this.ce] = c(); [this.fine, this.cf] = c(); [this.buee, this.cb] = c(); [this.txt, this.ct] = c();
      this.lutin = this.fabrique(); this.taille();
    }
    // une goutte type : rouge et vert portent la pente de l'eau, bleu l'épaisseur, alpha le contour
    fabrique() {
      const N = 128, l = [];
      for (const ep of [.15, .4, .7, 1]) {
        const x = document.createElement('canvas'); x.width = x.height = N; const c = x.getContext('2d'), d = c.createImageData(N, N);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = (i + .5) / N * 2 - 1, b = (j + .5) / N * 2 - 1, r = Math.hypot(a, b), k = (j * N + i) * 4, z = Math.min(1, r / .74); d.data[k] = 127.5 + 127.5 * Math.max(-1, Math.min(1, a / .74 * (.55 + .45 * z))); d.data[k + 1] = 127.5 + 127.5 * Math.max(-1, Math.min(1, b / .74 * (.55 + .45 * z))); d.data[k + 2] = 255 * ep; d.data[k + 3] = 255 * Math.pow(Math.max(0, 1 - r), .9) * Math.min(1, 1.9); }
        c.putImageData(d, 0, 0); l.push(x);
      }
      return l;
    }
    taille() {
      const w = this.cv.clientWidth, h = this.cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, this.o.dpr || 1.5); if (!w || !h) return;
      this.w = w; this.h = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.gl.viewport(0, 0, this.cv.width, this.cv.height);
      this.e = Math.min(dpr, 1.25); [this.eau, this.fine].forEach((x) => { x.width = Math.round(w * this.e); x.height = Math.round(h * this.e); });
      this.bw = 3; this.buee.width = Math.ceil(w / this.bw); this.buee.height = Math.ceil(h / this.bw); this.cb.fillStyle = `rgba(255,255,255,${this.o.buee ?? .55})`; this.cb.fillRect(0, 0, 9999, 9999);
      this.k = Math.max(.62, Math.min(1.15, w / 1250)); this.gouttes = []; for (let i = 0; i < 1100 * (w * h) / 1.3e6; i++) this.gouttelette(); for (let i = 0; i < 46 * this.force * (w / 1440 + .3); i++) this.nait(R(0, h));
    }
    charge(k, img) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + this.tx[k][1]); gl.bindTexture(gl.TEXTURE_2D, this.tx[k][0]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); if (this.tx[k][1] < 3) gl.generateMipmap(gl.TEXTURE_2D); if (this.dim[k]) this.dim[k] = [img.naturalWidth || img.width, img.naturalHeight || img.height]; }
    // recopie dans la scène les lignes de texte telles que le navigateur les a posées
    ecrit(els, haut = 0) {
      const x = this.txt, c = this.ct, d = this.dpr; x.width = Math.round(this.w * d); x.height = Math.round(this.h * d); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
      els.forEach((el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = c.measureText(el.textContent); c.fillText(el.textContent, r.left, r.top - haut + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); });
      this.charge('uTexte', x);
    }
    // laisse dans la buée la trace d'un texte écrit au doigt
    grave(f) { this.gravure = f; }
    dessineGoutte(c, x, y, r, ep, sx = 0, sy = 0) { const e = this.e, l = this.lutin[Math.max(0, Math.min(3, Math.round(ep * 3)))], w = r * 2 * (1 + sx) * 1.36 * e, h = r * 2 * 1.36 * (1 + sy) * e; c.drawImage(l, x * e - w / 2, y * e - h / 2, w, h); }
    gouttelette() { const r = Math.pow(Math.random(), 3) * 3.4 + 1.1; this.dessineGoutte(this.cf, R(0, this.w), R(0, this.h), r * this.k, .1); }
    nait(y) { this.gouttes.push({ x: R(0, this.w), y: y ?? R(-40, this.h * .92), r: (4 + Math.pow(Math.random(), 2.4) * 19) * this.k, m: 0, mx: 0, sx: .1, sy: .1, tr: 0, prochain: R(20, 60) }); }
    essuie(x, y) {
      const c = this.cb, b = this.bw, p = this.doigt || { x, y }; const L = Math.hypot(x - p.x, y - p.y), n = Math.max(1, Math.ceil(L / 7)), ry = (this.o.main || 44) * this.k;
      c.globalCompositeOperation = 'destination-out';
      for (let i = 1; i <= n; i++) { const a = p.x + (x - p.x) * i / n, d = p.y + (y - p.y) * i / n, g = c.createRadialGradient(a / b, d / b, 0, a / b, d / b, ry / b); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.6, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect((a - ry) / b, (d - ry) / b, ry * 2 / b, ry * 2 / b);
        this.cf.globalCompositeOperation = 'destination-out'; this.cf.beginPath(); this.cf.arc(a * this.e, d * this.e, ry * .62 * this.e, 0, 7); this.cf.fill(); this.cf.globalCompositeOperation = 'source-over'; }
      if (L > 3 && Math.random() < .16) this.gouttes.push({ x: x + R(-ry, ry) * .5, y: y + ry * .62, r: R(4, 9) * this.k, m: 0, mx: 0, sx: 0, sy: .2, tr: 0, prochain: 30 });
      c.globalCompositeOperation = 'source-over'; this.doigt = { x, y };
    }
    avance() {
      this.n++; const { w, h, k, e, cf } = this, G = this.gouttes;
      for (let i = 0; i < 1 + this.force * 3; i++) if (Math.random() < .55) this.gouttelette();
      if (G.length < 40 + 260 * this.force * (w * h) / 1.3e6 && Math.random() < this.force * .42) this.nait();
      G.sort((a, b) => a.y - b.y);
      const lourd = 13 * k, nv = [];
      for (let i = 0; i < G.length; i++) {
        const d = G[i]; if (d.mort) continue;
        d.r += .004 * this.force * k;
        if (Math.random() < (d.r - lourd * .62) * .02) d.m += R(.6, 3.4) * k;                  // trop lourde : elle part
        if (d.m > 0) {
          d.y += d.m; d.x += d.mx; d.tr += d.m; d.sy = Math.min(1.1, d.sy + d.m * .02); d.mx = d.mx * .86 + R(-.22, .22) * Math.min(1, d.m * .4);
          if (d.tr > d.prochain) { const p = d.r * R(.16, .42); nv.push({ x: d.x + R(-1.5, 1.5), y: d.y - d.r * 1.1 - p, r: p, m: 0, mx: 0, sx: 0, sy: .5, tr: 0, prochain: 1e9 }); d.r *= .982; d.tr = 0; d.prochain = R(12, 60) * k; }
          d.m -= .055 + Math.max(0, .09 - d.r * .003); d.m = Math.min(d.m, 15 * k);
          // en coulant, elle nettoie la vitre et la buée
          cf.globalCompositeOperation = 'destination-out'; cf.beginPath(); cf.ellipse(d.x * e, (d.y - d.r * .4) * e, d.r * .96 * e, (d.r * 1.2 + d.m) * e, 0, 0, 7); cf.fill(); cf.globalCompositeOperation = 'source-over';
          const c = this.cb, b = this.bw; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .5; c.fillRect((d.x - d.r * .8) / b, (d.y - d.r - d.m) / b, d.r * 1.6 / b, (d.r * 1.4 + d.m) / b); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        } else { d.m = 0; d.sy *= .97; d.sx *= .97; }
        if (d.y - d.r > h + 20 || d.r < 1) { d.mort = 1; continue; }
        for (let j = i + 1; j < G.length && G[j].y - d.y < d.r + 26 * k; j++) { const q = G[j]; if (q.mort) continue; const dx = d.x - q.x, dy = d.y - q.y, s = (d.r + q.r) * (.62 + .01 * d.m); if (dx * dx + dy * dy < s * s) { const [gros, pet] = d.r >= q.r ? [d, q] : [q, d]; if (pet.m > 0 || gros.m > 0) { gros.r = Math.min(26 * k, Math.sqrt(gros.r ** 2 + pet.r ** 2 * .8)); gros.m = Math.max(gros.m, pet.m) + .8; gros.sx = .16; pet.mort = 1; if (pet === d) break; } } }
      }
      this.gouttes = G.filter((d) => !d.mort).concat(nv);
      if (this.n % 7 === 0) { this.cb.fillStyle = 'rgba(255,255,255,.009)'; this.cb.fillRect(0, 0, 9999, 9999); }       // la buée revient
      if (this.gravure && this.n % 3 === 0) { this.cb.globalCompositeOperation = 'destination-out'; this.gravure(this.cb, this.bw); this.cb.globalCompositeOperation = 'source-over'; }
      if (this.n % 40 === 0) { cf.globalCompositeOperation = 'destination-out'; cf.fillStyle = 'rgba(0,0,0,.02)'; cf.fillRect(0, 0, 9999, 9999); cf.fillStyle = '#000'; cf.globalCompositeOperation = 'source-over'; }
    }
    rend(t) {
      const { gl, ce, u, e } = this; ce.clearRect(0, 0, this.eau.width, this.eau.height); ce.drawImage(this.fine, 0, 0);
      this.gouttes.forEach((d) => this.dessineGoutte(ce, d.x, d.y, d.r, Math.min(1, d.r / (20 * this.k)), d.sx - Math.min(.28, d.m * .02), d.sy));
      this.charge('uEau', this.eau); this.charge('uBuee', this.buee);
      gl.uniform2f(u.uR, this.cv.width, this.cv.height); gl.uniform2f(u.uTA, ...this.dim.uA); gl.uniform2f(u.uTB, ...this.dim.uB); gl.uniform2f(u.uPan, ...this.pan); gl.uniform1f(u.uMix, this.mix); gl.uniform1f(u.uTexteA, this.texteA); gl.uniform1f(u.uTexteY, this.texteY); gl.uniform1f(u.uZoom, this.zoom); gl.uniform1f(u.uT, (t / 60) % 100); gl.uniform1f(u.uDpr, this.dpr); gl.uniform1f(u.uBu, this.voile); gl.uniform1f(u.uBlanc, this.blanc || 0); gl.uniform1f(u.uPhare, this.phare || 0); gl.uniform1f(u.uGrave, this.graves || 0); gl.uniform2f(u.uLampe, ...(this.lampe || [0, 0]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    marche() { let d = 0; const f = (t) => { requestAnimationFrame(f); if (!this.actif || !this.w || t - d < 15) return; d = t; this.avance(); this.rend(t); }; requestAnimationFrame(f); }
  }
  window.Vitre = Vitre;
})();
