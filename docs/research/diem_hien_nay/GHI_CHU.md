# Điểm tham quan và ăn uống Đà Lạt hiện nay — ghi chú (kiểm 02/12/2026)

Hai file:
- `diem_tham_quan.json`: 67 nơi. Gồm đủ 36 nơi đã có trang (`slug_pho`; 14 trang là con đường, có `kieu_trang: "duong"`) và 31 nơi mới.
- `an_uong.json`: 66 quán / món, toàn tên thật lấy từ báo và trang du lịch. **Không lấy tên nào từ `data/pho/*.json`**, vì tên quán trong nghiên cứu của game là tên đặt lại.

Không ghi giá, giờ mở cửa, số sao hay lời nhận xét.

## Cách làm
- `do_chac`:
  - `cao`: ít nhất 2 trang khác chủ cùng nói đến nơi đó.
  - `vừa`: chỉ có 1 trang.
  - `chưa chắc`: tên gọi dân gian hoặc 2 bài cùng một trang.
- Trang cùng chủ chỉ tính là 1 nguồn: vinwonders.com = vinpearl.com, các bài của mia.vn, các bài của vnexpress.net, các bài của mytour.vn, các bài của toplist.vn.
- Bài vietnambooking.com "Tìm chút hoài niệm…" chép lại bài VnExpress 2014 nên không tính là nguồn.
- `so_trang_doc_lap` = số trang khác nhau.
- `dia_chi` chỉ ghi khi ít nhất 2 nguồn ghi cùng số nhà. Nguồn lệch nhau thì ghi trong `ghi_chu`.
- `con_hoat_dong`:
  - `true` khi có bài 2025–2026 vẫn giới thiệu nơi đó, hoặc báo đưa tin mở lại.
  - `null` khi các nguồn em mở không có bài 2025–2026. Phần lớn chỉ có nghĩa là **chưa xác nhận**, không phải nghi đã đóng.
- Toạ độ lấy từ Nominatim (OpenStreetMap), khoảng 1 lần hỏi mỗi giây, có ghi mã `osm`. Chỉ nhận kết quả khi tên khớp. Không khớp thì để `null`. Không dùng Google Maps.
  - Phường mới tính từ toạ độ OSM đối chiếu `data/lam-dong/phuong.json`.
  - Với con đường, toạ độ là một đoạn đường OSM nên phường chỉ đúng ở chỗ đó.
- Kết quả: 57/67 điểm tham quan và 25/66 quán có toạ độ. OSM ở Đà Lạt ghi thiếu nhiều tiệm.

## Nguồn chính đã mở
- **Báo:**
  - VnExpress: cẩm nang Lâm Đồng 11/2024, quán ăn 3 ngày 2022, món ngon 2013, cà phê 2014, ba làng hoa 2013.
  - Tuổi Trẻ: tin Dinh I, tin Làng Cù Lần, bài hoa Đà Lạt 02/2026.
  - SGGP: Dinh I 06/2026, thác Prenn 10/2026.
  - Báo Văn hoá: Dinh I 06/2026.
  - Báo Lâm Đồng: thác Voi 09/2026, thác Cam Ly 04/2026.
  - Vietnamnet: phố kem bơ 2022.
  - Znews: tiệm bánh 2019.
- **Trang du lịch:** vinwonders, mia.vn, Vietnam Airlines (cẩm nang), momo, toplist, mytour, tatinta, foody (chỉ để lấy tên và địa chỉ Liên Hoa).
- **Wikipedia:** Đà Lạt (vi), Dalat University, Hằng Nga Guesthouse, Institut Pasteur de Dalat, Domaine de Marie, Dinh III, Linh Phước Temple, Linh Sơn Temple.

