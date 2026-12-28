// Cena do exercício para o app: mesma luz, piso e movimento de demo-4d/index.html, sem o menu da demo.
// Usa three.min.js, corpo.js, motor.js e exercicios.js, carregados antes. Só uma cena por vez.
'use strict';
window.Cena4D=function(tela,{id,pasta,destaque,aoMudar,aoPronto,aoFalhar}){
const calmo=matchMedia('(prefers-reduced-motion: reduce)');
const rd=new THREE.WebGLRenderer({canvas:tela,antialias:true,powerPreference:'high-performance'});
rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.outputEncoding=THREE.sRGBEncoding;rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.0;
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,60);
// luz de estúdio refletida nos metais e na pele
{const e=new THREE.Scene(),cx=(c,k,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m)};const s=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({color:'#2a2826',side:THREE.BackSide}));e.add(s);cx('#fff6ea',9,0,9,0,9,.2,3);cx('#fff',7,8,5,5,.2,6,3);cx('#ffd9b8',5,-9,4,-4,.2,6,3);cx('#dfe8f5',3,-3,3,10,6,4,.2);cx('#6b6460',1,0,-3,0,20,.2,20);
 const p=new THREE.PMREMGenerator(rd);cena.environment=p.fromScene(e,.03).texture;p.dispose()}
for(const m of[...Object.values(MT),Motor.pele])m.envMapIntensity=.55;Motor.pele.envMapIntensity=.42;
cena.add(new THREE.HemisphereLight('#fff6ec','#6b5a4e',.42));
const sol=new THREE.DirectionalLight('#fff3e4',1.32);sol.position.set(2.2,4.6,2.8);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-2.1,right:2.1,top:2.6,bottom:-1.9,near:1,far:11});sol.shadow.radius=5;sol.shadow.bias=-.0004;sol.shadow.normalBias=.012;cena.add(sol,sol.target);
const contra=new THREE.DirectionalLight('#ffc79a',.95);contra.position.set(-3.2,2.6,-3.4);cena.add(contra);
// piso emborrachado e fundo infinito
{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#39383a';x.fillRect(0,0,512,512);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5200;i++){const v=r();x.fillStyle=v<.10?'#a35a38':v<.3?'#77777a':v<.6?'#2b2a2c':'#47464a';x.globalAlpha=.75;x.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}x.globalAlpha=1;x.strokeStyle='#232224';x.lineWidth=3;x.strokeRect(0,0,512,512);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,7);t.encoding=THREE.sRGBEncoding;t.anisotropy=rd.capabilities.getMaxAnisotropy();
 const p=new THREE.Mesh(new THREE.CircleGeometry(3.5,80),new THREE.MeshStandardMaterial({map:t,roughness:.9,envMapIntensity:.3}));p.rotation.x=-Math.PI/2;p.receiveShadow=true;cena.add(p);
 const g=document.createElement('canvas');g.width=4;g.height=256;const y=g.getContext('2d'),l=y.createLinearGradient(0,0,0,256);l.addColorStop(0,'#8b8a88');l.addColorStop(.42,'#a5a3a0');l.addColorStop(.52,'#8d8b89');l.addColorStop(1,'#6a6867');y.fillStyle=l;y.fillRect(0,0,4,256);const f=new THREE.CanvasTexture(g);const b=new THREE.Mesh(new THREE.SphereGeometry(24,32,24),new THREE.MeshBasicMaterial({map:f,side:THREE.BackSide,toneMapped:false,depthWrite:false}));f.encoding=THREE.sRGBEncoding;cena.add(b);
 const a=new THREE.Mesh(new THREE.RingGeometry(3.5,3.58,96),new THREE.MeshStandardMaterial({color:cor(destaque),roughness:.7}));a.rotation.x=-Math.PI/2;a.position.y=.001;cena.add(a)}
