// 模型。每一步 = [[零件, 颜色, x, z, {r 转向, y 高度}], ...]，y 不写就自动落到最高的那块上。
// x 往右，z 往自己这边；默认从右前方看。改完跑 node check.mjs，再跑 node tools/shot.mjs 出缩略图。
const LEVELS = [
  ['tiny', '小小孩的', '三四块就好', 'For little ones'],
  ['easy', '简单', '五到九块', 'Easy'],
  ['mid', '多一点', '十块左右，要搭一会儿', 'A bit more'],
  ['scene', '大场景', '搭好了可以演故事', 'Big scenes'],
];
export { LEVELS };
export const MODELS = [];
const m = (id, level, zh, en, play, steps, o = {}) => MODELS.push({ id, level, zh, en, play, steps: steps.map((parts) => ({ parts })), ...o });

/* ---------- 小小孩的 ---------- */
m('tower', 'tiny', '小塔', 'Tower', '数一数有几块，然后轰隆一声推倒，再来一次！', [
  [['b22', 'red', 0, 0]], [['b22', 'yellow', 0, 0]], [['b22', 'lime', 0, 0]], [['b22', 'sky', 0, 0]],
]);
m('duck', 'tiny', '小鸭子', 'Duck', '嘎嘎嘎！带小鸭子到蓝色大板上游泳。', [
  [['b24', 'yellow', 0, 0]], [['b22', 'orange', 3, 0]], [['b22', 'yellow', 2, 0]],
]);
m('car', 'tiny', '小汽车', 'Car', '推着走，嘀嘀！开到沙发下面的车库去。', [
  [['w26', 'red', 0, 0]], [['b24', 'yellow', 1, 0]], [['b22', 'sky', 2, 0]],
]);
m('icecream', 'tiny', '冰淇淋', 'Ice cream', '你要什么味道？换个颜色就换一种味道。', [
  [['cyl', 'brown', 0, 0]], [['b22', 'pink', 0, 0]], [['b22', 'white', 0, 0]], [['flower', 'red', 0, 1]],
]);
m('mushroom', 'tiny', '小蘑菇', 'Mushroom', '下雨了，让小动物躲到蘑菇下面。', [
  [['b22', 'white', 1, 0]], [['b24', 'red', 0, 0]], [['b22', 'red', 1, 0]],
]);
m('flowerpot', 'tiny', '一盆花', 'Flower pot', '闻一闻，香不香？再插几朵别的颜色。', [
  [['b22', 'orange', 0, 0]], [['flower', 'green', 0, 1]], [['flower', 'yellow', 0, 1]], [['flower', 'red', 1, 0]],
]);

