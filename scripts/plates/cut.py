"""Cut the hero photo into depth plates: a front plate with the two framing palms (alpha) and a back plate with
the palms painted out. Works on luminance: the palms are near-black silhouettes, the darkest sky is 4x brighter.

usage: python cut.py SRC OUT_DIR
writes: palms.png (RGBA, source size) and back.png (RGB, source size).
At rest, palms over back gives the original photo back; the painted-in sky only shows where the plates part.
"""
import sys
from pathlib import Path

import cv2
import numpy as np

src, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
im = cv2.imread(src, cv2.IMREAD_COLOR)
h, w = im.shape[:2]
half = w // 2
L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) / 255
Ls = cv2.GaussianBlur(L, (0, 0), 0.7)  # calm the film grain before thresholding

SKY_BOTTOM = int(h * 0.60)  # above this row the only dark things at the sides are palm fronds and trunks
SIDE = int(w * 0.34)        # the palms stay within the outer thirds of the picture
PALM_L = 0.025              # luminance of the silhouettes


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def side_mask(binm):
    """binm: dark pixels of one half, flipped so that the picture edge is column 0. Returns the palm pixels."""
    hh, ww = binm.shape
    m = np.zeros_like(binm)
    # Sky rows: every dark pixel in the outer third is palm.
    m[:SKY_BOTTOM, :SIDE] = binm[:SKY_BOTTOM, :SIDE]
    # Horizon and water rows: only the trunk. Start from the widest dark run on the last sky row and follow it
    # down. A trunk edge is close to a straight line; where the run suddenly spreads far past the line fitted to
    # the rows above, it has merged with the island or the skyline, and the line is used instead.
    row = binm[SKY_BOTTOM - 1, :SIDE]
    runs, x = [], 0
    while x < SIDE:
        if row[x]:
            x1 = x
            while x1 + 1 < SIDE and row[x1 + 1]:
                x1 += 1
            runs.append((x, x1))
            x = x1 + 1
        else:
            x += 1
    if not runs:
        return m
    a, b = max(runs, key=lambda r: r[1] - r[0])
    hist = []  # (row, inner edge) of clean rows, for the line fit
    for yy in range(SKY_BOTTOM - 40, SKY_BOTTOM):
        seg = np.flatnonzero(binm[yy, max(0, a - 12):b + 13]) + max(0, a - 12)
        if seg.size:
            hist.append((yy, int(seg[-1])))
    for y in range(SKY_BOTTOM, hh):
        row = binm[y]
        seg = np.flatnonzero(row[max(0, a - 3):b + 4]) + max(0, a - 3)
        if not seg.size:
            if a <= 1:
                break  # the trunk has left the picture
            continue
        na, nb = int(seg[0]), int(seg[-1])
        while na > 0 and row[na - 1]:
            na -= 1
        while nb < ww - 1 and row[nb + 1]:
            nb += 1
        touching = False
        if len(hist) >= 12:
            ys, bs = zip(*hist[-60:])
            k, c = np.polyfit(ys, bs, 1)
            pred = int(round(k * y + c))
            if nb - pred > 5:
                nb, touching = pred + 1, True
        if nb < na:
            continue
        a, b = na, nb
        if not touching:
            hist.append((y, b))
        m[y, a:b + 1] = True
    return m


