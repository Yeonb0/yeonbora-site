# 무늬 없는 책장 칸 그림 (paintings/plain1 ~ 3.jpg) 을 만든다 : 빈 칸 · 둘레 여분 책장용
# 책 한 권 = 세로 띠 하나가 되도록 shelves.py 의 책 폭에 맞춰 가죽 색 띠를 늘어놓는다
# 여분 책장 타일 (../assets/spare-tile.webp) 은 이 그림으로 만든 shelf-plain*-v.jpg 를 쌓아 만든다 : python plain.py tile
# 노트 칸 그림 (paintings/history.jpg) : 강의 노트를 꽂는 칸. 가죽 대신 크라프트 · 검정 천 · 회색 표지 띠 : python plain.py notes
import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', 'assets')

# shelves.py 와 같은 책 배치 (K = 2 기준 책 폭 · 간격)
K = 2
XL, XR = 44 * K, 1492 * K
N = 29
GAP = 3 * K
BW = ((XR - XL) - (N - 1) * GAP) // N
TW = N * (BW + GAP) - GAP

Pal = np.array([(92, 34, 30), (58, 72, 52), (40, 52, 78), (96, 70, 42), (120, 96, 58), (70, 40, 58), (48, 48, 46), (110, 84, 70), (36, 60, 64)], float)


def art(v):
  rng = np.random.default_rng(10 + v)
  sw = 1536 * (BW + GAP) / TW
  a = np.zeros((1024, 1536, 3))
  for i in range(N + 2):
    a[:, int(i * sw):int((i + 1) * sw)] = Pal[rng.integers(len(Pal))] * rng.uniform(0.8, 1.15)
  a = a + rng.normal(0, 6, (1024, 1536, 1))
  a = a * np.linspace(1.05, 0.92, 1024)[:, None, None]
  return Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.6))


# 노트 칸 : 크라프트 · 검정 천 테이프 · 회색 · 남색 표지를 늘어놓고, 천 결 (가로 잔무늬) 을 얹는다
NotePal = np.array([(150, 116, 78), (128, 98, 66), (34, 33, 36), (44, 42, 46), (92, 92, 90), (40, 48, 64), (58, 64, 56), (168, 140, 104)], float)


def notes():
  rng = np.random.default_rng(31)
  sw = 1536 * (BW + GAP) / TW
  a = np.zeros((1024, 1536, 3))
  for i in range(N + 2):
    a[:, int(i * sw):int((i + 1) * sw)] = NotePal[rng.integers(len(NotePal))] * rng.uniform(0.85, 1.1)
  a = a + rng.normal(0, 5, (1024, 1536, 1)) + rng.normal(0, 3, (1024, 1, 1))
  return Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.5))


# 책장 두 개 (5칸씩) 를 나란히 둔 타일 : 책장 사이 · 위아래 틈은 투명
def tile():
  import random
  random.seed(3)
  Src = [Image.open(os.path.join(ASSETS, f'shelf-plain{v}-v.jpg')).convert('RGBA').resize((1536, 1024)) for v in (1, 2, 3)]
  CW, CaseGap, TierGap, Cap, RowTop, RowH = 1536, 220, 140, 69, 280, 323
  CH = Cap * 2 + 5 * RowH
  T = Image.new('RGBA', (2 * (CW + CaseGap), CH + TierGap), (0, 0, 0, 0))
  for c in range(2):
    x = c * (CW + CaseGap)
    T.paste(Src[c].crop((0, 603, CW, 603 + Cap)), (x, 0))
    for r in range(5):
      Row = random.choice(Src).crop((0, RowTop, CW, RowTop + RowH))
      if random.random() < 0.5:
        Row = ImageOps.mirror(Row)
      T.paste(Row, (x, Cap + r * RowH))
    T.paste(Src[c].crop((0, 603, CW, 603 + Cap)), (x, Cap + 5 * RowH))
  T.save(os.path.join(ASSETS, 'spare-tile.webp'), quality=82)


if __name__ == '__main__':
  if sys.argv[1:] == ['tile']:
    tile()
  elif sys.argv[1:] == ['notes']:
    notes().convert('RGB').save(os.path.join(HERE, 'paintings', 'history.jpg'), quality=88)
  else:
    for v in (1, 2, 3):
      art(v).convert('RGB').save(os.path.join(HERE, 'paintings', f'plain{v}.jpg'), quality=88)
