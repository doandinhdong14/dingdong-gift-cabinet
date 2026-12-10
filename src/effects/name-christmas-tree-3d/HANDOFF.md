# HANDOFF — Card 34 (`name-christmas-tree-3d`)

## Tóm tắt triển khai
- Tạo mới gói hiệu ứng **Card 34** (`src/effects/name-christmas-tree-3d`) dựa trên cấu trúc và hệ thống thông số của Card 13 (`ascii-christmas-tree-3d`), giữ nguyên hoàn toàn Card 13 cũ.
- Thay thế toàn bộ ký tự ASCII bằng hệ thống chữ cái 3D định hướng tiếp tuyến bề mặt nón (`THREE.InstancedMesh` + dynamic Unicode `CanvasTexture` atlas) ghép hoàn toàn từ tên người nhập vào ô `personName` (`Tên ghép cây thông & dải xoắn`).
- Dải xoắn màu đỏ quanh thân cây lấy mẫu theo độ dài cung 3D thực (`arc-length`) trên đường xoắn ốc quanh tán thông, dùng chung tên đã nhập (`personName`) và giữ rõ đường nét cây thông 3D nhiều tầng.
- Giữ nguyên toàn bộ thông số tùy chỉnh tương thích như Card 13 (`treeHeight`, `treeRadius`, `tierCount`, `glyphDensity`, `glyphSize`, `foliageColor`, `foliageHighlightColor`, `garlandEnabled`, `garlandColor`, `garlandTurns`, `ornamentDensity`, `starEnabled`, `starColor`, `giftsEnabled`, `backgroundColor`, `snowEnabled`, `snowCount`, `autoRotate`, `autoRotateSpeed`, `buildAnimation`, `buildDuration`, `showCaption`, `titleText`, `subtitleText`).

## Lệnh kiểm tra & xem thử
- Xem thử: `npm run effects:preview -- --id name-christmas-tree-3d --port 5234`
- Kiểm tra package: `npm run effects:check -- --id name-christmas-tree-3d`
