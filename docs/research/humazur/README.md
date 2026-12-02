# Hum@zur + Entreprises coloniales — ảnh và dữ kiện Đà Lạt (soát 02/12/2026)

Nguồn: thư viện số Hum@zur (Université Côte d'Azur, kho ASEMI) và các tập trích báo xưa của entreprises-coloniales.fr.
Chưa tải ảnh nào về kho: phiên chính tải theo `anh_url`.

## Tệp
- `anh.json` — 31 ảnh / trang ảnh chụp chỗ cụ thể ở Đà Lạt và vùng quanh, chưa có trong kho.
  - Trang báo, sách là PDF: `anh_url` = tệp PDF + `#page=N` (số trang của tệp PDF, không phải số in trên báo). Mỗi trang là MỘT ảnh quét JPEG (3000–3500 px bề ngang với tuần báo); ảnh cần dùng nằm trong trang, phải cắt ra.
  - Hum@zur KHÔNG có IIIF. Ảnh lẻ có tệp gốc `/files/original/<mã>.jpg` và bản nhỏ `/files/large/<mã>.jpg` (800 px).
  - `giay_phep` chép đúng chữ trên trang tài liệu: "Droits : Domaine public". Nhiều ảnh trên tuần báo *Indochine* có ghi người chụp (Hesbay, Young, Loan): vẫn ghi tên người chụp khi dùng.
  - `khong_ro_cho: true` = biết ảnh chụp gì nhưng chưa chắc nay là chỗ nào; lý do ở `ly_do_khong_ro`.
- `du_kien.json` — 40 dữ kiện có ngày tháng: 11 câu từ bản quét gốc trên Hum@zur (`do_chac: "cao"`) và 29 câu từ tập trích báo của entreprises-coloniales.fr (`do_chac: "vừa"`, vì là trang tổng hợp lại). Câu trích nguyên văn ngắn hơn 40 chữ, kèm lời kể lại bằng tiếng Việt.

## Ảnh theo nơi (số ảnh/trang dùng được)
| Nơi | Ảnh | Ghi chú |
|---|---|---|
| Khách sạn Dalat Palace (`tran-phu`, 1963 số 3) | 2 trang | 4 ảnh Palace trước và trong đợt sửa đầu năm 1943; bản vẽ mặt tiền sau sửa |
| Lycée Yersin (`yersin`, số 102) | 2 | bìa 1943, trang ảnh 1942 (Hesbay) |
| Hồ Xuân Hương (`ho-xuan-huong`) | 3 | nhìn từ sân thượng Palace năm 1943; ảnh máy bay 1930; 1 ảnh hồ chưa chắc |
| Chợ Đà Lạt cũ (`khu-hoa-binh`) | 1 | bìa 1942: chợ có tháp đồng hồ, xe ngựa |
| Đèo Prenn (`prenn`) | 1 | bản đồ đường đèo mới năm 1943 |
| Lang Biang (`lang-biang`) | 1 | núi nhìn từ Đankia, 1917–1919 |
| Dinh II (số 25) | 1 trang | vườn và phòng khách năm 1943 |
| Couvent des Oiseaux (số 86) | 1 | bìa 1942 (chủ yếu là người) |
| Petit Lycée (số 103) | 4 trang (8 ảnh) | sách 1930; chưa chắc trường nay ở đâu |
| Ankroët / Suối Vàng (tầng tỉnh) | 3 | thác lớn, công trường đập, đồi |
| Đèo Bellevue (Ngoạn Mục) | 1 | đường đèo, chòi nghỉ 1941 |
| Chưa rõ chỗ | 10 | cư xá Decoux (3), tu viện Biển Đức, ấp Hà Đông, Le Bosquet, toà Đại lý 1914, ảnh máy bay 1930 thứ hai, ghềnh sông Đồng Nai, thác "Gou-Gah" |
| Đồ án quy hoạch 1943 | 1 | bản đồ cả thành phố có chú giải |

Cẩn thận:
- Ảnh "Les cascades de Gou-Gah" (mục 6288): Hum@zur ghi là thác Datanla, nhưng tên Gougah nay vẫn là thác Gougah ở Đức Trọng, và dáng thác trong ảnh giống Gougah hơn → để `khong_ro_cho`, KHÔNG gắn trang Datanla.
- Đã bỏ qua ảnh đã có trong kho (Palace mục 5871 qua Commons; hồ 1919 mục 6291; thác Cam Ly 6290; các trang của số 28, 99, 119, 155 kho đã dùng) và ảnh chân dung người dân tộc (không phải ảnh nơi chốn).

## Dữ kiện theo nơi
Palace 6 · Du Parc 2 · đường sắt răng cưa / Ga Đà Lạt 3 · Lycée Yersin 4 · Petit Lycée 2 · Couvent des Oiseaux 3 · Viện Pasteur 2 · Dinh I (Bourgery) 3 · Ankroët 4 · đồn điền chè Cầu Đất (Arbre-Broyé) 2 · Lăng Nguyễn Hữu Hào 1 · ấp Hà Đông 1 · đèo Prenn 1 · Hồ Xuân Hương 1 · trại bò Cam Ly 1 · Đà Lạt chung 4.

Chỗ các nguồn lệch nhau (cần soát trước khi đưa lên trang):
- Dinh I: kho ghi xây 1940; trang entreprises-coloniales ghi "có lẽ" 1933–1937.
- Lăng Nguyễn Hữu Hào: kho ghi ông mất 13/9/1939; báo 1941 gọi lễ 10/9/1941 là giỗ thứ tư.
- Couvent des Oiseaux: báo 1935 nói khai giảng 1936; bài Munier 1941 ghi mở năm 1935.
- Bài Munier 1941 viết Roume khánh thành Palace: sai so với báo 1922–23.

## Gặp trở ngại
- Hum@zur không chặn máy; dùng API Omeka (`/api/items?fulltext_search=dalat`) và tải từng khúc PDF (Range), ≤1 lượt/giây, User-Agent chung.
- Tuần báo nặng 100–190 MB/số nên chỉ đọc chữ rồi tải đúng trang có ảnh. Chưa quét: sách "Dans l'Asie qui s'éveille" (1923, có chương "Le Langbian") và 8 số báo ít liên quan (n°99 ngoài trang đã dùng, 133, 140, 143, 149, 163, 205, 212); chỉ đọc qua mục lục.
- entreprises-coloniales.fr: tải được cả 10 tập PDF, không bị chặn.
