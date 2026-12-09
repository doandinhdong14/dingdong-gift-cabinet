# Thiệp 2: Giáng Sinh Quả Châu & Chú Lùn (`christmas-trio-02`)

Gói thiệp Giáng Sinh 3 chặng đóng gói **100% trong 1 thư mục duy nhất** (`christmas-trio-02`), kết hợp và giữ nguyên bản gốc:
1. **Card 13** (`stages/card-13`): Cây thông Noel ASCII 3D tương tác xoay 360° + ngôi sao đỉnh + caption chúc mừng.
2. **Card 23** (`stages/card-23`): Bưu thiếp quả châu cành thông & hai chú lùn thắp đèn lồng — giữ con dấu tròn North Pole để mở thư và chữ viết từng nét ấm áp kèm hiệu ứng chuông Giáng Sinh.
3. **Card 26** (`stages/card-26`): Vũ trụ Đỏ Nhung 3D lễ hội với nút Start mở màn tia sáng vẽ cây thông vàng, chữ hạt chấm và hàng chục lời chúc 3D trôi lơ lửng.

> Lưu ý trung thực bản gốc: Cả Card 13, 23 và 26 đều không chèn thêm ảnh cá nhân, giữ trọn đồ họa & tương tác nguyên bản.

## Cách mang sang project React khác (Copy 1 Folder)

1. Copy nguyên thư mục `src/greeting-cards/christmas-trio-02/` sang `src/christmas-trio-02/` của project đích.
2. Đảm bảo project đích có các package chuẩn:
   ```bash
   npm install react react-dom three @react-three/fiber @react-three/drei lucide-react
   ```
3. Mở **`cardData.ts`** và sửa nội dung 1 lần duy nhất (`headline`, `subtitle`, `greetingTitle`, `recipientName`, `senderName`, `letterMessage`, `floatingWishes`, `theme`, `accentColor`, `glowColor`) — toàn bộ 3 Card tự động đồng bộ.
4. Nhúng vào app:
   ```tsx
   import GreetingCard from './christmas-trio-02';

   export default function App() {
     return (
       <div style={{ width: '100vw', height: '100vh' }}>
         <GreetingCard />
       </div>
     );
   }
   ```
