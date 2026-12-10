# Handoff — `birthday-candle-blow-2d` (Card 35)

## Tổng quan
Package **Card 35** (`birthday-candle-blow-2d`) tái hiện thiệp sinh nhật 2D tương tác thắp nến & thổi nến:
- **Dây cờ tam giác pastel** lắc nhẹ ở phía trên.
- **Bánh kem sinh nhật 2D** hai tầng màu hồng phấn loang màu nước, kem chảy trắng, viền ruy-băng vàng, cụm hoa hồng kem + lá xô thơm, đế bánh champagne và nến xoắn vàng.
- **Hoạt ảnh que diêm châm nến**: Que diêm cháy bay theo đường cong từ góc phải trên vào bấc nến, bùng tia sáng châm lửa rồi biến mất.
- **Tương tác nhấn giữ thổi nến**: Nhấn giữ bằng chuột, cảm ứng hoặc phím `Space`/`Enter` để kích hoạt vòng tiến độ vàng chạy tròn quanh ngọn lửa; lửa nhỏ dần, cảnh tối dần và tắt hẳn kèm khói mảnh, hiện thông điệp `"Ngọn nến đã tắt..."`.
- **Song ngữ `VN / EN`** & đầy đủ **controls + 4 presets** trong Studio.

## Lệnh xem trước & kiểm tra
- Kiểm tra package: `node scripts/effects/check.mjs --id birthday-candle-blow-2d`
- Xem trước trực tiếp: `npm run effects:preview -- --id birthday-candle-blow-2d --port 5211` (truy cập `http://localhost:5211/#/effects/birthday-candle-blow-2d`)
