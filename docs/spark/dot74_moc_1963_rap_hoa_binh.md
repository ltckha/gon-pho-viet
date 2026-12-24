# Đợt 74 — vẽ lại hình mốc rạp Hòa Bình (số 53) cho sa bàn 1963

Lý do (17/12/2026): anh Kha gửi ảnh màu chợ cũ Khu Hoà Bình trước 1960 (ảnh có chủ, nhóm Facebook, đã cất hộp chờ Drive, KHÔNG kèm vào khối Spark). So với 2 ảnh dùng tự do năm 2011 (Diane Selwyn, phạm vi công cộng, Commons) thì hình `icon_rap_hoa_binh_1963.webp` (đợt 51) sai dáng: tháp đồng hồ đặt GIỮA mặt tiền, nhà cao kiểu Pháp mái ngói đỏ. Thật ra: nhà dài thấp mái tôn, tháp vuông trơn cao mảnh ở GÓC PHẢI mặt tiền, cả ảnh trước 1960 lẫn 2011 không thấy đồng hồ. Gốc lỗi: lời tả đợt 51 ghi "tháp đồng hồ vuông ở giữa".

Dáng ghi bằng lời từ ảnh có chủ (trước 1960, chỉ để so): tháp vuông cao mảnh màu kem ở góc phải, gần đỉnh có ô lam gạch hoa nhỏ, mặt tháp có dải sọc dọc; nhà chợ dài tường kem có hàng lỗ thông gió, mái tôn sẫm dốc thoải; đầu nhà có ô tròn lớn. Sau 1959–1960 sửa thành rạp: mặt tiền phẳng, mái hiên bằng dài trên hàng cột mảnh (theo ảnh 2011).

Khối dán cho Spark (Gemini):

```
Vẽ tiếp đợt 74: hình mốc Đà Lạt cho sa bàn 1963 (phần 6) — nét vẽ y hệt đợt 73 (đặt trên một đế đất tròn nhỏ có cỏ, nhìn chếch 3/4 từ trên xuống, màu ấm, nét sạch).

QUAN TRỌNG — phải GIỐNG THẬT: vẽ theo ảnh mẫu (link bên dưới, mở ra xem kỹ). Vẽ đúng dáng khối nhà, mái, vị trí tháp, màu. Không tự thêm chi tiết không có trong ảnh. Không vẽ người, xe, chữ, khẩu hiệu, ngôi sao, quốc huy, biển hiệu, pa-nô quảng cáo, cờ, băng rôn — mặt tiền và thân tháp để trơn.

Quy cách: PNG 1024×1024, nền trong suốt (nếu không làm được thì nền trắng trơn), không chữ, công trình chiếm khoảng 80% khung, đế đất tròn ở dưới cùng.

1. moc63_rap_hoa_binh: Rạp Hòa Bình — nhà một tầng rưỡi DÀI và THẤP chạy về phía sau, mái tôn xám dốc thoải gần như bằng, tường màu kem; mặt tiền phẳng hình chữ nhật, phía trước có mái hiên bằng mỏng chìa dài đỡ bằng hàng cột tròn mảnh màu trắng, vài bậc thềm thấp; dọc hông nhà là dãy sạp nhỏ có mái bạt; ở GÓC PHẢI mặt tiền là một tháp vuông trơn, cao mảnh vượt hẳn mái nhà, màu xám kem, KHÔNG đồng hồ, KHÔNG chữ, KHÔNG ngôi sao — mẫu: https://dalat.yenleather.com/ban_do_da_lat/chuyen_xua/anh/photo_khu_hoa_binh_2011_cinema_da_lat_01.webp và https://dalat.yenleather.com/ban_do_da_lat/chuyen_xua/anh/photo_rap_hoa_binh_2011_cinema_da_lat_02.webp

Lưu lên Google Drive vào Spark/Inbox/Game_ve_thu/dot74_moc_1963_6/, đúng tên file trên (.png).
```

Về thì: so với 2 ảnh mẫu (tháp góc phải, nhà dài thấp, không đồng hồ / chữ / sao), đúng thì thay `icon_rap_hoa_binh_1963.webp` (số 53 trong `HINH` của `tools/build_1963_dia_diem.py`), chạy lại `dung_3d_1963.py` (atlas tự dựng lại).

Xong 24/12/2026: hình về đúng dáng, đã ghép (tách dấu ✦ nằm rời ngoài đế). Chỉ thay hình, không đổi vị trí thì chạy `python3 tools/goi_3d_1963.py` là đủ, và tăng số `?v=` trong `hinhMoc63` (app.js). Còn lệch: tranh ký ức `memory_rap_hoa_binh_1963.webp` cũng vẽ tháp đồng hồ.
