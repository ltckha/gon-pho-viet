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
- **Nem nướng Bà Hùng**: nghi đã dời chỗ.
  - mia, toplist, tatinta ghi 328 Phan Đình Phùng.
  - vinwonders 07/2025 ghi 3 Trần Hưng Đạo.
  - Điểm OSM "Nem Nuong Ba Hung" (sửa lần cuối 2020) cũng nằm ở đầu đường Trần Hưng Đạo.
  - Kết quả tìm kiếm có trang Airbnb ghi "đóng cửa vĩnh viễn" (em chưa mở trang đó).
- **Cung Tơ Chiều**: chỉ có bài VnExpress 2014. Lời bình trên Foody nói chủ định đóng năm 2021 (em chưa mở). OSM có điểm mới thêm 05/2024 ghi 27K Ngô Thì Sĩ. Chưa rõ còn mở hay không.
- **Chùa Linh Quang**:
  - bài mia 8 chùa ghi đường Hoàng Hoa Thám;
  - điểm OSM nằm phía tây bắc, gần Hai Bà Trưng;
  - một trang mia khác ghi 133 Hai Bà Trưng (em chỉ thấy ở tiêu đề kết quả tìm kiếm).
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
1. Nem nướng Bà Hùng: 328 Phan Đình Phùng hay 3 Trần Hưng Đạo, còn mở không.
2. Cung Tơ Chiều: còn mở không.
3. Làng Cù Lần: đã mở lại chưa.
4. Chùa Linh Quang: ở Hoàng Hoa Thám hay Hai Bà Trưng.
5. Vườn thú ZooDoo: điểm OSM ghi là quán cà phê "zoodoo", cần soát có đúng cổng vườn thú không.
6. Các nơi `con_hoat_dong: null`: phần lớn chắc còn (Bảo tàng Lâm Đồng, chùa Linh Sơn, Ga Trại Mát, Crazy House…) nhưng chưa có bài 2025–2026 trong các nguồn đã mở.
7. Trang `tran-hung-dao` ghi là "đường biệt thự Pháp". Ý này chỉ có trong nghiên cứu cũ, hai bài em mở lần này không nhắc.