def paint_out(alpha):
    """Back plate for a given matte: palms replaced by the sky and sea colours beside them. (plate, no-grain)."""
    cover = (alpha > 0.012).astype(np.uint8)
    hole = cv2.dilate(cover, np.ones((21, 21), np.uint8)) > 0
    # around the trunks the island and the skyline come right up to the edge: rework only a thin band there
    hole[SKY_BOTTOM:] = (cv2.dilate(cover, np.ones((5, 5), np.uint8)) > 0)[SKY_BOTTOM:]
    back = im.astype(np.float32)
    # colour sources: pixels well away from any palm, averaged without letting palm pixels bleed in
    solid = ~(cv2.dilate(hole.astype(np.uint8), np.ones((61, 61), np.uint8)) > 0)
    solid[SKY_BOTTOM:] = ~(cv2.dilate(hole.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)[SKY_BOTTOM:]
    wgt = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 8)
    smooth = cv2.GaussianBlur(back * solid[..., None], (0, 0), 8) / np.maximum(wgt, 1e-3)[..., None]
    filled = back.copy()
    for y in range(h):
        xs = np.flatnonzero(~solid[y])
        src_x = np.flatnonzero(solid[y] & (wgt[y] > 0.6))
        if not xs.size or not src_x.size:
            continue
        idx = np.searchsorted(src_x, xs)
        left = src_x[np.clip(idx - 1, 0, src_x.size - 1)]
        right = src_x[np.clip(idx, 0, src_x.size - 1)]
        # the palms hug the edges, so take the colour from the side nearer the centre of the picture
        use_right = ((xs < half) | (idx == 0)) & (idx < src_x.size)
        filled[y, xs] = smooth[y, np.where(use_right, right, left)]
    fill_blur = cv2.GaussianBlur(filled, (0, 0), sigmaX=16, sigmaY=14)  # blend so rows do not streak
    # generous: the photo is slightly darker for some way around each frond, and that haze must go too
    feather = cv2.dilate(cover, np.ones((61, 61), np.uint8)).astype(np.float32)
    mask3 = cv2.GaussianBlur(feather, (0, 0), 8)
    tight = cv2.GaussianBlur(cv2.dilate(cover, np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 1.5)
    mask3[SKY_BOTTOM:] = tight[SKY_BOTTOM:]
    mask3 = mask3[..., None]
    clean = back * (1 - mask3) + fill_blur * mask3
    grain = back - cv2.GaussianBlur(im, (0, 0), 1.2).astype(np.float32)
    gstd = grain[int(h * 0.1):int(h * 0.4), int(w * 0.35):int(w * 0.65)].std()
    noise = np.random.default_rng(7).normal(0, gstd, im.shape).astype(np.float32)
    return np.clip(clean + noise * mask3, 0, 255).astype(np.uint8), clean


# Pass 1: a hard matte from fixed thresholds, good enough to estimate the clean sky behind the palms
soft = 1 - smoothstep(0.05, 0.115, Ls)  # 1 on the silhouettes, 0 on sky and water
core = soft > 0.5
palm = np.zeros((h, w), bool)
palm[:, :half] = side_mask(core[:, :half].copy())
palm[:, half:] = side_mask(core[:, half:][:, ::-1].copy())[:, ::-1]
n, lab, stats, _ = cv2.connectedComponentsWithStats(palm.astype(np.uint8), connectivity=8)
palm = (stats[:, cv2.CC_STAT_AREA] >= 14)[lab] & (lab > 0)  # drop grain specks
grown = cv2.dilate(palm.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
alpha = np.where(grown, soft, 0).astype(np.float32)

# Passes 2 and 3: un-mix each pixel against the clean sky. observed = a * palm + (1 - a) * sky, so
# a = (sky - observed) / (sky - palm). This keeps thin, half-transparent frond tips that a fixed threshold loses,
# in the bright mid sky as well as in the dark corners. The second round uses the better sky from the first.
zone = np.zeros((h, w), bool)
zone[:SKY_BOTTOM, :SIDE] = True
zone[:SKY_BOTTOM, w - SIDE:] = True
zone[SKY_BOTTOM:] = grown[SKY_BOTTOM:]  # below the sky rows only the tracked trunks (the water has dark troughs)
for _ in range(2):
    _, clean = paint_out(alpha)
    Lc = cv2.cvtColor(np.clip(cv2.GaussianBlur(clean, (0, 0), 3), 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB)
    Lc = Lc[..., 0].astype(np.float32) / 255
    ratio = (Lc - Ls) / np.maximum(Lc - PALM_L, 0.05)
    alpha = (smoothstep(0.2, 0.8, ratio) * zone).astype(np.float32)
    # single stray pixels of sky grain are not palm
    n, lab, stats, _ = cv2.connectedComponentsWithStats((alpha > 0.1).astype(np.uint8), connectivity=8)
    alpha *= (stats[:, cv2.CC_STAT_AREA] >= 6)[lab]

back_out, _ = paint_out(alpha)
cv2.imwrite(str(out / 'back.png'), back_out)

# Front plate colour: what the palm itself must be for palm-over-back to give the photo back exactly
# (F = (observed - (1 - a) * back) / a). That keeps the warm rim light on the trunks. Where the palm is almost
# transparent the division is unstable, so fall back to the dark tones of the palm pushed outwards.
a3 = alpha[..., None]
unmixed = (im.astype(np.float32) - (1 - a3) * back_out.astype(np.float32)) / np.maximum(a3, 1e-3)
dark = cv2.erode(im, np.ones((7, 7), np.uint8)).astype(np.float32)
t = smoothstep(0.12, 0.45, alpha)[..., None]
front = np.clip(dark * (1 - t) + np.clip(unmixed, 0, 255) * t, 0, 255).astype(np.uint8)
cv2.imwrite(str(out / 'palms.png'), np.dstack([front, (alpha * 255).astype(np.uint8)]))
print('palm coverage %.1f%%' % (100 * (alpha > 0.5).mean()))