cena.add(Motor.grupo);Motor.grupo.visible=false;
const anel=new THREE.Mesh(new THREE.TorusGeometry(.13,.010,12,56),new THREE.MeshBasicMaterial({color:cor('#E5202C'),depthTest:false,transparent:true,toneMapped:false}));anel.renderOrder=9;cena.add(anel);


MT.cor.color.copy(cor(destaque));

/* ---------- qualidade: cai sozinha se o aparelho não der conta ---------- */
const NIVEIS=[[2,2048],[1.5,1024],[1.1,512],[.8,0]],chave='4d-nivel';
let nivel=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4?1:0;
try{const n=sessionStorage.getItem(chave);if(n!==null&&NIVEIS[+n])nivel=+n}catch(_){}
function qualidade(){const[px,sb]=NIVEIS[nivel];rd.setPixelRatio(Math.min(devicePixelRatio||1,px));sol.castShadow=sb>0;if(sb){sol.shadow.mapSize.set(sb,sb);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}}
let soma=0,conta=0,espera=12;
function vigia(ms){if(espera>0){espera--;return}if(ms>400)return;soma+=ms;if(++conta<40)return;const media=soma/conta;soma=conta=0;
 if(media>36&&nivel<NIVEIS.length-1){nivel++;espera=12;try{sessionStorage.setItem(chave,nivel)}catch(_){}qualidade();medir()}}

/* ---------- estado ---------- */
const x=EX.find(e=>e.id===id);if(!x)throw new Error('Exercício não encontrado: '+id);
const COR={certo:cor('#FF4A12'),errado:cor('#F01522')},total=()=>x.tempo||(typeof x.dose[1]==='number'?x.dose[1]:0);
let erro=null,T=0,rep=1,play=!calmo.matches,lento=false,az=x.cam[2],azA=az,el=.13,elA=.13,ult=0,W=1,H=1,pronto=false,visivel=true,fim=false;
if(!play)T=1.4;
const kit=new Kit();x.monta(kit);cena.add(kit.g);Motor.maos(!!x.aberta);
function pinta(){erro==null?Motor.musculos(x.pr,x.se):Motor.musculos(x.erros[erro][3]);Motor.U.uCor.value=erro==null?COR.certo:COR.errado}
let pega=null;
tela.onpointerdown=e=>{pega=[e.clientX,az,e.clientY,el];azA=az;tela.setPointerCapture(e.pointerId)};
tela.onpointermove=e=>{if(!pega)return;azA=az=pega[1]-(e.clientX-pega[0])*.009;if(e.pointerType==='mouse')elA=el=Math.max(0,Math.min(1.2,pega[3]+(e.clientY-pega[2])*.005));pede()};
tela.onpointerup=tela.onpointercancel=()=>{pega=null};
tela.addEventListener('webglcontextlost',perdeu);
function perdeu(e){e.preventDefault();if(!fim)aoFalhar()}

/* ---------- movimento ---------- */
const CIC=3.8,lisa=a=>a*a*a*(a*(a*6-15)+10);
function fase(){if(x.ciclo){const c=(T/x.ciclo)%1;return[c,0,.55+.3*Math.sin(T*6)]}if(x.tempo)return[.5+.5*Math.sin(T*1.6),0,.8+.12*Math.sin(T*9)];
 const u=(T%CIC)/CIC;let t,f;if(u<.42){t=lisa(u/.42);f=0}else if(u<.50){t=1;f=0}else if(u<.93){t=1-lisa((u-.5)/.43);f=1}else{t=0;f=1}
 const sobe=x.des?f===1:f===0,vel=u<.42?Math.sin(u/.42*Math.PI):u>.5&&u<.93?Math.sin((u-.5)/.43*Math.PI):.4;return[t,f,sobe?.45+.55*Math.max(vel,x.des?0:t):.28+.2*(x.des?t:1-t)]}
