#!/usr/bin/env python3
"""Cất hình Spark vào kho: gỡ dấu ✦ rời ở góc dưới phải, giữ cỡ gốc 1024, nén webp + ghi mục lục.
Dùng: python3 tools/cat_kho_hinh.py <thư mục chứa d75, d76…> 75 76 …   (hình lấy bằng tools/lay_spark.py)"""
import glob, json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KHO = os.path.join(ROOT, 'ban_do_da_lat/kho_hinh')


def mot(v):
    f, ra = v
    a = np.array(Image.open(f).convert('RGBA')); h, w = a.shape[:2]
    l, n = nd.label(a[..., 3] > 6, np.ones((3, 3))); go = 0
    for i, s in enumerate(nd.find_objects(l), 1):
        y, x = s; cy, cx = (y.start + y.stop) / 2 / h, (x.start + x.stop) / 2 / w
        if .86 < cx < .93 and .84 < cy < .93 and .03 < (x.stop - x.start) / w < .09 and .03 < (y.stop - y.start) / h < .09:
            a[l == i] = 0; go += 1
    a[a[..., 3] == 0] = 0
    os.makedirs(os.path.dirname(ra), exist_ok=True)
    Image.fromarray(a).save(ra, 'WEBP', quality=88, alpha_quality=95, method=5)
    return os.path.basename(f), go, os.path.getsize(ra)


if __name__ == '__main__':
    P = os.path.join(KHO, 'muc_luc.json'); ml = json.load(open(P, encoding='utf-8')) if os.path.exists(P) else {}
    viec = []
    for n in sys.argv[2:]:
        md = glob.glob(os.path.join(ROOT, 'docs/spark/dot%s_*.md' % n))[0]; nhom = re.sub(r'^dot\d+_|\.md$', '', os.path.basename(md))
        for ten, ta in re.findall(r'^\d+\. (\w+): (.+)$', open(md, encoding='utf-8').read(), re.M):
            f = glob.glob(os.path.join(sys.argv[1], 'd' + n, '**', ten + '.*'), recursive=True)
            if not f: print('THIẾU', n, ten); continue
            ta, _, mau = ta.partition(' — mẫu: '); cu = ml.get(ten, {})
            rel = cu.get('tep') or '%s/%s.webp' % (nhom, ten)   # hình vẽ lại: cất đè vào nhóm cũ
            ml[ten] = {'tep': rel, 'dot': int(n), 'ta': ta, **({'mau': mau.split(' và ')} if mau else {}), **({'luu_y': cu['luu_y']} if 'luu_y' in cu and cu.get('dot') == int(n) else {})}   # vẽ lại ở đợt khác thì bỏ lưu ý cũ
            viec.append((f[0], os.path.join(KHO, rel)))
    with ProcessPoolExecutor(4) as e: r = list(e.map(mot, viec))
    json.dump(ml, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(r), 'hình ·', round(sum(x[2] for x in r) / 1e6, 1), 'MB · chưa gỡ đúng 1 dấu ✦:', [(x[0], x[1]) for x in r if x[1] != 1])
