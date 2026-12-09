# Đánh giá tổng thể bản đồ Đà Lạt (09/12/2026)

Phạm vi: bản công khai đang chạy ở dalat.yenleather.com (nhánh `main`, commit `61e87cf`), gồm bản đồ hôm nay, bản đồ 1963 + Ký ức, sa bàn 3D 1963, dữ liệu chuyện và ảnh. Việc này chỉ đọc và đo, em không sửa gì trong kho.

## Kết luận

**Nội dung rất dày và sạch nguồn, sa bàn 3D là phần có hồn nhất; nhưng cửa vào còn nhạt và đang có vài lỗi thật mà kiểm thử tự động không bắt được.** Nên dừng thêm tính năng một đợt để sửa lỗi và làm lại màn hình đầu.

| Mặt | Điểm |
|---|---|
| Người xem lần đầu trên điện thoại | 6 / 10 |
| Đẹp, thật, nhất quán hình ảnh | 7 / 10 |
| Nhẹ và mượt | 7 / 10 |
| Đúng sự thật | 7 / 10 |
| Lỗi chạy, lỗi hiển thị | 5 / 10 |
| Code dễ giữ | 5 / 10 |

Ba việc nên làm nhất:
1. Sửa 5 lỗi người xem đang gặp (mục 5, lỗi L1–L5).
2. Làm lại màn hình đầu: mở ra là thấy trung tâm Đà Lạt, có lối vào sa bàn ngay.
3. Sửa 8 chỗ năm tháng vênh nhau giữa các tệp và ghi rõ "minh hoạ" trên sa bàn.

## Cách em kiểm, và điều em không kiểm được

- Xuất bản công khai bằng `tools/xuat_cf.py` (699 tệp, 99,2 MB), mở bằng Chromium khung điện thoại (Pixel 5, iPhone 13, Galaxy S9+), đo số tệp và dung lượng, chụp hình, bấm thử.
- `node tools/kiem_thu.js` ra "Ổn". Nhưng bộ kiểm này không phủ bản công khai, tầng 1963 và sa bàn (xem mục 6).
- Hai trợ lý đọc độc lập: một soát dữ liệu, nguồn, giấy phép (mở 8 link nguồn, cả 8 còn sống và nói đúng điều được trích); một đọc code và bấm thử. Em tự kiểm lại các phát hiện chính.
- **Không kiểm được:** độ mượt trên điện thoại thật (máy đo không có chip đồ hoạ, sa bàn chỉ ra khoảng 9 hình/giây, con số này không dùng để kết luận); Safari thật trên iPhone; giấy phép từng ảnh trên trang gốc; mới đọc kỹ từng câu 12 trên 181 nơi có chuyện.

## 1. Người xem lần đầu trên điện thoại: 6 / 10

Được:
- Trang từng nơi đúng ý anh "ít chữ, nhiều hình": tranh đầu, ô biểu tượng, năm chạm mới mở, chuyện gập lại.
- Thẻ 1963 có ảnh xưa, nguồn rõ, dễ đọc.
- Sa bàn có cú bay mở đầu, đi dạo, màu phim xưa: đây là chỗ có "cảm xúc Đà Lạt".

Chưa được:
- **Màn hình đầu là cả 5 phường tới Lang Biang, Xuân Trường**, trung tâm chỉ là một cụm ghim chồng nhau, hai ghim không hiện tên, chữ "Phường Xuân Hương" bị ghim đè. Người lạ không biết bấm đâu.
- **Bấm nút + 7 lần thì rơi vào vùng đồi trống phía Bắc**, vì nút phóng vào giữa khung chứ không vào trung tâm.
- Hai nút "Đi 1 ngày theo phố" và "Xem Đà Lạt 1963" nằm đè lên bản đồ, che tên ghim (ảnh chụp: che chữ "Chân núi Lang Biang").
- Bảng chú giải chiếm khoảng 1/8 màn hình và luôn hiện. Dòng "Phố đã nghiên cứu" là lời của người làm, không phải của khách (`index.html`, khối chú giải).
- **Sa bàn, thứ hay nhất, nằm sau 2 lần bấm** (Xem 1963 → Sa bàn 3D).
- Sa bàn toàn cảnh ở màn hình dọc chỉ chiếm 1/3 giữa màn hình, trên dưới là khoảng tối. Bốn tên hiện đầu tiên là Tu viện Chúa Cứu Thế, Lò nguyên tử, Nhà nguyện Biển Đức, Chùa Linh Phong (hai cái bị cắt ở mép), không phải Hồ Xuân Hương hay Chợ.
- Câu mở khi đi dạo là giọng dẫn video: 42 trên 51 nơi có chữ "bà con", ví dụ "Mặt nước bắt đầu hiện ra rồi đó bà con", "Xe mình đang tới gần…" (`places_3d.json`, trường `cau_mo`). Đọc trên web hơi lạc, vì người xem không ngồi trên xe.
- Trang hồ Xuân Hương có 8 mục "Nghe kể" + 15 mốc năm + 7 chuyện: nhiều quá cho một trang, dù đã gập.

