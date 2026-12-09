# Thiệp Giáng Sinh 3 Màn (`christmas-trio-01`)

Đóng gói gọn **toàn bộ 3 Card (13 • 15 • 25)** vào **1 folder duy nhất** — copy nguyên thư mục `christmas-trio-01/` sang bất kỳ dự án React + Three.js nào là chạy ngay, không phụ thuộc hệ thống host/SDK bên ngoài.

## Giữ nguyên bản sắc từng Card gốc
1. **Card 13 (`Cây thông ASCII 3D`)**: Cây thông ký tự phát sáng dựng tầng trong đêm sao tuyết rơi, sao vàng, 3 hộp quà 3D và tiêu đề 3D (`headline` + `subtitle`).
2. **Card 15 (`Bức thư sáp đỏ`)**: Phong bì caro sáp đỏ cổ điển — nhấn giữ con dấu sáp để mở bức thư scrapbook viền ren với `headline` và `letterMessage` chạy từng chữ.
3. **Card 25 (`Vũ trụ tuyết 3D`)**: Thung lũng tuyết ánh trăng với nhà gỗ, người tuyết, phong bì sáp đỏ trung tâm cùng mây lời chúc (`headline` + `floatingWishes`) và ảnh kỷ niệm (`photos`) trôi giữa bầu trời đêm.

> Lưu ý đồng bộ trung thực theo card gốc: Chỉ những Card gốc có hỗ trợ ảnh (Card 25) mới hiển thị và đồng bộ ảnh từ `photos`; Card 13 và Card 15 giữ nguyên thiết kế gốc không chèn thêm ảnh.

## Cài đặt ở Project mới
```bash
npm install react react-dom three @react-three/fiber @react-three/drei lucide-react
```

## Chèn ảnh & chỉnh nội dung 1 lần duy nhất
### Cách 1: Sửa trực tiếp 1 file `cardData.ts`
Mở `cardData.ts`, chỉnh `headline`, `subtitle`, `letterMessage`, `floatingWishes`, `photos` và `theme`.

### Cách 2: Truyền prop `config` khi nhúng component
```tsx
import ChristmasTrioCard from './christmas-trio-01';

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <ChristmasTrioCard
        config={{
          headline: 'MERRY CHRISTMAS',
          subtitle: 'A WINTER NIGHT, WRITTEN IN LIGHT',
          letterMessage: 'Chúc bạn mùa Giáng sinh thật ấm áp và hạnh phúc!',
          floatingWishes: 'Giáng sinh vui vẻ | Yêu thương | Merry Christmas',
          photos: ['/photos/1.jpg', '/photos/2.jpg', '/photos/3.jpg'],
          theme: 'classic-holiday',
        }}
      />
    </div>
  );
}
```