let antes='',pul=.4;
function quadro(){const[t,f,c]=fase(),o=x.pose(t,erro);let P=Motor.posar(o);
 if(x.piso){let m=9;for(const s of'RL')m=Math.min(m,P['bola'+s].y-.045,P['torn'+s].y-Motor.AY);const d=x.piso-m;o.quadril.y+=d>0?d:d*.45;P=Motor.posar(o)}
 kit.mostra(P,t,o);pul+=(c-pul)*.2;Motor.U.uPulso.value=pul;
 const fz=x.fases[f],n=x.ciclo?0:x.tempo?Math.floor(T%x.tempo)+1:rep,ch=n+fz.join('|')+erro;if(ch!==antes){antes=ch;aoMudar({titulo:fz[0],dica:fz[1],numero:n})}
 const tg=Math.tan(12*Math.PI/180),asp=W/H,r=x.cam[1],d=Math.max(r*1.13/tg,r*(x.larg||.86)/(tg*asp)),cy=x.cam[0]-r*.07,cx=x.cx||0;
 cam.position.set(cx+Math.sin(az)*Math.cos(el)*d,Math.max(.12,cy+Math.sin(el)*d),Math.cos(az)*Math.cos(el)*d);cam.lookAt(cx,cy,0);sol.target.position.set(cx,.6,0);sol.position.set(cx+2.2,4.6,2.8);
 anel.visible=erro!=null;if(erro!=null){const j=x.erros[erro][4];anel.position.copy(j==='joelhos'?P.meio('joelho'):P[j]);anel.scale.setScalar(j==='joelhos'?1.7:1.15);anel.quaternion.copy(cam.quaternion)}
 rd.render(cena,cam)}
let raf=0;const pede=()=>{if(!raf&&pronto&&!fim)raf=requestAnimationFrame(passo)};
function passo(n){raf=0;const bruto=n-ult,dt=Math.min(.05,bruto/1000||0);ult=n;if(play){vigia(bruto);const a=Math.floor(T/CIC);T+=dt*(lento?.4:1);if(!x.ciclo&&!x.tempo&&Math.floor(T/CIC)>a)rep=rep%total()+1}
 const k=calmo.matches?1:Math.min(1,dt*6);az+=(azA-az)*k;el+=(elA-el)*k;quadro();if(play&&visivel&&!document.hidden||Math.abs(azA-az)+Math.abs(elA-el)>.003)pede()}
const volta=()=>{espera=12;pede()};document.addEventListener('visibilitychange',volta);
const medir=()=>{const r=tela.parentElement.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);rd.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();pede()};
const ro=new ResizeObserver(medir),io=new IntersectionObserver(l=>{visivel=l[l.length-1].isIntersecting;volta()});
qualidade();pinta();medir();ro.observe(tela.parentElement);io.observe(tela);

const TL=new THREE.TextureLoader(),tx=n=>new Promise((s,e)=>TL.load(pasta+'/'+n,s,undefined,e));
(Motor.pele.map?Promise.resolve():Promise.all([tx('pele.jpg'),tx('poros.jpg')]).then(([a,b])=>{a.encoding=THREE.sRGBEncoding;a.anisotropy=8;Motor.pele.map=a;Motor.pele.bumpMap=b;Motor.pele.needsUpdate=true}).catch(()=>{Motor.pele.color.set('#8a5a3c')}))
 .then(()=>{if(fim)return;Motor.grupo.visible=true;pronto=true;aoPronto();pede()});

return{
 erro(e){erro=e;T=play?0:1.6;rep=1;azA=e==null?x.cam[2]:x.erros[e][5];pinta();pede()},
 play(v){play=v;volta()},lento(v){lento=v},vista(g){azA=g*Math.PI/180;elA=.13;pede()},
 estado:()=>({nivel,pronto,play,rep}),
 destroi(){fim=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',volta);tela.removeEventListener('webglcontextlost',perdeu);tela.onpointerdown=tela.onpointermove=tela.onpointerup=tela.onpointercancel=null;
  kit.limpa();cena.remove(Motor.grupo);cena.environment&&cena.environment.dispose();cena.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()});rd.dispose();rd.forceContextLoss()}
}};
