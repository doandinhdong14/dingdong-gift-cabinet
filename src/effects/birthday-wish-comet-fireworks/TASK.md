# NHIỆM VỤ PHÁT TRIỂN HIỆU ỨNG

TASK ID: task-birthday-wish-comet-fireworks
EFFECT ID: birthday-wish-comet-fireworks
MODE: new
KIND: scene

## MỤC TIÊU:
Thiệp 2D Card 36 — Chọn điều ước sinh nhật trên 4 thẻ giấy hoa đào thắt nơ (theo video mẫu), sau khi chọn sẽ phát sáng hóa thành sao chổi bay vút lên trời đêm đầy sao và nổ như pháo hoa đa tầng rực rỡ.

## THAM CHIẾU:
- Video mẫu: `c:\Users\Administrator\Documents\ShareX\Screenshots\2026-12\chrome_hlcQjNg8R6.mp4` (bỏ qua âm thanh).

## HÌNH ẢNH:
- Màn hình chọn: nền tối mận chín radial, chữ serif kem hồng, lưới 2×2 thẻ giấy bo góc khuyết vai, khuyên đồng, nơ ruy băng hồng đào, nhánh hoa đào góc dưới trái, nút đổi ngôn ngữ `VN`/`EN`.
- Màn hình chuyển tiếp & trời đêm: thẻ được chọn bừng sáng, thu gọn thành lõi sao chổi, nền chuyển mượt sang bầu trời đêm đầy sao lấp lánh & dải tinh vân, sao chổi bay vòng cung để lại đuôi plasma + bụi sao rực sáng, nổ pháo hoa hoa cúc/liễu rủ đa tầng + sóng xung kích + nổ kép thứ cấp + pháo hoa phụ hai bên.

## TƯƠNG TÁC / CHUYỂN ĐỘNG:
- Click một trong 4 thẻ điều ước -> chọn -> hóa sao chổi -> bay lên trời đêm -> nổ pháo hoa -> hiện điều ước & nút ước lại; chạm bầu trời để bắn thêm pháo hoa.
- Tôn trọng `runtime.isPaused`, `runtime.isVisible`, `runtime.speed`, `runtime.reducedMotion`, `runtime.runId`.

## PHẠM VI:
- Chỉ chỉnh sửa trong `src/effects/birthday-wish-comet-fireworks/**` và `.local/birthday-wish-comet-fireworks/**`.
