# 銀海戰記 · Silver Sea Chronicle

A story RPG spun off from [鋼魂戰線 Iron Front](https://ywchen0711.github.io/ironfront/). It reuses Iron Front's battle engine, 3D wanzers and maps; the portraits are painted with the local Animagine XL pipeline used for 灰燼誓約 (`tools/ai_paint.py`, tags in `art/cast.json`).

**Play:** https://ywchen0711.github.io/silversea/

- **Setting:** 2103, six years after the war in Iron Front. North and South have become the Ares Federation, but the peace is fragile. Gulls, a squad of mixed northern and southern pilots, are drawn into a conspiracy around the Guardian Act and the Shepherd, an unmanned defence network built from the Ark's designs.
- **Story:** eight chapters and forty missions. Themes: politics, love, justice and sacrifice.
- **Choices:** decisions in the story set flags, bonds and a justice/order lean. They change later scenes and the epilogue, including the romance ending.
- **Squad talks:** the base's 隊員 tab holds 35 conversations that unlock with progress and bond level, some of them group scenes.
- **Portraits with expressions:** every character has five faces (plain, smile, angry, sad, surprised), painted with img2img over their portrait (`tools/ai_faces.py`). Story lines pick one with `名字:笑|…`.
- **In-battle dialogue:** every mission has lines at the start, on turn 3 and when the boss joins the fight; pilots speak when their machine goes down.
- **Encyclopedia (圖鑑):** open from the title screen, the base or mid-battle. 「故事至今」 summarises every finished mission and shows the current situation, the squad's bonds and your justice/order lean. Character pages switch between expressions.
- **Battles:** Iron Front's engine (part damage, pilot stats and weapon proficiency, terrain and weather), plus:
  - **Morale** (60–150): it rises with hits and kills, and falls when friends go down. A friend with bond 5 or more who goes down makes the others angry instead.
  - **Signature skills:** each squad member has one skill, usable once per battle at high morale.
  - **Support attacks:** an adjacent friend with bond 3 or more joins in.
  - **Cover:** a friend with bond 5 or more takes the hit for a badly damaged comrade.

Story text is in Chinese only.

Dev:
- `node tools/test.mjs` checks the data, every story line, the conditions and flags, and builds every map.
- `node tools/sim.mjs 0 39 3` plays the campaign headless.
- `node tools/playtest.mjs [dir]` runs a browser smoke test.
- `node tools/battletest.mjs [mission]` auto-plays one battle with high bonds and morale, and lists the skills, supports and battle lines that fired.
