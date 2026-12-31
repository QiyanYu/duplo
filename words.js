// 每一步读什么：按零件和它按在哪块上面，自动写一句话。
import { layout, partName, PARTS } from './catalog.js';
const NUM = ['零', '一', '两', '三', '四', '五', '六'];
export const count = (id, n) => (NUM[n] || n) + PARTS[id].unit;

export function groups(parts) { // 同样的并在一起：[{id,color,n}]
  const m = new Map();
  for (const [id, color] of parts) { const k = id + '/' + color; if (m.has(k)) m.get(k).n++; else m.set(k, { id, color, n: 1 }); }
  return [...m.values()];
}
export const allParts = (model) => groups(model.steps.flatMap((s) => s.parts));

export function sentences(model) {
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
