# Biên bản Bàn giao Hiệu ứng

- **Effect ID**: kawaii-bear-bunny-birthday-card
- **Phiên bản**: 0.1.0
- **Nhánh nhiệm vụ**: effect/batch-001/42
- **Trạng thái**: review

## 1. Tóm tắt kết quả
Mô tả các thành phần đã hoàn thành trong gói.

## 2. Cách xem thử
- Lệnh mở preview:
  `npm run effects:preview -- --id kawaii-bear-bunny-birthday-card --port 5242`
- Đường dẫn trực tiếp:
  `http://localhost:5242/#/effects/kawaii-bear-bunny-birthday-card`

## 3. Các thao tác cần thử
1. Kéo thanh trượt tốc độ và kích thước.
2. Thử nút tạm dừng và chạy lại.
3. Chuyển đổi giữa các preset trong tab "Biến thể".

## 4. Báo cáo kiểm tra
- `npm run effects:check -- --id kawaii-bear-bunny-birthday-card`
- `npm run effects:scope -- --id kawaii-bear-bunny-birthday-card --base <BASELINE_COMMIT>`