/* ---------- 简单 ---------- */
m('giraffe', 'easy', '长颈鹿', 'Giraffe', '长颈鹿够得到最高的树叶。给它搭一棵树吧。', [
  [['b22', 'orange', 0, 0], ['b22', 'orange', 4, 0]],
  [['b24', 'yellow', 0, 0], ['b22', 'yellow', 4, 0]],
  [['b24', 'orange', 2, 0]],
  [['b22', 'yellow', 4, 0]], [['b22', 'orange', 4, 0]], [['b22', 'yellow', 4, 0]],
  [['b24', 'orange', 4, 0]],
]);
m('puppy', 'easy', '小狗', 'Puppy', '汪汪！带小狗出门散步，再给它搭个窝。', [
  [['b22', 'black', 0, 0], ['b22', 'black', 4, 0]],
  [['b24', 'white', 0, 0], ['b22', 'white', 4, 0]],
  [['b24', 'white', 3, 0]],
  [['b24', 'black', 4, -1, { r: 1 }]],
  [['b22', 'white', 4, 0]],
]);
m('snail', 'easy', '小蜗牛', 'Snail', '蜗牛爬得慢慢的。和它比一比，谁更慢？', [
  [['p28', 'lime', 0, 0]], [['b24', 'pink', 0, 0]], [['b22', 'lav', 1, 0]],
  [['b22', 'yellow', 6, 0]], [['flower', 'orange', 6, 0], ['flower', 'orange', 6, 1]],
]);
m('caterpillar', 'easy', '毛毛虫', 'Caterpillar', '毛毛虫吃了一个苹果、两个梨……然后变成蝴蝶！', [
  [['b24', 'green', 0, 0], ['b24', 'lime', 4, 0]],
  [['b22', 'yellow', 3, 0]],
  [['b22', 'lime', 0, 0]],
  [['b22', 'red', 6, 0]], [['b22', 'red', 6, 0]],
  [['flower', 'yellow', 7, 0], ['flower', 'yellow', 7, 1]],
]);
m('robot', 'easy', '机器人', 'Robot', '机器人只听你的话。命令它：向前走，转圈，停！', [
  [['b22', 'gray', 0, 0], ['b22', 'gray', 2, 0]],
  [['b24', 'sky', 0, 0]],
  [['b24', 'red', -2, 0], ['b24', 'red', 2, 0]],
  [['b24', 'sky', 0, 0]],
  [['b22', 'gray', 1, 0]],
  [['flower', 'yellow', 1, 0], ['flower', 'yellow', 2, 0]],
]);
m('plane', 'easy', '飞机', 'Airplane', '飞过高山，飞过大海。谁当机长？', [
  [['b24', 'blue', 0, 0], ['b24', 'blue', 4, 0]],
  [['p48', 'white', 3, -3, { r: 1 }]],
  [['b22', 'blue', 0, 0]],
  [['b22', 'sky', 5, 0]],
  [['b24', 'red', 0, -1, { r: 1 }]],
]);
m('boat', 'easy', '小船', 'Boat', '呜——开船了！地毯就是大海。', [
  [['b24', 'red', 2, 0]],
  [['b24', 'red', 0, 0], ['b24', 'red', 4, 0]],
  [['b24', 'white', 2, 0]],
  [['b22', 'white', 2, 0]],
  [['b22', 'black', 2, 0]],
  [['flower', 'orange', 7, 0]],
]);
m('turtle', 'easy', '乌龟', 'Turtle', '乌龟背着自己的家。敲敲壳：有人在家吗？', [
  [['b22', 'lime', 0, 0], ['b22', 'lime', 4, 0]],
  [['b22', 'lime', 0, 2], ['b22', 'lime', 4, 2]],
  [['p48', 'green', 0, 0]],
  [['b24', 'green', 1, 0], ['b24', 'green', 1, 2]],
  [['b22', 'yellow', 2, 1]],
  [['b22', 'yellow', 6, 1]],
]);
m('stairs', 'easy', '小楼梯', 'Stairs', '让小人一级一级往上走，边走边数数。', [
  [['b24', 'sky', 0, 0], ['b22', 'sky', 4, 0]],
  [['b24', 'yellow', 2, 0]],
  [['b22', 'red', 4, 0]],
  [['kid', 'x', 4, 0]],
  [['flower', 'green', 0, 1]],
]);
m('numbers5', 'easy', '数字塔', 'Number tower', '从下往上念：一、二、三、四、五！倒着念就是火箭发射。', [
  [['n1', 'red', 0, 0]], [['n2', 'orange', 0, 0]], [['n3', 'gold', 0, 0]], [['n4', 'cream', 0, 0]], [['n5', 'lime', 0, 0]], [['chick', 'x', 0, 0]],
]);
m('rocket', 'easy', '火箭', 'Rocket', '五、四、三、二、一，发射！飞到月亮上去。', [
  [['b24', 'orange', 0, 0]],
  [['b24', 'red', 1, -1, { r: 1 }]],
  [['b22', 'white', 1, 0]], [['b22', 'blue', 1, 0]], [['b22', 'white', 1, 0]], [['b22', 'red', 1, 0]],
  [['cone', 'purple', 1, 0]],
]);

