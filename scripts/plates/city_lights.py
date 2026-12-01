"""Find lit windows in the city photo and print src/data/cityLights.ts.

A lit window is a small, bright, warm spot among the towers with dark building around it (which keeps warm
clouds and the helicopter's beam out). The page lays a dark dot on each and fades the dots in and out in five
groups, so windows go dark for a moment: the skyline twinkles.

usage: python city_lights.py src/assets/art/city.jpg [CHECK.jpg] > src/data/cityLights.ts
       (then `npx prettier --write src/data/cityLights.ts`; CHECK.jpg shows the chosen spots circled)
Needs Python with OpenCV and NumPy. Run again if the city photo changes.
"""
import sys

import cv2
import numpy as np

COUNT, GROUPS = 60, 5
im = cv2.imread(sys.argv[1])
h, w = im.shape[:2]
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
hue, sat, val = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
warm = ((hue < 62) | (hue > 345)) & (sat > 0.25) & (val > 0.82)
dark_around = cv2.blur(val, (31, 31)) < 0.5
band = np.zeros((h, w), bool)
band[int(h * 0.26):int(h * 0.665), int(w * 0.235):] = True  # the towers: right of the palms, above the waterfront
band[int(h * 0.25):int(h * 0.34), int(w * 0.80):int(w * 0.88)] = False  # not the helicopter: it has its own light
n, lab, stats, cent = cv2.connectedComponentsWithStats((warm & dark_around & band).astype(np.uint8), connectivity=8)
spots = [(cent[i][0], cent[i][1], stats[i, cv2.CC_STAT_AREA]) for i in range(1, n)
         if 2 <= stats[i, cv2.CC_STAT_AREA] <= 60 and stats[i, cv2.CC_STAT_WIDTH] <= 14]
# spread them out: keep spots at least 2.2 % of the width apart, in a fixed random order
kept = []
for i in np.random.default_rng(3).permutation(len(spots)):
    x, y, _ = spots[i]
    if all((x - kx) ** 2 + (y - ky) ** 2 > (w * 0.022) ** 2 for kx, ky, _ in kept):
        kept.append(spots[i])
    if len(kept) >= COUNT:
        break
print(f'{len(spots)} candidates, {len(kept)} kept', file=sys.stderr)

groups = [[] for _ in range(GROUPS)]
for i, (x, y, area) in enumerate(kept):
    blur, spread = (0.3, 0.22) if area < 8 else (0.4, 0.3)  # a dot a little larger than its window
    groups[i % GROUPS].append(f"    '{100 * x / w:.2f}cqw {100 * y / h:.2f}cqh {blur}cqw {spread}cqw #140e28',")
print('''/**
 * Lit windows in the city photo (src/assets/art/city.jpg), as CSS box-shadows: across and down the photo in
 * container units, then blur, spread and colour. Each is a dark dot a little larger than its window: fading it
 * in switches the window off for a moment. Five groups, so each can fade on its own and the skyline twinkles.
 * Written by scripts/plates/city_lights.py; run it again if the photo changes.
 */
export const CITY_LIGHTS: string[] = [''')
for g in groups:
    print('  [\n' + '\n'.join(g) + "\n  ].join(', '),")
print('];')

if len(sys.argv) > 2:
    chk = im.copy()
    for x, y, _ in kept:
        cv2.circle(chk, (int(x), int(y)), 9, (255, 255, 0), 1)
    cv2.imwrite(sys.argv[2], chk, [cv2.IMWRITE_JPEG_QUALITY, 85])
