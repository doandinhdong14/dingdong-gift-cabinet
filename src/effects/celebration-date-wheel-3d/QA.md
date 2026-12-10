# Báo cáo Đảm bảo Chất lượng (QA)

- Effect ID: celebration-date-wheel-3d (Card 33 - Mở đầu — v1.2.0)
- Trạng thái kiểm tra kỹ thuật:
  - [x] Schema manifest hợp lệ (`name: "Card 33 - Mở đầu"`, `renderer: "dom"`)
  - [x] `npm run effects:check -- --id celebration-date-wheel-3d`
  - [x] Unit tests của gói (`tests/effect.test.ts`)
  - [x] TypeScript check (`npm run typecheck`) & Production build (`npm run build`)
- Trạng thái kiểm tra thị giác:
  - [x] Đã chụp và kiểm tra ảnh thực tế trên Chromium headless cho cả 4 phong cách nền (`galaxy-dark`, `cute-white`, `romantic-pink`, `dreamy-purple`) và các dịp lễ (`Birthday`, `Valentine`, `Christmas`, `New Year`).
  - [x] Đã kiểm tra ảnh thumbnail thực tế (`preview/thumbnail.webp`, 22.3 KB, 840×630) hiển thị đúng trên trang Bộ sưu tập với tên **Card 33 - Mở đầu**, không có console/page errors.
