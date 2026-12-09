# Hệ thống Đóng gói Thiệp Hoàn Chỉnh (1-Folder Portable Greeting Card)

Tài liệu thiết lập chuẩn kiến trúc để bạn vibecode ra bất kỳ **Thiệp** nào (ghép từ 2, 3 hoặc nhiều Card) sao cho:
1. **Đóng gói gọn 100% trong 1 folder duy nhất** (`src/greeting-cards/<card-id>/`) để copy nguyên thư mục đó sang bất kỳ dự án React + Three.js nào khác mà chạy ngay, **không lỗi đường dẫn, không phụ thuộc Tủ đồ**.
2. **Single Source of Truth & Giữ nguyên bản sắc từng Card gốc**:
   - Nội dung chữ, lời chúc, bảng màu và mảng ảnh `photos` được khai báo **một lần duy nhất** trong `cardData.ts` (hoặc prop `config`), sau đó adapter tự động đồng bộ sang các Card có hỗ trợ thuộc tính tương ứng.
   - **Không tự ý thêm ảnh/chi tiết lạ** vào những Card gốc vốn không có ảnh (ví dụ: chỉ các Card gốc có ảnh được khai báo trong `manifest.photoCards` mới nhận và hiển thị ảnh từ `photos`).
3. **Zero-Config Auto-Discovery**: Bất kỳ folder mới nào đặt trong `src/greeting-cards/<id>/` có đủ `manifest.json` và `index.ts` đều tự động xuất hiện trong mục **Kho Thiệp** của ứng dụng.

---

## 1. Cấu trúc chuẩn của 1 Folder Thiệp

```text
src/greeting-cards/<card-id>/
  manifest.json         # Khai báo id, tên, version, sourceCards: ["13","15","25"], status
  cardData.ts           # NƠI DUY NHẤT người dùng chỉnh chữ, ảnh, lời chúc khi mang đi project khác
  config.ts             # Kiểu UnifiedCardConfig, defaults (từ cardData), configCodec & sync adapter
  controls.ts           # Schema bảng điều khiển đồng bộ (dùng cho Studio trong Tủ đồ)
  presets.ts            # Các biến thể phối màu / không khí đồng nhất toàn thiệp
  runtime.tsx           # Runtime độc lập (useCardFrame, CardRuntimeProvider) — KHÔNG import từ src/effect-sdk
  shared/               # Các helper/shader/ảnh mẫu cục bộ — KHÔNG import từ src/shared-assets hay src/effects/*
  stages/               # Từng Card thành phần nhận dữ liệu đã đồng bộ từ UnifiedCardConfig
  GreetingCard.tsx      # Component chính điều phối các màn Card + chuyển cảnh
  greetingCard.css      # CSS scoped cho thiệp
  index.ts              # Export default <GreetingCard /> + greetingCardDefinition
  README.md             # Hướng dẫn nhúng thiệp vào dự án khác
  preview/
    thumbnail.webp
    fallback.svg
  tests/
    greetingCard.test.ts
```

## 2. Quy tắc bắt buộc để mang sang Project khác không lỗi

- **Tuyệt đối không import ra ngoài folder `src/greeting-cards/<card-id>/`** (ví dụ cấm `../../effect-sdk`, `../../shared-assets`, `../../effects/...`, `../../app/...`).
- Chỉ được import:
  - Các file tương đối bên trong chính folder đó (`./...`)
  - Các thư viện npm chuẩn: `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `lucide-react`.
- Mọi Card thành phần nằm trong `stages/` không giữ cấu hình text/ảnh rời rạc, mà phải đọc từ `syncAdapter` (đầu vào là `UnifiedCardConfig`).

## 3. Lệnh CLI hỗ trợ Vibecode & Mang đi Project khác

```bash
# 1. Tạo khung thiệp mới từ template
npm run cards:create -- --id my-holiday-card --cards 13,15,25 --name "Thiệp Giáng Sinh"

# 2. Kiểm tra tính độc lập 1-folder, unit tests và TypeScript
npm run cards:check -- --id my-holiday-card

# 3. Xuất gọn 1 folder sang project khác (và tự kiểm tra ranh giới import sau khi copy)
npm run cards:export -- --id my-holiday-card --out ../my-other-react-app/src/my-holiday-card
```

## 4. Cách nhúng vào Project khác sau khi copy folder

```tsx
import GreetingCard from './christmas-trio-01';

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <GreetingCard />
    </div>
  );
}
```

Hoặc truyền trực tiếp dữ liệu đồng nhất 1 lần qua prop `config`:

```tsx
<GreetingCard
  config={{
    headline: 'Merry Christmas',
    recipientName: 'Minh Anh',
    senderName: 'Đình Đông',
    letterMessage: 'Chúc em mùa Giáng sinh an lành...',
    photos: ['/img/1.jpg', '/img/2.jpg', '/img/3.jpg'],
  }}
/>
```
