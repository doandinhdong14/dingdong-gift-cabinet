# Biên bản Bàn giao Hiệu ứng

- **Effect ID**: boho-botanical-birthday-card
- **Phiên bản**: 0.1.0
- **Nhánh nhiệm vụ**: effect/batch-001/40
- **Trạng thái**: review

## 1. Tóm tắt kết quả
Mô tả các thành phần đã hoàn thành trong gói.

## 2. Cách xem thử
- Lệnh mở preview:
  `npm run effects:preview -- --id boho-botanical-birthday-card --port 5240`
- Đường dẫn trực tiếp:
  `http://localhost:5240/#/effects/boho-botanical-birthday-card`

## 3. Các thao tác cần thử
1. Kéo thanh trượt tốc độ và kích thước.
2. Thử nút tạm dừng và chạy lại.
3. Chuyển đổi giữa các preset trong tab "Biến thể".

## 4. Báo cáo kiểm tra
- `npm run effects:check -- --id boho-botanical-birthday-card`
- `npm run effects:scope -- --id boho-botanical-birthday-card --base <BASELINE_COMMIT>`