## Đóng cửa, dời chỗ, cần biết
- **Thác Voi** (Nam Ban, Lâm Hà): đóng cửa hoàn toàn từ 2021 (Báo Lâm Đồng 11/09/2026). Đã ghi `con_hoat_dong: false`.
- **Dinh I**: đóng 26/04/2024, rồi mở lại 15/06/2026 (SGGP, Báo Văn hoá). Trang `dinh-1` nếu ghi "đang đóng" thì phải sửa.
- **Thác Cam Ly**: vẫn vào được nhưng vắng khách, nước ô nhiễm, có mùi (Báo Lâm Đồng 09/04/2026).
- **Làng Cù Lần**: bị yêu cầu tạm dừng sau lũ quét 10/2023 (Tuổi Trẻ). Chưa thấy tin mở lại, dù bài 2025–2026 vẫn liệt kê.
  - **Soát 04/12/2026:** đã hoạt động trở lại từ 16/12/2023 (Tuổi Trẻ 15/12/2023); vinwonders 13/07/2025, mia 24/07/2026 vẫn ghi giờ mở → `con_hoat_dong: true`.
- **Nem nướng Bà Hùng** (soát lại 02/12/2026): **không dời mà có nhiều cơ sở**, quán vẫn được giới thiệu 2025–2026.
  - 328 Phan Đình Phùng (quán gốc): mia 2026, doimaydalat.vn 16/01/2026, lamdongtours.com 08/11/2026.
  - 3 Trần Hưng Đạo: vinwonders 13/07/2025, doimaydalat 16/01/2026, mytour (cập nhật 15/11/2026). Điểm OSM "Nem Nuong Ba Hung" là cơ sở này.
  - Khu quy hoạch Hoàng Văn Thụ: doimaydalat ghi số 52, lamdongtours ghi D51–D52 (gọi là cơ sở chính).
  - Trang Airbnb "đóng cửa vĩnh viễn" mở ra là trang lỗi, không tính. Chưa có báo chính thống 2025–2026 viết riêng về quán.
  - Link: https://doimaydalat.vn/top-8-quan-nem-nuong-da-lat/ · https://lamdongtours.com/am-thuc-da-lat/nem-nuong-da-lat/ · https://vinwonders.com/vi/wonderpedia/news/an-gi-o-da-lat/ · https://mytour.vn/vi/blog/bai-viet/bat-mi-top-5-quan-nem-nuong-chuan-vi-da-lat-mytour.html
- **Cung Tơ Chiều** (soát lại 02/12/2026): **chưa chắc còn mở**.
  - Lời bình Foody 23/02/2019 nói chủ "sẽ đóng cửa quán vào năm 2021"; bình luận Foody mới nhất 08/06/2019.
  - Nhưng VTC News 17/04/2023 và trang Sở VHTTDL Lâm Đồng visitlamdong.vn 18/04/2023 (đăng lại cùng bài, tính 1 nguồn) vẫn tả quán có đêm nhạc cuối tuần → còn mở ít nhất đến 04/2023.
  - Không tìm thấy báo 2024–2026. Bài mia 02/04/2025, mytour (cập nhật 15/11/2026) chỉ là bài giới thiệu chung, không chứng minh còn mở.
  - Địa chỉ lệch: 27K Lê Hồng Phong (Foody, mia, mytour) / 1 Triệu Việt Vương (VTC 2023) / 27K Ngô Thì Sĩ (OSM 2024). Giữ toạ độ OSM, không ghi `dia_chi`.
  - Link: https://vtcnews.vn/8-quan-ca-phe-nghe-nhac-da-lat-sieu-hut-khach-ar766293.html · https://visitlamdong.vn/vi/detailnews/?t=8-quan-ca-phe-nghe-nhac-da-lat-sieu-hut-khach&id=news_41085 · https://www.foody.vn/lam-dong/cung-to-chieu-cafe/binh-luan
  - **Soát lại 04/12/2026: vẫn chưa chắc** (`con_hoat_dong` để `null`). Tìm thêm chỉ ra 2 bài, đều không chứng minh còn mở: khongsolac.com 19/04/2024 (bài liệt kê, không ghi ngày đi) và SGGP 22/06/2025 "Đà Lạt, nơi tôi đã trót yêu" (hồi ức chuyến đi đầu, không ghi năm). Không có tin đóng cửa. Foody báo hơn 3 tháng không tương tác.
  - Link thêm: https://www.sggp.org.vn/da-lat-noi-toi-da-trot-yeu-post800441.html · https://khongsolac.com/top-10-quan-cafe-acoustic-o-da-lat.html
