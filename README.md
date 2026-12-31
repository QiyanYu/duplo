# Duplo 拼什么

给小朋友用的 Duplo 拼装说明：32 个模型，每步一张能转的立体图，自动朗读中文。纯网页，不用登录，加到主屏幕后没网也能开。

- 加模型：在 `models.js` 里写零件、颜色、位置；新零件加在 `catalog.js`，画法在 `parts.js`。
- 改完跑 `node tools/build.mjs`：查有没有悬空、重叠、没扣住、零件超数，再出缩略图、更新 `sw.js`。
- `node tools/look.mjs <文件夹>` 走一遍流程并截图；`node tools/offline.mjs` 查断网能不能开。

3D 用 [three.js](https://threejs.org)（MIT，许可在 `vendor/LICENSE`）。DUPLO 是 LEGO Group 的商标，本项目和 LEGO Group 没有关系。
