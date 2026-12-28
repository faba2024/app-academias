// Fotografa os exercícios dentro de uma academia montada em 3D: luz de cena, piso com sombra e aparelhos desfocados ao fundo.
// Grava public/fotos/<id>.webp (quadrada, para listas) e public/fotos/capa-<nome>.webp (em pé, para as aberturas).
// Rode só quando um exercício mudar: npm run 4d && node ferramentas/fotografar.mjs [ids ou capas separados por vírgula]
// Precisa do Playwright e do Python com Pillow e numpy.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire("/")("playwright");
const raiz = new URL("../", import.meta.url), { pasta, lista } = JSON.parse(readFileSync(new URL("lib/exercicios.json", raiz)));
// nome: [exercício, ângulo em graus, altura da câmera, aproximação, deslocamento lateral, deslocamento vertical, momento]
const CAPAS = {
  entrada: ["remada-curvada", 38, .0, .8, .03, .1, .5], peito: ["supino-inclinado", 50, .1, .8, 0, .08, .5], costas: ["puxada-frontal", 150, .04, .66, 0, .13, .55],
  ombros: ["desenvolvimento", 38, .0, .7, 0, .06, .5], bracos: ["rosca-direta", 40, .02, .6, 0, -.14, .6], pernas: ["agachamento", 42, .0, .78, 0, .04, .5],
  abdomen: ["prancha", 48, .06, .98, 0, .1, .5], cardio: ["esteira", 48, .02, .78, 0, .02, .2], gluteos: ["elevacao-pelvica", 50, .08, .8, 0, .08, .55],
};
const pedido = process.argv[2]?.split(","), saida = mkdtempSync(join(tmpdir(), "fotos-"));
const alvos = [
  ...Object.entries(CAPAS).map(([n, c]) => ({ nome: `capa-${n}`, id: c[0], l: 960, a: 1200, capa: c.slice(1) })),
  ...lista.map((e) => ({ nome: e.id, id: e.id, l: 760, a: 760 })),
].filter((t) => !pedido || pedido.includes(t.nome));
const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function estudio(fila) {
  const p = await nav.newPage();
  p.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
  await p.route("http://foto/**", (r) => {
    const a = new URL(r.request().url()).pathname;
    return a === "/" ? r.fulfill({ contentType: "text/html", body: "<canvas id=c></canvas>" }) : r.fulfill({ path: fileURLToPath(new URL(`public${a}`, raiz)) });
  });
  await p.goto("http://foto/");
  for (const a of ["three.min", "corpo", "motor", "exercicios"]) await p.addScriptTag({ url: `http://foto${pasta}/${a}.js` });
  await p.addScriptTag({ content: `
var rd=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,alpha:true,preserveDrawingBuffer:true});
rd.outputEncoding=THREE.sRGBEncoding;rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.12;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;
var cn=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,60);
{const e=new THREE.Scene(),cx=(c,k,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m)};
e.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({color:'#24262a',side:THREE.BackSide})));cx('#fff6ea',9,0,9,0,9,.2,3);cx('#eaf2ff',8,8,5,-5,.2,6,3);cx('#ffe2c4',6,-9,4,-4,.2,6,3);cx('#dfe8f5',2.4,-3,3,10,6,4,.2);
cn.environment=new THREE.PMREMGenerator(rd).fromScene(e,.03).texture}
for(const m of[...Object.values(MT),Motor.pele])m.envMapIntensity=.75;Motor.pele.envMapIntensity=.4;MT.cor.color.copy(cor('#C9CDD0'));
cn.add(new THREE.HemisphereLight('#e8eefc','#3a322b',.28));
// As luzes giram com a câmera: principal de lado e duas de contorno por trás, para separar o corpo do fundo.
var luz=(c,f,s)=>{const l=new THREE.DirectionalLight(c,f);if(s){l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.5,far:14});l.shadow.bias=-.0006;l.shadow.normalBias=.02;l.shadow.radius=4}cn.add(l,l.target);return l};
var L1=luz('#fff1df',1.75,1),L2=luz('#dfeaff',2.1),L3=luz('#ffd2a6',1.3);
// Sala: piso emborrachado com granulado, paredes escuras e luminárias compridas.
var sala=new THREE.Group();cn.add(sala);
{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#3a3b3e';g.fillRect(0,0,1024,1024);let s=7;const al=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<9000;i++){const v=40+al()*70|0;g.fillStyle='rgb('+v+','+v+','+(v+3)+')';g.fillRect(al()*1024,al()*1024,1+al()*2.4,1+al()*2.4)}g.strokeStyle='#1c1d1f';g.lineWidth=5;g.strokeRect(0,0,1024,1024);
const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,16);t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(24,24),new THREE.MeshStandardMaterial({map:t,color:cor('#7d7f86'),roughness:.55,envMapIntensity:.45}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;sala.add(m)}
var fundo=new THREE.Group();sala.add(fundo);
{const pr=new THREE.MeshStandardMaterial({color:cor('#26282c'),roughness:.9,envMapIntensity:.4}),lp=new THREE.MeshBasicMaterial({color:new THREE.Color('#fff2dd').multiplyScalar(4)}),es=new THREE.MeshStandardMaterial({color:cor('#46505a'),roughness:.16,metalness:.9});
const b=(m,w,h,d,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);fundo.add(o)};
b(pr,16,4.4,.2,0,2.2,-7);b(pr,.2,4.4,16,-8,2.2,0);b(pr,.2,4.4,16,8,2.2,0);
for(let i=-3;i<=3;i++){b(es,1.9,2.1,.05,i*2.15,1.35,-6.88)}for(let i=-2;i<=2;i++)b(lp,.09,.05,6,i*2.6,3.5,-3.6);b(lp,14,.05,.06,0,2.62,-6.85)}
var LUGAR=[['crossover',-3.6,-4.6,.3],['smith',.2,-5,0],['leg-press',3.7,-4.4,-.6],['hack',-5.6,-2,1.1],['supino-reto',5.6,-1.8,-1],['cadeira-extensora',1.9,-3.4,.4],['bicicleta',-1.7,-3.5,-.5]];
for(const [id,x,z,r] of LUGAR){const e=EX.find(e=>e.id===id),k=new Kit();e.monta(k);const o=e.pose(.3,null);k.mostra(Motor.posar(o),.3,o);k.g.position.set(x,0,z);k.g.rotation.y=r;k.g.userData.id=id;fundo.add(k.g)}
fundo.traverse(m=>{if(m.isMesh)m.castShadow=false});cn.add(Motor.grupo);
var tl=new THREE.TextureLoader(),tx=n=>new Promise((s,e)=>tl.load('${pasta}/'+n,s,undefined,e));
var pele=Promise.all([tx('pele.jpg'),tx('poros.jpg')]).then(([a,b])=>{a.encoding=THREE.sRGBEncoding;Motor.pele.map=a;Motor.pele.bumpMap=b;Motor.pele.needsUpdate=true});
function foto(q){rd.setPixelRatio(1);rd.setSize(q.l,q.a,false);cam.aspect=q.l/q.a;
 const x=EX.find(e=>e.id===q.id),k=new Kit(),cp=q.capa;x.monta(k);cn.add(k.g);k.g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});
 Motor.maos(!!x.aberta);Motor.musculos(x.pr,x.se);Motor.U.uCor.value=cor('#FF4A12');Motor.U.uPulso.value=cp?.1:.6;Motor.U.uForca.value=cp?0:.9;
 const t=cp?cp[5]:x.ciclo?.2:x.tempo?.5:.55,o=x.pose(t,null);let P=Motor.posar(o);
 if(x.piso){let m=9;for(const s of'RL')m=Math.min(m,P['bola'+s].y-.045,P['torn'+s].y-Motor.AY);const d=x.piso-m;o.quadril.y+=d>0?d:d*.45;P=Motor.posar(o)}k.mostra(P,t,o);
 // Enquadra pelo tamanho real de corpo e aparelho.
 const az=cp?cp[0]*Math.PI/180:x.cam[2],el=cp?cp[1]:.1,cx=x.cx||0,cy=x.cam[0],r=x.cam[1],tg=Math.tan(cam.fov*Math.PI/360);
 const d=cp?Math.max(r*1.02/tg,r*(x.larg||.86)*.8/(tg*cam.aspect))*cp[2]:Math.max(r*1.04/tg,r*(x.larg||.86)*.98/tg);
 const dx=Math.sin(az),dz=Math.cos(az),mira=V(cx,cy+(cp?0:-r*.02),0);
 cam.position.set(cx+dx*Math.cos(el)*d,Math.max(.22,cy+Math.sin(el)*d),dz*Math.cos(el)*d);cam.lookAt(mira);
 if(cp)cam.setViewOffset(q.l,q.a,cp[3]*q.l,cp[4]*q.a,q.l,q.a);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
 // A sala fica sempre atrás do corpo, vista pela câmera.
 sala.rotation.y=az;sala.position.set(cx,0,0);for(const g of fundo.children)if(g.userData.id)g.visible=g.userData.id!==q.id;
 const lado=(l,a,h,f)=>{l.position.set(cx+Math.sin(az+a)*f,cy+h,Math.cos(az+a)*f);l.target.position.set(cx,cy,0)};lado(L1,.85,3.6,3.2);lado(L2,2.5,2.4,3.6);lado(L3,-2.45,2,3.6);
 const tira=()=>{rd.render(cn,cam);return document.getElementById('c').toDataURL('image/png')};
 rd.setClearColor(0x15161a,1);const cheia=tira();Motor.grupo.visible=k.g.visible=false;const vazia=tira();
 Motor.grupo.visible=k.g.visible=true;sala.visible=false;rd.setClearColor(0,0);const so=tira();sala.visible=true;
 const pe=V(cx,0,0).project(cam),lg=V(cx-dx*2.6,0,-dz*2.6).project(cam);cn.remove(k.g);k.limpa();return{cheia,vazia,so,pe:(1-pe.y)/2,longe:(1-lg.y)/2}}` });
  await p.evaluate("pele");
  for (let t; (t = fila.shift());) {
    const r = await p.evaluate(`foto(${JSON.stringify(t)})`), d = join(saida, t.nome);
    mkdirSync(d);
    for (const n of ["cheia", "vazia", "so"]) writeFileSync(join(d, `${n}.png`), Buffer.from(r[n].split(",")[1], "base64"));
    writeFileSync(join(d, "m.json"), JSON.stringify({ pe: r.pe, longe: r.longe, capa: !!t.capa }));
  }
}
await Promise.all(Array.from({ length: Math.min(3, alvos.length) }, () => estudio(alvos)));
await nav.close();
// Junta: fundo desfocado, piso nítido perto dos pés e o corpo por cima.
execFileSync("python3", ["-c", `
import sys,glob,os,json
import numpy as np
from PIL import Image,ImageFilter
for d in glob.glob(sys.argv[1]+'/*'):
    ab=lambda n:Image.open(d+'/'+n+'.png');m=json.load(open(d+'/m.json'));so=ab('so').convert('RGBA');w,h=so.size
    f=np.asarray(ab('vazia').convert('RGB').filter(ImageFilter.GaussianBlur(w*.0085)),float);c=np.asarray(ab('cheia').convert('RGB'),float)
    y=np.arange(h)/h;k=np.clip((y-m['longe'])/max(.02,(m['pe']-m['longe'])*.75),0,1)[:,None,None];k=k*k*(3-2*k)
    b=f*(1-k)+c*k;s=np.asarray(so,float);a=s[...,3:]/255;r=b*.92*(1-a)+s[...,:3]*a
    xx,yy=np.meshgrid(np.linspace(-1,1,w),np.linspace(-1,1,h));v=1-.2*np.clip(xx*xx+yy*yy-.5,0,1);r=np.clip(r*v[...,None],0,255)
    im=Image.fromarray(r.astype('uint8'));n=os.path.basename(d)
    if not m['capa']:im=im.resize((600,600),Image.LANCZOS)
    im.save(os.path.join(sys.argv[2],n+'.webp'),quality=80 if m['capa'] else 76,method=6)
`, saida, fileURLToPath(new URL("public/fotos", raiz))]);
rmSync(saida, { recursive: true });
console.log("Fotos prontas em public/fotos");
