// 磁力片的模型。每片的写法见 tiles.js 的 layoutTiles。改完跑 node tools/build.mjs。
export const TILE_LEVELS = [
  ['flat', '平铺在桌上', '不会倒，小小孩也能拼'],
  ['stand', '立起来', '先放底，再立墙，最后盖顶'],
  ['bigt', '大一点', '一家人一起搭'],
];
export const TILE_MODELS = [];
const m = (id, level, theme, zh, en, play, steps, o = {}) => TILE_MODELS.push({ id, level, theme, zh, en, play, tiles: 1, steps: steps.map((parts) => ({ parts })), ...(level === 'flat' ? { yaw: 0, pitch: 66 } : {}), ...o });
const TR = 35.2644, IR = 14.9632; // 四片小三角形 / 长三角形围成尖顶，每片要往里斜多少度

/* ---------- 平铺 ---------- */
m('m-carrot', 'flat', 'food', '胡萝卜', 'Carrot', '小兔子最爱吃胡萝卜。咔嚓咔嚓，你也咬一口？', [
  [['sq', 'orange', 'a', [0, 0]]], [['sq', 'orange', 'b', 'a.0']], [['iso', 'orange', 'c', 'b.2']],
  [['tri', 'green', 'd', 'a.2']], [['tri', 'green', 'e', 'd.1'], ['tri', 'green', 'f', 'd.2']],
]);
m('m-rocket', 'flat', 'car', '小火箭', 'Little rocket', '五、四、三、二、一，发射！火箭要飞去哪里？', [
  [['sq', 'red', 'a', [0, 0]]], [['sq', 'yellow', 'b', 'a.2']], [['pane', 'blue', 'c', 'b.2']], [['iso', 'red', 'd', 'c.2']],
  [['rt', 'blue', 'e', 'a.1', 0, { my: 2 }], ['rt', 'blue', 'f', 'a.3']], [['tri', 'orange', 'g', 'a.0']],
]);
m('m-icecream', 'flat', 'food', '冰淇淋', 'Ice cream', '你要什么味道？换几片颜色，就换一种味道。', [
  [['iso', 'orange', 'z', [0, 0, 180]]], [['tri', 'red', 'a', 'z.0']],
  [['tri', 'purple', 'b', 'a.1'], ['tri', 'purple', 'f', 'a.2']], [['tri', 'yellow', 'c', 'b.2'], ['tri', 'yellow', 'e', 'f.1']],
  [['tri', 'red', 'd', 'c.2']], [['tri', 'green', 'g', 'd.1']],
]);
m('m-fish', 'flat', 'animal', '小鱼', 'Fish', '小鱼吐泡泡，咕噜咕噜。它想游到哪里去？', [
  [['sq', 'orange', 'a', [0, 0]]], [['sq', 'yellow', 'b', 'a.1']], [['tri', 'red', 'h', 'a.3']],
  [['tri', 'red', 't', 'b.2']], [['tri', 'orange', 'u', 't.1'], ['tri', 'orange', 'w', 't.2']],
  [['tri', 'sky', 'x', 'a.2'], ['tri', 'sky', 'y', 'a.0']],
]);
m('m-butterfly', 'flat', 'animal', '蝴蝶', 'Butterfly', '两边翅膀一样吗？拿手电筒照一照，地上会有彩色的影子。', [
  [['sq', 'blue', 'a', [0, 0]], ['sq', 'blue', 'b', 'a.0']], [['tri', 'yellow', 'h', 'a.2']],
  [['tri', 'orange', 'r1', 'a.1'], ['tri', 'orange', 'l1', 'a.3']], [['tri', 'purple', 'r2', 'r1.2'], ['tri', 'purple', 'l2', 'l1.1']],
  [['tri', 'yellow', 'r3', 'r1.1'], ['tri', 'yellow', 'l3', 'l1.2']], [['tri', 'red', 'r4', 'b.3'], ['tri', 'red', 'l4', 'b.1']],
  [['tri', 'orange', 'r5', 'r4.1'], ['tri', 'orange', 'l5', 'l4.2']],
]);
m('m-tree', 'flat', 'other', '圣诞树', 'Christmas tree', '树上挂着彩灯，树下有两个礼物。猜猜里面是什么？', [
  [['sq', 'orange', 'k', [0, 0]]], [['tri', 'green', 'a', 'k.2']], [['tri', 'yellow', 'b', 'a.1'], ['tri', 'yellow', 'c', 'a.2']],
  [['tri', 'green', 'd', 'b.1'], ['tri', 'green', 'e', 'c.2']], [['tri', 'green', 'g', 'b.2'], ['tri', 'green', 'h', 'c.1']],
  [['tri', 'red', 'i', 'g.2']], [['tri', 'green', 'j', 'i.1']], [['sq', 'red', 'p', 'k.1'], ['sq', 'purple', 'q', 'k.3']],
]);
m('m-flower', 'flat', 'other', '大红花', 'Big flower', '闻一闻，香不香？数数有几片花瓣。', [
  [['tri', 'yellow', 'a', [0, 0]]], [['tri', 'orange', 'b', 'a.1'], ['tri', 'orange', 'f', 'a.2']], [['tri', 'yellow', 'c', 'b.2'], ['tri', 'yellow', 'e', 'f.1']], [['tri', 'orange', 'd', 'c.2']],
  [['sq', 'red', 'pd', 'd.1']], [['sq', 'red', 'pc', 'c.1'], ['sq', 'red', 'pe', 'e.2']], [['sq', 'red', 'pb', 'b.1'], ['sq', 'red', 'pf', 'f.2']],
  [['sq', 'green', 's', 'a.0'], ['sq', 'green', 't', 's.2']], [['tri', 'green', 'x', 't.1'], ['tri', 'green', 'y', 't.3']],
]);

