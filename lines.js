// 网站会读出来的每一句都从这里出：app.js 用它读，tools/voice.mjs 用它列出要录哪些。
import { PARTS, partName } from './catalog.js';
import { MODELS, THEMES } from './models.js';
import { TILE_MODELS } from './tilemodels.js';
import { ASKS } from './asks.js';
import { sentences, allParts, count } from './words.js';
export const FIXED = { on: '我来读给你听', all: '都找齐了，开始拼吧！', sub: '换一个差不多的就行。' };
export const KIND_NAMES = ['Duplo', '磁力片'];
export const pickLine = (m) => `我们来拼${m.zh}吧！`;
export const partLine = (x) => count(x.id, x.n) + partName(x.id, x.color);
export const doneLine = (m) => `${m.zh}拼好了！${m.play}`;
export const subLine = (p) => p.sub || FIXED.sub;
export const modelLines = (m) => [ASKS[m.id], ...sentences(m), doneLine(m), ...allParts(m).map(partLine)];
export function allLines() { // [语言, 句子]，不重复
  const all = [...MODELS, ...TILE_MODELS], zh = new Set([...Object.values(FIXED), ...KIND_NAMES, ...THEMES.map((t) => t[1])]);
  for (const m of all) for (const t of [m.zh, pickLine(m), ...modelLines(m), ...allParts(m).map((x) => subLine(PARTS[x.id]))]) zh.add(t);
  return [...[...zh].map((t) => ['zh-CN', t]), ...[...new Set(all.map((m) => m.en))].map((t) => ['en-US', t])];
}
