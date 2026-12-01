"""Check a cut made by cut.py: how exactly do the plates give the photo back, what palm is left in the back plate,
and zoomed views of the hard places. usage: python check.py SRC OUT_DIR"""
import sys

import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src)
pal = cv2.imread(f'{out}/palms.png', cv2.IMREAD_UNCHANGED)
back = cv2.imread(f'{out}/back.png')
h, w = im.shape[:2]
a = pal[..., 3:4].astype(np.float32) / 255
recomp = np.clip(pal[..., :3] * a + back * (1 - a), 0, 255).astype(np.uint8)
mag = np.zeros_like(im)
mag[:] = (255, 0, 255)
onmag = (pal[..., :3] * a + mag * (1 - a)).astype(np.uint8)
diff = cv2.absdiff(recomp, im)
print('palms over back vs the photo (0-255): mean %.2f  p99 %.1f  p99.9 %.1f  max %d'
      % (diff.mean(), np.percentile(diff, 99), np.percentile(diff, 99.9), diff.max()))
L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) / 255
Lb = cv2.cvtColor(back, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) / 255
print('palm pixels missed by the matte (alpha < 0.05, much darker than the back plate):',
      int(((a[..., 0] < 0.05) & (L < Lb * 0.6)).sum()))


def tile(name, x0, y0, x1, y1, z=3):
    parts = [im, onmag, back, recomp]
    row = np.hstack([cv2.resize(p[y0:y1, x0:x1], None, fx=z, fy=z, interpolation=cv2.INTER_NEAREST) for p in parts])
    cv2.imwrite(f'{out}/zoom_{name}.jpg', row, [cv2.IMWRITE_JPEG_QUALITY, 92])


tile('tl', 0, 80, 150, 230)
tile('tips', 330, 40, 480, 190)
tile('trunkL', 0, 600, 150, 750)
tile('trunkR', w - 150, 600, w, 750)
both = np.hstack([cv2.resize(back, (w // 2, h // 2), interpolation=cv2.INTER_AREA),
                  cv2.resize(onmag, (w // 2, h // 2), interpolation=cv2.INTER_AREA)])
cv2.imwrite(f'{out}/pair.jpg', both, [cv2.IMWRITE_JPEG_QUALITY, 90])