## 2. Đẹp, thật, nhất quán: 7 / 10

Được: một nét vẽ xuyên suốt (tranh Spark, hình mốc, màu kem nâu). Sa bàn nhìn gần ở hồ Xuân Hương đẹp: nước có độ sâu, sương, tên đường chạy cong.

Chưa được:
- **Cây thông trên sa bàn ra màu gần đen**, nhìn toàn cảnh như rắc tiêu, cây xa trong sương lại lốm đốm trắng. Em tìm được nguyên nhân: `app3d.js:353`, lệnh bật đèn nắng cho tấm hình cây xa bị nằm sau dấu chú thích nên không chạy. Cần anh xem trên điện thoại thật để chắc mức độ.
- Đường trên sa bàn là dải xám dày, nhà là khối nâu phẳng: nhìn gần hơi thô so với hình mốc Spark rất chi tiết đặt cạnh.
- Tên đường lặp hai lần trong một khung ("Đường Bà Huyện Thanh Quan").
- Chú thích ảnh có chỗ đọc như lời tả cho máy vẽ: "Mặt tiền và tháp chuông có con gà; tường gạch hồng; tháp nhỏ bát giác…" (ảnh nhà thờ 20/08/2006, hiện ở cả thẻ 1963 và sa bàn).
- Bản đồ hôm nay phẳng, hai màu xanh nhạt và trắng, chưa có nét riêng như bản 1963.

## 3. Nhẹ và mượt: 7 / 10

Số đo lúc mở (chưa nén; trang thật có nén nên tải thực nhỏ hơn nhiều, ví dụ tệp 714 KB chỉ còn 139 KB):

| Trang | Số tệp | Chưa nén | Nặng nhất |
|---|---|---|---|
| Đà Lạt hôm nay | 18 | 2,1 MB | đường 730 KB, dữ liệu 36 nơi 714 KB |
| Đà Lạt 1963 | 59 | 3,3 MB | lớp bản đồ 1,2 MB, ký ức 416 KB |
| Sa bàn 3D | 11 | 2,2 MB | three.js 675 KB, mặt bản đồ 459 KB |

Chỗ nặng:
- Chạm một nơi bất kỳ là tải cả tệp chuyện 1,65 MB (`app.js:1308`), dù chỉ cần chuyện của một nơi.
- `places_now.json` 714 KB mang toàn bộ nghiên cứu 36 nơi, trong khi lúc mở chỉ cần ghim.
- `data/lang-gieng.json` 105 KB luôn tải nhưng tầng Đà Lạt không dùng (`app.js:1945`).
- Ảnh chuyện trung bình 212 KB, 63 ảnh trên 300 KB, cho khung ảnh rộng khoảng 300 điểm.
- Phông chữ lấy từ Google (`index.html:9-10`): thêm 9 tệp, mạng chậm thì trang chờ; cũng trái luật "không thư viện ngoài".
- Mở mô hình 3D nhà thờ / ga thì sa bàn phía sau vẫn vẽ: hai cảnh 3D cùng chạy, dễ nóng máy.
- Ô ảnh nét rớt mạng thì thử lại không ngừng, đo được 20 lần trong 8 giây (`app3d.js:248`).

## 4. Đúng sự thật: 7 / 10

Sạch (đếm bằng máy trên toàn bộ dữ liệu):
- 258 chuyện, 294 ảnh chuyện, 270 dòng ký ức: **không bản ghi nào thiếu nguồn, thiếu ngày kiểm hay thiếu giấy phép**; không ảnh nào trỏ tới tệp mất.
- Không ảnh có chủ nào nằm trong kho. Giấy phép đều là dùng tự do (phạm vi công cộng, CC BY, CC BY-SA, CC0; 5 ảnh Unsplash / Pexels).
- Không lộ khoá, mật khẩu. Không toạ độ nào lấy từ Google Maps.
- Điểm tham quan và quán rà ngày 02/12, mới 7 ngày.
- Ghi công OpenStreetMap, bản đồ quân đội Mỹ 1963, độ cao Copernicus, three.js đều có trên trang.

