"""Turn the plates from cut.py into web files: the back plate as JPG, each palm as its own WebP with alpha.
usage: python export.py CUT_DIR ART_DIR
Prints each palm's width as a share of the picture, which the CSS needs to place it.

The palms are enlarged 2x, because the page shows them up to 1.4x larger than the photo and a silhouette shows
softness first. Enlarging blurs the edge, so the alpha is steepened again: the outline stays crisp.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

UP = 2
cut, art = Path(sys.argv[1]), Path(sys.argv[2])
back = cv2.imread(str(cut / 'back.png'))
pal = cv2.imread(str(cut / 'palms.png'), cv2.IMREAD_UNCHANGED)
h, w = back.shape[:2]
cv2.imwrite(str(art / 'hero-back.jpg'), back, [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])

cols = np.flatnonzero((pal[..., 3] > 5).any(axis=0))
left_end = int(cols[cols < w // 2].max()) + 3      # first clear column right of the left palm
right_start = int(cols[cols >= w // 2].min()) - 2  # first column of the right palm
for name, x0, x1 in (('left', 0, left_end), ('right', right_start, w)):
    crop = pal[:, x0:x1]
    big = cv2.resize(crop, None, fx=UP, fy=UP, interpolation=cv2.INTER_LANCZOS4)
    a = big[..., 3].astype(np.float32) / 255
    t = np.clip((a - 0.2) / 0.6, 0, 1)
    big[..., 3] = (t * t * (3 - 2 * t) * 255).astype(np.uint8)
    out = art / f'hero-palm-{name}.webp'
    Image.fromarray(cv2.cvtColor(big, cv2.COLOR_BGRA2RGBA)).save(out, quality=86, alpha_quality=100, method=6)
    print(f'{out.name}  {big.shape[1]}x{big.shape[0]}  {out.stat().st_size // 1024} KB  '
          f'width {100 * (x1 - x0) / w:.3f}% of the picture')
print(f'hero-back.jpg  {w}x{h}  {(art / "hero-back.jpg").stat().st_size // 1024} KB')
