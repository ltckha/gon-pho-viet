#!/usr/bin/env python3
"""Chuyện kể từ ảnh xưa cho kênh "Ờ Đà Lạt vậy thôi" (anh Kha 01/01/2027): docs/research/chuyen_anh/chuyen.json → ban_do_da_lat/chuyen_xua/photo_stories.json.
Mẫu do phiên Xưởng video đưa 01/01: id, noi, mo, bai, hoi, phan[{tu, hinh, vung, soi}], cach_doc, nguon, dang. Sửa lời thì sửa chuyen.json rồi chạy lại.
Kiểm (dừng nếu sai): bài 600–650 ký tự (mỗi năm 4 chữ số tính 12); đoạn 45–90; 8–12 đoạn; mở ≤ 28; câu hỏi ≤ 70; ảnh có trong đúng nơi, giấy phép tự do, không nằm trong anh_khong_dung;
vùng phóng ≥ 540 điểm; không lặp ảnh + vùng; không lặp cụm 3 chữ; năm trong lời ≤ năm ảnh đang hiện và có ở nguồn; ảnh trước 1975 đứng trước ảnh mới. Chạy: python3 tools/build_photo_stories.py"""
import json, os, re, sys
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CX = os.path.join(G, 'ban_do_da_lat/chuyen_xua')
NAM = re.compile(r'\b(1[89]\d\d|20\d\d)\b')
dai = lambda t: len(t) + 8 * len(NAM.findall(t))


def main():
    kho = json.load(open(os.path.join(CX, 'stories_old_photos.json'), encoding='utf-8')); noi = {n['id']: n for n in kho['noi']}; bo = json.dumps(kho['anh_khong_dung'], ensure_ascii=False)
    ra, sai = [], []
    for c in json.load(open(os.path.join(G, 'docs/research/chuyen_anh/chuyen.json'), encoding='utf-8')):
        loi = lambda *a: sai.append(c['id'] + ': ' + ' '.join(map(str, a)))
        anh = {a['tep'].split('/')[-1][6:-5]: a for a in noi[c['noi']]['anh']}; ten = (noi[c['noi']]['ten_nay'] + ' ' + ' '.join(c.get('ten_rieng', []))).lower()
        bai = ' '.join(d['loi'] for d in c['doan']); phan, thay, qua75, dung = [], set(), False, []
        for i, d in enumerate(c['doan']):
            cuoi = i == len(c['doan']) - 1
            if not (cuoi and dai(d['loi']) <= 70) and not 45 <= dai(d['loi']) <= 90: loi('đoạn', i + 1, 'dài', dai(d['loi']), d['loi'])
            tu = ' '.join(d['loi'].split()[:5])
            if bai.count(tu) != 1: loi('đoạn', i + 1, 'chữ đầu không riêng:', tu)
            if cuoi: phan.append({'tu': tu, 'hinh': 'hoi', 'vung': None, 'soi': None}); continue
            a = anh.get(d['anh'])
            if not a: loi('ảnh không thuộc nơi', d['anh']); continue
            tranh = a.get('loai') == 'tranh'   # tranh minh hoạ Spark (đợt 97): bỏ qua kiểm năm + giấy phép, ghi minh_hoa để xưởng biết
            if a['tep'] in bo or a.get('khong_ro_cho') or not tranh and not re.search(r'public domain|domaine public|công cộng|^PD|CC BY|CC0', a['giay_phep'], re.I): loi('ảnh không được dùng', a['tep'])
            w, h = map(int, a['co'].split('×')); v = d.get('vung')
            if v:
                if not (0 <= v[0] and 0 <= v[1] and v[0] + v[2] <= 1.001 and v[1] + v[3] <= 1.001): loi('vùng ra ngoài', v)
                if v[2] * w < 540: loi('vùng hẹp', round(v[2] * w), d['loi'])
            if (d['anh'], str(v)) in thay: loi('lặp ảnh + vùng', d['anh'], v)
            thay.add((d['anh'], str(v))); na = max(map(int, NAM.findall(a['nam']) or [0]))
            if not tranh and any(int(y) > na for y in NAM.findall(d['loi'])): loi('năm muộn hơn ảnh', d['loi'], a['nam'])
            if tranh: pass
            elif na >= 1975: qua75 = True
            elif qua75: loi('ảnh xưa đứng sau ảnh mới', d['anh'])
            if a not in dung: dung.append(a)
            phan.append({'tu': tu, 'hinh': a['tep'], 'vung': v, 'soi': dict(zip('xy', d['soi'])) if d.get('soi') else {'x': .5, 'y': .5}, **({'minh_hoa': True} if tranh else {})})
        n, hoi = dai(bai), c['doan'][-1]['loi']
        if not 600 <= n <= 650: loi('bài dài', n)
        if not 8 <= len(phan) <= 12: loi('số đoạn', len(phan))
        if len(c['mo']) > 28: loi('mở dài', len(c['mo']))
        if len(hoi) > 70 or hoi[-1] != '?': loi('câu hỏi', len(hoi))
        if len(dung) < 3: print('  lưu ý', c['id'], 'chỉ có', len(dung), 'ảnh')
        w = re.findall(r'\w+', bai.lower()); ba = [' '.join(w[i:i + 3]) for i in range(len(w) - 2)]
        for x in {x for x in ba if ba.count(x) > 1 and x not in ten}: loi('lặp cụm', x)
        ng = json.dumps(c['nguon'], ensure_ascii=False)
        for y in NAM.findall(bai):
            if y not in ng: loi('năm chưa có nguồn', y)
        for k in c['cach_doc']:
            if k not in bai: loi('cách đọc thừa', k)
        for s in c['nguon']:
            if not re.match(r'https?://', s['link']): loi('nguồn thiếu link', s['cau'])
        if len(c['dang']['title']) > 100: loi('tiêu đề dài')
        ra.append({'id': c['id'], 'noi': c['noi'], 'mo': c['mo'], 'bai': bai, 'hoi': hoi, 'phan': phan, 'cach_doc': c['cach_doc'], 'nguon': c['nguon'], 'dang': c['dang'],
                   'anh': [{k: a[k] for k in ('tep', 'nam', 'tac_gia', 'giay_phep', 'trang')} | ({'minh_hoa': True} if a.get('loai') == 'tranh' else {}) for a in dung], 'ngay_kiem': c['ngay_kiem']})
        print('%-28s %d ký tự · %d đoạn · %d ảnh' % (c['id'], n, len(phan), len(dung)))
    if sai: sys.exit('CHƯA ĐẠT:\n' + '\n'.join(sai))
    json.dump(ra, open(os.path.join(CX, 'photo_stories.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('Ổn', len(ra), 'chuyện')


if __name__ == '__main__': main()