Cần sửa — năm tháng vênh nhau giữa các tệp (chủ yếu do câu ngắn chép Wikipedia, vênh với báo xưa chính kho đã tìm được):
1. Bão vỡ đập hồ Xuân Hương: câu ngắn ghi "tháng 3 năm 1932", trang nơi ghi "đêm 3 rạng 4/5/1932".
2. Diện tích hồ: 25 héc-ta (chuyện) và khoảng 38 héc-ta (điểm tham quan).
3. Ga Đà Lạt xây 1932–1938 (câu ngắn, và ghi chú mô hình 3D `nha_chi_tiet.js:401, 511`) hay 1936–1938 (trang nơi, mở thầu 21/11/1936).
4. Tàu ngừng chạy 1968 hay 1972: chỉ trang nơi nói rõ nguồn vênh.
5. Dalat Palace: "mở cửa 1922", "khánh thành cuối mùa nghỉ 1921", "khoảng 1925 vừa xây xong".
6. Domaine de Marie: tháng 11/1942 là khánh thành tu viện, nhưng câu ngắn ghi như khánh thành nhà nguyện.
7. Viện Pasteur: câu ngắn nói bác sĩ Yersin "lập và đứng đầu", trang nơi dẫn lời giám đốc Souchard năm 1936. Năm xây cũng vênh (1933–1934 và 1932–1935).
8. Dinh III: năm bà Nam Phương sang Pháp ghi 1949 ở hai tệp, "khoảng 1950–1953" ở thẻ ký ức.

Câu nghi sai:
- `places_1963.json` số 102, mốc 1935: trường đặt tên "để tưởng nhớ" bác sĩ Yersin. Năm đó ông còn sống (mất 1943), chính chuyện trong kho kể ông dự lễ.
- Câu ngắn về Lycée Yersin gộp Petit Lycée (số 103) với Grand Lycée (số 102), là hai nhà khác nhau.
- Câu "danh sách 1.000 công trình của Hiệp hội Kiến trúc sư quốc tế" đang ghi độ chắc "cao"; chưa ai thấy danh sách gốc, nên hạ xuống "vừa".

Minh hoạ dễ bị hiểu là thật:
- **Sa bàn không có chữ "minh hoạ" nào cho người xem**: 61 nghìn cây thông, luống rau, vườn cây trái, hàng rào, sương, đường nhựa / đất chia theo bề rộng, 44 hình mốc (có cái vẽ theo dáng sau 1963). Dữ liệu đã có ghi chú (`meta.vuon_minh_hoa`) nhưng trang không đọc. Mục ⓘ chỉ nói độ cao phóng 1,6 lần.
- Tranh ký ức ghi "Tranh vẽ lại (Spark) theo tư liệu": người ngoài không biết Spark là máy vẽ.
- Tranh đầu trang từng nơi và hình mốc không có nhãn nào; mục "Nguồn dữ liệu" không nhắc tranh máy vẽ.
- Làm tốt: mô hình 3D nhà thờ và ga ghi rõ "tỉ lệ gần đúng, mặt sau và mái là phỏng đoán".

Thiếu sót nhỏ:
- 26 ảnh chuyện thiếu tên tác giả dù giấy phép đòi ghi tên; trên trang hiện thành "Ảnh: · CC BY-SA 2.0" (vẫn có link nguồn).
- 3 thẻ công trình ngắn trên sa bàn (số 9, 34, 55) có mốc năm nhưng không có nguồn.
- Công trình số 84 (Trường Võ bị) vẫn có thẻ với 8 ảnh và 6 mốc, trong khi hình mốc đã bỏ vì luật không kể chuyện quân sự. **Cần anh quyết** giữ hay ẩn.
- README lệch dữ liệu: ghi 34 ảnh thật (thực có 27), 121 tên đường (thực 81 đường), 109 công trình (thực 70 bản ghi).

## 5. Lỗi chạy, lỗi hiển thị: 5 / 10

Lỗi chắc chắn, người xem đang gặp:

