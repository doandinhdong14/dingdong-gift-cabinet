# Báo cáo Kiểm định Chất lượng — Card 70 (`photo-cube-cake-letter-3d`)

## 1. Kiểm tra kỹ thuật (Technical Checks)
- `npm run effects:check -- --id photo-cube-cake-letter-3d`: PASSED (manifest hợp lệ, ranh giới import sạch, 6/6 unit tests đạt, `tsc --noEmit` sạch).
- `npx eslint src/effects/photo-cube-cake-letter-3d`: PASSED (0 lỗi, 0 cảnh báo).
- `npm test` & `npm run build`: Đã chạy kiểm chứng sau chỉnh sửa cuối.

## 2. Kiểm tra thị giác trực quan (Visual Verification trên Chromium WebGL)
Đã kiểm tra thực tế bằng Puppeteer qua tất cả các giai đoạn trên `http://localhost:5270/#/effects/photo-cube-cake-letter-3d` (0 console/page errors):
- Giai đoạn 1 (`cube`): Nền hồng phấn radial gradient, dây cờ tam giác 2 góc trên, 10 sticker minh họa và sao lấp lánh, tiêu đề `"Happy birthday bé iu"` phía trên khối lập phương ảnh đôi 3D xoay đều; rê chuột bung 6 mặt ngoài để lộ khối ảnh nhỏ bên trong.
- Giai đoạn 2 (`focus`): Nhấp khối lập phương thu phẳng thành ảnh vuông viền trắng rồi phóng lớn xoay mờ chuyển cảnh sang bánh kem.
- Giai đoạn 3 (`cake` & `blowing`): Bánh kem 2 tầng phủ ảnh, mặt trên phủ ảnh hồng pastel, nến sọc và ngọn lửa bập bùng dưới chữ `"Happy Birthday"` hiện từng ký tự kèm mũ tiệc đỏ kim tuyến; bấm `"🔥 Thổi nến"` xuất hiện các vệt gió ngang thổi tắt lửa kèm khói nhẹ.
- Giai đoạn 4 (`cutting` & `splitting`): Vuốt cắt 3 nhát qua bánh (`0/3` -> `3/3`) với vệt dao ánh vàng phát sáng; nhát thứ 3 tách bánh thành 8 lát 3D lộ cốt bánh kem vàng vani bên trong.
- Giai đoạn 5 (`letter`): Màn tối trượt xuống, mở thiệp đỏ đô giấy kem viền xé rách gõ chữ `"Happy birthday"` và lời chúc tiếng Việt, kèm khung ảnh chuyển tiếp `1/9 -> 2/9`.
- Giai đoạn 6 (`celebrate`): Đóng nút `×` màn tối kéo lên, bánh mờ dần, bung pháo sticker tim/sao/nơ và dòng ảnh Polaroid bay tỏa ra 3D liên tục ở cả 4 góc.
