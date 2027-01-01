// 零件目录：纯数据，网页和 check.mjs 都用。
// 单位：x / z 一格 = 一个圆点（16 mm）；y 一格 = 半块砖高（9.6 mm），普通砖 h = 2。
// have：手上有几个，check.mjs 不让模型用超。普通砖用 CAP 限制同色同形最多用几块。
export const CAP = 4;

export const COLORS = {
  red:    ['#c9242b', '红色', 'red'],
  coral:  ['#f2646a', '珊瑚红', 'coral'],
  pink:   ['#e067b4', '粉色', 'pink'],
  lav:    ['#d9a0e6', '浅紫色', 'light purple'],
  purple: ['#5b34a8', '紫色', 'purple'],
  orange: ['#f47a20', '橙色', 'orange'],
  gold:   ['#f9a51b', '橘黄色', 'light orange'],
  yellow: ['#f8cb1c', '黄色', 'yellow'],
  cream:  ['#fbe97a', '浅黄色', 'light yellow'],
  lime:   ['#a8c91d', '草绿色', 'lime'],
  green:  ['#2f9e44', '绿色', 'green'],
  olive:  ['#5f8a2f', '深绿色', 'dark green'],
  mint:   ['#aee6d6', '薄荷色', 'mint'],
  sky:    ['#3db4c8', '天蓝色', 'sky blue'],
  mid:    ['#5e95dc', '浅蓝色', 'light blue'],
  blue:   ['#1b62b8', '蓝色', 'blue'],
  white:  ['#f5f5f1', '白色', 'white'],
  gray:   ['#9aa4ae', '灰色', 'gray'],
  black:  ['#2a2b2f', '黑色', 'black'],
  brown:  ['#6b3a26', '棕色', 'brown'],
  tan:    ['#dfc48d', '米色', 'tan'],
};

const all = (w, d) => { const a = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) a.push([i, j]); return a; };

// studs：上面哪些格有圆点；feet：底下哪些格能扣（或站得住）；hole(i,j,k)：空的地方（拱门洞）
const P = {};
const add = (id, zh, en, w, d, h, o = {}) => {
  P[id] = { id, zh, en, w, d, h, unit: '块', studs: all(w, d), feet: all(w, d), hole: () => false, kind: 'special', ...o };
};

