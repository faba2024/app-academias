# Gera corpo.js, pele.jpg e poros.jpg a partir da base MakeHuman (CC0).
# Uso: pip install numpy scipy opencv-python-headless && python ferramentas/gerar_corpo.py
import json,numpy as np,cv2,base64
from scipy.ndimage import gaussian_filter1d
import os
AQUI=os.path.dirname(os.path.abspath(__file__));SAIDA=os.path.join(AQUI,'..','demo-4d','')
D=os.path.join(AQUI,'makehuman','');T=D+'targets/macrodetails/'
rig=json.load(open(D+'rigs/default.mhskel'));bn=rig['bones'];W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
V=[];vt=[];F=[];g='';grp={}
for l in open(D+'3dobjs/base.obj'):
    p=l.split()
    if not p:continue
    if p[0]=='v':V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt':vt.append([float(x) for x in p[1:3]])
    elif p[0]=='g':g=p[1]
    elif p[0]=='f':
        q=[tuple(int(y or 0)-1 for y in x.split('/')[:2]) for x in p[1:]]
        if g=='body':F.append(q)
        else: grp.setdefault(g,set()).update(i[0] for i in q)
V=np.array(V);vt=np.array(vt)
def targ(f,w):
    for l in open(T+f):
        if l[0]=='#' or not l.strip():continue
        a=l.split();V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
targ('caucasian-male-young.target',.55);targ('african-male-young.target',.45)
targ('universal-male-young-maxmuscle-averageweight.target',.92);targ('universal-male-young-averagemuscle-averageweight.target',.08)
targ('proportions/male-young-maxmuscle-averageweight-idealproportions.target',.72);targ('proportions/male-young-averagemuscle-averageweight-idealproportions.target',.28)
P=np.c_[V[:,2],V[:,1],-V[:,0]]          # x frente, y cima, z direita
body=np.array(sorted({i[0] for f in F for i in f}))
h=P[body,1].max()-P[body,1].min();S=1.76/h;P*=S;P[:,1]-=P[body,1].min()
J=lambda n:P[rig['joints'][n]].mean(0)
H=lambda b:J(bn[b]['head']);TL=lambda b:J(bn[b]['tail'])
N0=len(P)
# ---- ossos reduzidos
NB=['quadril','lombar','dorsal','torax','pescoco','cabeca']+[b+s for s in'RL' for b in['clav','braco1_','braco2_','ante1_','ante2_','mao','coxa1_','coxa2_','perna','pe','dedos']]
ix={n:i for i,n in enumerate(NB)}
def red(n):
    s=n[-1] if n[-2:] in('.L','.R') else ''
    c=n.split('.')[0]
    if c.startswith(('finger','metacarpal','wrist')):return'mao'+s
    for a,b in[('toe','dedos'),('foot','pe'),('lowerleg','perna'),('upperleg01','coxa1_'),('upperleg02','coxa2_'),('clavicle','clav'),('shoulder01','clav'),('upperarm01','braco1_'),('upperarm02','braco2_'),('lowerarm01','ante1_'),('lowerarm02','ante2_')]:
        if c.startswith(a):return b+s
    if c in('root','pelvis'):return'quadril'
    if c in('spine05','spine04'):return'lombar'
    if c in('spine03','spine02'):return'dorsal'
    if c in('spine01','breast'):return'torax'
    if c.startswith('neck'):return'pescoco'
    return'cabeca'
w=np.zeros((N0,len(NB)))
full={}
for b,l in W.items():
    if b not in bn:continue
    k=ix[red(b)]
    for i,x in l:w[int(i),k]+=x
    full[b]=l
