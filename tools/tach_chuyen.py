"""Tách tệp chuyện lớn thành từng nơi cho trang tải nhẹ (đánh giá 09/12: chạm một nơi là tải cả 1,65 MB).

Đọc ban_do_da_lat/chuyen_xua/stories_old_photos.json (giữ nguyên cho xưởng video, sa bàn đọc), ghi:
  ban_do_da_lat/chuyen_xua/noi/<id>.json   — một nơi: anh, chuyen_ke, chuyen_them (đúng phần trang cần)
  ban_do_da_lat/chuyen_xua/noi/muc_luc.json — {slug_pho: id} cho các nơi có chuyện kể
build_chuyen_xua.py tự gọi sau khi ghi tệp lớn. Chạy riêng: python3 tools/tach_chuyen.py
"""
import json, os, glob

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ban_do_da_lat', 'chuyen_xua')


def tach():
    d = json.load(open(os.path.join(GOC, 'stories_old_photos.json'), encoding='utf-8'))
    ra = os.path.join(GOC, 'noi'); os.makedirs(ra, exist_ok=True)
    for f in glob.glob(os.path.join(ra, '*.json')):
        os.remove(f)
    muc, so, tong = {}, 0, 0
    fx = os.path.join(GOC, 'xua_nay.json'); cap = json.load(open(fx, encoding='utf-8')) if os.path.exists(fx) else {}   # cặp ảnh xưa–nay (tools/xua_nay.py)
    for n in d['noi']:
        if not n.get('chuyen_ke'):
            continue
        x = {'id': n['id'], 'anh': [a for a in n['anh'] if not a.get('chi_video')], 'chuyen_ke': n['chuyen_ke'], 'chuyen_them': n.get('chuyen_them') or []}
        if n['id'] in cap: x['xua_nay'] = cap[n['id']]
        s = json.dumps(x, ensure_ascii=False, separators=(',', ':'))
        open(os.path.join(ra, n['id'] + '.json'), 'w', encoding='utf-8').write(s)
        if n.get('slug_pho'):
            muc[n['slug_pho']] = n['id']
        so += 1; tong += len(s.encode())
    json.dump(muc, open(os.path.join(ra, 'muc_luc.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('tách chuyện: %d nơi · trung bình %.0f KB / nơi' % (so, tong / max(so, 1) / 1024))


if __name__ == '__main__':
    tach()