// 普通砖
add('b22', '四点方砖', '2 by 2 brick', 2, 2, 2, { kind: 'brick', size: '2×2', sub: '找不到这个颜色，换别的颜色就行。' });
add('b24', '八点长砖', '2 by 4 brick', 4, 2, 2, { kind: 'brick', size: '2×4', sub: '可以用两块四点方砖并排代替，再在上面压一块长的。' });
// 板
add('p28', '长条薄板', 'long plate', 8, 2, 1, { size: '2×8 薄', have: { green: 1, lime: 1 }, sub: '可以用两块八点长砖接起来代替，会高一点。' });
add('p48', '绿草板', 'big plate', 8, 4, 1, { zhBy: { white: '白色大板', blue: '蓝色大板', green: '绿色大板' }, size: '4×8 薄', have: { green: 3, white: 2, blue: 1 }, sub: '换一块别的颜色的板，或者换更大的板。' });
add('p46', '天蓝大板', 'big plate', 6, 4, 1, { zhBy: { sky: '天蓝色大板' }, size: '4×6 薄', have: { sky: 1 }, sub: '换一块别的颜色的板。' });
add('p612', '大底板', 'base plate', 12, 6, 1, { zhBy: { tan: '米色大底板', white: '白色大底板', green: '绿色大底板' }, size: '6×12 薄', have: { tan: 2, white: 2, green: 1 }, sub: '换别的颜色的大底板，或者直接搭在大绿底板上。' });
add('slab', '厚绿底板', 'thick base', 12, 8, 2, { zhBy: { green: '绿色厚底板' }, size: '8×12 厚', have: { green: 1 }, sub: '直接搭在大绿底板上也一样。' });
// 拱门
const arch = (w, a, b) => (i, j, k) => i >= a && i < b && k < 2;
add('a24', '小拱门', 'small arch', 4, 2, 4, { size: '小拱门', have: { sky: 1 }, hole: arch(4, 1, 3), feet: [[0, 0], [0, 1], [3, 0], [3, 1]], sub: '用两摞砖当门柱，上面搭一块八点长砖。' });
add('a28', '大拱门', 'big arch', 8, 2, 4, { size: '大拱门', have: { lime: 1, black: 1 }, hole: arch(8, 2, 6), feet: [[0, 0], [0, 1], [1, 0], [1, 1], [6, 0], [6, 1], [7, 0], [7, 1]], sub: '另一个颜色的大拱门也行；或者两边搭柱子，上面放长条薄板。' });
// 圆的、尖的
add('cyl', '圆柱子', 'round column', 2, 2, 4, { unit: '根', size: '圆柱', have: { lav: 4, brown: 1 }, sub: '用两块四点方砖叠起来代替。' });
add('cone', '尖屋顶', 'pointy roof', 2, 2, 5, { unit: '个', size: '尖顶', have: { purple: 2, sky: 1 }, studs: [], sub: '用一块四点方砖，上面插一朵花。' });
add('dome', '半圆顶', 'round top', 4, 2, 4, { size: '半圆', have: { gold: 1, lime: 2 }, studs: [], sub: '用一块八点长砖，上面再放一块四点方砖。' });
add('tea', '茶点半圆顶', 'tea party top', 4, 2, 4, { size: '茶点图案', have: { gold: 1 }, studs: [], sub: '别的半圆顶都行。' });
// 门窗
add('door', '高门', 'door', 4, 2, 10, { unit: '个', size: '高门框', have: { red: 3, white: 2, black: 1 }, hole: (i, j, k) => j === 1 && i > 0 && i < 3 && k > 0 && k < 9, sub: '换别的颜色的高门框。' });
add('win', '小窗户', 'window', 4, 2, 6, { unit: '个', size: '矮窗框', have: { red: 3, white: 2, gray: 2, yellow: 1 }, sub: '别的颜色的矮窗框都行，也可以用三块八点长砖叠起来。' });
// 数字、图案砖
for (let n = 0; n <= 9; n++) add('n' + n, '数字' + '零一二三四五六七八九'[n], 'number ' + n, 2, 2, 2, { size: '数字 ' + n, have: 1, digit: n, sub: '用一块普通的四点方砖代替。' });
add('fu', '新年红纸砖', 'New Year brick', 2, 1, 4, { size: '红纸图案', have: 1, pic: 'fu', sub: '别的有图案的高砖也行。' });
add('abacus', '算盘砖', 'abacus brick', 2, 1, 4, { size: '算盘图案', have: 1, pic: 'abacus', sub: '别的有图案的高砖也行。' });
add('gift', '礼物砖', 'gift brick', 2, 1, 4, { size: '礼物图案', have: 1, pic: 'gift', sub: '别的有图案的高砖也行。' });
add('juice', '果汁砖', 'juice brick', 2, 1, 4, { size: '果汁图案', have: 1, pic: 'juice', sub: '别的有图案的高砖也行。' });
add('sign', '红招牌砖', 'shop sign', 4, 2, 2, { size: '福星高照', have: 1, pic: 'sign', sub: '用一块红色的八点长砖。' });
add('flags', '彩旗砖', 'party flags', 4, 2, 2, { size: '彩旗图案', have: 1, pic: 'flags', sub: '用一块白色的八点长砖。' });
// 花草树
add('flower', '小花', 'flower', 1, 1, 1, { unit: '朵', size: '小花', have: { red: 4, coral: 4, orange: 5, yellow: 3, green: 5, mid: 3, lime: 1 }, sub: '别的颜色的花都行。' });
add('palm', '大树叶', 'palm leaves', 2, 2, 1, { unit: '片', size: '大树叶', have: { green: 3 }, sub: '放一片灌木叶子，或者一块绿色的砖。' });
add('bush', '灌木', 'bush', 2, 2, 2, { unit: '丛', size: '灌木', have: { olive: 4 }, studs: [], sub: '放一块绿色的四点方砖。' });
add('fence', '栅栏', 'fence', 6, 1, 4, { unit: '段', size: '栅栏', have: { brown: 6 }, studs: [], feet: [[0, 0], [5, 0]], sub: '用几块四点方砖排成一排。' });
// 车
add('w26', '带轮子的车底', 'wheels', 6, 2, 2, { unit: '个', size: '车底', have: { yellow: 3, lime: 2, sky: 1, red: 1, blue: 1, green: 1 }, sub: '别的颜色的车底都行。' });
add('loco', '小火车头', 'train engine', 6, 2, 7, { unit: '个', size: '火车头', have: { sky: 1 }, studs: [], toy: 1, sub: '用一个带轮子的车底，前面搭高一点。' });
add('loader', '黄色铲车', 'loader', 8, 4, 6, { unit: '辆', size: '铲车', have: { yellow: 1 }, studs: [], toy: 1, sub: '别的车也行。' });
add('digger', '挖掘机', 'digger', 8, 4, 8, { unit: '辆', size: '挖掘机', have: { yellow: 1 }, studs: [], toy: 1, sub: '别的车也行。' });
// 摆件：动物、人、小东西（画成简化的样子）
const toy = (id, zh, en, w, d, h, unit, o = {}) => add(id, zh, en, w, d, h, { unit, size: zh, have: 1, studs: [], toy: 1, sub: '换一个别的小动物或者小人。', ...o });
toy('horse', '黑马', 'black horse', 4, 2, 6, '匹');
toy('cow', '棕色小牛', 'brown cow', 4, 2, 5, '头');
toy('dog', '斑点狗', 'spotty dog', 2, 2, 4, '只', { have: 2 });
toy('panda', '熊猫', 'panda', 2, 2, 4, '只');
toy('chick', '小黄鸟', 'yellow bird', 2, 2, 3, '只');
toy('fox', '小狐狸', 'fox', 2, 2, 4, '只', { have: 2 });
toy('deer', '小鹿', 'deer', 2, 2, 5, '只');
toy('trex', '三角龙', 'triceratops', 4, 2, 5, '只');
toy('man', '大人', 'grown-up', 2, 2, 7, '个', { have: 6, sub: '随便挑一个小人。' });
toy('kid', '小朋友', 'kid', 2, 2, 5, '个', { have: 6, sub: '随便挑一个小人。' });
toy('worker', '工人', 'worker', 2, 2, 7, '个', { have: 3, sub: '随便挑一个小人。' });
toy('buns', '包子', 'steamed buns', 2, 2, 2, '笼', { sub: '别的小吃也行，比如面包。' });
toy('candle', '蜡烛', 'candle', 1, 1, 5, '根', { sub: '用一朵黄色小花代替。' });
toy('stone', '大石头', 'rock', 2, 2, 3, '块', { sub: '放一块灰色的砖。' });
toy('roadsign', '施工牌', 'road work sign', 2, 1, 4, '个', { sub: '没有就不放。' });

