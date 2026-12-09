# Designer / Developer Handoff - Card 26 (`crimson-bauble-wish-universe`)

## Architecture Overview
- **`components/FestiveFrameLayer.tsx`**: Full-screen clip-space radial crimson vignette backdrop (`renderOrder=-100`) paired with a camera-locked foreground festive frame (`garlands`, swaying hanging baubles, fluffy back/front bottom snowbed, 1:1 round floor baubles, Santa Claus, Snowman) dynamically synchronized via `useEffectFrame` + pre-draw `onBeforeRender` trigger mesh with responsive desktop & mobile aspect clamping.
- **`components/IntroSequenceStage.tsx`**: Interactive 3D `"Start"` button (`phase='idle'`) transitioning into the champagne-gold `TubeGeometry` progressive Christmas tree curve with `createStar3DGeometry` apex star + `starSparkle` particle fountain, followed by the 1800-dot quantized LED dot-matrix transition (`dotWordOne` -> flurry -> `dotWordTwo`).
- **`components/CrimsonWishUniverse.tsx`**: Double-sided readable 3D wish planes (`flipUvVertexShader` + straight-alpha `wishCardFragmentShader`) with `wrapY` continuous vertical drift, floating gift/snowman/snowflake micro-accents, soft ambient snow dots, and gentle 3D sway.
- **`Scene.tsx` & `index.ts`**: State timeline orchestrator emitting `{ type: 'interaction', name: 'start-click' }` and `{ type: 'complete', runId }` without exporting a DOM `Overlay`, leaving `OrbitControls` completely unobstructed.

## Customization Highlights
- Toggle `autoStart` (`Tự động phát`) or pick `"Mở Thẳng Vũ Trụ Lời Chúc"` preset to jump rapidly into the 3D universe.
- Switch `fontStyle` between flowing italic festive script (`script`) and Card-25-style crisp bold (`bold`), customize `wishesText` phrases (`|` separated), `dotWordOne`/`dotWordTwo`, backdrop colors, gold ribbon tint, snow density, and drift speed.
