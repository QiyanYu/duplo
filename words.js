// 每一步读什么：按零件和它按在哪块上面，自动写一句话。
import { layout, partName, PARTS } from './catalog.js';
import { layoutTiles, isFlat } from './tiles.js';
const NUM = ['零', '一', '两', '三', '四', '五', '六'];
export const count = (id, n) => (NUM[n] || n) + PARTS[id].unit;

export function groups(parts) { // 同样的并在一起：[{id,color,n}]
  const m = new Map();
  for (const [id, color] of parts) { const k = id + '/' + color; if (m.has(k)) m.get(k).n++; else m.set(k, { id, color, n: 1 }); }
  return [...m.values()];
}
export const allParts = (model) => groups(model.steps.flatMap((s) => s.parts));

// 磁力片：看它朝哪边、贴着谁，说平放、立起来、接上去、斜着靠，还是盖顶
const TILE_SAY = {
  table: () => '平放在桌上', apart: () => '平放在旁边', floor: () => '放在桌上', next: (n) => n ? `平放，贴着${n}` : '平放，边贴着边', stand: (n) => n ? `立在${n}的边上` : '立起来，边贴着边',
  up: (n) => n ? `接在${n}上面` : '接在上面', side: (n) => n ? `接在${n}旁边` : '接在旁边', lean: () => '往里斜，靠在一起', lid: () => '平着盖在上面', top: (n) => n ? `立在${n}上面` : '立在上面',
};
function tileAct(q, si) {
  const f = q.parent; if (!f) return q.id === 'cart' ? 'floor' : si ? 'apart' : 'table'; if (isFlat(q)) return 'next';
  const tilt = Math.abs(q.n[1]); if (tilt > .98) return 'lid'; if (tilt > .05) return 'lean';
  if (Math.abs(f.n[1]) > .9) return f.mid[1] > .6 ? 'top' : 'stand'; return q.mid[1] > f.mid[1] + .2 ? 'up' : 'side';
}
function tileSentences(model) {
  const L = layoutTiles(model);
  return model.steps.map((s, si) => {
    const mine = L.filter((q) => q.step === si), take = '拿' + groups(s.parts).map((x) => count(x.id, x.n) + partName(x.id, x.color)).join('，和');
    const acts = [...new Set(mine.map((q) => tileAct(q, si)))], on = [...new Set(mine.map((q) => q.parent && partName(q.parent.id, q.parent.color)))];
    return `${take}，${acts.length === 1 ? TILE_SAY[acts[0]](on.length === 1 ? on[0] : '') : '照着图贴好'}。`;
  });
}

export function sentences(model) {
  if (model.tiles) return tileSentences(model);
  const L = layout(model);
  return model.steps.map((s, si) => {
    const mine = L.filter((q) => q.step === si), g = groups(s.parts);
    const take = '拿' + g.map((x) => count(x.id, x.n) + partName(x.id, x.color)).join('，和');
    const where = mine.map((q) => {
      if (q.y === 0) return si === 0 ? '放在桌上' : '放在旁边';
      const under = L.filter((o) => o.step <= si && o !== q && o.y + o.h === q.y && q.feet.some((f) => o.studs.some((t) => t[0] === f[0] && t[1] === f[1])));
      const verb = PARTS[q.id].toy && !['buns', 'candle', 'stone'].includes(q.id) ? '站到' : '按在', names = [...new Set(under.map((o) => partName(o.id, o.color)))];
      if (names.length === 1) return `${verb}${names[0]}上面`;
      return under.length > 1 ? '搭在它们上面，连起来' : '照着图按上去';
    });
    const u = [...new Set(where)];
    return `${take}，${u.length === 1 ? u[0] : '照着图放好'}。`;
  });
}