- **Chùa Linh Quang** (soát lại 02/12/2026): **133 Hai Bà Trưng** (đi hết đường Hai Bà Trưng, chùa bên trái), khớp điểm OSM.
  - Nguồn: mia 10/03/2025, vinwonders 14/12/2025 (ghi phường Cam Ly), mytour. Câu "Hoàng Hoa Thám" trong bài mia 8 chùa nhiều khả năng là nhầm; đã bỏ "Linh Quang" khỏi mô tả đường Hoàng Hoa Thám.
  - Năm lập còn lệch: mia 1931, vinwonders 1921 → ghi "1931?".
  - Link: https://mia.vn/cam-nang-du-lich/chua-linh-quang-da-lat-13839 · https://vinwonders.com/vi/wonderpedia/news/chua-linh-quang-da-lat/
- **Vườn thú ZooDoo** (soát lại 02/12/2026): tiểu khu 94A, Quốc lộ 27C (đường đi Nha Trang), xã Đạ Nhim cũ nay là Xã Lạc Dương, cách trung tâm ~32–40 km (mia 23/07/2026, vinwonders 17/07/2025, dalattrip).
  - OSM không vẽ vườn thú (không có `tourism=zoo` quanh đó). Chỉ có node/4474545089 "zoodoo" (`amenity=cafe`, thêm 01/11/2016) nằm trên Quốc lộ 27C, Tu Póh — khớp địa chỉ, và ZooDoo có quán cà phê trong khu. Giữ làm toạ độ gần đúng, ghi `do_chac: "chưa chắc"` trong `toa_do`.
  - Link: https://mia.vn/cam-nang-du-lich/cam-nang-tham-quan-vuon-thu-zoodoo-da-lat-21144 · https://vinwonders.com/vi/wonderpedia/news/vuon-thu-zoodoo-da-lat/ · https://www.dalattrip.com/zoodoo-zoo-and-cafe-in-dalat/
  - **Soát cổng 04/12/2026:** OSM vẫn không có điểm cổng (`entrance`) hay `tourism=zoo` (Nominatim 4 cách viết + `api.openstreetmap.org/api/0.6/map` ô quanh đó). Lối xe gần nhất là way/934295368 (`highway=service`, không tên) rẽ khỏi QL27C ở 12.1133127, 108.5865507 — cách toạ độ đang dùng ~126 m về phía bắc; có thể là đường vào nhưng không tên nên chưa coi là cổng. **Giữ nguyên toạ độ** node cà phê.
- **Nhiều quán đổi số nhà giữa các bài** (đã ghi trong `ghi_chu`): Quán 33, Lẩu bò Quán Gỗ, Phở thố đá Chu Gia, Hủ tiếu Gia Cát, Bánh ướt chồng, Túi Mơ To.

## Đã loại, và lý do
- **Ở quá xa** (không phải ven Đà Lạt):
  - thác Pongour (~50 km);
  - chùa Linh Quy Pháp Ấn (Bảo Lâm);
  - Madagui;
  - Đà Lạt Milk Farm (Đơn Dương);
  - Vườn quốc gia Bidoup – Núi Bà (~35 km, mới có 1 nguồn).
- **Chỉ 1 trang nhắc, lại là quán mới hoặc quán nhỏ**:
  - Mì Quảng Hoàng Vân, Bún bò Huế Minh Lâm, Chè Hé, Ốc Gánh;
  - Bánh mì 79 Cô Trúc, Bánh căn Cô Chín (2 bài cùng vinwonders, địa chỉ lệch), Ô Cửa Mùa Đông;
  - Thư viện tỉnh, Couvent des Oiseaux, Nông trại cún, Cây thông cô đơn;
  - các điểm "check-in" chỉ vinwonders liệt kê (Fairytale Land, Lạc Tiên Giới, YAM, Azulik, Cầu Vàng, Kẻng, Thôn 13…).
  - Riêng Samten Hills và Hồ Prenn vẫn giữ, ghi `vừa`.
