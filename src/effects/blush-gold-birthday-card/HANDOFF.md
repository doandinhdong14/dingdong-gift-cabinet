# Biên bản Bàn giao Hiệu ứng

- **Effect ID**: blush-gold-birthday-card
- **Phiên bản**: 0.1.0
- **Nhánh nhiệm vụ**: effect/batch-001/41
- **Trạng thái**: review

## 1. Tóm tắt kết quả
Mô tả các thành phần đã hoàn thành trong gói.

## 2. Cách xem thử
- Lệnh mở preview:
  `npm run effects:preview -- --id blush-gold-birthday-card --port 5241`
- Đường dẫn trực tiếp:
  `http://localhost:5241/#/effects/blush-gold-birthday-card`

## 3. Các thao tác cần thử
1. Kéo thanh trượt tốc độ và kích thước.
2. Thử nút tạm dừng và chạy lại.
3. Chuyển đổi giữa các preset trong tab "Biến thể".

## 4. Báo cáo kiểm tra
- `npm run effects:check -- --id blush-gold-birthday-card`
- `npm run effects:scope -- --id blush-gold-birthday-card --base <BASELINE_COMMIT>`
