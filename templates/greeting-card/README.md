# __CARD_NAME__ (`__CARD_ID__`)

Thiệp hoàn chỉnh ghép từ Card __SOURCE_CARDS_LABEL__, đóng gói độc lập trong **1 folder duy nhất** để mang sang bất kỳ dự án React nào.

## 1. Cài đặt thư viện cần thiết ở dự án đích
```bash
npm install react react-dom three @react-three/fiber @react-three/drei lucide-react
```

## 2. Chỉnh nội dung & ảnh 1 lần duy nhất
Mở file `cardData.ts` trong thư mục này và sửa chữ, lời chúc, ảnh (`photos`). Toàn bộ các Card trong thiệp sẽ tự động đồng bộ.

## 3. Nhúng vào component React
```tsx
import GreetingCard from './__CARD_ID__';

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <GreetingCard />
    </div>
  );
}
```
