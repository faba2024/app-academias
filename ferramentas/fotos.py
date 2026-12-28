# Fotografa os exercícios (início, ponto máximo, erro 1, erro 2) para conferir com os olhos.
# Uso: pip install playwright pillow && playwright install chromium
#      python ferramentas/fotos.py                  -> todos
#      python ferramentas/fotos.py leg-press,stiff  -> só esses
import sys,io,os,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');FORA=os.path.join(RAIZ,'fotos');os.makedirs(FORA,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=RAIZ));threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1680,'height':420});pg.on('pageerror',lambda e:print('ERRO',e))
    pg.goto(f'http://127.0.0.1:{sv.server_port}/ferramentas/fotos.html');pg.wait_for_function('window.pronto',timeout=60000)
    ids=sys.argv[1].split(',') if len(sys.argv)>1 else pg.evaluate('EX.map(e=>e.id)')
    for i in ids:
        pg.evaluate('i=>linha(i)',i);m=Image.open(io.BytesIO(pg.locator('#c').screenshot())).convert('RGB');ImageDraw.Draw(m).text((8,6),i,fill='yellow');m.save(os.path.join(FORA,i+'.jpg'),quality=85)
    print(len(ids),'fotos em',os.path.abspath(FORA))
