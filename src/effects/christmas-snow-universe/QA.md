# Báo cáo Đảm bảo Chất lượng (QA)

- Effect ID: `christmas-snow-universe` (Card 25)
- Trạng thái kiểm tra kỹ thuật:
  - [x] Schema manifest hợp lệ (`validateManifest`)
  - [x] TypeScript check pass (`tsc --noEmit`)
  - [x] Unit tests pass (`tests/effect.test.ts` — 4 tests)
  - [x] Import boundary check pass (`npm run effects:check -- --id christmas-snow-universe`)
  - [x] Scope boundary check pass (chỉ thao tác trong `src/effects/christmas-snow-universe/**`)
- Trạng thái kiểm tra thị giác:
  - [x] Đã mở & render trực tiếp trên Google Chrome WebGL (`http://localhost:5225/#/effects/christmas-snow-universe`) ở các khung hình Studio (1480x900), Widescreen (1920x952), Mobile (412x840) và góc xoay OrbitControls
  - [x] Không có lỗi console / pageerror trong runtime WebGL
  - [x] Diễn hoạt trôi `wrapY`, tuyết rơi 2 lớp, nhấp phong bì đỏ và chuyển preset hoạt động ổn định
  - [x] Ảnh `preview/thumbnail.webp` được chụp trực tiếp từ bản render WebGL thật
- Lưu ý:
  - Các ảnh kỷ niệm mặc định là minh họa SVG mùa đông tự chứa (không tải ảnh người lạ từ internet); người dùng có thể tự tải ảnh cá nhân qua bảng điều khiển.
