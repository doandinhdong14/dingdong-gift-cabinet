# Prompt chuẩn để Vibecode một Thiệp mới đóng gói gọn trong 1 Folder

Copy prompt dưới đây khi muốn AI ghép một bộ Card mới (ví dụ Card 5, 9, 18...) thành 1 Thiệp hoàn chỉnh:

```text
Hãy ghép các Card [NHẬP DANH SÁCH CARD, VD: 5, 9, 18] thành một Thiệp hoàn chỉnh tại `src/greeting-cards/<card-id>/`.

BẮT BUỘC TUÂN THỦ CÁC QUY TẮC SAU:
1. Chạy `npm run cards:create -- --id <card-id> --cards <danh_sach_card> --name "<Tên thiệp>"` để tạo khung chuẩn trước (hoặc tuân thủ đúng cấu trúc `src/greeting-cards/christmas-trio-01/`).
2. ĐÓNG GÓI GỌN TRONG 1 FOLDER DUY NHẤT:
   - Toàn bộ code, runtime (`runtime.tsx`), shared helpers (`shared/`), từng màn Card (`stages/`), CSS, `cardData.ts`, `config.ts`, `controls.ts`, `presets.ts`, `manifest.json`, `index.ts` phải nằm gọn trong `src/greeting-cards/<card-id>/`.
   - TUYỆT ĐỐI KHÔNG import bất kỳ file nào bên ngoài `src/greeting-cards/<card-id>/` (cấm `../../effect-sdk`, `../../effects/...`, `../../shared-assets`). Chỉ dùng import nội bộ `./...` và npm packages (`react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `lucide-react`).
   - File `index.ts` export `default GreetingCard` để copy folder sang project React khác là chạy được ngay bằng `<GreetingCard />` không cần wrapper.
3. ĐỒNG NHẤT & ĐỒNG BỘ 1 LẦN DUY NHẤT (Single Source of Truth) — GIỮ NGUYÊN BẢN SẮC CARD GỐC:
   - TUYỆT ĐỐI giữ nguyên thiết kế và cấu trúc gốc của từng Card được ghép; KHÔNG tự ý nhét thêm ảnh, chữ hay chi tiết trang trí mới vào các Card gốc vốn không có phần đó.
   - Tập trung các thông tin dùng chung (tiêu đề, lời chúc, danh sách câu chúc bay, mảng ảnh `photos`, bảng màu/tuyết) vào duy nhất `UnifiedCardConfig` / `cardData.ts`.
   - Khai báo chính xác `photoCards` trong `manifest.json` (chỉ liệt kê những Card gốc thực sự có hiển thị ảnh).
   - Viết hàm đồng bộ `resolveSynchronizedCards(config)` map từ 1 `UnifiedCardConfig` sang config của từng Card sao cho chỉ cần chèn & chỉnh 1 lần là toàn bộ các Card có thuộc tính tương ứng tự đồng bộ theo.
4. KIỂM TRA BẮT BUỘC TRƯỚC KHI BÀN GIAO:
   - Viết unit test trong `src/greeting-cards/<card-id>/tests/greetingCard.test.ts` chứng minh manifest hợp lệ, config validation an toàn, và thay đổi chữ/ảnh 1 lần sẽ đồng bộ xuống mọi Card.
   - Chạy `npm run cards:check -- --id <card-id>` và `npm run build` đến khi pass 100%.
```
