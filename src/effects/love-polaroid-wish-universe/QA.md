# Báo cáo Đảm bảo Chất lượng (QA) — Card 80

- Effect ID: `love-polaroid-wish-universe` (Tên hiển thị: `Card 80`)
- Phiên bản: `1.0.0` (`status: review`)
- Trạng thái kiểm tra kỹ thuật:
  - [x] Schema manifest hợp lệ (`validateManifest`)
  - [x] TypeScript check pass (`tsc --noEmit` & `tsc -b`)
  - [x] Unit tests pass (`tests/effect.test.ts` — 5/5 tests)
  - [x] Boundary check không vi phạm file ngoài phạm vi (`effects:check`)
  - [x] ESLint clean (`eslint src/effects/love-polaroid-wish-universe`)
  - [x] Production build pass (`vite build`)
- Trạng thái kiểm tra thị giác (Puppeteer + Headless Chromium SwiftShader WebGL):
  - [x] Đã kiểm tra giao diện Studio desktop, chế độ toàn màn hình và khung hình mobile — 0 lỗi console / 0 pageerror.
  - [x] Đã đối chiếu trực tiếp với hai video tham chiếu (`chrome_n5P0z0bFPI.mp4` và `chrome_UP0H3PMOsK.mp4`):
    1. Nền trời sao đen `#020003`, 15 câu chúc tiếng Việt phát quang hồng neon + icon phát sáng đồng màu, khung ảnh Polaroid có trái tim hồng ở đáy và trái tim 3D đỏ cam xoay trục Y.
    2. Khi nhấn giữ nút tròn `[ ♥ ]`: vòng tiến trình mở rộng kèm nhãn `Giữ nguyên nhé...`, hàng ngàn hạt lấp lánh kết tụ thành trái tim hạt sáng có viền tim đỏ cam 3D bao quanh.
    3. Khi đủ 100%: vòng sáng rực kèm nhãn `Thả tay ra nhé ♥`.
    4. Khi thả tay: bùng nổ hạt sáng & bokeh hồng trắng rực rỡ rồi chuyển cảnh mượt sang góc nhìn chính diện vào vũ trụ Polaroid & lời chúc.
- Lưu ý & giới hạn:
  - Chụp kiểm chứng được thực hiện trên Chromium giả lập WebGL (SwiftShader) ở các độ phân giải desktop/mobile, chưa đo FPS trực tiếp trên thiết bị điện thoại thật.