/* ---------- 多一点 ---------- */
m('dino', 'mid', '长脖子恐龙', 'Long-neck dinosaur', '恐龙饿了，要吃大树叶。小心它的尾巴！', [
  [['b22', 'green', 3, 0], ['b22', 'green', 7, 0]],
  [['b24', 'green', 3, 0], ['b22', 'green', 7, 0]],
  [['b24', 'lime', 5, 0], ['b24', 'lime', 1, 0]],
  [['b24', 'green', 3, 0]],
  [['b22', 'lime', 7, 0]], [['b22', 'yellow', 7, 0]], [['b22', 'lime', 7, 0]],
  [['b24', 'green', 7, 0]],
  [['flower', 'orange', 4, 0], ['flower', 'orange', 5, 0]],
  [['flower', 'orange', 2, 0]],
]);
m('bridge', 'mid', '拱桥', 'Bridge', '小鹿从桥上走，小黄鸟从桥下钻过去。', [
  [['a28', 'lime', 4, 0]],
  [['b24', 'orange', 0, 0], ['b22', 'orange', 2, 0]],
  [['b24', 'orange', 12, 0], ['b22', 'orange', 12, 0]],
  [['p28', 'green', 2, 0], ['b24', 'white', 10, 0]],
  [['b22', 'white', 2, 0]],
  [['flower', 'red', 0, 1], ['flower', 'red', 15, 1]],
  [['deer', 'x', 6, 0]],
  [['chick', 'x', 7, 3, { y: 0 }]],
]);
m('firetruck', 'mid', '消防车', 'Fire truck', '呜哇呜哇！哪里着火了？快去救小猫。', [
  [['w26', 'red', 0, 0]],
  [['b24', 'red', 0, 0], ['b22', 'red', 4, 0]],
  [['b22', 'sky', 4, 0]],
  [['b22', 'white', 0, 0]],
  [['b22', 'red', 4, 0]],
  [['b24', 'yellow', 0, 0]],
  [['flower', 'mid', 4, 0], ['flower', 'red', 4, 1]],
  [['worker', 'x', 8, 0, { y: 0 }]],
]);
m('castle', 'mid', '城堡大门', 'Castle gate', '要进城堡，先说暗号！暗号由你来定。', [
  [['a28', 'black', 2, 0]],
  [['b22', 'gray', 0, 0], ['b22', 'white', 0, 0]],
  [['b22', 'gray', 10, 0], ['b22', 'white', 10, 0]],
  [['b24', 'gray', 0, 0], ['b24', 'gray', 8, 0]],
  [['b24', 'white', 4, 0]],
  [['b22', 'gray', 0, 0], ['b22', 'gray', 10, 0]],
  [['cone', 'purple', 0, 0], ['cone', 'purple', 10, 0]],
  [['b22', 'red', 5, 0]],
  [['man', 'x', 5, 3, { y: 0, r: 1 }]],
]);
m('elephant', 'mid', '大象', 'Elephant', '大象用长鼻子喷水洗澡，哗啦啦！', [
  [['b24', 'mid', 0, 0, { r: 1 }], ['b24', 'mid', 4, 0, { r: 1 }]],
  [['b22', 'gray', 0, 0], ['b22', 'gray', 0, 2]],
  [['b24', 'gray', 2, 0], ['b24', 'gray', 2, 2]],
  [['b24', 'mid', 0, 1]],
  [['b24', 'mid', 4, 0, { r: 1 }]],
  [['b22', 'pink', 7, 1]],
  [['b22', 'gray', 7, 1]], [['b22', 'gray', 7, 1]],
  [['b24', 'gray', 4, 1]],
  [['b22', 'pink', 4, -1], ['b22', 'pink', 4, 3]],
  [['b24', 'gray', 4, 0, { r: 1 }]],
]);
m('numbertrain', 'mid', '数字火车', 'Number train', '呜呜！从一念到九。拿走一块，猜猜少了几？', [
  [['loco', 'sky', 0, 0, { r: 2 }]],
  [['w26', 'red', 7, 0]],
  [['n1', 'red', 7, 0], ['n2', 'orange', 9, 0]],
  [['n3', 'gold', 11, 0]],
  [['w26', 'yellow', 14, 0]],
  [['n4', 'cream', 14, 0], ['n5', 'lime', 16, 0]],
  [['n6', 'green', 18, 0]],
  [['w26', 'blue', 21, 0]],
  [['n7', 'sky', 21, 0], ['n8', 'mint', 23, 0]],
  [['n9', 'lav', 25, 0]],
], { yaw: 18 });
m('tree', 'mid', '圣诞树', 'Christmas tree', '挂上小花当彩灯，底下再放一块礼物砖。', [
  [['cyl', 'brown', 3, 1]],
  [['p48', 'green', 0, 0]],
  [['b24', 'green', 2, 0], ['b24', 'green', 2, 2]],
  [['b24', 'lime', 3, 0, { r: 1 }]],
  [['b22', 'green', 3, 1]],
  [['cone', 'sky', 3, 1]],
  [['flower', 'red', 0, 3], ['flower', 'yellow', 7, 3]],
  [['flower', 'orange', 2, 3], ['flower', 'coral', 5, 3]],
  [['gift', 'x', 3, 5, { y: 0 }]],
]);
m('lighthouse', 'mid', '灯塔', 'Lighthouse', '天黑了，灯塔亮起来，小船就能找到家。', [
  [['p48', 'blue', 0, 0]],
  [['b24', 'gray', 1, 1]],
  [['b22', 'white', 2, 1]], [['b22', 'red', 2, 1]], [['b22', 'white', 2, 1]], [['b22', 'red', 2, 1]],
  [['b22', 'yellow', 2, 1]],
  [['cone', 'sky', 2, 1]],
  [['bush', 'olive', 6, 0], ['flower', 'coral', 0, 3]],
]);
m('cake', 'mid', '生日蛋糕', 'Birthday cake', '唱生日歌，许个愿，呼——吹蜡烛！', [
  [['b24', 'pink', 0, 0], ['b24', 'pink', 0, 2]],
  [['b24', 'white', 0, 0, { r: 1 }], ['b24', 'white', 2, 0, { r: 1 }]],
  [['b22', 'pink', 1, 1]],
  [['candle', 'x', 1, 1]],
  [['flower', 'red', 0, 0], ['flower', 'red', 3, 0]],
  [['flower', 'red', 0, 3], ['flower', 'red', 3, 3]],
]);

