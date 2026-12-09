# NHIỆM VỤ PHÁT TRIỂN HIỆU ỨNG

TASK ID: task-evergreen-airmail-clockwork-letter
EFFECT ID: evergreen-airmail-clockwork-letter
MODE: new
KIND: scene

## MỤC TIÊU:
Thiệp Giáng Sinh bưu thiếp cây thông Air Mail cổ điển — giữ vào ngôi sao đồng hồ phép thuật trên bìa để mở ra lá thư đồng hồ cổ & đèn lồng ấm áp.

## THAM CHIẾU:
- Video/Ảnh mẫu: .local/evergreen-airmail-clockwork-letter/references/
- Xem file references/README.md để nắm vai trò và các mốc chuyển động cần khớp.

## HÌNH ẢNH:
- Dựng hình, bố cục và ánh sáng theo đúng yêu cầu đề bài.
- Giữ tỷ lệ chuẩn, pivot tại gốc tọa độ.

## TƯƠNG TÁC / CHUYỂN ĐỘNG:
- Trạng thái bắt đầu, diễn hoạt liên tục hoặc các giai đoạn mở quà.
- Đảm bảo diễn hoạt mượt mà, pause/resume không bị giật quãng đường.

## CẤU HÌNH:
- Khai báo đầy đủ controls trong `controls.ts` và presets đại diện trong `presets.ts`.

## TÁI SỬ DỤNG:
- Chỉ sử dụng SDK từ `../../effect-sdk` và shared assets từ `../../shared-assets`.

## PHẠM VI:
- Chỉ chỉnh sửa trong `src/effects/evergreen-airmail-clockwork-letter/**`.