- **Câu chưa đủ nguồn nên không ghi**:
  - Năm 1938 của làng hoa Thái Phiên: nhầm với làng Hà Đông. Thái Phiên có nguồn nói 1956, nhưng em chưa mở bài đó.
  - Năm xây nhà chợ Đà Lạt hiện nay: Wikipedia ghi 1937 là chợ cũ.
  - Năm khánh thành cáp treo: các bài lệch giữa 2002 và 2003.
- **Khớp sai trên OSM nên bỏ toạ độ**:
  - "Hồ Prenn" ra một quán cà phê;
  - "iColor" ra một nhà nghỉ;
  - "Bánh canh cá lóc" không có chữ "An";
  - "Cơm niêu Như Ngọc" có điểm OSM gần chợ, khác địa chỉ Trần Phú;
  - "Lẩu gà lá é Tao Ngộ" có 2 điểm vì là chuỗi.

## Cần người kiểm (đi ngang hoặc gọi hỏi)
1. ~~Nem nướng Bà Hùng~~: xong 02/12 (nhiều cơ sở, xem trên).
2. Cung Tơ Chiều: còn mở không — tra web lại 04/12/2026 vẫn chỉ chắc tới 04/2023, không có tin đóng; vẫn cần đi ngang hoặc gọi hỏi.
3. ~~Làng Cù Lần~~: xong 04/12 (mở lại từ 16/12/2023, Tuổi Trẻ; còn đón khách 2025–2026).
4. ~~Chùa Linh Quang~~: xong 02/12 (133 Hai Bà Trưng).
5. Vườn thú ZooDoo: toạ độ OSM là điểm quán cà phê trong khu; OSM chưa có cổng (soát 04/12/2026). Nếu có người đi thì soát cổng, có thể ở chỗ lối không tên rẽ khỏi QL27C ~126 m phía bắc.
6. Các nơi `con_hoat_dong: null`: phần lớn chắc còn (Bảo tàng Lâm Đồng, chùa Linh Sơn, Ga Trại Mát, Crazy House…) nhưng chưa có bài 2025–2026 trong các nguồn đã mở.
7. Trang `tran-hung-dao` ghi là "đường biệt thự Pháp". Ý này chỉ có trong nghiên cứu cũ, hai bài em mở lần này không nhắc.

