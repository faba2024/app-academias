// Motor do corpo: esqueleto, cinemática inversa, músculos e peças dos aparelhos.
// Eixos: x = frente do aluno, y = cima, z = direita do aluno. Medidas em metros.
'use strict';
const G=Math.PI/180,V=(x,y,z=0)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t;
const dir=a=>V(Math.sin(a*G),Math.cos(a*G)),UP=V(0,1,0),EZ=V(0,0,1);
const orto=(v,u)=>{const r=v.clone().addScaledVector(u,-v.dot(u));return r.lengthSq()<1e-8?null:r.normalize()};
const Motor=(()=>{
 const C=window.CORPO,ler=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
 const J={};for(const k in C.juntas)J[k]=V(...C.juntas[k]);
 const IX={};C.ossos.forEach((n,i)=>IX[n]=i);
 const base=(y,x)=>{const X=orto(x,y)||orto(V(.3,.2,.9),y),Z=X.clone().cross(y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,y,Z))};
 const inv=q=>q.clone().invert(),un=(a,b)=>b.clone().sub(a).normalize();
 // repouso
 const SOLA=.022,AY=J.tornR.y+SOLA,MQ=V(J.coxaR.x,J.coxaR.y,0);
 const L={},REP={};
 for(const s of'RL'){const m=C.mao[s],H={};for(const k in m)H[k]=V(...m[k]);
  const u=un(J['ombro'+s],J['cot'+s]),f=un(J['cot'+s],J['pulso'+s]);
  L[s]={b1:J['ombro'+s].distanceTo(J['cot'+s]),b2:J['cot'+s].distanceTo(J['pulso'+s]),p1:J['coxa'+s].distanceTo(J['joelho'+s]),p2:J['joelho'+s].distanceTo(J['torn'+s])};
  const fd=J['bola'+s].clone().sub(J['torn'+s]);fd.y=0;fd.normalize();
  const c=un(J['coxa'+s],J['joelho'+s]),p=un(J['joelho'+s],J['torn'+s]);
  REP[s]={u,ub:inv(base(u,f)),fb:inv(base(f,u.clone().negate())),hb:inv(base(H.d,H.n)),hs:Math.sign(H.d.clone().cross(H.ac).dot(H.n)),
   pega:H.centro.clone().sub(H.pulso),palma:H.palma.clone().sub(H.pulso),cb:inv(base(c,V(1,0,0))),pb:inv(base(p,V(1,0,0))),eb:inv(base(UP,fd)),bola:J['bola'+s].clone().sub(J['torn'+s])}}
 const bones=C.ossos.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=false;return b}),cabecaOsso={quadril:MQ,lombar:J.lombar,dorsal:J.dorsal,torax:J.torax,pescoco:J.pescoco,cabeca:J.cabeca};
 for(const s of'RL')Object.assign(cabecaOsso,{['clav'+s]:J['clav'+s],['braco1_'+s]:J['ombro'+s],['braco2_'+s]:J['ombro'+s],['ante1_'+s]:J['cot'+s],['ante2_'+s]:J['cot'+s],['mao'+s]:J['pulso'+s],['coxa1_'+s]:J['coxa'+s],['coxa2_'+s]:J['coxa'+s],['perna'+s]:J['joelho'+s],['pe'+s]:J['torn'+s],['dedos'+s]:J['bola'+s]});
 const esq=new THREE.Skeleton(bones,C.ossos.map(n=>{const h=cabecaOsso[n];return new THREE.Matrix4().makeTranslation(-h.x,-h.y,-h.z)}));
 const um=V(1,1,1),osso=(n,p,q)=>{const b=bones[IX[n]];b.matrixWorld.compose(p,q,um);b.matrix.copy(b.matrixWorld)};
 // malha do corpo
 const g=new THREE.BufferGeometry(),n=C.n,posA=ler(C.pos,Float32Array),posP=ler(C.posP,Float32Array),norA=ler(C.nor,Int8Array),norP=ler(C.norP,Int8Array),mus=ler(C.mus,Uint8Array),NM=C.musculos.length;
 const aP=new THREE.BufferAttribute(new Float32Array(posP),3),aN=new THREE.BufferAttribute(new Int8Array(norP),3,true),act=new THREE.BufferAttribute(new Float32Array(n),1);
 g.setAttribute('position',aP);g.setAttribute('normal',aN);g.setAttribute('uv',new THREE.BufferAttribute(ler(C.uv,Float32Array),2));g.setAttribute('skinIndex',new THREE.BufferAttribute(ler(C.si,Uint8Array),4));
 {const w=ler(C.sw,Uint8Array),f=new Float32Array(w.length);for(let i=0;i<w.length;i+=4){const s=w[i]+w[i+1]+w[i+2]+w[i+3];for(let k=0;k<4;k++)f[i+k]=w[i+k]/s}g.setAttribute('skinWeight',new THREE.BufferAttribute(f,4))}
 g.setAttribute('mt',new THREE.BufferAttribute(ler(C.mt,Uint8Array),2,true));g.setAttribute('act',act);g.setIndex(new THREE.BufferAttribute(ler(C.tri,Uint16Array),1));
 const U={uPulso:{value:0},uCor:{value:new THREE.Color('#FF4A12').convertSRGBToLinear()},uForca:{value:1}};
 const pele=new THREE.MeshStandardMaterial({roughness:.52,skinning:true,bumpScale:.0016});
 pele.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader='attribute float act;attribute vec2 mt;varying float vA;varying vec2 vM;uniform float uPulso;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=act;vM=mt;transformed+=objectNormal*act*uPulso*.0075;');
  sh.fragmentShader='varying float vA;varying vec2 vM;uniform float uPulso;uniform vec3 uCor;uniform float uForca;\n'+sh.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\nfloat mA=clamp(vA,0.,1.)*uForca;float lum=dot(diffuseColor.rgb,vec3(.4,.4,.2));diffuseColor.rgb=mix(diffuseColor.rgb,uCor*clamp(lum*5.2,.25,1.25)*(.6+.4*uPulso),mA*.86);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.88,max(vM.x,vM.y));')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat fr=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=vec3(.10,.035,.02)*fr*(1.-vM.x)+uCor*mA*(.05+.22*uPulso);')};
 const corpo=new THREE.SkinnedMesh(g,pele);corpo.bind(esq,new THREE.Matrix4());corpo.frustumCulled=false;corpo.castShadow=corpo.receiveShadow=true;
 // tênis
 const T=C.tenis,tg=new THREE.BufferGeometry(),tw=ler(T.w,Uint8Array),tn=tw.length,ti=new Uint8Array(tn*4),tf=new Float32Array(tn*4),tc=ler(T.cor,Uint8Array),tcf=new Float32Array(tc.length);
 for(let i=0;i<tn;i++){ti[i*4]=T.osso[i];ti[i*4+1]=T.osso[i]+1;tf[i*4]=1-tw[i]/255;tf[i*4+1]=tw[i]/255}
 for(let i=0;i<tc.length;i++)tcf[i]=Math.pow(tc[i]/255,2.2);
 tg.setAttribute('position',new THREE.BufferAttribute(ler(T.pos,Float32Array),3));tg.setAttribute('color',new THREE.BufferAttribute(tcf,3));tg.setAttribute('skinIndex',new THREE.BufferAttribute(ti,4));tg.setAttribute('skinWeight',new THREE.BufferAttribute(tf,4));tg.setIndex(new THREE.BufferAttribute(ler(T.tri,Uint16Array),1));tg.computeVertexNormals();
 const tenis=new THREE.SkinnedMesh(tg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,skinning:true,side:THREE.DoubleSide}));tenis.bind(esq,new THREE.Matrix4());tenis.frustumCulled=false;tenis.castShadow=tenis.receiveShadow=true;
 // olhos
 const cv=document.createElement('canvas');cv.width=cv.height=128;{const c=cv.getContext('2d');c.fillStyle='#EDE6E0';c.fillRect(0,0,128,128);const cx=64,cy=64;const gr=c.createRadialGradient(cx,cy,5,cx,cy,21);gr.addColorStop(0,'#5A3820');gr.addColorStop(.8,'#3A2214');gr.addColorStop(1,'#1C0F08');c.fillStyle=gr;c.beginPath();c.ellipse(cx,cy,10.5,21,0,0,7);c.fill();c.fillStyle='#050302';c.beginPath();c.ellipse(cx,cy,4.4,8.8,0,0,7);c.fill()}
 const ot=new THREE.CanvasTexture(cv);ot.encoding=THREE.sRGBEncoding;const olhos=['R','L'].map(s=>{const gg=new THREE.SphereGeometry(.0132,28,20);const o=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({map:ot,roughness:.12}));o.userData.r=J['olho'+s].clone().sub(J.cabeca);return o});
 const grupo=new THREE.Group();grupo.add(corpo,tenis,...olhos);

 function ik(a,b,l1,l2,dica){const d=b.clone().sub(a);let D=d.length();const mx=(l1+l2)*.9985;if(D>mx){d.multiplyScalar(mx/D);b.copy(a).add(d);D=mx}const mn=Math.abs(l1-l2)+.02;if(D<mn){d.multiplyScalar(mn/D);b.copy(a).add(d);D=mn}
  const u=d.normalize(),x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=orto(dica,u)||V(1,0,0);return a.clone().addScaledVector(u,x).addScaledVector(p,h)}
 const torcao=(q,ax)=>{let a=2*Math.atan2(q.x*ax.x+q.y*ax.y+q.z*ax.z,q.w);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;return a};
 const gira=(ax,a)=>new THREE.Quaternion().setFromAxisAngle(ax,a),qz=a=>gira(EZ,-a*G);
 const P={};
 /* o: quadril V, inc, curva, pel, cabeca, pesc, encolhe, pe(s,P), joelho(s) ou perna(s)=[coxa,canela], mao(s,P), cot(s), polegar(s), braco(s)=[u,f], aberta(s) */
 function posar(o){
  const c=o.curva||0,i=o.inc,A=o.ang||{pel:o.pel??i-c*.55,lom:i-c*.25,dor:i+c*.25,tor:i+c*.7};const an=A.tor+(o.pesc||0),ac=an+(o.cabeca||0);
  const Qp=qz(A.pel),Ql=qz(A.lom),Qd=qz(A.dor),Qt=qz(A.tor),Qn=qz((A.tor+an)/2*.4+an*.6),Qc=qz(ac);
  const seg=(p,q,a,b)=>p.clone().add(b.clone().sub(a).applyQuaternion(q));
  P.quadril=o.quadril.clone();P.lombar=seg(P.quadril,Qp,MQ,J.lombar);P.dorsal=seg(P.lombar,Ql,J.lombar,J.dorsal);P.torax=seg(P.dorsal,Qd,J.dorsal,J.torax);P.pescoco=seg(P.torax,Qt,J.torax,J.pescoco);P.cabeca=seg(P.pescoco,Qn,J.pescoco,J.cabeca);P.Qt=Qt;P.Qc=Qc;P.Qp=Qp;
  P.no=(q)=>seg(P.torax,Qt,J.torax,q);P.naCab=(x,y,z)=>P.cabeca.clone().add(V(x,y,z).applyQuaternion(Qc));
  if(o.fixo){const d=o.fixo.clone().sub(P.torax);for(const k of['quadril','lombar','dorsal','torax','pescoco','cabeca'])P[k].add(d)}
  osso('quadril',P.quadril,Qp);osso('lombar',P.lombar,Ql);osso('dorsal',P.dorsal,Qd);osso('torax',P.torax,Qt);osso('pescoco',P.pescoco,Qn);osso('cabeca',P.cabeca,Qc);
  olhos.forEach(e=>{e.position.copy(P.cabeca).add(e.userData.r.clone().applyQuaternion(Qc));e.quaternion.copy(Qc)});
  for(const s of['R','L']){const z=s==='R'?1:-1,R=REP[s],l=L[s];
   // ombro
   const cl=P.no(J['clav'+s]);let Qcl=Qt.clone(),om;const eF=V(1,0,0).applyQuaternion(Qt),eU=V(0,1,0).applyQuaternion(Qt);
   const sobe=(a,b)=>{Qcl=gira(eF,-z*a*G).multiply(gira(eU,z*b*G)).multiply(Qt);om=cl.clone().add(J['ombro'+s].clone().sub(J['clav'+s]).applyQuaternion(Qcl))};
   const enc=o.encolhe||0,esc=o.escap||0;sobe(enc,esc);
   let co,pu,u,f,polo,hD,Qh;
   const auto=()=>{const el=Math.asin(Math.max(-1,Math.min(1,u.dot(eU))))/G,fr=u.dot(eF);sobe(enc+Math.max(0,el+35)*.26,esc+Math.max(-.6,fr)*13)};
   if(o.braco){[u,f]=o.braco(z,P);u.normalize();f.normalize();auto();co=om.clone().addScaledVector(u,l.b1);pu=co.clone().addScaledVector(f,l.b2);const e=orto(f,u);polo=f.angleTo(u)>.12&&e?e.negate():o.cot?o.cot(z):V(-1,0,0)}
   const A_=o.polegar?o.polegar(z,P):V(0,0,-z);const ab=o.aberta&&o.aberta(z,P);
   const mao=fd=>{let D=ab?ab.d:orto(A_,fd)&&fd.clone();if(ab){Qh=base(ab.d,ab.n).multiply(R.hb);return}
     const a=A_.clone().normalize();D=orto(fd,a)||V(0,1,0);Qh=base(D,D.clone().cross(a).multiplyScalar(R.hs)).multiply(R.hb)};
   if(!o.braco){const alvo=o.mao(z,P);polo=o.cot(z);const of=ab?R.palma:R.pega;let w=alvo.clone();
     for(let k=0;k<5;k++){const w2=w.clone();co=ik(om,w2,l.b1,l.b2,polo);u=un(om,co);auto();f=un(co,w2);mao(f);w=alvo.clone().sub(of.clone().applyQuaternion(Qh))}
     pu=w.clone();co=ik(om,pu,l.b1,l.b2,polo);u=un(om,co);f=un(co,pu)}
   mao(f);const np=polo.clone().negate();
   const Q2=base(u,orto(np,u)||np).multiply(R.ub),u0=R.u.clone().applyQuaternion(Qcl),Qs=new THREE.Quaternion().setFromUnitVectors(u0,u).multiply(Qcl),tw=torcao(Q2.clone().multiply(inv(Qs)),u);
   osso('clav'+s,cl,Qcl);osso('braco1_'+s,om,gira(u,tw*.35).multiply(Qs));osso('braco2_'+s,om,gira(u,tw*.88).multiply(Qs));
   const QF=base(f,orto(np,f)||np).multiply(R.fb),th=torcao(Qh.clone().multiply(inv(QF)),f);
   osso('ante1_'+s,co,gira(f,th*.25).multiply(QF));osso('ante2_'+s,co,gira(f,th*.72).multiply(QF));osso('mao'+s,pu,Qh);
   P['ombro'+s]=om;P['cot'+s]=co;P['pulso'+s]=pu;P['mao'+s]=pu.clone().add(R.pega.clone().applyQuaternion(Qh));
   // perna
   const hp=seg(P.quadril,Qp,MQ,J['coxa'+s]);let jo,to,pk,pe;
   const fk=o.perna&&o.perna(z,P);if(fk){const[a,b,k]=fk;a.normalize();b.normalize();jo=hp.clone().addScaledVector(a,l.p1);to=jo.clone().addScaledVector(b,l.p2);const e=orto(b,a);pk=k||(e&&a.angleTo(b)>.1?e.negate():V(1,0,0));const fr=orto(pk,b);pe={f:fr.clone().addScaledVector(b,o.ponta||0).normalize(),n:b.clone().negate()};pe.n=orto(pe.n,pe.f)}
   else{pe=o.pe(z,P);const pit=(pe.pit||0)*G,yw=(pe.yaw??9)*G*z;pe.f=pe.f||V(Math.cos(pit)*Math.cos(yw),-Math.sin(pit),Math.cos(pit)*Math.sin(yw)).normalize();pe.n=orto(pe.n||V(Math.sin(pit),Math.cos(pit),0),pe.f);
    const Qe=base(pe.n,pe.f).multiply(R.eb);to=pe.bola?pe.bola.clone().sub(R.bola.clone().applyQuaternion(Qe)):pe.p.clone();pk=o.joelho?o.joelho(z,P):V(1,0,.16*z);jo=ik(hp,to,l.p1,l.p2,pk)}
   const Qe=base(pe.n,pe.f).multiply(R.eb),a=un(hp,jo),b=un(jo,to);
   const Qa=base(a,orto(pk,a)||pk).multiply(R.cb);osso('coxa1_'+s,hp,Qa);osso('coxa2_'+s,hp,Qa);osso('perna'+s,jo,base(b,orto(pk,b)||pk).multiply(R.pb));osso('pe'+s,to,Qe);
   const bo=to.clone().add(R.bola.clone().applyQuaternion(Qe));const lat=pe.n.clone().cross(pe.f);osso('dedos'+s,bo,gira(lat,-(pe.dd||0)*G).multiply(Qe));
   P['coxa'+s]=hp;P['joelho'+s]=jo;P['torn'+s]=to;P['bola'+s]=bo;P['pf'+s]=pe.f;P['pn'+s]=pe.n}
  P.meio=(a)=>P[a+'R'].clone().lerp(P[a+'L'],.5);return P}
 function musculos(pr,se=[]){const a=pr.map(k=>C.musculos.indexOf(k)),b=se.map(k=>C.musculos.indexOf(k));for(let i=0;i<n;i++){let v=0;for(const k of a)v=Math.max(v,mus[i*NM+k]/255);for(const k of b)v=Math.max(v,mus[i*NM+k]/255*.42);act.array[i]=v}act.needsUpdate=true}
 function maos(aberta){aP.array.set(aberta?posA:posP);aN.array.set(aberta?norA:norP);aP.needsUpdate=aN.needsUpdate=true}
 return{grupo,posar,musculos,maos,P,U,pele,AY,J,L}})();

