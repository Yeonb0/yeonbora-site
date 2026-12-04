# 인문 블로그 도서관의 책장 칸 그림을 만든다
# 칸마다 같은 책장 · 같은 크기 책 29권에 그림 한 장을 책등으로 나눠 그리고, 글이 있는 책에는 제목 · 저자를 찍는다
# 결과 : ../assets/shelf-<칸>.jpg (옅은 그림, 칸 안), shelf-<칸>-v.jpg (진한 그림, 처음 화면), book-<id>-spine.jpg · book-<id>-cover.jpg
# 쓰는 법 : python shelves.py && VIVID=1 python shelves.py   (그림 원본은 paintings/, plain*.jpg 는 plain.py 로 만든다)
# 글꼴 : FONT_TITLE (국립박물관문화재단클래식 B), FONT_LATIN (Crimson Text SemiBold), FONT_ORIG (Noto Serif CJK Bold), FONT_GREEK (Cardo Bold, 그리스어 원제) 환경 변수로 경로를 준다
# 강의 노트 (note) : 그림 없는 크라프트 표지 + 검정 천 테이프 책등 + 흰 라벨. 펼친 면은 open-note.jpg (python shelves.py note)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, json, os, glob
HERE=os.path.dirname(os.path.abspath(__file__))
ASSETS=os.path.join(HERE,'..','assets')
painting=lambda n: glob.glob(os.path.join(HERE,'paintings',n+'.*'))[0]
MODE='pale'
import os; VIVID=os.environ.get('VIVID')=='1'
SER=os.environ.get('FONT_ORIG','/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc')
GRK=os.environ.get('FONT_GREEK','/usr/share/fonts/truetype/google-fonts/ofl/cardo/Cardo-Bold.ttf')
SANS=os.environ.get('FONT_SANS','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')
isGreek=lambda t: any(0x370<=ord(ch)<=0x3FF or 0x1F00<=ord(ch)<=0x1FFF for ch in t)
K=2
shelf=np.asarray(Image.open(painting('shelf')).convert('RGB').resize((1536*K,1024*K),Image.LANCZOS)).astype(float)
FLOOR=603*K; TOP=326*K; XL,XR=44*K,1492*K
N=29; GAP=3*K; BW=((XR-XL)-(N-1)*GAP)//N; BH=int((FLOOR-TOP)*0.9)
X0=XL+((XR-XL)-(N*BW+(N-1)*GAP))//2
def desat(a,k=0.78):
  g=a.mean(2,keepdims=True); return g+(a-g)*k
