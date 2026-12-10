# Biên bản Bàn giao Hiệu ứng — Card 80

- **Effect ID**: `love-polaroid-wish-universe`
- **Tên hiển thị**: `Card 80`
- **Phiên bản**: `1.0.0`
- **Trạng thái**: `review`

## 1. Tóm tắt kết quả
- Gói hiệu ứng **Card 80** hoàn thiện đúng hai video mẫu:
  - **Vũ trụ lời chúc & Polaroid** (`StarfieldSky.tsx`, `WishTextCloud.tsx`, `PolaroidField.tsx`, `Hearts3DField.tsx`): nền đen sao li ti `#020003`, 15 câu chúc tiếng Việt phát quang hồng neon kèm icon đồng màu, khung ảnh Polaroid có trái tim nhỏ màu hồng ở đáy, trái tim 3D đỏ cam xoay tròn.
  - **Hiệu ứng giữ & chuyển cảnh cuối** (`SparkleHeartTransition.tsx`, `Scene.tsx`, `card80.css`):
    1. Nhấn giữ nút tròn ở đáy (`chạm & giữ để gom yêu thương`): vòng tròn mở rộng kèm chữ `Giữ nguyên nhé...`, dòng hạt sáng kết thành trái tim lấp lánh viền tim đỏ cam 3D ở giữa khung hình.
    2. Đạt 100%: vòng sáng bung xung nhẹ kèm chữ `Thả tay ra nhé ♥`.
    3. Thả tay: trái tim hạt nổ bung thành màn bokeh hồng trắng rực rỡ và chuyển cảnh camera mượt sang góc nhìn chính diện ngập tràn ảnh Polaroid và lời chúc.

## 2. Cách xem thử
- Khởi chạy server: `npm run dev` hoặc `node scripts/effects/preview.mjs --id love-polaroid-wish-universe --port 5211`
- Đường dẫn trực tiếp: `http://localhost:5173/#/effects/love-polaroid-wish-universe`

## 3. Báo cáo kiểm tra
- `node scripts/effects/check.mjs --id love-polaroid-wish-universe` — PASS (manifest, import boundaries, 5/5 unit tests, `tsc --noEmit`).
- `npx.cmd eslint src/effects/love-polaroid-wish-universe` — PASS.
- `npm.cmd run build` — PASS (`tsc -b && vite build`).
- Kiểm chứng trình duyệt headless Chromium (SwiftShader WebGL) ở 5 trạng thái (`idle`, `holding`, `ready`, `bursting`, `transitioned`) — 0 console/page errors.
