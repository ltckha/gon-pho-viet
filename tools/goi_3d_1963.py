"""Gói gọn dữ liệu sa bàn 1963 cho nhẹ khi tải (anh Kha 09/12 "càng đẹp hơn mà càng nhẹ hơn").

1. 44 hình mốc → MỘT tấm ghép `moc_atlas_1963.webp` (mỗi hình vừa cỡ hiện trên màn hình), meta.moc[i]['o'] = [u0, v0, u1, v1, tỉ lệ cao/rộng].
2. Độ cao + cây → tệp nén gzip (máy chủ không tự nén tệp .bin):
   - height_1963.gz: hiệu số theo hàng (int16), tách 2 lớp byte thấp / cao.
   - pines_1963.gz: cây xếp theo z rồi x; 3 dãy int16 (hiệu z, hiệu x, cỡ), mỗi dãy tách 2 lớp byte.
   Trang giải nén bằng DecompressionStream; máy cũ không có thì vẫn tải tệp .bin cũ (giữ nguyên).
Chạy riêng: python3 tools/goi_3d_1963.py   (đọc/ghi ban_do_da_lat/1963/3d/meta_3d.json)
dung_3d_1963.py gọi goi(OUT, meta) trước khi ghi meta lần cuối.
"""
import gzip, hashlib, json, os, sys
import numpy as np
from PIL import Image

O = 208                                                # cỡ ô mỗi hình mốc (điểm ảnh); hình cao nhất hiện ~270 px khi bay sát, xa chỉ ~60 px
PAD = 6


def _planes(a):
    v = np.ascontiguousarray(a.astype('<i2')).view(np.uint8).reshape(-1, 2)
    return v[:, 0].tobytes() + v[:, 1].tobytes()


def goi(OUT, meta):
    # --- độ cao ---
    nx, ny = meta['nx'], meta['ny']
    H = np.fromfile(os.path.join(OUT, 'height_1963.bin'), '<u2').reshape(ny, nx).astype(np.int32)
    D = np.diff(H, axis=1, prepend=0); D[:, 0] = H[:, 0]
    open(os.path.join(OUT, 'height_1963.gz'), 'wb').write(gzip.compress(_planes(D.ravel()), 9, mtime=0))
    meta['do_cao_gz'] = {'tep': 'height_1963.gz', 'cach_ghi': 'gzip; int16 hiệu số theo hàng (ô đầu hàng = giá trị thật), tách lớp byte thấp rồi byte cao'}
    # --- cây ---
    A = np.fromfile(os.path.join(OUT, meta['cay']['tep']), '<i2').reshape(-1, 3).astype(np.int32)
    S = A[np.lexsort((A[:, 0], A[:, 1]))]
    dz = np.diff(S[:, 1], prepend=0); dx = np.diff(S[:, 0], prepend=0)
    open(os.path.join(OUT, 'pines_1963.gz'), 'wb').write(gzip.compress(_planes(dz) + _planes(dx) + _planes(S[:, 2]), 9, mtime=0))
    meta['cay']['tep_gz'] = 'pines_1963.gz'
    meta['cay']['cach_ghi_gz'] = 'gzip; 3 dãy int16 dài bằng số cây (hiệu z, hiệu x — cộng dồn ra toạ độ; cỡ), mỗi dãy tách lớp byte thấp rồi byte cao; cây xếp theo z'
    # --- tấm ghép hình mốc ---
    n = len(meta['moc']); cot = 8; hang = (n + cot - 1) // cot; C = O + PAD * 2
    tam = Image.new('RGBA', (cot * C, hang * C), (0, 0, 0, 0))
    for i, m in enumerate(meta['moc']):
        im = Image.open(os.path.normpath(os.path.join(OUT, m['hinh']))).convert('RGBA')
        k = O / max(im.size); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        x0, y0 = (i % cot) * C + PAD + (O - im.width) // 2, (i // cot) * C + PAD + (O - im.height)
        tam.alpha_composite(im, (x0, y0))
        W, Hh = tam.size
        m['o'] = [round(x0 / W, 5), round(1 - (y0 + im.height) / Hh, 5), round((x0 + im.width) / W, 5), round(1 - y0 / Hh, 5), round(im.height / im.width, 4)]
    tam.save(os.path.join(OUT, 'moc_atlas_1963.webp'), 'WEBP', quality=78, alpha_quality=70, method=6)
    meta['moc_atlas'] = 'moc_atlas_1963.webp'
    # số bản = mã băm mọi ảnh sa bàn: đổi ảnh thì địa chỉ đổi theo, khách cũ không giữ hình cũ 7 ngày
    bam = hashlib.md5()
    for goc, thu, files in os.walk(OUT):
        thu.sort()
        for f in sorted(files):
            if f.endswith('.webp'): bam.update(open(os.path.join(goc, f), 'rb').read())
    meta['ban'] = bam.hexdigest()[:8]
    return meta


if __name__ == '__main__':
    OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ban_do_da_lat', '1963', '3d')
    meta = json.load(open(os.path.join(OUT, 'meta_3d.json'), encoding='utf-8'))
    goi(OUT, meta)
    json.dump(meta, open(os.path.join(OUT, 'meta_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for f in ('height_1963.gz', 'pines_1963.gz', 'moc_atlas_1963.webp'):
        print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