## Soát tình trạng còn hoạt động — 04/12/2026 (30 chấm 🏞/🍜 đang hiện trên bản đồ hôm nay)
Luật: ≥2 nguồn 2025–2026 khác chủ → `con_hoat_dong: true`; tin đóng cửa đáng tin → `false` (ẩn khỏi bản đồ); chỉ nguồn cũ / lệch nhau → `null` kèm ghi chú. Chỉ sửa `con_hoat_dong`, `con_hoat_dong_nguon`, `nguon` (thêm), `ngay_kiem` trong `ban_do_da_lat/hien_nay/du_lieu/attractions_now.json` và `food_drink_now.json`. Không đụng ZooDoo (toạ độ) và Cung Tơ Chiều.
- **Không nơi nào có tin đóng cửa** → không chấm nào bị ẩn.
- **Lên `true` (trước `null`):** Bảo tàng Lâm Đồng (Báo Lâm Đồng 11/04 và 30/05/2026, Đại biểu Nhân dân 19/05/2026) · Chùa Linh Sơn (vinwonders 17/07/2025, vietnamtourism.com cập nhật 21/10/2026) · Cáp treo Đà Lạt (Báo Lâm Đồng 20/02/2026, Người Lao Động 03/05/2026) · Biệt điện Trần Lệ Xuân, nay tên Madame de Dalat (Tiền Phong 15/01/2025, Tuổi Trẻ 31/01/2025) · **Làng Cù Lần: đã mở lại từ 16/12/2023** (Tuổi Trẻ 15/12/2023), vinwonders 13/07/2025, mia 24/07/2026 · Bún bò Huế Công (vinwonders 03/07/2025, mia 12/01/2026).
- **Hạ `true` → `null`:** Cơm tấm Mei — chỉ 1 nguồn mới độc lập (vinwonders 07/2025); mytour chép lại câu của mia 2024; địa chỉ lệch 3 nơi.
- **Vẫn `null`:** Lăng Nguyễn Hữu Hào (không có đơn vị đón khách; mytour cập nhật 15/11/2026 tả lăng bỏ hoang, chưa khai thác du lịch) · Tiệm bánh Liên Hoa (chỉ thẻ không ngày trên visitlamdong.vn; nhắc: 03/2022 bị phạt 92 triệu, đình chỉ 3 tháng vì vụ ngộ độc bánh mì — Thanh Niên, Tuổi Trẻ) · Tuyệt Tình Cốc (giữ như soát sáng 04/12) · Cung Tơ Chiều (không đụng).
- **Giữ `true`, thêm nguồn thứ hai:** Chợ Đà Lạt, Vườn hoa thành phố (Báo Lâm Đồng 20/02/2026 + Người Lao Động 03/05/2026), Quảng trường Lâm Viên (Báo Lâm Đồng 20/02/2026), Đồi Đa Phú (vinwonders 07/12/2025), An Sơn Hồ (vinwonders 08/07/2025, mia 13/10/2025), Thác Cam Ly (vinwonders 17/06/2025; vẫn vắng, nước ô nhiễm theo Báo Lâm Đồng 04/2026), Làng hoa Hà Đông (VTC 07/01/2026, Báo Lâm Đồng 28/07/2025), bánh căn Dốc Nhà Làng (mia 20/01/2026), Dung Béo (vinwonders 03/07/2025), Still Cafe (mia 26/11/2026).
- **Nguồn yếu cần biết:** Chùa Linh Phong, Chùa Tàu chỉ có mia 01/07/2026 + mytour; ngày "cập nhật 15/11/2026" của mytour hiện chung cho mọi bài nên chỉ tính tạm. Chùa thì gần như chắc còn.
- **Toạ độ** (so từng đối tượng OSM bằng `api.openstreetmap.org`, 04/12/2026): không chấm nào lệch >200 m khỏi đối tượng OSM cùng tên → **không sửa toạ độ**. Ghi nhận: Hồ Đan Kia – Suối Vàng cách tâm hình hồ ~280 m nhưng vẫn là điểm Nominatim của chính hồ (hồ rộng); Làng hoa Hà Đông và Dốc Nhà Làng là điểm trên con đường cùng tên (đúng ý); Thung lũng Vàng là node `tourism=artwork` (bảng tên); node Mê Linh Coffee Garden nay chỉ còn `name:en` (bản 10/05/2026 dời ~40 m), toạ độ đang dùng đã theo bản mới; Đồi Đa Phú nay có tên `name=Da Phu hill`, `name:vi=Đồi Đa Phú`.
- Link mới: https://baolamdong.vn/mung-3-tet-du-khach-do-ve-da-lat-khach-san-khu-trung-tam-kin-phong-425439.html · https://tuoitre.vn/nld/ket-thuc-ky-nghi-le-30-4-va-1-5-du-khach-thong-tha-roi-da-lat-196260503120621215.htm · https://tuoitre.vn/lang-cu-lan-hoat-dong-tro-lai-tu-16-12-2023-20231215153354276.htm · https://tienphong.vn/danh-thuc-biet-dien-bi-lang-quen-nua-the-ky-tai-da-lat-post1709751.tpo · https://baolamdong.vn/tham-quan-co-vat-tu-dai-duong-444926.html · https://visitlamdong.vn/vi/lienhoabakery
