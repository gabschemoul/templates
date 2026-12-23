// Le ciel au-dessus de la crête : position réelle du soleil, relief réel vu de la terrasse, rayons.
(function (g) {
  const C = g.CIEL, R = Math.PI / 180;
  const relief = (T, az) => { const x = Math.min(T.length - 1.001, Math.max(0, (az - C.a0) / C.pas)), i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); };
  // j : jour de l'année (1 à 365), ut : heure universelle
  const position = (j, ut) => { const n = j - 1 + (ut - 12) / 24, a = 2 * Math.PI / 365.25 * n, eq = 229.18 * (.000075 + .001868 * Math.cos(a) - .032077 * Math.sin(a) - .014615 * Math.cos(2 * a) - .040849 * Math.sin(2 * a)), d = .006918 - .399912 * Math.cos(a) + .070257 * Math.sin(a) - .006758 * Math.cos(2 * a) + .000907 * Math.sin(2 * a) - .002697 * Math.cos(3 * a) + .00148 * Math.sin(3 * a), h = ((ut * 60 + eq + 4 * C.lon) / 4 - 180) * R, la = C.lat * R, s = Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(h); return { el: Math.asin(s) / R, az: ((Math.atan2(-Math.sin(h), Math.tan(d) * Math.cos(la) - Math.sin(la) * Math.cos(h)) / R) + 360) % 360 }; };
  const jourDe = (d) => Math.min(365, Math.floor((Date.UTC(2026, d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5) + 1);
  const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 uR,uC,uS;uniform float uF,uL,uT,uY,uA;uniform sampler2D uP,uH;
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n1(p);p=p*2.03+7.1;a*=.5;}return s;}
vec2 re(float az){float x=clamp((az-${C.a0}.)/${C.pas},0.,${C.h.length - 2}.);int i=int(x);return mix(texelFetch(uH,ivec2(i,0),0).rg,texelFetch(uH,ivec2(i+1,0),0).rg,fract(x));}
void main(){vec2 q=gl_FragCoord.xy/uR;float as=uR.x/uR.y;vec2 a=uC+vec2((q.x-.5)*as,q.y-uY)*uF;vec2 r=re(a.x);
 float cr=r.x+(fb(vec2(a.x*2.4,3.))-.5)*.42+(n1(vec2(a.x*17.,1.))-.5)*.07,pr=r.y-1.1+(fb(vec2(a.x*1.6,9.))-.5)*.8+(n1(vec2(a.x*26.,4.)))*.16;
 vec2 ds=(a-uS)*vec2(max(.86,cos(uS.y*.01745)),1.);float d=length(ds)*min(1.,19./uF);
 vec2 pu=as>uA?vec2(q.x,q.y*uA/as):vec2((q.x-.5)*as/uA*1.3+.6,q.y*1.3);pu=clamp(pu,.002,.998);
 vec3 ph=texture(uP,vec2(pu.x,1.-pu.y)).rgb;float pl=dot(ph,vec3(.3,.59,.11));
 float lu=.4+.6*uL;vec3 ch=mix(vec3(.93,.90,.87),vec3(1.,.93,.86),uL);
 vec3 sky=mix(vec3(.60,.655,.68),vec3(.275,.33,.36),smoothstep(0.,uF*.62,a.y-r.x+1.));
 float vo=fb(vec2(a.x*.32+uT*.02,a.y*.9-uT*.008));sky*=(.8+.42*vo)*mix(1.,1.2,smoothstep(20.,70.,uF));
 sky*=mix(1.,.86,uL);sky+=ch*(mix(.62,.40,uL)*exp(-d*d/1.3)+mix(.34,.24,uL)*exp(-d*.36))*lu;sky+=vec3(1.,.985,.96)*smoothstep(.30,.24,d)*1.3;
 float dans=smoothstep(-.03,.03,cr-a.y);
 float pf=cr-a.y,wx=a.x+a.y*.35*sign(fb(vec2(a.x*.9,2.))-.5);float ar1=1.-abs(2.*fb(vec2(wx*3.4,a.y*1.9))-1.),ar2=1.-abs(2.*fb(vec2(wx*9.+4.,a.y*5.))-1.);float nz=ar1*.5+ar2*.32+fb(a*vec2(24.,17.))*.36;vec3 mo=mix(vec3(.30,.35,.375),vec3(.47,.53,.56),smoothstep(.62,1.02,nz-pf*.03));mo=mix(mo,vec3(.36,.42,.45),.3);
 mo+=ch*exp(-max(0.,cr-a.y)*1.5)*exp(-abs(ds.x)*.32)*(.10+.42*uL);
 float br=smoothstep(cr+.1,cr-uF*.22,a.y);mo=mix(mo,vec3(.47,.525,.545),br*.55);
 float np=smoothstep(-.04,.04,pr-a.y);float tr=n1(vec2(a.x*30.,a.y*7.));vec3 bo=mix(vec3(.12,.155,.165),vec3(.20,.245,.26),tr*.7);bo=mix(bo,vec3(.36,.42,.44),smoothstep(pr,pr-uF*.36,a.y)*.72);mo=mix(mo,bo,np);
 vec3 c=mix(sky,mo,dans);
 float ra=0.;if(uL>.01){vec2 st=(uS-a)/26.;vec2 m=a+st*n1(gl_FragCoord.xy*.71+uT)*1.;for(int i=0;i<26;i++){float e=re(m.x).x+(n1(vec2(m.x*17.,1.))-.5)*.07;ra+=smoothstep(-.02,.06,m.y-e)*exp(-length((m-uS))*.16);m+=st;}ra/=26.;c+=ch*ra*uL*.40*exp(-d*.06);}
 float tm=smoothstep(.40,.13,pl)*smoothstep(.60,.30,pu.y);vec3 ar=vec3(.055,.075,.082)+ph*vec3(.42,.47,.49);ar+=ch*ra*uL*.16;float ne=smoothstep(.34,.62,pl)*smoothstep(.22,.05,pu.y);ar=mix(ar,ph*vec3(.80,.87,.90),ne);c=mix(c,ar,max(tm,ne));
 c=mix(c*vec3(.94,.985,1.02),c*vec3(1.08,1.01,.95),uL);c*=mix(.86,1.,smoothstep(.0,.2,q.y))*mix(.70,1.,smoothstep(1.,.62,q.y));c+=(n1(gl_FragCoord.xy*1.7+uT*60.)-.5)*.022;o=vec4(c,1.);}`;
  class Scene {
    constructor(c, photo) {
      this.c = c; const x = (this.x = c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })); if (!x) return; const sh = (t, s) => { const o = x.createShader(t); x.shaderSource(o, s); x.compileShader(o); if (!x.getShaderParameter(o, x.COMPILE_STATUS)) throw new Error(x.getShaderInfoLog(o)); return o; }; const P = (this.p = x.createProgram()); try { x.attachShader(P, sh(x.VERTEX_SHADER, VS)); x.attachShader(P, sh(x.FRAGMENT_SHADER, FS)); } catch (e) { console.warn(e.message); this.x = null; return; } x.linkProgram(P); if (!x.getProgramParameter(P, x.LINK_STATUS)) { this.x = null; return; } x.useProgram(P);
      x.bindBuffer(x.ARRAY_BUFFER, x.createBuffer()); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW); x.enableVertexAttribArray(0); x.bindAttribLocation(P, 0, 'p'); x.vertexAttribPointer(x.getAttribLocation(P, 'p'), 2, x.FLOAT, false, 0, 0); this.u = {}; 'uR uC uS uF uL uT uY uA uP uH'.split(' ').forEach((n) => { this.u[n] = x.getUniformLocation(P, n); });
      const T = new Float32Array(C.h.length * 2); C.h.forEach((v, i) => { T[i * 2] = v; T[i * 2 + 1] = C.p[i]; }); x.activeTexture(x.TEXTURE1); x.bindTexture(x.TEXTURE_2D, x.createTexture()); x.texImage2D(x.TEXTURE_2D, 0, x.RG32F, C.h.length, 1, 0, x.RG, x.FLOAT, T); [x.TEXTURE_MIN_FILTER, x.TEXTURE_MAG_FILTER].forEach((f) => x.texParameteri(x.TEXTURE_2D, f, x.NEAREST)); x.uniform1i(this.u.uH, 1);
      const im = new Image(); im.onload = () => { x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, x.createTexture()); x.texImage2D(x.TEXTURE_2D, 0, x.RGB, x.RGB, x.UNSIGNED_BYTE, im); [x.TEXTURE_WRAP_S, x.TEXTURE_WRAP_T].forEach((f) => x.texParameteri(x.TEXTURE_2D, f, x.CLAMP_TO_EDGE)); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR); x.uniform1i(this.u.uP, 0); x.uniform1f(this.u.uA, im.width / im.height); this.pret = true; c.classList.add('la'); }; im.src = photo; this.ech = 1; this.taille();
    }
    taille() { if (!this.x) return; const w = this.c.clientWidth, h = this.c.clientHeight, e = Math.min(1, 1500 / w) * this.ech; this.c.width = Math.round(w * e); this.c.height = Math.round(h * e); this.x.viewport(0, 0, this.c.width, this.c.height); }
    // az, el : centre de la vue. champ : hauteur de la vue en degrés. sol : hauteur de la crête dans le cadre
    dessine({ az, el, champ, sol, soleil, lum }, t) { const x = this.x, u = this.u; if (!x || !this.pret) return; x.uniform2f(u.uR, this.c.width, this.c.height); x.uniform2f(u.uC, az, el); x.uniform2f(u.uS, soleil.az, soleil.el); x.uniform1f(u.uF, champ); x.uniform1f(u.uY, sol); x.uniform1f(u.uL, lum); x.uniform1f(u.uT, t % 1000); x.drawArrays(x.TRIANGLES, 0, 3); }
  }
  g.Soleil = { Scene, position, relief: (az) => relief(C.h, az), pres: (az) => relief(C.p, az), jourDe, J: C.j };
})(window);