/* ---------- Peças dos aparelhos ---------- */
const cor=(c)=>new THREE.Color(c).convertSRGBToLinear();
const MT={aco:new THREE.MeshStandardMaterial({color:cor('#C9CDD0'),roughness:.24,metalness:.9}),quadro:new THREE.MeshStandardMaterial({color:cor('#3A3E44'),roughness:.42,metalness:.45}),
 couro:new THREE.MeshStandardMaterial({color:cor('#1B1C1F'),roughness:.55}),disco:new THREE.MeshStandardMaterial({color:cor('#202225'),roughness:.6,metalness:.15}),cor:new THREE.MeshStandardMaterial({color:cor('#D85C2C'),roughness:.45}),
 borracha:new THREE.MeshStandardMaterial({color:cor('#26272A'),roughness:.92}),cabo:new THREE.MeshStandardMaterial({color:cor('#101113'),roughness:.5}),tapete:new THREE.MeshStandardMaterial({color:cor('#2F5D73'),roughness:.9}),tela:new THREE.MeshStandardMaterial({color:cor('#0E1A20'),roughness:.2,emissive:cor('#2E8FB0'),emissiveIntensity:.5})};
class Kit{constructor(){this.g=new THREE.Group();this.fx=[]}
 add(ge,m,pai=this.g){const o=new THREE.Mesh(ge,m);o.castShadow=o.receiveShadow=true;pai.add(o);return o}
 tubo(a,b,r=.025,m=MT.quadro,pai=this.g){const o=this.add(new THREE.CylinderGeometry(r,r,1,18),m,pai);this.liga(o,a,b);return o}
 liga(o,a,b){const d=b.clone().sub(a),l=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/l));o.scale.set(1,l,1)}
 via(ps,r,m,pai){for(let i=1;i<ps.length;i++)this.tubo(ps[i-1],ps[i],r,m,pai);for(const p of ps.slice(1,-1)){const s=this.add(new THREE.SphereGeometry(r||.025,16,12),m||MT.quadro,pai||this.g);s.position.copy(p)}}
 // caixa de cantos redondos: x comprimento, y espessura, z largura; ang = inclinação do comprimento em graus
 caixa(c,x,y,z,ang=0,m=MT.couro,r=.018,pai=this.g){r=Math.min(r,y/2-.001,x/2-.001);const s=new THREE.Shape(),a=x/2-r,b=z/2-r,q=Math.min(.03,a,b);s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);
  const ge=new THREE.ExtrudeGeometry(s,{depth:y-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:4,curveSegments:5});ge.translate(0,0,-(y-2*r)/2);ge.rotateX(-Math.PI/2);const o=this.add(ge,m,pai);o.position.copy(c);o.rotation.z=ang*G;return o}
 rolo(c,r=.055,l=.4,m=MT.couro,pai=this.g){const p=[];for(let i=0;i<=6;i++){const q=i/6*Math.PI/2;p.push(new THREE.Vector2(r-.015+Math.sin(q)*.015,-l/2+.015-Math.cos(q)*.015))}for(let i=0;i<=6;i++){const q=i/6*Math.PI/2;p.push(new THREE.Vector2(r-.015+Math.cos(q)*.015,l/2-.015+Math.sin(q)*.015))}p.unshift(new THREE.Vector2(.001,-l/2));p.push(new THREE.Vector2(.001,l/2));const ge=new THREE.LatheGeometry(p,28);ge.rotateX(Math.PI/2);const o=this.add(ge,m,pai);o.position.copy(c);return o}
 cil(r,l,m,z=0,pai=this.g){const ge=new THREE.CylinderGeometry(r,r,l,40);ge.rotateX(Math.PI/2);const o=this.add(ge,m,pai);o.position.z=z;return o}
 anilha(z,r,pai){const p=[[.026,-.016],[.05,-.02],[.06,-.012],[r*.8,-.01],[r*.86,-.019],[r*.97,-.019],[r,-.014],[r,.014],[r*.97,.019],[r*.86,.019],[r*.8,.01],[.06,.012],[.05,.02],[.026,.016]].map(a=>new THREE.Vector2(...a));const ge=new THREE.LatheGeometry(p,48);ge.rotateX(Math.PI/2);const o=this.add(ge,MT.disco,pai);o.position.z=z;const f=this.cil(r*.52,.0245,MT.cor,z,pai);f.scale.set(1,1,1);const d=this.cil(r*.46,.0255,MT.disco,z,pai);return o}
 barra(l=1.9,r=.2){const g=new THREE.Group();this.g.add(g);this.cil(.0135,l*.70,MT.aco,0,g);for(const s of[1,-1]){this.cil(.024,l*.15,MT.aco,s*(l*.35+l*.075),g);this.cil(.033,.022,MT.aco,s*l*.35,g);if(r)this.anilha(s*(l*.35+.038),r,g);if(r>.17)this.anilha(s*(l*.35+.082),r*.8,g)}return g}
 halter(){const g=new THREE.Group();this.g.add(g);this.cil(.0145,.15,MT.aco,0,g);for(const s of[1,-1]){const h=new THREE.CylinderGeometry(.056,.056,.075,6);h.rotateX(Math.PI/2);const o=this.add(h,MT.disco,g);o.position.z=.105*s;this.cil(.034,.079,MT.cor,.105*s,g)}return g}
 polia(c,pai=this.g){const o=this.cil(.055,.024,MT.disco,c.z,pai);o.position.copy(c);const p=this.cil(.018,.04,MT.aco,0,pai);p.position.copy(c);return o}
 cabo(f){const o=this.tubo(V(0,0,0),V(0,1,0),.0042,MT.cabo);this.fx.push((P,t,q)=>{const[a,b]=f(P,t,q);this.liga(o,a,b)});return o}
 // torre com pilha de pesos: sobe(P,t) devolve a altura em metros
 torre(x,z,sobe,h=1.95,n=12){const m=[];this.caixa(V(x,.035,z),.36,.07,.36,0,MT.quadro,.012);for(const s of[1,-1]){this.tubo(V(x,.05,z+.09*s),V(x,h,z+.09*s),.011,MT.aco);this.tubo(V(x-.15*0-.0,.05,z+.17*s),V(x,h,z+.17*s),.024)}this.tubo(V(x,h,z-.17),V(x,h,z+.17),.024);
  for(let i=0;i<n;i++){const o=this.caixa(V(x,.12+i*.036,z),.12,.032,.26,0,MT.disco,.004);m.push(o)}const k=Math.ceil(n*.45),haste=this.tubo(V(x,.5,z),V(x,h,z),.0042,MT.cabo);const pino=this.caixa(V(x,.12+(n-k)*.036,z+.135),.02,.014,.05,0,MT.cor,.004);
  this.fx.push((P,t,q)=>{const y=Math.max(0,sobe(P,t,q));m.forEach((o,i)=>o.position.y=.12+i*.036+(i>=n-k?y:0));pino.position.y=.12+(n-k)*.036+y;this.liga(haste,V(x,.12+n*.036+y,z),V(x,h,z))})}
 mostra(P,t,q){for(const f of this.fx)f(P,t,q)}
 limpa(){this.g.traverse(o=>o.geometry&&o.geometry.dispose());this.g.parent&&this.g.parent.remove(this.g)}}
