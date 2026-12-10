# QA Report — `birthday-wish-comet-fireworks` (Card 36)

## 1. Phạm vi kiểm tra kỹ thuật
- **Manifest & Auto-discovery**: Khớp ID `birthday-wish-comet-fireworks`, name `Card 36`, `kind: "scene"`, `renderer: "dom"`, trạng thái `review`.
- **Import boundaries**: Chỉ import từ `../../effect-sdk`, nội bộ `./...`, `react`, `lucide-react`.
- **Unit tests**: Kiểm tra schema manifest, validation/sanitization của `configCodec`, toàn bộ 4 presets, quỹ đạo sao chổi (`evaluateCometPosition`), mô phỏng pháo hoa (`spawnFireworkExplosion`, `stepSkySimulation`), và tương tác UI chọn thẻ / chuyển ngôn ngữ `VN`↔`EN`.
- **Typecheck & Production Build**: Kiểm tra bằng `npm run effects:check -- --id birthday-wish-comet-fireworks` và `npm run build`.

## 2. Đánh giá thị giác (Visual Rendering — Headless Chromium / Puppeteer)
- **Màn hình chọn điều ước (`1280x820` & `390x760`)**: Bố cục 2×2 gồm 4 thẻ giấy kem khuyết vai có khuyên đồng, nơ ruy băng hồng đào, nhánh hoa đào góc dưới trái, tiêu đề serif và nút `VN` góc dưới trái hiển thị sắc nét, không tràn khung.
- **Chọn thẻ & hóa sao chổi**: Các thẻ không chọn và chữ tiêu đề mờ dần; thẻ được chọn bừng hào quang vàng ấm, thu gọn thành lõi sao chổi phát sáng; nền chuyển mượt sang trời đêm đầy sao & tinh vân; sao chổi bay cong lên đỉnh trời để lại đuôi plasma mảnh mượt và bụi sao lấp lánh.
- **Pháo hoa trời đêm & hiển thị điều ước**: Nổ pháo hoa đa tầng (tia hoa cúc/liễu rủ vuốt nhọn theo từng đoạn, quầng sóng xung kích mềm, tia sáng 4 cánh, nổ kép thứ cấp, 3 chùm pháo hoa phụ hai bên) và hiện lại điều ước đã chọn kèm nút `Ước điều khác`.
- **Giới hạn đã ghi nhận**: Chưa đo FPS trên thiết bị điện thoại thật (mới kiểm thử trên desktop/mobile viewport qua headless Chromium).
