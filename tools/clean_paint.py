# Cleans a Quaternius ship paint (tex/<ship>_<colour>.webp): flattens the painted weathering (blotches, speckle, chips) so the hulls
# read as clean as the Sketchfab ships, and keeps the markings (stripes, outlines, lettering, chevrons) sharp from the original.
# Used once on all 14 Quaternius paints on Dec 13 (Jacob: "all the ships need a texture and shading pass"). Originals are in git history.
# Usage: uv run --with opencv-python-headless --with numpy python tools/clean_paint.py <in.webp> <out.webp>
import sys, cv2, numpy as np
src, dst = sys.argv[1], sys.argv[2]
im = cv2.imread(src, cv2.IMREAD_UNCHANGED); assert im is not None, src
bgr = im[..., :3]
# 1. flatten weathering: edge-preserving smoothing, so blotches, speckle and chips inside a panel melt into the panel colour
cl = bgr.copy()
cl = cv2.medianBlur(cl, 3)
for _ in range(2): cl = cv2.edgePreservingFilter(cl, flags=cv2.RECURS_FILTER, sigma_s=60, sigma_r=.32)
cl = cv2.medianBlur(cl, 5)
# 2. put the painted markings back: anything in the original clearly brighter than the cleaned panel (stripes, outlines,
#    lettering, chevrons, the light half of hazard marks) comes back from the original, sharp
Lo = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)[..., 0].astype(np.int16)
Lc = cv2.cvtColor(cl, cv2.COLOR_BGR2LAB)[..., 0].astype(np.int16)
mark = ((Lo - Lc) > 20).astype(np.uint8)
mark = cv2.morphologyEx(mark, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))   # lone bright specks are weathering, not markings
mark = cv2.dilate(mark, np.ones((2, 2), np.uint8))
a = cv2.GaussianBlur(mark.astype(np.float32), (3, 3), .7)[..., None]
out = (bgr * a + cl * (1 - a)).astype(np.uint8)
res = np.dstack([out, im[..., 3]]) if im.shape[2] == 4 else out
cv2.imwrite(dst, res, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(dst)