/* ---------- 立起来 ---------- */
m('m-pyramid', 'stand', 'house', '金字塔', 'Pyramid', '里面藏一个小东西，让别人猜猜是什么。', [
  [['sq', 'yellow', 'f', [0, 0]]], [['tri', 'orange', 'a', 'f.0', 90 + TR], ['tri', 'red', 'b', 'f.1', 90 + TR]], [['tri', 'orange', 'c', 'f.2', 90 + TR], ['tri', 'red', 'd', 'f.3', 90 + TR]],
]);
m('m-box', 'stand', 'other', '小盒子', 'Box', '一个盒子有几面？打开盖子，放一个宝贝进去。', [
  [['sq', 'blue', 'f', [0, 0]]], [['sq', 'red', 'a', 'f.2', 90], ['sq', 'yellow', 'b', 'f.3', 90]], [['sq', 'green', 'c', 'f.1', 90], ['sq', 'orange', 'd', 'f.0', 90]], [['sq', 'purple', 'e', 'a.2', 90]],
]);
m('m-tent', 'stand', 'house', '小帐篷', 'Tent', '去露营啦！让小人钻进帐篷里睡觉，晚上听虫子叫。', [
  [['sq', 'green', 'f', [0, 0]], ['sq', 'green', 'g', 'f.2']], [['sq', 'orange', 'a', 'g.3', 120], ['sq', 'yellow', 'b', 'g.1', 120]],
  [['sq', 'yellow', 'c', 'f.3', 120], ['sq', 'orange', 'd', 'f.1', 120]], [['tri', 'red', 'e', 'g.2', 90], ['tri', 'red', 'h', 'f.0', 90]],
]);
m('m-house', 'stand', 'house', '小房子', 'Little house', '叮咚，有人在家吗？里面放一盏小灯，晚上会发光。', [
  [['sq', 'green', 'f', [0, 0]]], [['sq', 'yellow', 'b', 'f.2', 90], ['pane', 'sky', 'l', 'f.3', 90]], [['pane', 'sky', 'r', 'f.1', 90], ['gate', 'yellow', 'a', 'f.0', 90]],
  [['tri', 'red', 'w', 'b.2', TR], ['tri', 'orange', 'x', 'l.2', TR]], [['tri', 'orange', 'y', 'r.2', TR], ['tri', 'red', 'z', 'a.2', TR]],
]);
m('m-gift', 'stand', 'other', '礼物盒', 'Gift box', '送给谁呢？放一个小东西进去，再插上蝴蝶结，说一声「送给你」！', [
  [['sq', 'red', 'f', [0, 0]], ['sq', 'red', 'g', 'f.2']], [['sq', 'sky', 'b', 'g.2', 90], ['sq', 'sky', 'l2', 'g.3', 90]], [['sq', 'sky', 'r2', 'g.1', 90]], [['sq', 'sky', 'l1', 'f.3', 90], ['sq', 'sky', 'r1', 'f.1', 90]],
  [['sq', 'red', 'a', 'f.0', 90]], [['sq', 'yellow', 'd', 'b.2', 90], ['sq', 'yellow', 'e', 'a.2', 90]], [['tri', 'purple', 'k', 'e.2', -90]],
]);
m('m-tower', 'stand', 'house', '瞭望塔', 'Watchtower', '站得高，看得远。你在塔顶看见了什么？', [
  [['sq', 'green', 'f', [0, 0]]],
  [['sq', 'red', 'b', 'f.2', 90], ['sq', 'red', 'l', 'f.3', 90]], [['sq', 'red', 'r', 'f.1', 90], ['gate', 'orange', 'a', 'f.0', 90]],
  [['sq', 'yellow', 'b2', 'b.2'], ['sq', 'yellow', 'l2', 'l.2']], [['pane', 'yellow', 'r2', 'r.2'], ['pane', 'yellow', 'a2', 'a.2']],
  [['sq', 'sky', 'b3', 'b2.2'], ['sq', 'sky', 'l3', 'l2.2']], [['sq', 'sky', 'r3', 'r2.2'], ['sq', 'sky', 'a3', 'a2.2']],
  [['sq', 'purple', 'e', 'b3.2', 90]], [['fen', 'yellow', 'w', 'b3.2'], ['fen', 'yellow', 'x', 'l3.2']], [['fen', 'yellow', 'y', 'r3.2'], ['fen', 'yellow', 'z', 'a3.2']],
]);

