# 拼什么：Duplo 和磁力片

给小朋友用的拼装说明：75 个 Duplo、17 个磁力片，开头先给一句能问孩子的话，每步一张能转的立体图，自动朗读中文，可以按主题挑。纯网页，不用登录，加到主屏幕后没网也能开。

- 加模型：在 `models.js` 里写零件、颜色、位置；新零件加在 `catalog.js`，画法在 `parts.js`。
- 加磁力片：在 `tilemodels.js` 里写「哪种片、贴在前面哪片的哪条边、折多少度」，位置由 `tiles.js` 算；画法在 `tileparts.js`。零件有几片是估的，在 `tiles.js` 里改。
- 每个模型在 `asks.js` 里配一句搭之前问孩子的话，漏了检查会报错。
- 改完跑 `node tools/build.mjs`：查有没有悬空、重叠、没扣住、零件超数，磁力片有没有贴上、靠住、互相穿过（查不了磁铁吸不吸得住），再出缩略图、更新 `sw.js`。
- `node tools/look.mjs <文件夹>` 走一遍流程并截图；`node tools/offline.mjs` 查断网能不能开。

## 声音

朗读是提前录好的，放在 `voice/`，一句一个文件，没录到的那句才用手机自带的机器音。中文用 [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)（Apache 2.0）的 Serena，英文名用 Aiden，都是 AI 合成的声音，在自己的电脑上录，不联网。

改了会读出来的话（步骤、问题、名字、零件名），`build.mjs` 会说还有几句没录，再跑：

1. `node tools/voice.mjs 录`：只录没有的。
2. `node tools/voice.mjs 核 记录.json`：把录音转回文字，和原句比。
3. `node tools/voice.mjs 重 记录.json`：没念对的，每句录 8 遍挑一遍好的。

3D 用 [three.js](https://threejs.org)（MIT，许可在 `vendor/LICENSE`）。DUPLO 是 LEGO Group 的商标，本项目和 LEGO Group、磁力片厂家都没有关系。