- **L1. Bốn trang nơi rộng hơn màn hình, chữ và ảnh bị cắt bên phải**: Quanh hồ Xuân Hương, Khu Hoà Bình, Đường Trần Phú, Chân núi Lang Biang (đúng 4 nơi nổi tiếng nhất). Em đo trên cả ba cỡ điện thoại: trang rộng 511–614 điểm trên màn hình 390. Gốc lỗi: dải ảnh lướt ngang chỉ có kiểu trình bày khi nằm trong thẻ Ký ức (`style.css:484`), còn trong trang nơi (`app.js:1312`) thì ảnh xếp hàng ngang đẩy rộng cả trang.
- **L2. iPhone đời cũ (iOS dưới 16.4, như iPhone 7, SE đời đầu) không mở được gì**: `app.js:1480` có một mẫu so chữ mà Safari cũ không hiểu, nên cả tệp không chạy, màn hình đứng ở "Đang tải bản đồ…". Hàm đó không ai dùng, xoá là hết. Sa bàn cũng không mở trên các máy này (`3d/index.html:95`) và treo ở "Đang dựng núi đồi…" không có nút Thử lại. Suy từ code, em chưa có máy thật để thử.
- **L3. Đóng trang nơi bằng × rồi bấm lại đúng ghim đó thì không mở** (`app.js:1871`). Phải bấm ghim khác trước.
- **L4. Nút × trôi mất khi cuộn trang nơi** (`style.css:199`): trang dài, muốn đóng phải cuộn ngược lên đầu. Sa bàn đã sửa chuyện này, trang phẳng thì chưa.
- **L5. Nút quay lại của điện thoại làm sai**: đang xem ảnh to mà bấm quay lại thì ảnh đen vẫn che màn hình (`app.js:1339`); đang xem mô hình 3D mà bấm quay lại thì văng khỏi sa bàn (`app3d.js:879`).
- L6. Rớt mạng: dòng "Chưa tải được bản đồ. Anh tải lại trang thử nhé" dính mãi kể cả khi đã quay về (`app.js:1957`), câu chữ viết cho anh chứ không phải cho khách, không có nút Thử lại. Bấm "Đi 1 ngày theo phố" lúc rớt mạng thì im lặng (`app.js:1821`).
- L7. Ảnh giữ trong máy khách 7 ngày mà tên không đổi (`xuat_cf.py:59`): dựng lại tấm ghép 44 hình mốc thì khách cũ có thể thấy hình mốc cắt lệch tới 7 ngày.
- L8. Link sa bàn gõ sai mã nơi (`?bay=…`) thì không báo gì, chỉ hiện toàn cảnh.
- L9. Nút nhỏ hơn cỡ ngón tay (44 điểm): + và − 42, × 36, "Nguồn dữ liệu" cao 29, "Sa bàn 3D" cao 34, link OpenStreetMap cao 14; trên sa bàn Đi dạo / Tìm cao 33. Chữ nhỏ dưới 12 điểm ở khoảng 15 chỗ (ghi nguồn ảnh, tên đường 1963 khoảng 9,7).

Có thể xảy ra (chưa thử được trên máy thật): bàn phím bật lên trong Zalo / Facebook làm bản đồ 1963 nhảy về toàn cảnh khi đang gõ tìm; chụm hai ngón trên sa bàn bị tính là bấm; chạm sớm trong cú bay mở đầu thì sa bàn đứng lại bé tí; thẻ cao quá mép trên ở Safari.

Ổn: không lỗi nào trong bảng điều khiển trình duyệt ở cả 4 trang; không lỗ hổng chèn mã; máy không giải nén được có đường lui.

## 6. Code dễ giữ: 5 / 10

- `app.js` 1963 dòng, khoảng 30% (500 dòng, 41 KB) là code của tầng không công khai (Việt Nam, Lâm Đồng, Sài Gòn) và bản đồ minh hoạ đang tắt, vẫn gửi cho khách.
- Hàm quá dài: `main()` trong `tools/dung_3d_1963.py` gần 700 dòng với 24 hàm lồng trong; `draw1963` 285 dòng; `app3d.js` 1111 dòng chạy thẳng không chia hàm.
- Trùng lặp giữa `app.js` và `app3d.js`: bỏ dấu tiếng Việt, làm mượt đường, xếp chữ không đè, khối ảnh + nguồn. Sửa một bên dễ quên bên kia (lỗi L1 và L4 là ví dụ: sa bàn và thẻ Ký ức đã đúng, trang nơi thì chưa).
- Công tắc cũ: `BAN_DO_PHO` (135 dòng ngủ; bật lại ở bản công khai sẽ vỡ vì tranh nền không được xuất), `DIEM_NAY` và `BIEU_TUONG_63` luôn bật, `IN_TEN_O` khoảng 30 dòng chết, `if (!QUAY || true)` ở `app3d.js:499`.
- **Kiểm thử là chỗ yếu nhất**: `tools/kiem_thu.js` chỉ đi bản trong kho (đòi 34 tỉnh nên không chạy được trên bản công khai), không đụng tầng 1963, không đụng sa bàn, không đo trang tràn ngang. Vì vậy nó báo "Ổn" trong khi L1, L3, L4 đang có.
- Bản xuất chép thừa khoảng 1,8 MB (ít, không gấp). Sổ tay `CLAUDE.md` còn nhắc thư mục `assets/ky_uc/` đã không tồn tại.