s=w.sum(1);w[s==0,0]=1;w/=w.sum(1,keepdims=True)
# ---- punho fechado
def rot(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
G=np.pi/180;Q=P.copy();mao={}
for s in'RL':
    pul=H('wrist.'+s);k=[H(f'finger{f}-1.{s}') for f in range(2,6)];mid=(k[1]+k[2])/2
    d=mid-pul;d/=np.linalg.norm(d)
    ac=k[0]-k[3];ac-=d*(ac@d);ac/=np.linalg.norm(ac)     # do mindinho para o indicador
    tip=TL('finger3-3.'+s)
    n=np.cross(d,ac);n/=np.linalg.norm(n)
    if n@(tip-mid)<0:n=-n                                   # normal da palma
    sg=np.sign(np.cross(ac,d)@n)                          # rotação + leva d para n
    M={}
    for f in range(2,6):
        R=np.eye(3);t=np.zeros(3)
        for j,a in zip((1,2,3),(44,56,60)):
            b=f'finger{f}-{j}.{s}';hd=H(b);r=rot(R@ac,sg*a*G);hp=R@hd+t;R2=r@R;t=hp-R2@hd;R=R2;M[b]=(R,t)
    R=np.eye(3);t=np.zeros(3)
    ax0=d
    for j,(ax,a) in zip((1,2,3),((d*.75-ac*.0+n*.0,-48*sg if False else 0),(ac,22*sg),(ac,38*sg))):
        b=f'finger1-{j}.{s}';hd=H(b)
        if j==1:
            # polegar dobra por cima dos dedos: leva a direção atual para (frente+palma-indicador)
            cur=TL('finger1-3.'+s)-hd;cur/=np.linalg.norm(cur);al=d*.42+n*.72-ac*.38;al/=np.linalg.norm(al)
            c=np.cross(cur,al);r=rot(c,np.arctan2(np.linalg.norm(c),cur@al)*.85)
        else:
            q=-np.cross(n*0+ac,d);r=rot(ac*.5+d*.6,sg*(-1)*a*G*sg*.0+0) if False else rot(R@(-n*.0+ac),sg*a*.5*G)
        hp=R@hd+t;R2=r@R;t=hp-R2@hd;R=R2;M[b]=(R,t)
    acc=np.zeros((N0,3));ws=np.zeros(N0)
    for b,(R,t) in M.items():
        for i,x in full.get(b,[]):acc[int(i)]+=x*(R@P[int(i)]+t);ws[int(i)]+=x
    m=ws>0;Q[m]=acc[m]+(1-np.clip(ws[m],0,1))[:,None]*P[m]
    cen=mid*1+n*.037-d*.005
    mao[s]=dict(pulso=pul.tolist(),d=d.tolist(),ac=ac.tolist(),n=n.tolist(),centro=cen.tolist(),palma=(pul+d*.07+n*.018).tolist())
# ---- juntas
jt=dict(quadril=H('spine05'),lombar=H('spine05'),dorsal=H('spine03'),torax=H('spine01'),pescoco=H('neck01'),cabeca=H('head'),topo=TL('head'),olhoR=H('eye.R'),olhoL=H('eye.L'))
for s in'RL':jt.update({'clav'+s:H('clavicle.'+s),'ombro'+s:H('upperarm01.'+s),'cot'+s:H('lowerarm01.'+s),'pulso'+s:H('wrist.'+s),'coxa'+s:H('upperleg01.'+s),'joelho'+s:H('lowerleg01.'+s),'torn'+s:H('foot.'+s),'bola'+s:H('toe2-1.'+s),'ponta'+s:TL('toe2-3.'+s) if 'toe2-3.'+s in bn else TL('toe2-1.'+s)})
# ---- malha: vértices por (v,vt)
key={};tri=[];
def vid(i):
    if i not in key:key[i]=len(key)
    return key[i]
cot={s:jt['torn'+s] for s in'RL'}
def pe_escondido(f):
    c=P[[i[0] for i in f]];s='R' if c[:,2].mean()>0 else'L';return c[:,1].max()<jt['torn'+s][1]+.012
for f in F:
    if pe_escondido(f):continue
    a=[vid(i) for i in f];tri.append([a[0],a[1],a[2]])
    if len(a)==4:tri.append([a[0],a[2],a[3]])
tri=np.array(tri);ks=list(key);vi=np.array([k[0] for k in ks]);ti=np.array([k[1] for k in ks]);uv=vt[ti]
# suavizar a virilha e o short
allT=np.array([[f[a][0] for a in t] for f in F for t in((0,1,2),(0,2,3)) if len(f)==4 or t==(0,1,2)])
def realce(X,k,it):
    A=np.zeros_like(X);c=np.zeros(N0);e=np.unique(np.sort(np.concatenate([allT[:,[0,1]],allT[:,[1,2]],allT[:,[2,0]]]),1),axis=0)
    np.add.at(c,e[:,0],1);np.add.at(c,e[:,1],1);Y=X.copy()
    for _ in range(it):
        A[:]=0;np.add.at(A,e[:,0],Y[e[:,1]]);np.add.at(A,e[:,1],Y[e[:,0]]);Y=np.where(c[:,None]>0,.4*Y+.6*A/np.maximum(c,1)[:,None],Y)
    return X-Y
def norm(X):
    n=np.zeros_like(X);t=allT;c=np.cross(X[t[:,1]]-X[t[:,0]],X[t[:,2]]-X[t[:,0]])
    for k in range(3):np.add.at(n,t[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
msk=1-np.clip(w[:,ix['cabeca']]+w[:,ix['pescoco']]+sum(w[:,ix[k+q]] for q in'RL' for k in('mao','pe','dedos')),0,1)
dt_=realce(P,1,12);nn_=norm(P);am=(dt_*nn_).sum(1);am=np.clip(am-np.clip(am,-.0004,.0004),-.006,.006)
P[body]+=(nn_*am[:,None]*1.15*msk[:,None])[body]
n0=norm(P)
if (n0[body]*(P[body]-P[body].mean(0))).sum()<0: print('normais invertidas')
nb=[set() for _ in range(N0)]
for t in allT:
    for a in range(3):nb[t[a]].update((t[(a+1)%3],t[(a+2)%3]))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
yh=jt['coxaR'][1];
def short(X,W_):
    # 1 dentro do short
    coxa=W_[:,ix['coxa1_R']]+W_[:,ix['coxa2_R']]+W_[:,ix['coxa1_L']]+W_[:,ix['coxa2_L']];tr=W_[:,0]+W_[:,1]+W_[:,2]
    kn=jt['joelhoR'][1];bar=kn+(yh-kn)*.42;cin=jt['lombar'][1]+.075-.02*ss(0,.12,X[:,0])
    return X,bar,cin
kn=jt['joelhoR'][1];bar=kn+(yh-kn)*.40;cin=jt['lombar'][1]+.085
maoW=sum(w[:,ix['mao'+s]]+w[:,ix['ante1_'+s]]+w[:,ix['ante2_'+s]]+w[:,ix['braco2_'+s]] for s in'RL')
def inshort(X):
    cy=cin-.028*ss(-.05,.12,X[:,0]);return (X[:,1]>bar)&(X[:,1]<cy)
sm=inshort(P)&(maoW<.3)
print('short',bar,cin,sm.sum())
def relax(X):
    X=X.copy();idx=[i for i in body if sm[i] and abs(P[i,2])<.13 and P[i,1]<cin-.05 and P[i,1]>yh-.16]
    for _ in range(14):
        Y=X.copy()
        for i in idx:Y[i]=X[i]*.5+.5*X[list(nb[i])].mean(0)
        X=Y
    n=norm(X);X[sm]+=n[sm]*.0045;return X
def pescoco(X):return X
Pa=relax(P);Qa=Pa.copy();hm=sum(w[:,ix['mao'+s]] for s in'RL')>0;Qa[hm]=Q[hm]
# cabelo curto: leve volume
R_=lambda k:jt[k]
olho=(jt['olhoR']+jt['olhoL'])/2;topo=P[body,1].max()
def cabelo(X):
    y=X[:,1]-olho[1];x=X[:,0]-olho[0];z=np.abs(X[:,2])
    # linha: testa alta, lateral acima da orelha, nuca baixa
    lin=np.interp(x,[-.21,-.17,-.13,-.105,-.085,-.06,-.045,-.02,.02],[-.075,-.062,-.03,.012,.012,-.005,.035,.058,.066])
    lin=lin+.012*ss(.02,.06,z)*(x>-.04)
    return ss(-.004,.004,y-lin)*(X[:,1]>olho[1]-.09)
hb=cabelo(P);cab=(w[:,ix['cabeca']]+w[:,ix['pescoco']]>.6)
for X in(Pa,Qa):X[cab]+=n0[cab]*(hb[cab]*.0075)[:,None]*ss(-.03,.09,P[cab,1]-olho[1])[:,None]
nA=norm(Pa);nQ=norm(Qa)
# ---- grupos musculares (peso 0..1 por vértice)
MG=['peito','costas','trapezio','ombro','biceps','triceps','antebraco','abdomen','lombar','gluteo','quadriceps','posterior','panturrilha','adutor','abdutor','obliquo']
m=np.zeros((N0,len(MG)));X=P;n=n0
def setm(k,v):m[:,MG.index(k)]=np.maximum(m[:,MG.index(k)],np.clip(v,0,1))
tr=w[:,1]+w[:,2]+w[:,3]+w[:,0];tor=w[:,2]+w[:,3]+w[:,ix['clavR']]+w[:,ix['clavL']]
yo=jt['ombroR'][1];yt=jt['torax'][1];zo=jt['ombroR'][2];x0=jt['dorsal'][0]
az=np.abs(X[:,2])
corpo=np.clip(1-maoW*2,0,1)*(w[:,5]<.1)
frente=ss(.05,.45,n[:,0]);tras=ss(.05,.45,-n[:,0])
print('ombro',yo,zo,'torax',yt,'lombar',jt['lombar'],'dorsal',jt['dorsal'],'pesc',jt['pescoco'],'coxa',jt['coxaR'],'joelho',jt['joelhoR'],'torn',jt['tornR'],'cot',jt['cotR'],'olho',olho,topo)
peitoB=yo-.165;peitoT=yo+.015
setm('peito',frente*ss(peitoB-.012,peitoB+.012,X[:,1])*(1-ss(peitoT-.01,peitoT+.02,X[:,1]))*(1-ss(zo-.035,zo-.005,az))*corpo)
abB=cin-.02;abT=peitoB-.005
setm('abdomen',frente*ss(abB-.02,abB+.01,X[:,1])*(1-ss(abT-.01,abT+.012,X[:,1]))*(1-ss(.066,.085,az))*corpo)
setm('obliquo',ss(-.35,.0,n[:,0])*ss(.07,.09,az)*ss(abB-.02,abB+.01,X[:,1])*(1-ss(abT-.07,abT-.03,X[:,1]))*corpo)
setm('costas',ss(-.25,.15,-n[:,0])*ss(yo-.34,yo-.27,X[:,1]-.25*0+az*.35)*(1-ss(yo-.06,yo-.03,X[:,1]))*(1-ss(zo+.0,zo+.03,az))*corpo)
setm('trapezio',ss(-.75,-.2,n[:,1]*1.0-n[:,0]*.6)*ss(-.3,.1,-n[:,0]+n[:,1]*.8)*ss(yo-.16+0*az,yo-.10,X[:,1]-az*.55)*(1-ss(jt['pescoco'][1]+.05,jt['pescoco'][1]+.08,X[:,1]))*(1-ss(zo-.05,zo-.02,az))*corpo*(X[:,0]<jt['pescoco'][0]+.03))
setm('lombar',tras*ss(cin-.03,cin,X[:,1])*(1-ss(yo-.30,yo-.24,X[:,1]))*(1-ss(.055,.075,az))*corpo)
gy=jt['coxaR'][1]
setm('gluteo',ss(-.1,.3,-n[:,0]*1+ .15*np.sign(az-.1))*ss(gy-.115,gy-.08,X[:,1])*(1-ss(gy+.09,gy+.12,X[:,1]))*ss(.004,.02,az)*(maoW<.3))
for s,sg in(('R',1),('L',-1)):
    o,c,p=jt['ombro'+s],jt['cot'+s],jt['pulso'+s]
    def seg(a,b):
        d=b-a;L=np.linalg.norm(d);d/=L;t=(X-a)@d/L;r=(X-a)-((X-a)@d)[:,None]*d;return t,r/np.maximum(np.linalg.norm(r,axis=1,keepdims=True),1e-9),d
    lado=(X[:,2]*sg>0)
    t,r,d=seg(o,c);bw=np.clip((w[:,ix['braco1_'+s]]+w[:,ix['braco2_'+s]]+w[:,ix['ante1_'+s]])*1.4,0,1)*lado
    f=np.array([1.,0,0]);f-=d*(f@d);f/=np.linalg.norm(f);cr=r@f
    setm('biceps',ss(.05,.4,cr)*ss(.36,.48,t)*(1-ss(.93,1.02,t))*bw)
    setm('triceps',ss(.0,.35,-cr)*ss(.22,.38,t)*(1-ss(.88,.98,t))*bw)
    bo=np.clip((w[:,ix['braco1_'+s]]+w[:,ix['clav'+s]]+w[:,ix['braco2_'+s]])*1.5,0,1)*lado
    setm('ombro',ss(-.38,-.18,t)*(1-ss(.36,.50,t+.10*np.abs(cr)))*ss(zo-.045,zo-.01,az)*bo*ss(-.55,-.1,n[:,2]*sg+n[:,1]*.5))
    t,r,d=seg(c,p);setm('antebraco',ss(.02,.12,t)*(1-ss(.75,.95,t))*np.clip((w[:,ix['ante1_'+s]]+w[:,ix['ante2_'+s]])*1.4,0,1)*lado)
    a,k,z=jt['coxa'+s],jt['joelho'+s],jt['torn'+s]
    t,r,d=seg(a,k);cw=np.clip((w[:,ix['coxa1_'+s]]+w[:,ix['coxa2_'+s]]+w[:,ix['perna'+s]]+.4*w[:,0])*1.4,0,1)*lado*(maoW<.3)
    lat=r[:,2]*sg;fr=r[:,0]
    setm('quadriceps',ss(-.1,.25,fr+.25*lat)*ss(.06,.2,t)*(1-ss(.90,.98,t))*cw)
    setm('posterior',ss(.05,.4,-fr)*ss(.26,.36,t)*(1-ss(.93,1.02,t))*cw)
    setm('adutor',ss(.35,.65,-lat)*ss(.05,.12,t)*(1-ss(.62,.75,t))*cw)
    setm('abdutor',ss(.2,.6,lat)*ss(-.34,-.22,t)*(1-ss(.22,.5,t))*lado*(maoW<.3)*(X[:,1]<cin-.01))
    t,r,d=seg(k,z);setm('panturrilha',ss(-.1,.25,-r[:,0])*ss(.06,.14,t)*(1-ss(.58,.72,t))*lado*np.clip(w[:,ix['perna'+s]]*1.3,0,1))
# ---- textura de pele
TS=2048;pos=np.zeros((TS,TS,3),np.float32);nor=np.zeros((TS,TS,3),np.float32);cov=np.zeros((TS,TS),bool);cav=np.zeros((TS,TS),np.float32);mw=np.zeros((TS,TS),np.float32)
# curvatura
cu=np.zeros(N0)
for i in body:
    q=list(nb[i]);cu[i]=((P[q].mean(0)-P[i])@n0[i])/max(1e-6,np.linalg.norm(P[q]-P[i],axis=1).mean())
allU=np.array([[f[a][1] for a in t] for f in F for t in((0,1,2),(0,2,3)) if len(f)==4 or t==(0,1,2)])
for t,u in zip(allT,allU):
    a=vt[u]*[TS,-TS]+[0,TS];x0_,y0_=np.floor(a.min(0)-1.5).astype(int);x1,y1=np.ceil(a.max(0)+1.5).astype(int)
    x0_,y0_=max(x0_,0),max(y0_,0);x1,y1=min(x1,TS-1),min(y1,TS-1)
    if x1-x0_>500:continue
    gx,gy_=np.meshgrid(np.arange(x0_,x1+1)+.5,np.arange(y0_,y1+1)+.5)
    dd=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
    if abs(dd)<1e-9:continue
    l0=((a[1,1]-a[2,1])*(gx-a[2,0])+(a[2,0]-a[1,0])*(gy_-a[2,1]))/dd;l1=((a[2,1]-a[0,1])*(gx-a[2,0])+(a[0,0]-a[2,0])*(gy_-a[2,1]))/dd;l2=1-l0-l1
    e=min(.25,2.5/np.sqrt(abs(dd)));k=(l0>-e)&(l1>-e)&(l2>-e)
    if not k.any():continue
    yy,xx=gy_[k].astype(int),gx[k].astype(int);L=np.c_[l0[k],l1[k],l2[k]]
    inn=L.min(1)>=0;ok=inn|~cov[yy,xx];yy,xx,L=yy[ok],xx[ok],L[ok]
    pos[yy,xx]=L@P[t];nor[yy,xx]=L@n0[t];cav[yy,xx]=L@cu[t];mw[yy,xx]=L@maoW[t];cov[yy[inn[ok]],xx[inn[ok]]]=1
am2=realce(P,1,5);am2=(am2*n0).sum(1);X=pos.reshape(-1,3);N=nor.reshape(-1,3);rng=np.random.default_rng(4)
def ruido(s,a=1):
    z=cv2.GaussianBlur(rng.standard_normal((TS,TS)).astype(np.float32),(0,0),s);return a*z/z.std()
col=np.ones((TS,TS,3),np.float32)*np.array([164,110,80],np.float32)
gro=cv2.resize(rng.standard_normal((40,40)).astype(np.float32),(TS,TS),interpolation=cv2.INTER_CUBIC)
col*=(1+.022*gro+.014*ruido(5)+.012*ruido(1.2))[...,None]
c=np.clip(cav*1.7,-.35,.35);col*=(1-1.0*np.clip(c,0,.3))[...,None];col*=(1+.25*np.clip(-c,0,.3))[...,None]
def tinta(mask,rgb,op=1.):
    global col;a=(np.clip(mask,0,1).reshape(TS,TS)*op)[...,None];col=col*(1-a)+np.array(rgb,np.float32)*a
gs=lambda c_,r:np.exp(-((X-c_)**2).sum(1)/(2*r*r))
for s in'RL':
    tinta(gs(jt['cot'+s]+[-.03,0,0],.035),[158,98,72],.45);tinta(gs(jt['joelho'+s]+[.05,0,0],.04),[160,102,76],.45)
    tinta(gs(np.array([olho[0]-.005,olho[1]-.045,jt['olho'+s][2]*1.25]),.02),[190,110,88],.38)
    # mamilo
    z=jt['ombro'+s][2]*.62;y=yo-.135
    dd_=np.sqrt((X[:,1]-y)**2+(X[:,2]-z)**2);tinta((1-ss(.011,.0145,dd_))*(N[:,0]>.3)*(X[:,0]>0),[122,72,55],.8)
# relevo pintado: abdômen, peitoral, coluna
cp=(mw.ravel()<.25);yy_=X[:,1];za=np.abs(X[:,2]);fr_=(N[:,0]>.25)
ln=lambda d,s:np.exp(-(d/s)**2)
rel=ln(za,.0055)*ss(cin-.01,cin+.03,yy_)*(1-ss(peitoB+.10,peitoB+.13,yy_))*fr_*.30
for q,yy0 in enumerate((.05,.108,.163)):
    y0_=cin+yy0;rel+=ln(yy_-y0_-.006*np.cos(za*70),.0055)*(1-ss(.05,.072,za))*ss(.004,.014,za)*fr_*.24
rel+=ln(za-.072-.012*ss(cin,cin+.17,yy_),.010)*ss(cin,cin+.03,yy_)*(1-ss(peitoB-.03,peitoB,yy_))*fr_*.20
rel+=ln(yy_-(peitoB+.012+.35*np.clip(za-.075,0,1)**1.1),.0085)*ss(.012,.03,za)*(1-ss(.13,.155,za))*fr_*.30
rel+=ln(za,.009)*(N[:,0]<-.25)*ss(cin,cin+.02,yy_)*(1-ss(yo,yo+.03,yy_))*.28
tinta(np.clip(rel,0,1)*cp,[88,50,36],.95)
# rosto: boca
boc=P[rig['joints']['joint-mouth']].mean(0) if 'joint-mouth' in rig['joints'] else None
print('boca',boc)
lp=[H('oris05'),H('oris01'),TL('oris03.R') if 'oris03.R' in bn else 0]
print('labios',[np.round(np.array(q)-olho,3).tolist() for q in lp if not np.isscalar(q)], np.round(jt['olhoR']-olho,3))
bx=(X[:,0]>olho[0]-.03);by=X[:,1]-olho[1];bz=np.abs(X[:,2])
BY=-.069
la=np.clip(1-(bz/.0265)**2,0,1);lm=ss(0,.0025,(.0105*la**.6)-np.abs(by-BY+.0005))*bx*(la>0)
tinta(cv2.GaussianBlur(lm.reshape(TS,TS).astype(np.float32),(0,0),2.2).ravel(),[156,86,74],.75)
# barba rala
bb=ss(-.038,-.062,by) if False else ss(.045,.066,-by)*(1-ss(.118,.14,-by+.45*np.clip(olho[0]-X[:,0]-.06,0,1)))*ss(-.115,-.09,X[:,0]-olho[0])*(X[:,1]>olho[1]-.13)
bb=bb*(1-np.clip(lm*1.2,0,1))
pel=np.clip(.55+.55*ruido(.9).ravel(),0,1);tinta(bb*(.35+.4*pel),[62,44,36],.62)
# sobrancelha
ez=jt['olhoR'][2];t_=(bz-(ez-.017))/.043;arc=.0205+.0075*np.sin(np.clip(t_,0,1)*np.pi*.72)-.004*np.clip(t_-.6,0,1)
es=.0042*(1-.65*np.clip(t_,0,1)**2);sob=ss(0,.002,es-np.abs(by-arc))*ss(-.02,.06,t_)*(1-ss(.9,1.02,t_))*bx
st=np.clip(.85+.2*ruido(1.1).ravel(),0,1);tinta(sob*st,[38,26,20],.92)
# contorno do olho
for s in'RL':
    dd_=np.linalg.norm(X-jt['olho'+s],axis=1);tinta((1-ss(.0128,.0150,dd_))*(X[:,0]>jt['olho'+s][0]),[52,32,26],.8);tinta((1-ss(.015,.025,dd_))*(X[:,0]>jt['olho'+s][0]),[140,88,68],.35)
# cabelo
hc=cabelo(X)*(mw.ravel()<.1)
hc=cv2.GaussianBlur((hc.reshape(TS,TS)).astype(np.float32),(0,0),2.5).ravel()
fade=ss(-.03,.055,by);fio=np.clip(.75+.45*ruido(.9).ravel(),0,1);tinta(hc*(.62+.38*fade)*(.72+.28*fio),[30,23,20],.97)
# short
cy=cin-.028*ss(-.05,.12,X[:,0]);sh=ss(bar-.0012,bar+.0012,X[:,1])*(1-ss(cy-.0012,cy+.0012,X[:,1]))*(mw.ravel()<.3)*(X[:,1]>.3)
tec=1+.05*ruido(.7).ravel()
a=sh.reshape(TS,TS)[...,None];cl=np.array([38,44,52],np.float32)*np.clip(tec,.8,1.2).reshape(TS,TS)[...,None];cl=cl*(1-.8*np.clip(c,0,.3))[...,None]
fx=(((X[:,1]>cy-.036)|(X[:,1]<bar+.012))).reshape(TS,TS)[...,None];cl=np.where(fx,cl*.62,cl)
fl=(np.abs(N[:,0]+.05)<.13).reshape(TS,TS)[...,None]&(np.abs(X[:,2]).reshape(TS,TS)[...,None]>.10);cl=np.where(fl&~fx,np.array([214,92,44],np.float32),cl)
col=col*(1-a)+cl*a
occ=(np.exp(-np.abs(X[:,1]-cy-.003)/.004)+np.exp(-np.abs(X[:,1]-bar+.003)/.004))*(1-sh)*(mw.ravel()<.3)*(X[:,1]>.3);col*=(1-.45*np.clip(occ,0,1)).reshape(TS,TS)[...,None]
inv=(~cov).astype(np.uint8)
out=np.clip(col,0,255).astype(np.uint8)
low=cv2.dilate((cov).astype(np.uint8),np.ones((3,3)));dt,lab=cv2.distanceTransformWithLabels(1-low,cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL)
yy,xx=np.nonzero(low);lt=np.zeros(lab.max()+1,int);lt[lab[yy,xx]]=np.arange(len(yy));src=lt[lab];out=out[yy[src],xx[src]]
cv2.imwrite(SAIDA+'pele.jpg',out[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,86])
por=.55*ruido(.8)+.5*ruido(1.8)+.35*ruido(4);bp=128+por*14*(1-sh.reshape(TS,TS)*.5)+hc.reshape(TS,TS)*ruido(1.)*26
bp=np.where(sh.reshape(TS,TS)>.5,128+por*10+60*0,bp)
cv2.imwrite(SAIDA+'poros.jpg',cv2.resize(np.clip(bp,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,80])
# rugosidade embutida: canal por vértice
shv=sm.astype(float);hv=hb*cab
# ---- tênis
def tenis(s):
    a,b,t=jt['torn'+s],jt['bola'+s],jt['ponta'+s];d=t-a;d[1]=0;d/=np.linalg.norm(d);lt_=np.cross(d,[0,1,0])
    sel=[i for i in body if P[i,1]<a[1]+.03 and P[i,2]*(1 if s=='R' else-1)>0 and P[i,1]<.2]
    Z=P[sel];u=(Z-a)@d;v=(Z-a)@lt_;u0,u1=u.min()-.008,u.max()+.012
    NS,NC=34,30;us=np.linspace(0,1,NS);us=u0+(u1-u0)*(.5-.5*np.cos(us*np.pi));lo=[];hi=[];tp=[]
    for q in us:
        k=np.abs(u-np.clip(q,u0+.02,u1-.022))<.014;zz=Z[k];vv=v[k];lw=zz[:,1]<a[1]*.9
        lo.append(vv[lw].min());hi.append(vv[lw].max());tp.append(min(zz[:,1].max(),a[1]+.012))
    lo,hi,tp=[gaussian_filter1d(np.array(q),1.6,mode='nearest') for q in(lo,hi,tp)]
    e0=np.sqrt(np.clip(1-((us-(u0+.035))/.035)**2,0,1))*(us<u0+.035)+(us>=u0+.035);e1=np.sqrt(np.clip(1-((us-(u1-.055))/.055)**2,0,1))*(us>u1-.055)+(us<=u1-.055);ed=np.maximum(e0*e1,.02)
    mid=(lo+hi)/2;hw=((hi-lo)/2+.007)
    tp=tp+.010;tpf=np.where(us>u1-.06,tp*(.62+.38*e1),tp)
    vs=[];cs=[];wd=[];sola=-.022
    ca,cb,cp=[244,243,240],[30,33,38],[214,92,44]
    for i in range(NS):
        for j in range(NC+1):
            th=j/NC*2*np.pi;c_,s_=np.cos(th),np.sin(th);W1=hw[i]*ed[i]
            y=(s_>0)*(abs(s_)**.8)*(tpf[i]-.004)*(.25+.75*ed[i])+.004 if s_>0 else .004+(sola-.004)*min(1,abs(s_)*2.2)
            xw=np.sign(c_)*abs(c_)**(.55 if s_>0 else .3)*(W1+(.004 if s_<=0 else 0)*ed[i])
            vs.append(a*[1,0,1]+d*us[i]+lt_*(mid[i]+xw)+[0,y+ (0.010*ss(u1-.05,u1,us[i])*(s_<=0)),0]);cs.append(ca if y<.010 else(cp if (abs(us[i]-(u0*.55+u1*.45))<.012 and y<tpf[i]*.8 and y>.014) else cb))
            f=float(ss(-.02,.02,(us[i]-(b-a)@d)));wd.append(f)
    tr_=[]
    for i in range(NS-1):
        for j in range(NC):
            q=i*(NC+1)+j;tr_+=[[q,q+NC+1,q+1],[q+1,q+NC+1,q+NC+2]]
    vs=np.array(vs);tr_=np.array(tr_);nn=np.cross(vs[tr_[:,1]]-vs[tr_[:,0]],vs[tr_[:,2]]-vs[tr_[:,0]]);
    if ((vs[tr_].mean(1)-vs.mean(0))*nn).sum()<0:tr_=tr_[:,::-1]
    return vs,np.array(cs),np.array(wd),tr_
b64=lambda a:base64.b64encode(a.tobytes()).decode()
sv=[];sc=[];si=[];sw=[];st_=[];o=0
for s in'RL':
    a,b,c_,d=tenis(s);sv.append(a);sc.append(b);sw.append(c_);si+= [ix['pe'+s]]*len(a);st_.append(d+o);o+=len(a)
# pesos 4
wv=w[vi];od=np.argsort(-wv,1)[:,:4];wt=np.take_along_axis(wv,od,1);wt/=wt.sum(1,keepdims=True)
i8=lambda a:np.clip(np.round(a*127),-127,127).astype(np.int8)
out=dict(ossos=NB,juntas={k:np.round(v,5).tolist() for k,v in jt.items()},mao=mao,musculos=MG,n=len(vi),
 pos=b64(Pa[vi].astype('<f4')),posP=b64(Qa[vi].astype('<f4')),nor=b64(i8(nA[vi])),norP=b64(i8(nQ[vi])),uv=b64(uv.astype('<f4')),
 si=b64(od.astype(np.uint8)),sw=b64(np.round(wt*255).astype(np.uint8)),mus=b64(np.round(m[vi]*255).astype(np.uint8)),
 mt=b64(np.round(np.c_[shv[vi],hv[vi]]*255).astype(np.uint8)),tri=b64(tri.astype('<u2')),
 tenis=dict(pos=b64(np.concatenate(sv).astype('<f4')),cor=b64(np.concatenate(sc).astype(np.uint8)),osso=si,w=b64(np.round(np.concatenate(sw)*255).astype(np.uint8)),tri=b64(np.concatenate(st_).astype('<u2'))))
open(SAIDA+'corpo.js','w').write('// Corpo derivado do MakeHuman (malha, esqueleto e pesos em CC0)\nwindow.CORPO='+json.dumps(out)+';\n')
print('verts',len(vi),'tris',len(tri),'punho',mao['R'])
