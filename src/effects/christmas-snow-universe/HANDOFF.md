# Biên bản Bàn giao Hiệu ứng — Card 25

- **Effect ID**: `christmas-snow-universe`
- **Tên hiển thị**: Card 25
- **Phiên bản**: 1.0.0
- **SDK API**: v1 (`kind: "scene"`, `renderer: "r3f"`)
- **Trạng thái**: `review`

## 1. Tóm tắt kết quả
Hoàn thiện Card 25 dựa trên nền tảng cấu trúc của Card 2 (`love-universe-01`) và bám sát video tham chiếu Giáng sinh:
- `Scene.tsx` & `presentation.ts`: Thiết lập góc máy thung lũng tuyết, ánh sáng trăng xanh bạc, hệ thống đèn ấm cabin và `OrbitControls` xoay 360° tự do.
- `components/SnowTerrain.tsx`: Mặt tuyết gợn sóng gió 3D đa tầng với texture procedural seamless và viền tối dần mượt mà.
- `components/PineForest.tsx`: Rừng thông phủ tuyết instanced 3D với nhánh thông xếp tầng phủ tuyết xanh bạc.
- `components/VillageProps.tsx`: Hai ngôi nhà gỗ sáng đèn ấm áp (có dormer, ống khói đá, cửa sổ chia ô phát sáng), người tuyết đội mũ len quả bông, và phong bì đỏ con dấu sáp ở trung tâm (có tương tác click bắn tia sáng).
- `components/WishUniverseCloud.tsx`, `WinterWishMesh.tsx`, `WinterPhotoMesh.tsx`: Mây lời chúc Giáng sinh phát sáng 2 lớp (chữ lõi sắc nét + hào quang cộng sáng) và ảnh kỷ niệm bo góc trôi tuần hoàn `wrapY`.
- `components/SnowfallSystem.tsx`: Bầu trời sao đêm, lớp hoa tuyết 6 cánh xoay sắc nét và hạt tuyết bokeh lung linh.

## 2. Cách xem thử
- Lệnh mở preview:
  `npm run effects:preview -- --id christmas-snow-universe --port 5225`
- Đường dẫn trực tiếp:
  `http://localhost:5225/#/effects/christmas-snow-universe`

## 3. Các thao tác nên thử
1. Kéo chuột / chạm tay xoay ngắm 360° thung lũng tuyết, hai ngôi nhà gỗ, người tuyết và phong bì đỏ.
2. Nhấp vào phong bì đỏ giữa thung lũng để kích hoạt tia sáng lấp lánh.
3. Chỉnh danh sách lời chúc, màu hào quang, mật độ tuyết rơi và tải ảnh kỷ niệm riêng trong tab **Tùy chỉnh**.
4. Chuyển đổi các biến thể mẫu trong tab **Biến thể** và thử **Tạm dừng / Chạy lại**.

## 4. Báo cáo kiểm tra
- `npm run effects:check -- --id christmas-snow-universe`
- `npm run effects:scope -- --id christmas-snow-universe`