## 10 việc nên làm tiếp (hiệu quả cao, công ít xếp trước)

1. **Sửa L1–L5.** Bốn trang nổi tiếng nhất hết bị cắt chữ; iPhone cũ mở được; nút × luôn trong tầm tay; nút quay lại làm đúng việc.
2. **Mở trang là thấy trung tâm Đà Lạt** (hồ, chợ, nhà thờ), vùng ven kéo ra mới thấy; nút + phóng vào trung tâm. Người lạ nhìn 5 giây là nhận ra Đà Lạt.
3. **Đưa sa bàn ra cửa trước**: một nút "Sa bàn 1963" ngay màn hình đầu. Khách thấy thứ hay nhất sau một lần bấm.
4. **Bật lại nắng cho cây thông xa** (`app3d.js:353`) rồi anh xem trên điện thoại. Rừng thông hết đen, hết vòng ranh giữa cây gần và cây xa.
5. **Thêm vào bộ kiểm thử**: chạy trên bản công khai, mở đủ 36 trang nơi đo tràn ngang, mở tầng 1963 và sa bàn. Từ đó lỗi kiểu L1 bị chặn trước khi lên mạng.
6. **Sửa 8 chỗ năm tháng vênh + 3 câu nghi sai** (mục 4), chỗ nguồn vênh thì ghi rõ là vênh. Người rành Đà Lạt đọc không bắt được lỗi.
7. **Ghi "minh hoạ" trên sa bàn** trong mục ⓘ (cây, vườn, sương, hình mốc là mô hình) và đổi nhãn tranh thành "Tranh minh hoạ do máy vẽ". Người xem không lầm tranh với ảnh thật.
8. **Dọn màn hình đầu**: chú giải thu thành một nút như bản 1963, hai nút lớn dời xuống đáy, đổi chữ "Phố đã nghiên cứu". Bản đồ thoáng, không che tên.
9. **Chia nhỏ dữ liệu**: chuyện tải theo từng nơi, bỏ tệp nước láng giềng, thu ảnh chuyện về khoảng 100 KB, phông chữ để trong kho. Trang mở nhanh hơn rõ trên 4G, chạm một nơi không còn chờ 1,65 MB.
10. **Viết lại câu mở đi dạo cho người đọc web** (bỏ "bà con", "xe mình"), sửa chú thích ảnh kiểu lời tả máy vẽ, điền 26 tên tác giả ảnh còn thiếu. Lời kể tự nhiên, ghi công đủ.

Sau đó mới dọn code: cắt phần tầng không công khai khỏi bản xuất, gỡ công tắc cũ, sửa README.

## 5 việc KHÔNG nên làm

1. **Không thêm tính năng mới cho sa bàn lúc này** (thêm vòng đi dạo, thêm hiệu ứng, thêm công trình 3D). Sa bàn đã đủ; phần yếu đang là cửa vào và lỗi.
2. **Không dựng nhà khối 3D trên sa bàn**, không hạ máy quay xuống chỗ chụp ảnh xưa rồi bật ảnh giữa màn hình, không cho bảng chữ bung ra khi đi dạo: ba hướng anh đã chê.
3. **Không nhờ Spark vẽ thêm tranh** để bù chỗ thiếu ảnh, và không lấy toạ độ từ Google Maps cho 51 điểm, quán còn thiếu vị trí; thiếu thì để trống.
4. **Không viết lại toàn bộ code hay đổi sang bộ khung mới.** Trang đang chạy; chỉ cần cắt phần thừa và gom phần trùng, làm từng bước sau khi có kiểm thử.
5. **Không mở thêm vùng mới hay tầng mới** (Sài Gòn, Lâm Đồng, vùng ven) trước khi phần Đà Lạt qua được 10 việc trên; cũng không cắt bỏ chuyện đang có chỉ vì trang dài, gập gọn lại là đủ.