/* ---------- 大场景 ---------- */
m('bunshop', 'scene', '包子铺', 'Bun shop', '老板，来一笼包子！多少钱？一个人卖，一个人买，用算盘算账。', [
  [['p612', 'tan', 0, 0]],
  [['door', 'red', 0, 0], ['win', 'red', 4, 0]],
  [['door', 'red', 8, 0]],
  [['b24', 'white', 4, 0], ['b24', 'white', 4, 0]],
  [['b24', 'red', 2, 0], ['b24', 'red', 6, 0]],
  [['sign', 'x', 4, 0]],
  [['tea', 'gold', 4, 0]],
  [['b24', 'orange', 2, 4], ['b24', 'orange', 6, 4]],
  [['buns', 'x', 3, 4], ['abacus', 'x', 7, 5]],
  [['b22', 'yellow', 0, 4], ['fu', 'x', 0, 5]],
  [['man', 'x', 5, 2, { r: 1 }]],
  [['bush', 'olive', 10, 4]],
  [['flower', 'red', 0, 0], ['flower', 'red', 11, 0]],
  [['kid', 'x', 3, 7, { y: 0, r: 3 }], ['man', 'x', 7, 7, { y: 0, r: 3 }]],
]);
m('stable', 'scene', '小马棚', 'Horse stable', '天黑了，小马要回家睡觉。先喂草，再刷毛，最后说晚安。', [
  [['slab', 'green', 0, 0]],
  [['win', 'gray', 0, 0], ['win', 'yellow', 4, 0]],
  [['win', 'gray', 8, 0]],
  [['b22', 'orange', 0, 4], ['b22', 'orange', 10, 4]],
  [['b22', 'red', 0, 4], ['b22', 'red', 10, 4]],
  [['b22', 'orange', 0, 4], ['b22', 'orange', 10, 4]],
  [['horse', 'x', 3, 3]],
  [['b22', 'cream', 8, 3]],
  [['p612', 'tan', 0, 0]],
  [['b24', 'red', 2, 1], ['b24', 'red', 6, 1]],
  [['dome', 'gold', 4, 1]],
  [['fence', 'brown', 0, 7], ['bush', 'olive', 10, 6]],
  [['cow', 'x', 2, 9, { y: 0 }]],
  [['kid', 'x', 7, 9, { y: 0, r: 1 }]],
]);
m('station', 'scene', '小火车站', 'Train station', '火车进站了！要上车的小朋友请排队，不要推。', [
  [['p612', 'white', 2, 0]],
  [['cyl', 'lav', 3, 1], ['cyl', 'lav', 11, 1]],
  [['cyl', 'lav', 3, 1], ['cyl', 'lav', 11, 1]],
  [['b24', 'yellow', 5, 1], ['b22', 'yellow', 9, 1]],
  [['man', 'x', 6, 4, { r: 1 }], ['kid', 'x', 9, 4, { r: 1 }]],
  [['p612', 'green', 2, 0]],
  [['b24', 'red', 6, 1]],
  [['flags', 'x', 6, 4]],
  [['dome', 'lime', 6, 1]],
  [['loco', 'sky', 14, 9]],
  [['w26', 'yellow', 7, 9], ['w26', 'lime', 0, 9]],
  [['b22', 'red', 7, 9], ['b22', 'red', 11, 9]],
  [['kid', 'x', 9, 9, { r: 1 }]],
  [['b24', 'blue', 1, 9]],
  [['dog', 'x', 2, 9]],
]);
m('house', 'scene', '我们的家', 'Our house', '叮咚！谁来做客了？把小人放进去，看看他们在做什么。', [
  [['slab', 'green', 0, 0]],
  [['door', 'red', 4, 4]],
  [['win', 'white', 0, 4], ['win', 'white', 8, 4]],
  [['win', 'red', 0, 0, { r: 1 }], ['win', 'red', 10, 0, { r: 1 }]],
  [['b24', 'yellow', 0, 4], ['b24', 'yellow', 8, 4]],
  [['b24', 'yellow', 0, 0, { r: 1 }], ['b24', 'yellow', 10, 0, { r: 1 }]],
  [['b24', 'sky', 0, 2, { r: 1 }], ['b24', 'sky', 10, 2, { r: 1 }]],
  [['b22', 'white', 0, 0], ['b22', 'white', 10, 0]],
  [['b22', 'white', 2, 4], ['b22', 'white', 8, 4]],
  [['b24', 'mid', 3, 0]],
  [['man', 'x', 7, 1, { r: 1 }]],
  [['p612', 'tan', 0, 0]],
  [['b24', 'orange', 2, 2], ['b22', 'orange', 9, 1]],
  [['b22', 'red', 9, 1]],
  [['dome', 'lime', 2, 2]],
  [['bush', 'olive', 1, 6], ['flower', 'red', 9, 7]],
  [['flower', 'yellow', 10, 7], ['flower', 'coral', 11, 7]],
  [['kid', 'x', 5, 9, { y: 0, r: 3 }]],
]);
m('worksite', 'scene', '工地', 'Construction site', '挖掘机挖土，铲车运石头，工人叔叔盖高楼。安全帽戴好了吗？', [
  [['p48', 'white', 2, 0], ['p48', 'white', 10, 0]],
  [['a28', 'black', 6, 1]],
  [['b22', 'gray', 4, 1], ['b22', 'gray', 14, 1]],
  [['b22', 'orange', 4, 1], ['b22', 'orange', 14, 1]],
  [['b24', 'gray', 4, 1], ['b24', 'gray', 12, 1]],
  [['b24', 'orange', 8, 1]],
  [['b24', 'yellow', 6, 1], ['b24', 'yellow', 10, 1]],
  [['worker', 'x', 9, 1, { r: 1 }]],
  [['b22', 'red', 6, 1], ['b22', 'red', 12, 1]],
  [['digger', 'yellow', 0, 6]],
  [['loader', 'yellow', 11, 6]],
  [['stone', 'x', 9, 7, { y: 0 }]],
  [['roadsign', 'x', 4, 11, { y: 0 }], ['worker', 'x', 8, 11, { y: 0, r: 1 }]],
]);
m('dinopark', 'scene', '恐龙公园', 'Dinosaur park', '欢迎来到恐龙公园！买票进门，小声点，三角龙在睡觉。', [
  [['p612', 'green', 0, 0]],
  [['a28', 'lime', 2, 7, { y: 0 }]],
  [['b22', 'orange', 0, 7, { y: 0 }], ['b22', 'orange', 10, 7, { y: 0 }]],
  [['b22', 'red', 0, 7], ['b22', 'red', 10, 7]],
  [['b24', 'orange', 0, 7], ['b24', 'orange', 8, 7]],
  [['b24', 'yellow', 4, 7]],
  [['cone', 'purple', 0, 7], ['cone', 'purple', 10, 7]],
  [['cyl', 'brown', 0, 0], ['cyl', 'lav', 10, 0]],
  [['palm', 'green', 0, 0], ['palm', 'green', 10, 0]],
  [['bush', 'olive', 4, 0], ['bush', 'olive', 7, 0]],
  [['trex', 'x', 4, 3]],
  [['stone', 'x', 2, 4]],
  [['kid', 'x', 4, 10, { y: 0, r: 3 }], ['man', 'x', 7, 10, { y: 0, r: 3 }]],
], { yaw: 28, pitch: 42 });
