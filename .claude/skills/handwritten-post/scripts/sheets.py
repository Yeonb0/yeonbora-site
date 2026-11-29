# 쪽 그림 폴더 → 훑기용 모음 그림 : python3 -I sheets.py <쪽 그림 폴더> <저장 폴더>
#   thumbs-N.jpg  : 쪽 전체 썸네일 (너비 240px, 한 장에 18쪽) - 인쇄물 · 슬라이드 · 빈 쪽 구분용
#   heads-N.jpg   : 쪽마다 왼쪽 위 (가로 45% · 세로 25%) 를 너비 400px 로 - 절 제목 · "0903_숙제" 머리 읽기용
# 쪽 번호는 파일 이름 정렬 순서 (1부터) 로 각 칸 왼쪽 위에 찍는다
import glob
import os
import sys

from PIL import Image, ImageDraw

Src, Out = sys.argv[1], sys.argv[2]
os.makedirs(Out, exist_ok=True)
# zip 안 한글 이름은 NFD 일 수 있어 이름을 직접 쓰지 않고 정렬해서 다룬다
Files = sorted(f for f in glob.glob(os.path.join(Src, '*')) if f.lower().endswith(('.jpg', '.jpeg', '.png')))
if not Files:
  sys.exit(f'그림 없음 : {Src}')


def sheet(Cells, Cols, Name):
  W, H = Cells[0].size
  Rows = (len(Cells) + Cols - 1) // Cols
  S = Image.new('RGB', (W * Cols, H * Rows), 'gray')
  for I, C in enumerate(Cells):
    S.paste(C, ((I % Cols) * W, (I // Cols) * H))
  S.save(os.path.join(Out, Name), quality=75)


def label(Im, N):
  D = ImageDraw.Draw(Im)
  D.rectangle((0, 0, 34, 20), fill='black')
  D.text((4, 4), f'{N:02d}', fill='white')
  return Im


Thumbs, Heads = [], []
for N, F in enumerate(Files, 1):
  Im = Image.open(F).convert('RGB')
  T = Im.resize((240, round(Im.height * 240 / Im.width)))
  Thumbs.append(label(T, N))
  H = Im.crop((0, 0, round(Im.width * 0.45), round(Im.height * 0.25)))
  Heads.append(label(H.resize((400, round(H.height * 400 / H.width))), N))

# 높이가 다른 쪽이 섞여도 칸 크기를 맞춘다
Th = max(t.height for t in Thumbs)
Thumbs = [t if t.height == Th else t.resize((240, Th)) for t in Thumbs]
Hh = max(h.height for h in Heads)
Heads = [h if h.height == Hh else h.resize((400, Hh)) for h in Heads]

for K in range(0, len(Files), 18):
  sheet(Thumbs[K:K + 18], 6, f'thumbs-{K // 18 + 1}.jpg')
  sheet(Heads[K:K + 18], 3, f'heads-{K // 18 + 1}.jpg')
print(f'{len(Files)}쪽 → thumbs · heads {(len(Files) + 17) // 18}장씩 ({Out})')
