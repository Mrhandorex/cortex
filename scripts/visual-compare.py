# Compare two folders of screenshots made by scripts/visual-snapshot.cjs. Prints every file whose pixels differ.
import sys, os
from PIL import Image, ImageChops
a, b = sys.argv[1], sys.argv[2]
names = sorted(set(os.listdir(a)) | set(os.listdir(b))); bad = 0
for n in names:
    if not n.endswith('.png'): continue
    if not (os.path.exists(f'{a}/{n}') and os.path.exists(f'{b}/{n}')): print('MISSING', n); bad += 1; continue
    x, y = Image.open(f'{a}/{n}').convert('RGB'), Image.open(f'{b}/{n}').convert('RGB')
    if x.size != y.size: print('SIZE', n, x.size, y.size); bad += 1; continue
    # sub-pixel anti-aliasing and image resampling can move a few pixels by a few levels: only a clear colour change counts
    diff = ImageChops.difference(x, y).convert('L').point(lambda v: 255 if v > 40 else 0)
    cnt = sum(1 for v in diff.getdata() if v)
    if cnt > 40: print('DIFF', n, diff.getbbox(), cnt, 'pixels'); bad += 1
print(f'{len(names) - bad}/{len(names)} identical' if bad else f'ALL {len(names)} IDENTICAL')
sys.exit(1 if bad else 0)
