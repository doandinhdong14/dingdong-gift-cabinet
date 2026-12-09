# Thiệp 3: Giáng Sinh Bưu Thiếp Ông Già Noel (`christmas-trio-03`)

Gói thiệp Giáng Sinh 3 chặng đóng gói **100% trong 1 thư mục duy nhất** (`christmas-trio-03`):
1. **Card 13** (`stages/card-13`): Cây thông Noel ASCII 3D xoay tự do 360° (nguyên bản không ảnh).
2. **Card 21** (`stages/card-21`): Bưu thiếp Ông Già Noel — nhấn giữ con dấu tròn nơ đỏ để mở lá thư chạy chữ kèm chuông Giáng Sinh (nguyên bản không chèn ảnh ngoài).
3. **Card 25** (`stages/card-25`): Vũ trụ Giáng Sinh Tuyết Rơi 3D có các khung ảnh kỷ niệm bay lơ lửng (`photos`).

## Cách mang sang project React khác (Copy 1 Folder)

1. Copy nguyên thư mục `src/greeting-cards/christmas-trio-03/` sang project mới.
2. Cài đặt peer dependencies chuẩn:
   ```bash
   npm install react react-dom three @react-three/fiber @react-three/drei lucide-react
   ```
3. Chỉnh **`cardData.ts`** 1 lần duy nhất (`headline`, `subtitle`, `greetingTitle`, `recipientName`, `senderName`, `letterMessage`, `floatingWishes`, `photos` cho Card 25, `theme`).
4. Nhúng `<GreetingCard />` từ `./christmas-trio-03`.
