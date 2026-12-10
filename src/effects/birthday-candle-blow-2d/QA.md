# QA Report — `birthday-candle-blow-2d` (Card 35)

## 1. Kiểm tra kỹ thuật (Technical Checks)
- `node scripts/effects/check.mjs --id birthday-candle-blow-2d`: **PASS**
  - `manifest.json` hợp lệ, `id === "birthday-candle-blow-2d"`, `name === "Card 35"`, `kind === "scene"`, `renderer === "dom"`.
  - Import boundaries sạch (chỉ import nội bộ package, `effect-sdk`, `react`, `lucide-react`).
  - Unit tests (`src/effects/birthday-candle-blow-2d/tests/effect.test.ts`): **5/5 PASS**.
  - `tsc --noEmit`: **PASS** (không lỗi TypeScript).
- `npm.cmd test`: **38/38 test files PASS (236/236 tests PASS)**.
- `npm.cmd run build`: **PASS** (`dist/assets/birthday-candle-blow-2d-*.js` và `.css` build sạch).

## 2. Kiểm tra hiển thị & tương tác trực tiếp (Visual & Interactive Verification)
Đã chạy server xem trước cục bộ (`vite preview`) và kiểm tra bằng headless Chromium (Puppeteer, viewport `390x780`):
- **Không có lỗi runtime / console error** (`errors: []`).
- **Giai đoạn thắp nến (`lighting`)**: Dây cờ tam giác pastel, bánh kem 2 tầng 2D hoa hồng kem chảy & đế sứ, que diêm cháy bay từ góc phải trên vào châm bấc nến, dòng chữ `"Có một món quà nhỏ dành cho cậu..."` / `"Nhưng trước khi mở, thổi nến trước nhé 🎂"` và nút `VN` hiển thị rõ, không đè nhau.
- **Giai đoạn nến cháy (`lit`)**: Que diêm biến mất, lửa nến bập bùng tỏa hào quang ấm chiếu sáng bánh và dây cờ, thanh gợi ý cập nhật `"Nhấn giữ ngọn nến cho đến khi tắt"`.
- **Giai đoạn nhấn giữ thổi nến (`holding`)**: Vòng tiến độ vàng chạy theo chiều kim đồng hồ quanh ngọn nến, lửa nhỏ dần và rung theo gió thổi, toàn khung cảnh tối dần, gợi ý đổi thành `"Chút nữa... giữ tiếp..."`.
- **Giai đoạn tắt nến (`extinguished`)**: Lửa tắt kèm làn khói mảnh bốc lên, màn hình chuyển tối đen với dòng chữ `"Ngọn nến đã tắt..."` và nút `"Thắp lại nến"` để xem lại.
