// Fotografa cada exercício com fundo transparente para as listas do app (public/fotos/<id>.webp).
// Rode só quando um exercício mudar: npm run 4d && node ferramentas/miniaturas.mjs [ids separados por vírgula]
// Precisa do Playwright e do Python com Pillow.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire("/")("playwright");
const raiz = new URL("../", import.meta.url), { pasta, lista } = JSON.parse(readFileSync(new URL("lib/exercicios.json", raiz)));
// Com TAM=900 grava em <id>-g.webp, para a tela de entrada.
const tam = Number(process.env.TAM || 320), tela = Math.max(420, tam);
const ids = process.argv[2]?.split(",") ?? lista.map((e) => e.id), saida = mkdtempSync(join(tmpdir(), "fotos-"));
const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await nav.newPage({ viewport: { width: tela, height: tela } });
p.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
await p.route("http://foto/**", (r) => {
  const a = new URL(r.request().url()).pathname;
  return a === "/" ? r.fulfill({ contentType: "text/html", body: `<canvas id=c width=${tela} height=${tela}></canvas>` }) : r.fulfill({ path: fileURLToPath(new URL(`public${a}`, raiz)) });
});
await p.goto("http://foto/");
for (const a of ["three.min", "corpo", "motor", "exercicios"]) await p.addScriptTag({ url: `http://foto${pasta}/${a}.js` });
await p.addScriptTag({ content: `
var rd=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,alpha:true,preserveDrawingBuffer:true});rd.setClearColor(0,0);
rd.outputEncoding=THREE.sRGBEncoding;rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.15;
var cn=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,60);
{const e=new THREE.Scene(),cx=(c,k,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m)};
e.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({color:'#4a4846',side:THREE.BackSide})));cx('#fff6ea',9,0,9,0,9,.2,3);cx('#fff',7,8,5,5,.2,6,3);cx('#ffd9b8',5,-9,4,-4,.2,6,3);cx('#dfe8f5',3,-3,3,10,6,4,.2);
cn.environment=new THREE.PMREMGenerator(rd).fromScene(e,.03).texture}
for(const m of[...Object.values(MT),Motor.pele])m.envMapIntensity=.7;Motor.pele.envMapIntensity=.42;
MT.cor.color.copy(cor('#C9CDD0'));
cn.add(new THREE.HemisphereLight('#fff6ec','#6b5a4e',.5));const sl=new THREE.DirectionalLight('#fff3e4',1.35);sl.position.set(2.2,4.6,2.8);cn.add(sl);const ct=new THREE.DirectionalLight('#ffe0c4',1);ct.position.set(-3.2,2.6,-3.4);cn.add(ct);cn.add(Motor.grupo);
var tl=new THREE.TextureLoader(),tx=n=>new Promise((s,e)=>tl.load('${pasta}/'+n,s,undefined,e));
var pele=Promise.all([tx('pele.jpg'),tx('poros.jpg')]).then(([a,b])=>{a.encoding=THREE.sRGBEncoding;Motor.pele.map=a;Motor.pele.bumpMap=b;Motor.pele.needsUpdate=true});
function foto(id){const x=EX.find(e=>e.id===id),k=new Kit();x.monta(k);cn.add(k.g);Motor.maos(!!x.aberta);Motor.musculos(x.pr,x.se);Motor.U.uCor.value=cor('#FF4A12');Motor.U.uPulso.value=.75;
 const t=x.ciclo?.2:x.tempo?.5:.55,o=x.pose(t,null);let P=Motor.posar(o);
 if(x.piso){let m=9;for(const s of'RL')m=Math.min(m,P['bola'+s].y-.045,P['torn'+s].y-Motor.AY);const d=x.piso-m;o.quadril.y+=d>0?d:d*.45;P=Motor.posar(o)}k.mostra(P,t,o);
 const tg=Math.tan(12*Math.PI/180),r=x.cam[1],d=Math.max(r*1.1/tg,r*(x.larg||.86)/tg),cy=x.cam[0]-r*.02,cx=x.cx||0,az=x.cam[2],el=.13;
 cam.position.set(cx+Math.sin(az)*Math.cos(el)*d,Math.max(.12,cy+Math.sin(el)*d),Math.cos(az)*Math.cos(el)*d);cam.lookAt(cx,cy,0);rd.render(cn,cam);
 const u=document.getElementById('c').toDataURL('image/png');cn.remove(k.g);k.limpa();return u}` });
await p.evaluate("pele");
for (const id of ids) writeFileSync(join(saida, `${id}.png`), Buffer.from((await p.evaluate(`foto(${JSON.stringify(id)})`)).split(",")[1], "base64"));
await nav.close();
// Corta a sobra transparente, centraliza em um quadrado e grava leve.
execFileSync("python3", ["-c", `
import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):
    m=Image.open(f).convert('RGBA');m=m.crop(m.getbbox());l=int(max(m.size)*1.04);q=Image.new('RGBA',(l,l));q.paste(m,((l-m.width)//2,(l-m.height)//2))
    q.resize((int(sys.argv[3]),)*2,Image.LANCZOS).save(os.path.join(sys.argv[2],os.path.basename(f)[:-4]+('-g' if int(sys.argv[3])>320 else '')+'.webp'),quality=78,method=6)
`, saida, fileURLToPath(new URL("public/fotos", raiz)), String(tam)]);
rmSync(saida, { recursive: true });
console.log(`${ids.length} fotos em public/fotos`);
