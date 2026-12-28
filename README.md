# 銀海戰記 · Silver Sea Chronicle

A story RPG spun off from [鋼魂戰線 Iron Front](https://ywchen0711.github.io/ironfront/). It reuses Iron Front's battle engine, 3D wanzers and maps; the portraits are painted with the local Animagine XL pipeline used for 灰燼誓約 (`tools/ai_paint.py`, tags in `art/cast.json`).

**Play:** https://ywchen0711.github.io/silversea/

- **Setting:** 2103, six years after the war in Iron Front. North and South have become the Ares Federation, but the peace is fragile. Gulls, a squad of mixed northern and southern pilots, are drawn into a conspiracy around the Guardian Act and the Shepherd, an unmanned defence network built from the Ark's designs.
- **Story:** eight chapters and forty missions. Themes: politics, love, justice and sacrifice.
- **Choices:** decisions in the story set flags, bonds and a justice/order lean. They change later scenes and the epilogue, including the romance ending.
- **Squad talks:** the base's 隊員 tab holds conversations that unlock with progress and bond level.
- **Battles:** Iron Front's engine — part damage, pilot stats and weapon proficiency, terrain and weather.

Story text is in Chinese only.

Dev:
- `node tools/test.mjs` checks the data, every story line, the conditions and flags, and builds every map.
- `node tools/sim.mjs 0 39 3` plays the campaign headless.
- `node tools/playtest.mjs [dir]` runs a browser smoke test.
