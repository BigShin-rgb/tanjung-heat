'use strict';
/* Camera image: contact shadows, wet-road reflections, light bloom, sun shafts, haze, colour grade and edge smoothing.
   The scene is drawn into a texture with depth, then these passes run over it. Phones and slow machines skip it. */
const FX = { on: false, wet: 0, u: null };
{
  const VS = 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const HEAD = `precision highp float;varying vec2 uv0;uniform sampler2D tC,tD;uniform mat4 iP,iV,P;uniform vec2 px;uniform float wet,night,t;uniform vec3 hor,sunC;uniform vec2 sunS;uniform float sunOn;
  vec3 vp(vec2 u,float d){vec3 c=vec3(u,d)*2.-1.;float z=-P[3][2]/(c.z+P[2][2]);return vec3(-c.xy*z/vec2(P[0][0],P[1][1]),z);}
  vec3 at(vec2 u){return vp(u,texture2DLodEXT(tD,u,0.).x);}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  float d4(vec2 p){p=mod(floor(p),4.);return (mod((p.x+p.y*4.)*7.,16.)+.5)/16.;}
  float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
  float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  vec3 nrm(vec2 u,vec3 p){vec3 r=at(u+vec2(px.x,0.))-p,l=p-at(u-vec2(px.x,0.)),a=at(u+vec2(0.,px.y))-p,b=p-at(u-vec2(0.,px.y));return normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(a.z)<abs(b.z)?a:b));}
  `;
  const AO = HEAD + `void main(){float d=texture2D(tD,uv0).x;if(d>.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(uv0,d);float z=-p.z;if(z>120.){gl_FragColor=vec4(1.);return;}
   vec3 n=nrm(uv0,p);float a0=d4(gl_FragCoord.xy)*6.283,o=0.,big=0.;
   for(int i=0;i<18;i++){float k=(i<8?float(i)+.5:(float(i)-7.5)*.8)/8.,a=a0+float(i)*2.4;float R=i<8?.4:.85;vec2 s=vec2(cos(a),sin(a))*sqrt(k)*R*vec2(P[0][0],P[1][1])*.5/z;s=clamp(s,-.12,.12);vec3 q=at(uv0+s)-p;float l=length(q)+1e-4,c=max(0.,dot(q/l,n)-.12)*(1.-smoothstep(R*.4,R*1.9,l));if(i<8)o+=c/8.;else big+=c/10.;}
   float v=clamp(1.-o*1.75,0.,1.)*clamp(1.-big*.8,0.,1.);gl_FragColor=vec4(vec3(mix(v,1.,smoothstep(60.,120.,z))),1.);}`;
  const SSR = HEAD + `void main(){float d=texture2D(tD,uv0).x;gl_FragColor=vec4(0.);if(d>.99999||wet<.02)return;vec3 p=vp(uv0,d);if(-p.z>150.)return;vec3 up=normalize((transpose(mat3(iV))*vec3(0.,1.,0.)));vec3 n=nrm(uv0,p);if(dot(n,up)<.93)return;vec3 w=(iV*vec4(p,1.)).xyz;if(w.y<-.4)return;
   float pud=smoothstep(.42,.68,n2(w.xz*.22)*.65+n2(w.xz*.9)*.35);vec2 rp=(vec2(n2(w.xz*9.+t),n2(w.xz*9.-t+7.))-.5)*mix(.10,.018,pud);vec3 N=normalize(up+transpose(mat3(iV))*vec3(rp.x,0.,rp.y));
   vec3 v=normalize(p),r=reflect(v,N);float fr=.05+.95*pow(1.-max(dot(-v,N),0.),4.);vec3 col=hor*.8;float hit=0.,st=.25+.2*ign(gl_FragCoord.xy);vec3 q=p+N*.03;
   for(int i=0;i<34;i++){q+=r*st;st*=1.13;vec4 c=P*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.||q.z>-.3)break;float g=at(u).z-q.z;if(g>0.&&g<st*1.6+.35){vec2 e=smoothstep(vec2(0.),vec2(.09),u)*smoothstep(vec2(0.),vec2(.09),1.-u);hit=e.x*e.y;col=mix(col,texture2DLodEXT(tC,u,0.).rgb,hit);break;}}
   gl_FragColor=vec4(col,clamp(wet*fr*mix(.55,1.35,pud),0.,.92)*(1.-smoothstep(70.,150.,-p.z)));}`;
  const BRIGHT = HEAD + `void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2)*2.-1.,float(i/2)*2.-1.);c+=texture2D(tC,uv0+o*px).rgb*.25;}float d=texture2D(tD,uv0).x,l=max(c.r,max(c.g,c.b)),th=mix(.9,.7,night);float sky=step(.99999,d);gl_FragColor=vec4(c*smoothstep(th,1.02,l)*(1.-sky*.75),sky*smoothstep(.35,1.,lum(c)));}`;
  const BLUR = `precision highp float;varying vec2 uv0;uniform sampler2D tC;uniform vec2 dir;void main(){vec4 c=texture2D(tC,uv0)*.227;c+=(texture2D(tC,uv0+dir*1.385)+texture2D(tC,uv0-dir*1.385))*.316;c+=(texture2D(tC,uv0+dir*3.231)+texture2D(tC,uv0-dir*3.231))*.0703;gl_FragColor=c;}`;
  const END = HEAD + `uniform sampler2D tA,tR,tB,tB2;uniform vec2 hp;uniform float fogA;
  vec3 aa(vec2 u){vec3 m=texture2D(tC,u).rgb;float M=lum(m),a=lum(texture2D(tC,u+px*vec2(-1.,-1.)).rgb),b=lum(texture2D(tC,u+px*vec2(1.,-1.)).rgb),c=lum(texture2D(tC,u+px*vec2(-1.,1.)).rgb),d=lum(texture2D(tC,u+px*vec2(1.,1.)).rgb);float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.08))return m;vec2 k=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.008),q=1./(min(abs(k.x),abs(k.y))+r);k=clamp(k*q,-8.,8.)*px;vec3 A=.5*(texture2D(tC,u+k*(1./3.-.5)).rgb+texture2D(tC,u+k*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(tC,u-k*.5).rgb+texture2D(tC,u+k*.5).rgb);float l=lum(B);return l<lo||l>hi?A:B;}
  void main(){float d=texture2D(tD,uv0).x;vec3 c=aa(uv0);float sky=step(.99999,d);vec3 p=vp(uv0,d);float z=-p.z;
   if(sky<.5){float o=0.,w=0.;vec4 R=vec4(0.);for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=uv0+(vec2(float(i),float(j))+.5)*hp;float k=exp(-abs(at(u).z-p.z)*6./(1.+z*.12))+1e-3;o+=texture2D(tA,u).r*k;R+=texture2D(tR,u)*k;w+=k;}o/=w;R/=w;
    c*=mix(vec3(o),vec3(1.),smoothstep(.85,1.,lum(c))*.6)*mix(vec3(1.),vec3(1.03,1.,.96),1.-o);
    if(wet>.02){vec3 W=(iV*vec4(p,1.)).xyz;c*=1.-.3*wet*step(R.a,.99)*smoothstep(.0,.02,R.a);c=mix(c,R.rgb,R.a);}
    vec3 W=(iV*vec4(p,1.)).xyz;vec3 e=normalize(W-(iV*vec4(0.,0.,0.,1.)).xyz);float hz=(1.-exp(-z*.0016))*exp(-max(W.y,0.)*.012)*fogA;c=mix(c,hor*mix(vec3(1.),vec3(1.06,1.,.92),1.-night),clamp(hz,0.,.5));}
   vec4 b=texture2D(tB,uv0),b2=texture2D(tB2,uv0);c+=(b.rgb*.5+b2.rgb*.75)*mix(.32,.85,night);
   if(sunOn>.01){vec2 s=(sunS-uv0)/26.;float a=0.,k=1.;vec2 u=uv0+s*ign(gl_FragCoord.xy);for(int i=0;i<22;i++){u+=s*.9;a+=texture2D(tB,clamp(u,0.,1.)).a*k;k*=.94;}float f=(1.-smoothstep(0.,1.1,length((sunS-uv0)*vec2(1.,.8))));c+=sunC*a/22.*f*sunOn*.42;}
   float l=lum(c);c*=1.-.3*night*(1.-smoothstep(.5,.95,l));c=mix(vec3(l),c,1.1);c+=mix(vec3(-.008,.002,.012),vec3(.016,.006,-.012),smoothstep(.1,.8,l))*(1.-night*.4);c=mix(c,c*c*(3.-2.*c),.2);
   c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.));vec2 q=uv0-.5;c*=1.-dot(q,q)*.34;c+=(ign(gl_FragCoord.xy+fract(t)*61.)-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  const cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), quadM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quadM.frustumCulled = false; sc.add(quadM);
  let main, ao, rf, b1, b1t, b2, b2t, M, U, size = new THREE.Vector2(), w0 = 0, h0 = 0; const sp = new THREE.Vector3();
  const rt = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { depthBuffer: false, ...o });
  FX.init = r => {
    if (coarse || !r.capabilities.isWebGL2) return; const v = x => ({ value: x });
    U = { tC: v(null), tD: v(null), tA: v(null), tR: v(null), tB: v(null), tB2: v(null), iP: v(new THREE.Matrix4()), iV: v(new THREE.Matrix4()), P: v(new THREE.Matrix4()), px: v(new THREE.Vector2()), hp: v(new THREE.Vector2()), wet: v(0), night: v(0), t: v(0), hor: v(new THREE.Color()), sunC: v(new THREE.Color()), sunS: v(new THREE.Vector2()), sunOn: v(0), fogA: v(1) };
    const S = f => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    M = { ao: S(AO), ssr: S(SSR), br: S(BRIGHT), end: S(END), blur: new THREE.ShaderMaterial({ uniforms: { tC: v(null), dir: v(new THREE.Vector2()) }, vertexShader: VS, fragmentShader: BLUR, depthTest: false, depthWrite: false, toneMapped: false }) }; FX.on = true;
  };
  const fit = r => {
    r.getDrawingBufferSize(size); const w = size.x, h = size.y; if (w === w0 && h === h0) return; w0 = w; h0 = h; for (const q of [main, ao, rf, b1, b1t, b2, b2t]) if (q) { if (q.depthTexture) q.depthTexture.dispose(); q.dispose(); }
    main = new THREE.WebGLMultisampleRenderTarget(w, h, { depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), encoding: THREE.sRGBEncoding }); main.samples = 4; ao = rt(w / 2, h / 2); rf = rt(w / 2, h / 2); b1 = rt(w / 4, h / 4); b1t = rt(w / 4, h / 4); b2 = rt(w / 10, h / 10); b2t = rt(w / 10, h / 10);
  };
  const pass = (r, m, to) => { quadM.material = m; r.setRenderTarget(to); r.render(sc, cam0); };
  FX.parts = r => { if (!M) return []; fit(r); const to = rt(8, 8); return [M.ao, M.ssr, M.br, M.blur, M.end].map((m, i) => () => { pass(r, m, to); r.setRenderTarget(null); if (i === 4) to.dispose(); }); };   // readies one picture effect at a time
  const blur = (r, src, tmp, out, k) => { const u = M.blur.uniforms; u.tC.value = src.texture; u.dir.value.set(k / out.width, 0); pass(r, M.blur, tmp); u.tC.value = tmp.texture; u.dir.value.set(0, k / out.height); pass(r, M.blur, out); };
  FX.render = (r, scene, cam, o) => {
    if (!FX.on) { r.render(scene, cam); return; }
    fit(r); r.setRenderTarget(main); r.render(scene, cam); const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    U.tC.value = main.texture; U.tD.value = main.depthTexture; U.iP.value.copy(cam.projectionMatrixInverse); U.P.value.copy(cam.projectionMatrix); U.iV.value.copy(cam.matrixWorld); U.wet.value = FX.wet; U.night.value = o.night; U.t.value = o.t; U.hor.value.copy(o.hor); U.sunC.value.copy(o.sunC); U.fogA.value = 1 + o.rain;
    sp.copy(o.sunD).multiplyScalar(900).add(cam.position).project(cam); const fr = sp.z < 1 && Math.abs(sp.x) < 1.7 && Math.abs(sp.y) < 1.7; U.sunS.value.set(sp.x * .5 + .5, sp.y * .5 + .5); U.sunOn.value = fr ? (1 - o.night) * (1 - o.rain * .8) * lerp(1, .35, clamp(o.sunD.y * 1.6, 0, 1)) : 0;
    U.px.value.set(1 / main.width, 1 / main.height); U.hp.value.set(1 / ao.width, 1 / ao.height); pass(r, M.ao, ao); if (FX.wet > .02) pass(r, M.ssr, rf);
    pass(r, M.br, b1t); blur(r, b1t, b1, b1t, 1.2); blur(r, b1t, b2t, b2, 1.6); [b1, b1t] = [b1t, b1];
    U.tA.value = ao.texture; U.tR.value = rf.texture; U.tB.value = b1.texture; U.tB2.value = b2.texture; pass(r, M.end, null); r.shadowMap.autoUpdate = auto;
  };
}
