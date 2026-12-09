# Handoff — Card 14 (`led-matrix-christmas-tree-3d`)

## Summary
Implemented Card 14 (`led-matrix-christmas-tree-3d`) as a standalone R3F 3D scene package in `src/effects/led-matrix-christmas-tree-3d/`, inspired by the reference tall LED dot-matrix Christmas tree video.

## Key Features
- **Crisp Analytic SDF 3D LED Voxels**: Vector-sharp LED pixels (`square`, `rounded`, `diamond`) rendered via custom GLSL shader with `depthTest` + `depthWrite` true 3D occlusion.
- **Tall Proportions & Adjustable Height**: Default `treeHeight: 4.6m` (adjustable `2.2m` – `6.2m` in real time), plus `treeRadius` and `tierCount`.
- **Falling & Bouncing 3D Gift Boxes**: 4 colorful 3D gift boxes drop from the sky and bounce onto the dot-matrix hologram floor around the trunk.
- **360° Hand/Mouse Orbit & Tap Sparkle**: Unobstructed `OrbitControls` with damping, zoom, and tap-to-pulse light wave.