/* ---------- 大一点 ---------- */
m('m-car', 'bigt', 'car', '小汽车', 'Car', '嘀嘀！真的能推着走。让小人坐进去，开到哪里去？', [
  [['cart', 'red', 'c', [0, 0]]], [['sq', 'yellow', 'd', 'c.3', 90], ['pane', 'sky', 'b', 'c.2', 90]], [['pane', 'sky', 'a', 'c.0+1', 90], ['pane', 'sky', 'e', 'b.1', 90]], [['sq', 'yellow', 'r', 'b.2', 90]],
  [['half', 'orange', 'g', 'c.2+1', 90], ['half', 'orange', 'h', 'c.1', 90]], [['half', 'orange', 'i', 'c.0', 90]], [['sq', 'orange', 'j', 'i.2', 90]],
]);
m('m-truck', 'bigt', 'car', '大货车', 'Big truck', '装货啦！积木、小动物，都可以运走。', [
  [['cart', 'blue', 'c', [2.6, 0]]], [['sq', 'red', 'd', 'c.1', 90], ['pane', 'sky', 'b', 'c.2+1', 90]], [['pane', 'sky', 'a', 'c.0', 90], ['sq', 'red', 'e', 'b.3', 90]], [['sq', 'red', 'r', 'b.2', 90]],
  [['fen', 'yellow', 'g', 'c.2', 90], ['fen', 'yellow', 'h', 'c.3', 90]], [['fen', 'yellow', 'i', 'c.0+1', 90]],
  [['cart', 'orange', 't', [0, 0]]], [['sq', 'green', 'l', 't.3', 90], ['sq', 'green', 'b1', 't.2', 90]], [['sq', 'yellow', 'b2', 't.2+1', 90], ['sq', 'green', 'q', 't.1', 90]],
  [['sq', 'yellow', 'a1', 't.0', 90], ['sq', 'green', 'a2', 't.0+1', 90]], [['sq', 'purple', 'r1', 'b1.2', 90], ['sq', 'purple', 'r2', 'b2.2', 90]],
], { one: 2, yaw: 24 });
m('m-rocket3', 'bigt', 'car', '立体火箭', 'Big rocket', '戴好头盔，系好安全带。五、四、三、二、一，发射！', [
  [['sq', 'orange', 'f', [0, 0]]],
  [['sq', 'red', 'b', 'f.2', 90], ['sq', 'red', 'l', 'f.3', 90]], [['sq', 'red', 'r', 'f.1', 90], ['sq', 'red', 'a', 'f.0', 90]],
  [['rt', 'blue', 'x1', 'b.3'], ['rt', 'blue', 'x2', 'l.3']], [['rt', 'blue', 'x3', 'r.3'], ['rt', 'blue', 'x4', 'a.3']],
  [['sq', 'yellow', 'b2', 'b.2'], ['sq', 'yellow', 'l2', 'l.2']], [['pane', 'sky', 'r2', 'r.2'], ['pane', 'sky', 'a2', 'a.2']],
  [['sq', 'yellow', 'b3', 'b2.2'], ['sq', 'yellow', 'l3', 'l2.2']], [['sq', 'orange', 'r3', 'r2.2'], ['sq', 'orange', 'a3', 'a2.2']],
  [['iso', 'red', 'w', 'b3.2', IR], ['iso', 'red', 'x', 'l3.2', IR]], [['iso', 'red', 'y', 'r3.2', IR], ['iso', 'red', 'z', 'a3.2', IR]],
]);
m('m-castle', 'bigt', 'house', '城堡', 'Castle', '要进城堡，先说暗号！暗号由你来定。', [
  [['sq', 'green', 'f', [0, 0]], ['sq', 'green', 'g', [3, 0]]],
  [['sq', 'purple', 'b', 'f.2', 90], ['sq', 'purple', 'l', 'f.3', 90], ['sq', 'purple', 'r', 'f.1', 90], ['sq', 'purple', 'a', 'f.0', 90]],
  [['sq', 'purple', 'k', 'g.2', 90], ['sq', 'purple', 'n', 'g.3', 90], ['sq', 'sky', 'p', 'g.1', 90], ['sq', 'sky', 'm', 'g.0', 90]],
  [['sq', 'red', 'u', 'b.1', 0, { my: 3 }], ['sq', 'red', 'v', 'u.1', 0, { my: 3 }]],
  [['gate', 'orange', 'd', 'a.3', 0, { my: 1 }], ['gate', 'orange', 'e', 'd.3', 0, { my: 1 }]],
  [['sq', 'yellow', 'b2', 'b.2'], ['sq', 'yellow', 'l2', 'l.2'], ['pane', 'sky', 'r2', 'r.2'], ['pane', 'sky', 'a2', 'a.2']],
  [['sq', 'yellow', 'k2', 'k.2'], ['sq', 'yellow', 'n2', 'n.2'], ['pane', 'sky', 'p2', 'p.2'], ['pane', 'sky', 'm2', 'm.2']],
  [['fen', 'yellow', 'h1', 'u.2'], ['fen', 'yellow', 'h2', 'v.2']], [['fen', 'yellow', 'h3', 'd.2'], ['fen', 'yellow', 'h4', 'e.2']],
  [['tri', 'red', 's1', 'b2.2', TR], ['tri', 'red', 's2', 'l2.2', TR], ['tri', 'orange', 's3', 'r2.2', TR], ['tri', 'orange', 's4', 'a2.2', TR]],
  [['tri', 'red', 's5', 'k2.2', TR], ['tri', 'red', 's6', 'n2.2', TR], ['tri', 'orange', 's7', 'p2.2', TR], ['tri', 'orange', 's8', 'm2.2', TR]],
], { yaw: 24 });