def build(scene, art, featured, band):
  rng=np.random.default_rng(len(scene)*7)
  im=Image.open(painting(art)).convert('RGB')
  tw=N*(BW+GAP)-GAP; sh=im.width*BH/tw; cy=im.height*band
  y0=max(0,min(im.height-sh,cy-sh/2))
  art_=desat(np.asarray(im.crop((0,int(y0),im.width,int(y0+sh))).resize((tw,BH),Image.LANCZOS)).astype(float))
  out=desat(shelf.copy(),0.85); y=FLOOR-BH
  xs=np.linspace(-1,1,BW); cyl=0.62+0.38*np.cos(xs*np.pi/2)**0.8
  ys=np.linspace(0,1,BH); top=0.72+0.28*np.clip(ys/0.1,0,1)
  slots={}; fidx={i:b for i,b in featured}
  if MODE.startswith('pale'):
    # 그림 전체를 옅게 : 대비를 줄이고 밝은 종이색 쪽으로 섞는다
    PM=0 if VIVID else (0.6 if scene=='christian' else 0.4)
    m_=art_.reshape(-1,3).mean(0); art_=m_+(art_-m_)*0.75
    art_=art_*(1-PM)+(np.array([246,240,228])*0.88+m_*0.12)*PM
  px=art_.reshape(-1,3)[::97]; C=px[np.random.default_rng(1).choice(len(px),10,replace=False)]
  for _ in range(12):
    lab=((px[:,None]-C[None])**2).sum(2).argmin(1); C=np.array([px[lab==k].mean(0) if (lab==k).any() else C[k] for k in range(len(C))])
  PAL=C
  for i in range(N):
    x=X0+i*(BW+GAP)
    seg=art_[:,i*(BW+GAP):i*(BW+GAP)+BW].copy()
    seg*=cyl[None,:,None]*top[:,None,None]
    m=seg[int(BH*0.25):int(BH*0.7)].reshape(-1,3).mean(0); g=m.mean(); acc=np.clip((g+(m-g)*1.4)*0.42,0,255)
    lit=((1.05 if i in fidx else 0.84*rng.uniform(0.95,1.0)) if VIVID else (1.08 if i in fidx else 0.6*rng.uniform(0.95,1.0))) if MODE.startswith('pale') else (1.42 if i in fidx else 0.52*rng.uniform(0.95,1.0))
    seg*=lit
    b0=int(BH*0.76)
    seg[b0:]=acc*cyl[None,:,None]*1.15*(1.2 if i in fidx else 0.7)+rng.normal(0,3,(BH-b0,BW))[...,None]
    if scene!='history':
      seg[b0:b0+K]=np.array([201,164,92])*cyl[:,None]*(1 if i in fidx else 0.7)
    else:
      seg[b0:]=seg[int(BH*0.5):int(BH*0.5)+1].mean(0)[None]*np.ones((BH-b0,1,1))
    seg[-4*K:]*=0.6
    seg[:8*K]*=0.35
    for yy in (int(BH*0.07),) if scene!='history' else ():
      seg[yy:yy+2*K]=seg[yy:yy+2*K]*0.4+np.array([190,155,90])*0.6*cyl[None,:,None]
    seg+=rng.normal(0,5,seg.shape[:2])[...,None]
    out[y:FLOOR,x:x+BW]=seg; out[y:FLOOR,x+BW:x+BW+GAP]*=0.2
  out[FLOOR-2*K:FLOOR+5*K,X0:X0+tw]*=0.55
  img=Image.fromarray(np.clip(out,0,255).astype('uint8')); d=ImageDraw.Draw(img)
  MB=os.environ.get('FONT_TITLE','/tmp/mcf/mcf-B.woff')
  LAT=os.environ.get('FONT_LATIN','/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-SemiBold.ttf')
  CREAM=(242,232,208)
  def spaced(dr,xy,t,f,fill,track):
    x0,y0=xy
    for ch in t:
      dr.text((x0,y0),ch,font=f,fill=fill); x0+=dr.textlength(ch,font=f)+track
  def spaced_w(dr,t,f,track): return sum(dr.textlength(ch,font=f) for ch in t)+track*(len(t)-1)
  def rl(c):
    c=np.asarray(c)/255; c=np.where(c<=0.03928,c/12.92,((c+0.055)/1.055)**2.4); return (c*[0.2126,0.7152,0.0722]).sum(-1)
  bgL=rl(np.clip(art_[int(BH*0.15):int(BH*0.7)]*1.08,0,255).reshape(-1,3)[::13])
  import colorsys
  best=None
  for p_ in PAL:
    h,_,_=colorsys.rgb_to_hls(*(p_/255))
    for sat in (0.45,0.6,0.75):
      for l in np.linspace(0.06,0.94,23):
        cand=np.array(colorsys.hls_to_rgb(h,l,sat))*255
        Lc=rl(cand); cr=(np.maximum(Lc,bgL)+0.05)/(np.minimum(Lc,bgL)+0.05)
        sc=min(np.percentile(cr,15),3.6)+sat*0.25*(1-abs(l-0.5)*1.2)
        if best is None or sc>best[0]: best=(sc,cand)
  # 책등 제목은 모든 서재에서 검은색으로 통일
  SCOL=(18,15,13)
  for i,b in featured:
    x=X0+i*(BW+GAP)
    if b.get('note'):
      img=note_spine(img,x,y,b,MB); d=ImageDraw.Draw(img)
      if not VIVID:
        img.crop((x,y,x+BW,FLOOR)).save(os.path.join(ASSETS,f'book-{b["id"]}-spine.jpg'),quality=94)
        note_cover(b,MB).save(os.path.join(ASSETS,f'book-{b["id"]}-cover.jpg'),quality=85,optimize=True)
      slots[b['id']]=[round(x/K,1),round(y/K,1),round(BW/K,1),round(BH/K,1)]
      continue
    a=np.asarray(img).astype(float)
    seg=a[y:FLOOR,x:x+BW]
    b0,b1=int(BH*0.76),BH
    m=seg[b0+4*K:b0+20*K].reshape(-1,3).mean(0); acc=m/1.15/1.15
    # 제목 자리 : 가장자리가 흐린 그늘을 깔아 그림이 비치면서도 글씨가 읽히게
    yy=np.linspace(0,1,BH)[:,None]; xx=np.linspace(-1,1,BW)[None,:]
    shade=np.clip(1-np.abs(yy-0.41)/0.3,0,1)**0.6*np.clip(1-np.abs(xx)**4,0,1)
    b0_=int(BH*0.76)
    if MODE=='tone':
      # 그림 색 : 글 있는 책은 그림을 밝고 옅은 톤으로 (대비 줄이고 밝은 쪽으로)
      p=seg[:b0_]; g=p.mean(2,keepdims=True); p=g+(p-g)*0.9
      m_=p.reshape(-1,3).mean(0); p=m_+(p-m_)*0.45
      p=p*0.45+(np.array([248,242,230])*0.85+m_*0.15)*0.55
      seg[:b0_]=p*cyl[None,:,None]**0.5
    if MODE=='colorblur':
      bl=np.asarray(Image.fromarray(np.clip(seg,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(BW*0.12))).astype(float)
      w=np.clip(shade*1.2,0,1)[...,None]*0.7; seg=seg*(1-w)+bl*w
    def rl(c):
      c=np.asarray(c)/255; c=np.where(c<=0.03928,c/12.92,((c+0.055)/1.055)**2.4); return (c*[0.2126,0.7152,0.0722]).sum(-1)
    reg=seg[int(BH*0.15):int(BH*0.7),int(BW*0.2):int(BW*0.8)].reshape(-1,3)
    Lb=np.median(rl(reg)); dark=Lb>0.12
    best=None
    for p_ in PAL:
      g=p_.mean(); sat=g+(p_-g)*1.8
      for t in np.linspace(0,1,21):
        cand=np.clip(sat*(1-t) if dark else sat+(255-sat)*t,0,255)
        Lc=rl(cand); cr=(max(Lc,Lb)+0.05)/(min(Lc,Lb)+0.05)
        if cr>=4.5:
          sc=np.ptp(cand)/255-t*0.3
          if best is None or sc>best[0]: best=(sc,cand)
          break
    TCOL=tuple(int(v) for v in (best[1] if best else ((20,14,10) if dark else (245,236,214))))
    HALO=(250,244,230) if dark else (12,8,6)
    a[y:FLOOR,x:x+BW]=seg; img=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(img)
    # 제목 : 마루부리, 세로로 한 글자씩
    title=b['title']
    size=int(BW*(0.33 if MODE=='colorbig' else 0.35 if MODE=='pale' else 0.27)); f=ImageFont.truetype(MB,size); step=size*1.08
    th=sum(step*0.55 if ch==' ' else step for ch in title)
    Avail=int(BH*0.76)-int(BH*0.08)-int(BH*0.06)
    if th>Avail:
      size=int(size*Avail/th); f=ImageFont.truetype(MB,size); step=size*1.08; th=sum(step*0.55 if ch==' ' else step for ch in title)
    yc=y+int(BH*0.08)+(int(BH*0.76)-int(BH*0.08)-th)/2
    for ch in title:
      if ch==' ': yc+=step*0.55; continue
      bb=d.textbbox((0,0),ch,font=f); cx_=x+BW/2-(bb[2]-bb[0])/2-bb[0]; cy_=yc+step/2-(bb[3]-bb[1])/2-bb[1]
      if MODE not in ('tone','pale'):
        hm=Image.new('L',img.size,0); ImageDraw.Draw(hm).text((cx_,cy_),ch,font=f,fill=255,stroke_width=K*2,stroke_fill=255)
        hm=np.asarray(hm.filter(ImageFilter.GaussianBlur(K*3))).astype(float)[...,None]/255*(0.3 if MODE.startswith('pale') else 0.55)
        aa=np.asarray(img).astype(float); aa=aa*(1-hm)+np.array(HALO)*hm
        img=Image.fromarray(np.clip(aa,0,255).astype('uint8')); d=ImageDraw.Draw(img)
      C_=SCOL if MODE=='pale' else TCOL; d.text((cx_,cy_),ch,font=f,fill=C_); yc+=step
    # 저자 : 영어, 단어마다 한 줄, 폭에 맞춘 크기와 자간
    # 저자 : 영어 대문자. 성 (마지막 단어) 은 크게, 이름은 작게 위에
    words=b['by'].upper().split(); last=words[-1]; first=' '.join(words[:-1])
    def fit(t,maxs):
      fs=maxs
      while fs>8 and spaced_w(d,t,ImageFont.truetype(LAT,fs),fs*0.1)>BW*0.7: fs-=1
      return fs
    bh=b1-b0
    fl=fit(last,int(BW*0.17)); ff=fit(first,int(fl*0.55)) if first else 0
    ff=min(ff,int(fl*0.72)) if first else 0
    tot=fl+(ff*1.3 if first else 0); ytop=y+b0+(bh-tot)/2
    if first:
      f1=ImageFont.truetype(LAT,ff); w1=spaced_w(d,first,f1,ff*0.1)
      spaced(d,(x+(BW-w1)/2,ytop-ff*0.2),first,f1,(214,196,160),ff*0.1); ytop+=ff*1.3
    f2=ImageFont.truetype(LAT,fl); w2=spaced_w(d,last,f2,fl*0.1)
    spaced(d,(x+(BW-w2)/2,ytop-fl*0.2),last,f2,CREAM,fl*0.1)
    if not VIVID: img.crop((x,y,x+BW,FLOOR)).save(os.path.join(ASSETS,f'book-{b["id"]}-spine.jpg'),quality=94)
    # 표지 : 같은 그림에서 그 책 자리를 중심으로, 위에 제목 (마루부리), 아래 저자 띠
    cw=int(BH*0.68)
    # 그림은 책등과 같은 띠에서 자르고 (예전 표지 그대로), 크기만 키워 글씨를 고해상도로 찍는다
    cx=min(max(i*(BW+GAP)+BW//2-cw//2,0),tw-cw)
    H2,W2=2000,int(2000*0.68)
    cv=np.asarray(Image.fromarray(np.clip(art_[:,cx:cx+cw],0,255).astype('uint8')).resize((W2,H2),Image.BICUBIC)).astype(float)
    cb0=int(H2*0.78); cv[cb0:]=acc*1.1; cv[cb0:cb0+4]=[201,164,92]
    cov=Image.fromarray(np.clip(cv,0,255).astype('uint8')); cd=ImageDraw.Draw(cov)
    tf=ImageFont.truetype(MB,int(W2*0.13))
    # 긴 제목은 가운데 가까운 띄어쓰기에서 두 줄로 나눈 뒤에도 넘치면 줄인다
    TLines=[b['title']]
    if cd.textlength(b['title'],font=tf)>W2*0.8 and ' ' in b['title']:
      Ws=b['title'].split(' '); k=min(range(1,len(Ws)),key=lambda k: abs(len(' '.join(Ws[:k]))-len(' '.join(Ws[k:]))))
      TLines=[' '.join(Ws[:k]),' '.join(Ws[k:])]
    while max(cd.textlength(t,font=tf) for t in TLines)>W2*0.8: tf=ImageFont.truetype(MB,tf.size-2)
    Top=H2*0.24
    for t in TLines:
      bb=cd.textbbox((0,0),t,font=tf); tx=(W2-(bb[2]-bb[0]))/2-bb[0]; ty=Top-cd.textbbox((0,0),'가',font=tf)[1]
      cd.text((tx+4,ty+4),t,font=tf,fill=(20,14,8)); cd.text((tx,ty),t,font=tf,fill=CREAM)
      Top+=tf.size*1.18
    ty=Top-tf.size*1.18-cd.textbbox((0,0),'가',font=tf)[1]; bb=cd.textbbox((0,0),'가',font=tf)
    if b.get('orig'):
      ofont=lambda n: ImageFont.truetype(GRK,n) if isGreek(b['orig']) else ImageFont.truetype(SER,n,index=1)
      osz=int(W2*(0.048 if isGreek(b['orig']) else 0.04)); of=ofont(osz)
      # 긴 원제는 가운데 가까운 띄어쓰기에서 두 줄로 나눈 뒤에도 넘치면 줄인다
      Lines=[b['orig']]
      if cd.textlength(b['orig'],font=of)>W2*0.84 and ' ' in b['orig']:
        Ws=b['orig'].split(' '); k=min(range(1,len(Ws)),key=lambda k: abs(len(' '.join(Ws[:k]))-len(' '.join(Ws[k:]))))
        Lines=[' '.join(Ws[:k]),' '.join(Ws[k:])]
      while max(cd.textlength(t,font=of) for t in Lines)>W2*0.84: osz-=2; of=ofont(osz)
      oy=ty+(bb[3]-bb[1])+H2*0.04
      for t in Lines:
        ow=cd.textlength(t,font=of)
        cd.text(((W2-ow)/2+2,oy+2),t,font=of,fill=(20,14,8)); cd.text(((W2-ow)/2,oy),t,font=of,fill=(226,206,160)); oy+=osz*1.3
    af=ImageFont.truetype(LAT,int(W2*0.075)); au=b['by'].upper(); aw=spaced_w(cd,au,af,af.size*0.12)
    if aw>W2*0.86: af=ImageFont.truetype(LAT,int(af.size*W2*0.86/aw)); aw=spaced_w(cd,au,af,af.size*0.12)
    spaced(cd,((W2-aw)/2,cb0+(H2-cb0)/2-af.size*0.62),au,af,CREAM,af.size*0.12)
    if not VIVID: cov.save(os.path.join(ASSETS,f'book-{b["id"]}-cover.jpg'),quality=85,optimize=True)
    slots[b['id']]=[round(x/K,1),round(y/K,1),round(BW/K,1),round(BH/K,1)]
  (img.resize((img.width//2,img.height//2),Image.LANCZOS).save(os.path.join(ASSETS,f'shelf-{scene}-v.jpg'),quality=82,optimize=True,progressive=True) if VIVID else img.save(os.path.join(ASSETS,f'shelf-{scene}.jpg'),quality=82,optimize=True,progressive=True))
  return slots, (cw/BH if any(not b.get('note') for _,b in featured) else None)

# ── 강의 노트 ──
# 출판된 책과 구별되게 그림 없이 : 검정 천 테이프 책등 + 흰 라벨, 크라프트 표지. 수업 · 학기는 term ('2023 봄')
TAPE=np.array([30,29,32]); KRAFT=np.array([170,134,92]); LABEL=np.array([238,233,221]); INK=(32,28,34)
def cloth(h,w,base,seed):
  rng=np.random.default_rng(seed)
  a=np.ones((h,w,3))*base+rng.normal(0,4,(h,w,1))
  a+=(np.sin(np.arange(h)*2.1)[:,None,None]*2.2)+(np.sin(np.arange(w)*1.9)[None,:,None]*1.6)
  return a
def fiber(h,w,base,seed):
  rng=np.random.default_rng(seed)
  n=Image.fromarray(np.clip(128+rng.normal(0,40,(h,w)),0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
  n=(np.asarray(n).astype(float)-128)/128
  return np.ones((h,w,3))*base*(1+n[...,None]*0.06)+rng.normal(0,2.5,(h,w,1))
def vtitle(d,t,font_path,cx,top,bot,width,fill):
  size=int(width*0.62)
  while True:
    f=ImageFont.truetype(font_path,size); step=size*1.08
    th=sum(step*0.55 if ch==' ' else step for ch in t)
    if th<=bot-top or size<10: break
    size-=1
  yc=top+(bot-top-th)/2
  for ch in t:
    if ch==' ': yc+=step*0.55; continue
    bb=d.textbbox((0,0),ch,font=f); d.text((cx-(bb[2]-bb[0])/2-bb[0],yc+step/2-(bb[3]-bb[1])/2-bb[1]),ch,font=f,fill=fill); yc+=step
def note_spine(img,x,y,b,MB):
  a=np.asarray(img).astype(float)
  xs=np.linspace(-1,1,BW); flat=0.8+0.2*np.cos(xs*np.pi/2)
  seg=cloth(BH,BW,TAPE,len(b['id']))*flat[None,:,None]*(1.25 if VIVID else 1.0)
  seg[:6*K]*=0.5; seg[-4*K:]*=0.6
  # 라벨 : 위쪽 흰 종이, 가장자리에 옅은 그림자
  lx0,lx1=int(BW*0.16),int(BW*0.84); ly0,ly1=int(BH*0.1),int(BH*0.64)
  seg[ly0+K:ly1+2*K,lx0+K:lx1+K]*=0.55
  lab=fiber(ly1-ly0,lx1-lx0,LABEL,7)*(0.97 if VIVID else 0.92)
  seg[ly0:ly1,lx0:lx1]=lab
  a[y:FLOOR,x:x+BW]=seg
  img=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(img)
  d.rectangle([x+lx0+3*K,y+ly0+3*K,x+lx1-3*K-1,y+ly1-3*K-1],outline=(150,144,136),width=1)
  vtitle(d,b['title'],MB,x+BW/2,y+ly0+8*K,y+ly1-8*K,lx1-lx0,INK)
  # 학기 : 라벨 아래 테이프 위에 작게, 한 단어씩 한 줄
  sf=ImageFont.truetype(SANS,int(BW*0.2),index=1); yy=y+int(BH*0.72)
  for w in b.get('term','').split():
    tw=d.textlength(w,font=sf); d.text((x+(BW-tw)/2,yy),w,font=sf,fill=(196,190,182)); yy+=sf.size*1.35
  return img
def note_cover(b,MB):
  W2,H2=int(2000*0.68),2000
  cv=fiber(H2,W2,KRAFT,11)
  yy=np.linspace(-1,1,H2)[:,None,None]; xx=np.linspace(-1,1,W2)[None,:,None]
  cv*=1-0.12*(yy**2+xx**2)/2
  tw=int(W2*0.11)
  cv[:,:tw]=cloth(H2,tw,TAPE,5); cv[:,tw:tw+6]*=0.6
  cov=Image.fromarray(np.clip(cv,0,255).astype('uint8')); cd=ImageDraw.Draw(cov)
  # 라벨 : 테이프 오른쪽 면 가운데 위
  area0=tw; lw=int((W2-area0)*0.64); lx=area0+((W2-area0)-lw)//2; ly=int(H2*0.2); lh=int(H2*0.2)
  sh=Image.new('L',cov.size,0); ImageDraw.Draw(sh).rectangle([lx+10,ly+14,lx+lw+10,ly+lh+14],fill=110)
  sh=sh.filter(ImageFilter.GaussianBlur(14)); cov=Image.composite(Image.new('RGB',cov.size,(40,28,16)),cov,sh)
  lab=Image.fromarray(np.clip(fiber(lh,lw,LABEL,3),0,255).astype('uint8')); cov.paste(lab,(lx,ly)); cd=ImageDraw.Draw(cov)
  cd.rectangle([lx+18,ly+18,lx+lw-18,ly+lh-18],outline=(150,144,136),width=3)
  tf=ImageFont.truetype(MB,int(lw*0.15))
  while cd.textlength(b['title'],font=tf)>lw*0.8: tf=ImageFont.truetype(MB,tf.size-2)
  bb=cd.textbbox((0,0),b['title'],font=tf); tx=lx+(lw-(bb[2]-bb[0]))/2-bb[0]; ty=ly+lh*0.42-(bb[3]-bb[1])/2-bb[1]
  cd.text((tx,ty),b['title'],font=tf,fill=INK)
  ry=ly+lh*0.64; cd.line([lx+lw*0.2,ry,lx+lw*0.8,ry],fill=(170,164,156),width=2)
  sf=ImageFont.truetype(SANS,int(lw*0.065),index=1); t=b.get('term',''); w=cd.textlength(t,font=sf)
  cd.text((lx+(lw-w)/2,ry+lh*0.06),t,font=sf,fill=(96,90,86))
  return cov
# 펼친 노트 : 크라프트 안쪽 표지 위에 줄 노트 두 쪽. 줄 간격 · 위치는 library.css 의 .reader.note 글줄 (쪽 높이의 13% + 6.5% 간격) 과 맞춘다
def note_spread():
  W,H=1400,1031; m=16
  a=fiber(H,W,KRAFT*0.92,21)
  pap=fiber(H-2*m,W-2*m,np.array([242,238,229]),22)
  a[m:H-m,m:W-m]=pap
  g=W//2; xs=np.arange(W)
  # 가운데 접힌 곳 그늘 · 바깥 쪽 종이 단면
  sh=np.clip(1-np.abs(xs-g)/(W*0.06),0,1)**1.6*0.32; a[m:H-m]*=(1-sh)[None,:,None]
  for e in (m,W-m-1): a[m:H-m,e-1:e+2]*=0.8
  img=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(img,'RGBA')
  for k in range(1,12):
    yy=round(H*(0.13+0.065*k)); d.line([m+4,yy,W-m-4,yy],fill=(120,146,172,95),width=2)
  yy=round(H*0.13); d.line([m+4,yy,W-m-4,yy],fill=(120,146,172,140),width=2)
  # 실로 꿰맨 자리
  for y0 in range(int(H*0.08),int(H*0.92),64): d.line([g,y0,g,y0+26],fill=(70,62,58,150),width=2)
  img.save(os.path.join(ASSETS,'open-note.jpg'),quality=86,optimize=True)
import sys
if sys.argv[1:]==['note']:
  note_spread(); sys.exit()
c=N//2
B=lambda i,t,**k:(i,{'id':i if isinstance(i,str) else None,'title':t,**k})
Spec={
 'ancient':('ancient',[
   (c-6,{'id':'vorsokratiker','title':'소크라테스 이전 철학자들의 단편','by':'Diels & Kranz','orig':'Die Fragmente der Vorsokratiker'}),
   (c-5,{'id':'apology','title':'소크라테스의 변명','by':'Plato','orig':'Ἀπολογία Σωκράτους'}),
   (c-4,{'id':'phaedo','title':'파이돈','by':'Plato','orig':'Φαίδων'}),
   (c-3,{'id':'republic','title':'국가','by':'Plato','orig':'Πολιτεία'}),
   (c-2,{'id':'metaphysics','title':'형이상학','by':'Aristotle','orig':'Τὰ μετὰ τὰ φυσικά'}),
   (c-1,{'id':'physics','title':'자연학','by':'Aristotle','orig':'Φυσικὴ ἀκρόασις'}),
   (c,{'id':'nicomachean','title':'니코마코스 윤리학','by':'Aristotle','orig':'Ἠθικὰ Νικομάχεια'})],0.42),
 'medieval':('medieval',[
   (c+5,{'id':'confessions','title':'고백록','by':'Augustine','orig':'Confessiones'}),
   (c+6,{'id':'summa-theologiae','title':'신학대전','by':'Thomas Aquinas','orig':'Summa Theologiae'}),
   (c+7,{'id':'summa-logicae','title':'논리학 대전','by':'William of Ockham','orig':'Summa Logicae'})],0.55),
 # 근대 : 정치사상 | 합리론 | 경험론 | 칸트, 갈래 사이는 한 권씩 비운다
 'modern':('modern',[
   (c-7,{'id':'principe','title':'군주론','by':'Niccolò Machiavelli','orig':'Il Principe'}),
   (c-6,{'id':'leviathan','title':'리바이어던','by':'Thomas Hobbes','orig':'Leviathan'}),
   (c-4,{'id':'meditations','title':'성찰','by':'René Descartes','orig':'Meditationes de prima philosophia'}),
   (c-3,{'id':'recherche','title':'진리의 탐구','by':'Nicolas Malebranche','orig':'De la recherche de la vérité'}),
   (c-2,{'id':'ethica','title':'에티카','by':'Baruch Spinoza','orig':'Ethica'}),
   (c-1,{'id':'monadology','title':'모나드론','by':'Gottfried Leibniz','orig':'Monadologie'}),
   (c+1,{'id':'essay','title':'인간지성론','by':'John Locke','orig':'An Essay Concerning Human Understanding'}),
   (c+2,{'id':'principles','title':'인간 지식의 원리론','by':'George Berkeley','orig':'A Treatise Concerning the Principles of Human Knowledge'}),
   (c+3,{'id':'treatise','title':'인간 본성론','by':'David Hume','orig':'A Treatise of Human Nature'}),
   (c+5,{'id':'cpr','title':'순수이성비판','by':'Immanuel Kant','orig':'Kritik der reinen Vernunft'}),
   (c+6,{'id':'cprac','title':'실천이성비판','by':'Immanuel Kant','orig':'Kritik der praktischen Vernunft'}),
   (c+7,{'id':'cj','title':'판단력비판','by':'Immanuel Kant','orig':'Kritik der Urteilskraft'})],0.62),
 # 강의 노트 칸 : 개론 수업 노트를 note 로 꽂는다 (term = 학기)
 'history':('history',[
   (c-1,{'id':'west-ancient-history','title':'서양고대철학사','term':'2022 가을','note':True}),
   (c,{'id':'west-history','title':'서양철학사','term':'2023 봄','note':True})],0.5),
 # 현대 (서양현대철학사) : 독일 관념론 ~ 니체 | 신칸트 · 생철학 · 현상학 · 실존 · 해석학 | 비판 이론 · 구조주의 이후, 갈래 사이 한 권씩 비움
 'contemporary':('contemporary',[
   (c-14,{'id':'wissenschaftslehre','title':'전 지식학의 기초','by':'Johann Gottlieb Fichte','orig':'Grundlage der gesammten Wissenschaftslehre'}),
   (c-13,{'id':'transzendental-idealismus','title':'초월적 관념론의 체계','by':'Friedrich Schelling','orig':'System des transscendentalen Idealismus'}),
   (c-12,{'id':'phaenomenologie-geist','title':'정신현상학','by':'G. W. F. Hegel','orig':'Phänomenologie des Geistes'}),
   (c-11,{'id':'welt-wille','title':'의지와 표상으로서의 세계','by':'Arthur Schopenhauer','orig':'Die Welt als Wille und Vorstellung'}),
   (c-10,{'id':'kapital','title':'자본론','by':'Karl Marx','orig':'Das Kapital'}),
   (c-9,{'id':'entweder-oder','title':'이것이냐 저것이냐','by':'Søren Kierkegaard','orig':'Enten – Eller'}),
   (c-8,{'id':'zarathustra','title':'차라투스트라는 이렇게 말했다','by':'Friedrich Nietzsche','orig':'Also sprach Zarathustra'}),
   (c-6,{'id':'symbolische-formen','title':'상징 형식의 철학','by':'Ernst Cassirer','orig':'Philosophie der symbolischen Formen'}),
   (c-5,{'id':'matiere-memoire','title':'물질과 기억','by':'Henri Bergson','orig':'Matière et mémoire'}),
   (c-4,{'id':'ideen','title':'이념들 1','by':'Edmund Husserl','orig':'Ideen zu einer reinen Phänomenologie und phänomenologischen Philosophie I'}),
   (c-3,{'id':'seinzeit','title':'존재와 시간','by':'Martin Heidegger','orig':'Sein und Zeit'}),
   (c-2,{'id':'etre-neant','title':'존재와 무','by':'Jean-Paul Sartre','orig':'L\'Être et le néant'}),
   (c-1,{'id':'phenomenologie-perception','title':'지각의 현상학','by':'Maurice Merleau-Ponty','orig':'Phénoménologie de la perception'}),
   (c,{'id':'totalite-infini','title':'전체성과 무한','by':'Emmanuel Levinas','orig':'Totalité et infini'}),
   (c+1,{'id':'etant-donne','title':'주어진 것','by':'Jean-Luc Marion','orig':'Étant donné'}),
   (c+2,{'id':'philosophie-jaspers','title':'철학','by':'Karl Jaspers','orig':'Philosophie'}),
   (c+3,{'id':'wahrheit-methode','title':'진리와 방법','by':'Hans-Georg Gadamer','orig':'Wahrheit und Methode'}),
   (c+4,{'id':'temps-recit','title':'시간과 이야기','by':'Paul Ricœur','orig':'Temps et récit'}),
   (c+6,{'id':'dialektik-aufklaerung','title':'계몽의 변증법','by':'Horkheimer & Adorno','orig':'Dialektik der Aufklärung'}),
   (c+7,{'id':'eros-zivilisation','title':'에로스와 문명','by':'Herbert Marcuse','orig':'Eros and Civilization'}),
   (c+8,{'id':'kommunikatives-handeln','title':'의사소통 행위 이론','by':'Jürgen Habermas','orig':'Theorie des kommunikativen Handelns'}),
   (c+9,{'id':'kampf-anerkennung','title':'인정 투쟁','by':'Axel Honneth','orig':'Kampf um Anerkennung'}),
   (c+10,{'id':'tristes-tropiques','title':'슬픈 열대','by':'Claude Lévi-Strauss','orig':'Tristes Tropiques'}),
   (c+11,{'id':'ecrits','title':'에크리','by':'Jacques Lacan','orig':'Écrits'}),
   (c+12,{'id':'mots-choses','title':'말과 사물','by':'Michel Foucault','orig':'Les Mots et les Choses'}),
   (c+13,{'id':'grammatologie','title':'그라마톨로지에 대하여','by':'Jacques Derrida','orig':'De la grammatologie'}),
   (c+14,{'id':'difference-repetition','title':'차이와 반복','by':'Gilles Deleuze','orig':'Différence et répétition'})],0.5),
 'confucian':('confucian',[
   (c,{'id':'lunyu','title':'논어','by':'Confucius','orig':'論語'}),
   (c+1,{'id':'mengzi','title':'맹자','by':'Mencius','orig':'孟子'}),
   (c+2,{'id':'yulei','title':'주자어류','by':'Zhu Xi','orig':'朱子語類'})],0.58),
 'buddhist':('buddhist',[
   (c+6,{'id':'jingang','title':'금강경','by':'Kumarajiva','orig':'金剛般若波羅蜜經'}),
   (c+7,{'id':'gisillonso','title':'대승기신론소','by':'Wonhyo','orig':'大乘起信論疏'}),
   (c+8,{'id':'susimgyeol','title':'수심결','by':'Jinul','orig':'修心訣'})],0.48),
 'taoist':('taoist',[
   (c-3,{'id':'daodejing','title':'도덕경','by':'Laozi','orig':'道德經'}),
   (c-2,{'id':'zhuangzi','title':'장자','by':'Zhuangzi','orig':'莊子'})],0.45),
 'won':('won',[(c+4,{'id':'jeongjeon','title':'정전','by':'Sotaesan','orig':'正典'})],0.5),
 'christian':('christian',[(c-1,{'id':'bible','title':'성서','by':'Biblia','orig':''})],0.5),
 'islam':('islam',[(c+3,{'id':'quran','title':'꾸란','by':'Quran','orig':''})],0.55),
 'judaism':('judaism',[(c-5,{'id':'talmud','title':'탈무드','by':'Talmud','orig':''})],0.45),
 'hindu':('hindu',[(c+1,{'id':'gita','title':'바가바드 기타','by':'Vyasa','orig':''})],0.58),
 'baijia':('baijia',[(c,{'id':'east-intro','title':'동양철학개론','term':'2022 봄','note':True})],0.6),
 'plain1':('plain1',[],0.5),
 'plain2':('plain2',[],0.5),
 'plain3':('plain3',[],0.5),
 'zh':('zh',[],0.52),
 'ja':('ja',[],0.56),
 'de':('de',[],0.5),
 'fr':('fr',[],0.52),
}
res={}
for s,(a,f,b) in Spec.items():
  sl,asp=build(s,a,f,b); res[s]=sl
  if asp: CA=asp
res['_spineAspect']=round(BW/BH,4); res['_coverAspect']=round(CA,4)
json.dump(res,open(os.path.join(HERE,'slots.json'),'w'),ensure_ascii=False); print(json.dumps(res,ensure_ascii=False))
