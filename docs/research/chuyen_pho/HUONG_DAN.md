# Viết chuyện kể cho các phố / điểm Đà Lạt (anh Kha 02/12/2026)

Mục đích: mỗi nơi một **câu chuyện kể** để giọng đọc kể cho người xem video khi xe chạy ngang qua (kênh "Ờ Đà Lạt vậy thôi"), và để hiện trong thẻ trên bản đồ. Không cần vẽ phố lên bản đồ.

## Mẫu (học theo 6 chuyện ở `docs/research/chuyen_xua/2026-12-02_dalat_stories_old_photos.md`)
- 1 ý chính, câu ngắn, chữ thường ngày, giọng kể "bà con mình…", 220–280 chữ, tối đa 2 mốc năm.
- Có 1 câu mở khi xe tới gần (1–2 câu).
- Chỉ kể chuyện của **chính nơi đó** (không kể chuyện đường bên cạnh, khu bên cạnh).
- Bỏ chuyện chính trị, quân sự, tai nạn, chuyện về người còn sống, nhận xét quán, giá, giờ mở.
- Dữ kiện chỉ 1 nguồn báo / Wikipedia → giữ chữ "nghe kể", "tương truyền", "nghe nói". Năm lệch giữa các nguồn → không nêu năm.
- Năm đổi tên đường sau 1975 là 1976 (Niên biểu Đà Lạt).
- Không bịa. Không có nguồn thì không kể; nếu vẫn cần thì đánh dấu `"chua_chac": true`.

## Nguồn dùng
1. Trước hết: `data/chuyen/<slug>.json` (tên cũ, mốc năm, chuyện, có nguồn), `docs/research/pho_<slug>.md`, `docs/research/soat_nguon_lich_su.md`, `docs/research/chuyen_xua/2026-12-02_dalat_history_facts.json` (câu ngắn có nguồn cho 48 nơi).
2. Thiếu thì tra web (Wikipedia, báo, trang chính quyền). Mở trang ra đọc, ghi link đúng trang.

## Ra: `docs/research/chuyen_pho/<slug>.json`
```json
{
  "slug": "tran-phu",
  "ten": "Đường Trần Phú",
  "ten_cu": "Đại lộ Yersin",
  "tieu_de": "4–8 chữ, ý chính của chuyện",
  "cau_mo": "Câu mở khi xe tới gần.",
  "bai_ke": "Toàn văn chuyện, các đoạn cách nhau bằng \n\n.",
  "nguon_du_kien": [{"du_kien": "…", "nguon": ["https://…"], "do_chac": "cao|vừa|chưa chắc"}],
  "ngay_kiem": "2026-12-02",
  "chua_chac": false
}
```
`do_chac`: cao = 2 nguồn khác trang khớp nhau hoặc nguồn chính thức; vừa = 1 nguồn; chưa chắc = không có nguồn rõ.
