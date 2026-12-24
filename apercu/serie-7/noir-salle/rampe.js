// Rampe : la photo des six projecteurs, avec une intensité réglable par lampe. Le filament rougit avant de blanchir, comme une vraie lampe.
(function () {
  const V = 'attribute vec2 a;varying vec2 v;uniform vec4 z;void main(){v=z.xy+(a*vec2(.5,-.5)+.5)*z.zw;gl_Position=vec4(a,0.,1.);}';
  const F = `precision highp float;varying vec2 v;uniform sampler2D t;uniform float L0,L1,L2,L3,L4,L5,B,A;
float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){if(v.x<0.||v.x>1.||v.y>1.||v.y<0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 c=texture2D(t,v).rgb;vec2 p=v*vec2(1.5,1.),d=vec2(.6903,.3719);float s=dot(p-vec2(.1554,.1833),d)/dot(d,d);
float l=s<0.?L0:s<.196?mix(L0,L1,s/.196):s<.438?mix(L1,L2,(s-.196)/.242):s<.656?mix(L2,L3,(s-.438)/.218):s<.841?mix(L3,L4,(s-.656)/.185):s<1.?mix(L4,L5,(s-.841)/.159):mix(L5,(L0+L1+L2+L3+L4+L5)/6.,clamp((s-1.)*2.2,0.,.62));
float k=smoothstep(.02,.16,c.b-c.r);vec3 h=c*vec3(pow(l,.85),pow(l,1.5),pow(l,2.5)),b=c*pow(B,1.3);vec3 o=mix(h,b,k)+c*A;o+=(r(gl_FragCoord.xy)-.5)/180.;gl_FragColor=vec4(o,1.);}`;
  class Rampe {
    constructor(cv, img) {
      this.cv = cv; this.img = img; const g = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); this.ok = false; if (!g) return; this.g = g;
      const s = (t, c) => { const x = g.createShader(t); g.shaderSource(x, c); g.compileShader(x); return x; }, p = g.createProgram(); g.attachShader(p, s(g.VERTEX_SHADER, V)); g.attachShader(p, s(g.FRAGMENT_SHADER, F)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return; g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      try { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); } catch (e) { return; }
      this.u = {}; ['z', 'L0', 'L1', 'L2', 'L3', 'L4', 'L5', 'B', 'A'].forEach((n) => { this.u[n] = g.getUniformLocation(p, n); }); this.ok = true; this.taille();
    }
    taille() { const c = this.cv.getBoundingClientRect(), i = this.img.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 1.5); this.cv.width = Math.round(c.width * q); this.cv.height = Math.round(c.height * q); this.g.viewport(0, 0, this.cv.width, this.cv.height); this.g.uniform4f(this.u.z, (c.left - i.left) / i.width, (c.top - i.top) / i.height, c.width / i.width, c.height / i.height); }
    dessine(L, B, A) { const g = this.g; for (let i = 0; i < 6; i++) g.uniform1f(this.u['L' + i], L[i]); g.uniform1f(this.u.B, B); g.uniform1f(this.u.A, A); g.drawArrays(g.TRIANGLES, 0, 3); }
  }
  window.Rampe = Rampe;
})();