export const PARTS = P;

// 转向：r=1 把 +x 转到 +z（从上往下看顺时针四分之一圈）
export function rotCell([i, j], w, d, r) {
  for (let k = 0; k < r; k++) { [i, j] = [d - 1 - j, i]; [w, d] = [d, w]; }
  return [i, j];
}
export const dims = (p, r = 0) => (r % 2 ? [p.d, p.w] : [p.w, p.d]);

// 把模型里的步骤展开成每块的准确位置；没写 y 的自动落到下面最高的那块上
export function layout(model) {
  const placed = [];
  const top = new Map(); // "x,z" -> 高度
  model.steps.forEach((step, si) => {
    for (const [id, color, x, z, o = {}] of step.parts) {
      const p = P[id];
      if (!p) throw new Error(`${model.id}：没有零件 ${id}`);
      const r = o.r || 0;
      const [w, d] = dims(p, r);
      let y = o.y;
      if (y === undefined) {
        y = 0;
        for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) y = Math.max(y, top.get(`${x + i},${z + j}`) || 0);
      }
      const cells = [];
      for (let i = 0; i < p.w; i++) for (let j = 0; j < p.d; j++) {
        const [a, b] = rotCell([i, j], p.w, p.d, r);
        for (let k = 0; k < p.h; k++) if (!p.hole(i, j, k)) cells.push([x + a, y + k, z + b]);
      }
      const at = (c) => { const [a, b] = rotCell(c, p.w, p.d, r); return [x + a, z + b]; };
      placed.push({ id, color, x, y, z, r, w, d, h: p.h, step: si, cells, studs: p.studs.map(at), feet: p.feet.map(at), p });
      for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
        const key = `${x + i},${z + j}`; top.set(key, Math.max(top.get(key) || 0, y + p.h));
      }
    }
  });
  return placed;
}

export function colorName(id, color, en) {
  const p = P[id];
  if (!en && p.zhBy) return '';
  if (typeof p.have === 'number' && !p.tile) return '';
  if (id === 'loco' || id === 'loader' || id === 'digger') return '';
  return COLORS[color] ? COLORS[color][en ? 2 : 1] : '';
}
export function partName(id, color, en) {
  const p = P[id];
  if (en) return `${colorName(id, color, true)} ${p.en}`.trim();
  if (p.zhBy) return p.zhBy[color] || p.zh;
  return colorName(id, color) + (colorName(id, color) ? '的' : '') + p.zh;
}
