# Hướng phát triển bản đồ Đà Lạt (29/12/2026)

Anh Kha: "nghiên cứu phát triển thêm cho bản đồ". Đây là đề xuất, CHƯA làm, chờ anh nói "làm".

## Đo được trên trang thật và trong kho
- `index.html` và trang sa bàn không có thẻ hình xem trước (og:) → dán link lên Zalo / Facebook không khai báo hình; tiêu đề, mô tả còn nói "Bản đồ phố Việt Nam".
- 36 trang nơi đều nằm sau dấu `#` nên cùng một địa chỉ với máy tìm kiếm; `robots.txt`, `sitemap.xml` chưa có (trả về trang HTML).
- Chưa có nút vị trí của người xem (không có `geolocation` trong app.js, app3d.js), trong khi 173/181 nơi có chuyện đã có toạ độ, 149 chấm "nay có gì".
- 17 nơi có cả ảnh trước 1976 lẫn sau 1998, nhưng nhìn tận mắt chỉ ~5 cặp so được: chợ cũ 1942 ↔ rạp Hòa Bình 2011 (cùng cái tháp), Dalat Palace 1925 ↔ 2011, Tòa hành chánh 1925 ↔ 2011, hồ Xuân Hương 1925 ↔ 2009, thác Cam Ly 1917 ↔ 2006. Góc chụp không trùng → đặt hai ảnh cạnh / kéo, đừng nói "cùng chỗ đứng".
- Chưa biết có bao nhiêu người xem: Cloudflare có gắn mã đếm trên trang, số chỉ xem được trong tài khoản Cloudflare.

## Bên ngoài
- Phường Xuân Hương – Đà Lạt ước đón 3,96 triệu lượt khách năm 2026 (tienphong.vn post1905613). Tết 2026 Đà Lạt gần 1 triệu lượt (tuoitre.vn 20260221155430554). Mùng 1 Tết Đinh Mùi: 6/2/2027.
- Các bản đồ xưa khác hay dùng: thanh kéo xưa–nay (NYC Grid), chạm điểm ra ảnh xưa cạnh ảnh nay (Wymer's DC). Chưa tìm được số liệu người xem thích kiểu nào.

## Đề xuất, xếp theo lợi / công
1. Mỗi nơi một địa chỉ riêng `/noi/<slug>/` sinh lúc `xuat_cf.py` (tiêu đề, mô tả, hình xem trước, chữ + nguồn thật, nút mở bản đồ), kèm sitemap, robots. Rủi ro: thấp, trang cũ giữ nguyên; Google hiện hay không và khi nào thì không hứa được.
2. Nút "Quanh tôi": nơi có chuyện gần nhất, xếp theo mét. Vị trí chỉ dùng trên máy người xem, không gửi đi đâu.
3. "Xưa và nay" cho ~5 nơi có cặp ảnh tốt, đặt trong trang nơi (KHÔNG bật giữa sa bàn — anh đã chê 09/12).
Chưa nên: thêm vùng mới, bản tiếng Anh, thêm hiệu ứng sa bàn — đợi có số người xem.
