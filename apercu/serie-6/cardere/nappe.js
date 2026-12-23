// La sauce : une nappe qui coule depuis un point et recouvre l'écran, avec un vrai bord bombé. Couleur ou image dessous, au choix.
(function (g) {
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;uniform vec2 R,O,TX;uniform float P,S,D,X;uniform vec3 C;uniform sampler2D T;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.6+n(p*2.03+7.)*.28+n(p*4.1+3.)*.12;}
float sm(float a,float b,float k){float q=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,q)-k*q*(1.-q);}
float champ(vec2 q){
  float r=D*pow(P,1.55)*1.13+.02*smoothstep(0.,.05,P)-.03*step(P,.0001);
  float a=atan(q.y,q.x),l=length(q),fin=1.-smoothstep(.72,1.,P);
  float bo=((n(vec2(cos(a),sin(a))*1.25+S)-.5)*.62*r+(n(q*2.6+S*3.)-.5)*.1*smoothstep(0.,.3,r))*fin*smoothstep(.02,.2,r);
  float d=l-r-bo;
  for(int i=0;i<9;i++){float f=float(i),t=S*2.1+f*2.399,e=h(vec2(f+S,3.7));float dist=r*(1.12+.34*e)+.03+.05*e;float rr=(.016+.05*h(vec2(f,S+1.3)))*smoothstep(.02,.16,P)*fin;vec2 c=vec2(cos(t),sin(t))*dist;d=sm(d,length(q-c)-rr,.055+.05*e);}
  return d;}
void main(){
  vec2 uv=gl_FragCoord.xy/R,q=(gl_FragCoord.xy-O*R)/R.y;float d=champ(q);float px=1.5/R.y;
  float al=1.-smoothstep(-px,px,d);float om=.34*exp(-max(d,0.)*34.)*(1.-al)*step(.001,P);
  float e=.0035;vec2 gr=vec2(champ(q+vec2(e,0.))-d,champ(q+vec2(0.,e))-d)/e;
  float b=exp(min(d,0.)*30.);vec3 N=normalize(vec3(gr*b*1.25,1.));
  vec3 L=normalize(vec3(-.55,.75,.62)),H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(N,H),0.),46.)*.42*smoothstep(.04,.5,b);
  float di=.5+.5*dot(N,L);vec3 co=C;
  if(X>.5){vec2 k=uv;float ra=R.x/R.y,rt=TX.x/TX.y;k-=.5;if(ra>rt)k.y*=rt/ra;else k.x*=ra/rt;k=k+.5-N.xy*.05*b;co=texture2D(T,vec2(k.x,1.-k.y)).rgb;}
  co*=mix(1.,.62+.62*di,smoothstep(.02,.9,b));co+=(fb(q*2.4+S)-.5)*.022*(1.-X);co+=sp*mix(vec3(1.),co+.45,.45);
  gl_FragColor=vec4(co*al,al+om);}`;
  class Nappe {
    constructor(cv, o = {}) {
      this.cv = cv; this.o = Object.assign({ dpr: 1.5 }, o); this.p = -1; this.v = { P: 0, S: 1, O: [.5, .5], C: [.3, .1, .2], X: 0 }; this.tx = new Map();
      const gl = this.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return; this.ok = this.monte();
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; }); cv.addEventListener('webglcontextrestored', () => { this.tx.clear(); this.ok = this.monte(); this.sale = 1; this.dessine(); });
    }
    monte() {
      const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; };
      const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return false; const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false; gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; for (const n of ['R', 'O', 'TX', 'P', 'S', 'D', 'X', 'C', 'T']) this.u[n] = gl.getUniformLocation(p, n); this.taille(); return true;
    }
    taille() { const r = this.cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, this.o.dpr), w = Math.max(2, Math.round(this.cv.clientWidth * k)), h = Math.max(2, Math.round(this.cv.clientHeight * k)); if (w !== this.cv.width || h !== this.cv.height) { this.cv.width = w; this.cv.height = h; this.gl && this.gl.viewport(0, 0, w, h); this.sale = 1; } return r; }
    image(im) { const gl = this.gl; let t = this.tx.get(im); if (!t) { t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.tx.set(im, t); } gl.bindTexture(gl.TEXTURE_2D, t); return t; }
    pose(o) { let c = this.sale; for (const k in o) { const a = this.v[k], b = o[k]; if (Array.isArray(b) ? !a || b.some((x, i) => x !== a[i]) : a !== b) { this.v[k] = b; c = 1; } } if (c) this.dessine(); }
    dessine() {
      if (!this.ok) return; const gl = this.gl, u = this.u, v = this.v; this.sale = 0; if (v.P <= 0) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return; } const w = this.cv.width, h = this.cv.height, ox = v.O[0], oy = 1 - v.O[1], dx = Math.max(ox, 1 - ox) * w / h, dy = Math.max(oy, 1 - oy);
      gl.uniform2f(u.R, w, h); gl.uniform2f(u.O, ox, oy); gl.uniform1f(u.P, v.P); gl.uniform1f(u.S, v.S); gl.uniform1f(u.D, Math.hypot(dx, dy)); gl.uniform1f(u.X, v.X ? 1 : 0); gl.uniform3fv(u.C, v.C); if (v.X) { this.image(v.X); gl.uniform2f(u.TX, v.X.naturalWidth, v.X.naturalHeight); gl.uniform1i(u.T, 0); } gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  Nappe.rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  g.Nappe = Nappe;
})(window);
