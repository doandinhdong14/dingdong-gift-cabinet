# HANDOFF — `birthday-wish-comet-fireworks` (Card 36)

- **Effect ID**: `birthday-wish-comet-fireworks`
- **Tên hiển thị**: `Card 36`
- **Version**: `1.0.0` (SDK API v1)
- **Status**: `review`

## Tóm tắt kết quả
Hoàn thiện Card 36 — thiệp tương tác chọn điều ước sinh nhật (theo bố cục video tham chiếu) mở rộng với chuỗi chuyển cảnh sao chổi bay lên bầu trời đêm và nổ pháo hoa đa tầng:
1. **Màn hình chọn 4 thẻ điều ước**: `Overlay.tsx`, `components/WishTagCard.tsx`, `birthdayWishComet.css` — 4 thẻ giấy kem hoa đào thắt nơ (`Hạnh phúc hơn`, `Trúng Vietlott`, `Khỏe mạnh hơn`, `Bình yên hơn`), hỗ trợ song ngữ `VN`/`EN`.
2. **Hóa sao chổi & trời đêm pháo hoa**: `engine/skyFireworksEngine.ts` — thẻ sáng bừng thu thành lõi sao chổi, nền chuyển mượt sang bầu trời đêm có tinh vân và sao lấp lánh, sao chổi bay theo đường cong Bezier lên đỉnh trời và nổ pháo hoa đa tầng + nổ kép + pháo hoa phụ hai bên.
3. **Tùy chỉnh & Biến thể**: `config.ts`, `controls.ts`, `presets.ts` — cho phép sửa nội dung 4 điều ước, tốc độ sao chổi, cường độ pháo hoa, mật độ sao, bật/tắt pháo hoa phụ và chọn 4 bảng màu (`rose-gold`, `champagne-gold`, `sakura-aurora`, `celestial-prism`).

## Cách mở preview & thao tác thử
1. Chạy `npm run effects:preview -- --id birthday-wish-comet-fireworks --port 5211` (hoặc `npm run dev` và mở `#/effects/birthday-wish-comet-fireworks`).
2. Nhấn vào 1 trong 4 thẻ điều ước để xem hiệu ứng hóa sao chổi bay lên trời đêm và nổ pháo hoa.
3. Chạm vào bất kỳ điểm nào trên trời đêm ở màn cuối để bắn thêm pháo hoa, hoặc nhấn `Ước điều khác` / `Chạy lại` trên thanh công cụ.
4. Thử nút `Tạm dừng` / `Tiếp tục`, đổi tốc độ `0.5x–2.0x` và các biến thể trong tab `Biến thể`.
