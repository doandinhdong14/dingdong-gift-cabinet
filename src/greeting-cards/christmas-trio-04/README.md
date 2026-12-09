# Thiệp 4: Giáng Sinh Cây LED & Sách Mở (`christmas-trio-04`)

Gói thiệp Giáng Sinh 3 chặng đóng gói **100% trong 1 thư mục duy nhất** (`christmas-trio-04`):
1. **Card 14** (`stages/card-14`): Cây thông LED Ma trận 3D + dải ánh sáng trắng xoắn ốc + 4 hộp quà rơi (nguyên bản không ảnh).
2. **Card 22** (`stages/card-22`): Bưu thiếp Bắc Cực Cây Thông Sách — giữ con dấu tròn North Pole để mở ra lá thư lá nhựa ruồi + tuyết rơi + chuông Giáng Sinh (nguyên bản không chèn ảnh ngoài).
3. **Card 25** (`stages/card-25`): Vũ trụ Giáng Sinh Tuyết Rơi 3D có các khung ảnh kỷ niệm bay lơ lửng (`photos`).

## Cách mang sang project React khác (Copy 1 Folder)

1. Copy nguyên thư mục `src/greeting-cards/christmas-trio-04/` sang project mới.
2. Cài đặt peer dependencies chuẩn:
   ```bash
   npm install react react-dom three @react-three/fiber @react-three/drei lucide-react
   ```
3. Chỉnh **`cardData.ts`** 1 lần duy nhất (`headline`, `subtitle`, `greetingTitle`, `recipientName`, `senderName`, `letterMessage`, `floatingWishes`, `photos` cho Card 25, `theme`).
4. Nhúng `<GreetingCard />` từ `./christmas-trio-04`.
