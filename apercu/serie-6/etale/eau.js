// Une ligne d'eau : au-dessus la scène A, au-dessous la scène B vue à travers l'eau. La surface est simulée (ressorts), la souris et le défilement la remuent.
(function (g) {
  const N = 160, VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FS = `#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 uR;uniform float uD,uT,uN,uF,uE,uTe,uFi,uH;uniform sampler2D uS,uA1,uA2,uB1,uB2,uM;uniform vec4 rA1,rA2,rB1,rB2,cA1,cA2,cB1,cB2;uniform vec3 uCA,uCB,uEau,uFin,uMc;uniform vec4 uOn;uniform float uMk,uMs;
out vec4 o;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float su(float x){float u=clamp(x/uR.x,0.,1.)*${N - 1}.;int i=int(u);float f=u-float(i);float a=texelFetch(uS,ivec2(max(i-1,0),0),0).r,b=texelFetch(uS,ivec2(i,0),0).r,c=texelFetch(uS,ivec2(min(i+1,${N - 1}),0),0).r,d=texelFetch(uS,ivec2(min(i+2,${N - 1}),0),0).r;return uN+.5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);}
vec3 pose(sampler2D t,vec4 r,vec4 c,vec2 p,vec3 f){vec2 u=(p-r.xy)/r.zw;vec2 e=min(p-r.xy,r.xy+r.zw-p);float k=clamp(min(e.x,e.y)+.5,0.,1.);return k<=0.?f:mix(f,texture(t,u*c.zw+c.xy).rgb,k);}
vec3 sA(vec2 p){vec3 c=uCA;if(uOn.x>.5)c=pose(uA1,rA1,cA1,p,c);if(uOn.y>.5)c=pose(uA2,rA2,cA2,p,c);return c;}
vec3 sB(vec2 p){vec3 c=uCB;if(uOn.z>.5)c=pose(uB1,rB1,cB1,p,c);if(uOn.w>.5)c=pose(uB2,rB2,cB2,p,c);return c;}
float ca(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
float ma(vec2 p){vec2 u=p/uR;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture(uM,u).a*uMk;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uH-gl_FragCoord.y)/uD;float s=su(p.x),sl=(su(p.x+4.)-su(p.x-4.))/8.,d=p.y-s;vec3 c;float t=uT;
 if(d<0.){float k=smoothstep(-15.,0.,d);vec2 q=p+vec2(sl*k*26.,-k*k*22.);c=sA(q);c=mix(c,uMc,ma(q));c*=1.-.2*k*k;c+=vec3(.5,.56,.54)*pow(k,7.)*.5;}
 else{
  float pr=exp(-d/64.),mi=exp(-d/(uR.y*.42));vec2 w=vec2(no(p*.0125+vec2(t*.32,-t*.21))+.5*no(p*.034+vec2(-t*.5,t*.36))-.75,no(p*.0145+vec2(7.-t*.24,t*.3))+.5*no(p*.031+vec2(t*.42,3.))-.75);
  vec2 f=w*(5.+30.*pr+9.*mi)*uF+vec2(sl*26.*pr,0.);vec2 q=p+f;if(d<13.)q.y=s+(13.-d)*2.6+13.;c=sB(q);float m=ma(p+f*1.5);c=mix(c,mix(uMc,uEau+vec3(.42,.47,.45),.35+.4*(1.-pr)),m*(.72-.3*(1.-mi))*uMs);
  float l=dot(c,vec3(.3,.59,.11));c=mix(c,(uEau*.62+l*uEau*1.7),(.2+.34*pr)*uF);
  float cc=ca(mod(vec2(p.x+d*.12,d*1.7)*.0092,6.28318)-250.,t*.42+20.);c+=min(cc,1.4)*vec3(.62,.8,.74)*(.2*pr+.13*mi)*uF*smoothstep(3.,40.,d);
  float ry=no(vec2((p.x-d*.42)*.0085,t*.12))*no(vec2((p.x-d*.42)*.021+9.,t*.2));c+=vec3(.5,.7,.64)*ry*ry*mi*.55*uF;
  // bulles et sable en suspension
  if(uE>.01){vec2 b=vec2(p.x+sin(p.y*.05+t*3.)*2.,p.y+t*62.)/13.,i=floor(b),z=fract(b)-.5;float r=h2(i);vec2 cen=(vec2(h2(i+3.),h2(i+9.))-.5)*.6;float ra=.09+.22*h2(i+5.),di=length(z-cen);float on=step(1.-uE*.5*exp(-d/92.),r);c+=on*vec3(.8,.9,.86)*(smoothstep(.07,0.,abs(di-ra))*.42+smoothstep(ra,0.,di)*.07);}
  vec2 gp=(p+vec2(t*5.,-t*3.+w.x*20.))/34.,gi=floor(gp);float gr=h2(gi);c+=step(.9,gr)*smoothstep(.055,.0,length(fract(gp)-.5-(vec2(h2(gi+2.),h2(gi+4.))-.5)*.7))*.24*mi*uF;
  c*=1.-uTe*smoothstep(0.,uR.y,d);
  c=mix(c,vec3(.77,.85,.82)*(.55+.6*no(vec2(p.x*.02+t*.6,t*.4))),smoothstep(5.5,0.,d)*.62);
 }
 c+=vec3(.86,.93,.9)*smoothstep(1.7,0.,abs(d-.6))*(.32+.5*no(vec2(p.x*.013-t*.35,t*.3))+abs(sl)*1.6);c*=1.-.3*smoothstep(4.,0.,abs(d+3.4));
 c=mix(c,uFin,uFi*(d<0.?1.:1.));c+=(h2(gl_FragCoord.xy+fract(t))-.5)/255.;o=vec4(c,1.);
}`;
  const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), VIDE = [0, 0, 1, 1];
  class Eau {
    constructor(cv, o = {}) {
      Object.assign(this, { cv, dpr: Math.min(devicePixelRatio || 1, o.dpr || 1.5), ok: false, h: new Float32Array(N), v: new Float32Array(N), s: new Float32Array(N), T: new Map(), t: Math.random() * 40, e: 0, niv: null, lent: 0 }); const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
      const sh = (k, x) => { const q = gl.createShader(k); gl.shaderSource(q, x); gl.compileShader(q); return q; }, P = this.P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); const fs = sh(gl.FRAGMENT_SHADER, FS); gl.attachShader(P, fs); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs)); return; }
      gl.useProgram(P); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); this.U = {}; for (let i = 0, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(P, i).name; this.U[u] = gl.getUniformLocation(P, u); }
      ['uS', 'uA1', 'uA2', 'uB1', 'uB2', 'uM'].forEach((n, i) => gl.uniform1i(this.U[n], i)); this.ts = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ts); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, N, 1, 0, gl.RED, gl.FLOAT, this.s); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      this.vide = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.vide); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); this.ok = true; cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; }); this.taille();
    }
    taille() { const r = this.cv.getBoundingClientRect(); this.w = r.width; this.H = r.height; const W = Math.round(r.width * this.dpr), h = Math.round(r.height * this.dpr); if (this.ok && (this.cv.width !== W || this.cv.height !== h) && W && h) { this.cv.width = W; this.cv.height = h; } }
    texture(im) { const gl = this.gl, v = im.naturalWidth || im.width; if (!v || (im.tagName === 'IMG' && !im.complete)) return null; let q = this.T.get(im); if (q && !im.neuf) return q; if (!q) { q = gl.createTexture(); this.T.set(im, q); } im.neuf = false; gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, q); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.generateMipmap(gl.TEXTURE_2D); return q; }
    // avance la surface : niv en pixels depuis le haut
    pas(dt, niv) {
      const { h, v, s } = this; dt = Math.min(dt, .05); this.t += dt; const dn = this.niv === null ? 0 : niv - this.niv; this.niv = niv; const f = Math.min(Math.abs(dn), 60); if (f > .3) { const k = Math.min(f * .34, 7); for (let j = 0; j < 2; j++) { const c = (Math.random() * N) | 0, q = (Math.random() - .5) * k; for (let i = -9; i <= 9; i++) if (h[c + i] !== undefined) v[c + i] += q * Math.exp(-i * i / 26); } v[0] += dn * .1; v[N - 1] -= dn * .07; } this.e += ((f > 1 ? Math.min(1, f / 13) : 0) - this.e) * (f > 1 ? .09 : .025);
      const n = Math.max(1, Math.round(dt * 120)); for (let k = 0; k < n; k++) { for (let i = 0; i < N; i++) { const a = h[i ? i - 1 : 1], b = h[i < N - 1 ? i + 1 : N - 2]; v[i] += (a + b - 2 * h[i]) * .19 - h[i] * .0026; } for (let i = 0; i < N; i++) { v[i] *= .987; h[i] += v[i]; if (h[i] > 60) h[i] = 60; else if (h[i] < -60) h[i] = -60; } }
      const t = this.t, w = this.w; for (let i = 0; i < N; i++) { const x = i / (N - 1) * w; s[i] = h[i] + Math.sin(x * .0062 + t * .92) * 3.4 + Math.sin(x * .0131 - t * 1.27) * 1.9 + Math.sin(x * .031 + t * 2.05) * .75; } this.lent = Math.abs(dn);
    }
    y(x) { const u = Math.min(1, Math.max(0, x / this.w)) * (N - 1), i = Math.min(N - 2, u | 0); return this.niv + this.s[i] + (this.s[i + 1] - this.s[i]) * (u - i); }
    touche(x, f, l = 5) { const c = Math.round(x / this.w * (N - 1)); for (let i = -l * 3; i <= l * 3; i++) if (this.v[c + i] !== undefined) this.v[c + i] += f * Math.exp(-i * i / (l * l)); }
    // contour CSS au-dessus ou au-dessous de la ligne d'eau, dans un repère décalé de (x0, y0)
    bord(dessous, x0 = 0, y0 = 0, n = 26) { const P = []; for (let i = 0; i <= n; i++) { const x = i / n * this.w; P.push(`${(x - x0).toFixed(1)}px ${(this.y(x) - y0).toFixed(1)}px`); } const b = dessous ? this.H + 60 : -60; return `polygon(${P.join(',')},${(this.w - x0).toFixed(0)}px ${b - y0}px,${-x0}px ${b - y0}px)`; }
    // A, B : { c:[r,v,b], L:[{im,r:[x,y,l,h],pos:[.5,.5]}] } ; F force de l'eau ; te assombrissement au fond ; fin couleur et part de fondu ; M masque
    dessine({ A, B, F = 1, te = .5, eau = [.13, .27, .25], fin, fi = 0, M = null, ms = 1, mc = [.93, .95, .93] }) {
      const gl = this.gl, U = this.U; gl.viewport(0, 0, this.cv.width, this.cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ts); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, 1, gl.RED, gl.FLOAT, this.s); const on = [0, 0, 0, 0];
      [[A, 0], [A, 1], [B, 0], [B, 1]].forEach(([s, j], k) => { const e = s.L && s.L[j], n = 'AABB'[k] + (j + 1), q = e && e.im && this.texture(e.im); gl.activeTexture(gl.TEXTURE1 + k); gl.bindTexture(gl.TEXTURE_2D, q || this.vide); if (!q) { gl.uniform4fv(U['r' + n], VIDE); gl.uniform4fv(U['c' + n], VIDE); return; } on[k] = 1; const [x, y, l, h] = e.r, iw = e.im.naturalWidth || e.im.width, ih = e.im.naturalHeight || e.im.height, z = Math.max(l / iw, h / ih) * (e.z || 1), cw = l / z / iw, ch = h / z / ih, pp = e.pos || [.5, .5]; gl.uniform4f(U['r' + n], x, y, l, h); gl.uniform4f(U['c' + n], (1 - cw) * pp[0], (1 - ch) * pp[1], cw, ch); });
      const m = M && this.texture(M); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, m || this.vide); gl.uniform1f(U.uMk, m ? 1 : 0); gl.uniform1f(U.uMs, ms); gl.uniform3fv(U.uMc, mc); gl.uniform4fv(U.uOn, on); gl.uniform3fv(U.uCA, A.c); gl.uniform3fv(U.uCB, B.c); gl.uniform3fv(U.uEau, eau); gl.uniform3fv(U.uFin, fin || B.c); gl.uniform1f(U.uFi, fi); gl.uniform1f(U.uF, F); gl.uniform1f(U.uTe, te); gl.uniform1f(U.uE, this.e); gl.uniform1f(U.uT, this.t); gl.uniform1f(U.uN, this.niv); gl.uniform1f(U.uD, this.dpr); gl.uniform1f(U.uH, this.cv.height); gl.uniform2f(U.uR, this.w, this.H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  Eau.rvb = rvb; g.Eau = Eau;
})(window);
