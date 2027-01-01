// 模型。每一步 = [[零件, 颜色, x, z, {r 转向, y 高度}], ...]，y 不写就自动落到最高的那块上。
// x 往右，z 往自己这边；默认从右前方看。改完跑 node check.mjs，再跑 node tools/shot.mjs 出缩略图。
const LEVELS = [
  ['tiny', '小小孩的', '三四块就好', 'For little ones'],
  ['easy', '简单', '五到九块', 'Easy'],
  ['mid', '多一点', '十块左右，要搭一会儿', 'A bit more'],
  ['scene', '大场景', '搭好了可以演故事', 'Big scenes'],
  ['big', '大工程', '三十块以上，一家人一起搭', 'Big projects'],
];
// 主题：[id, 中文, Duplo 用哪张图, 磁力片用哪张图]；一个模型可以有两个主题，用空格隔开
export const THEMES = [['all', '全部', 'tower', 'm-box'], ['animal', '动物', 'puppy', 'm-fish'], ['car', '车船飞机', 'car', 'm-car'], ['food', '好吃的', 'strawberry', 'm-icecream'], ['house', '房子和场景', 'house', 'm-castle'], ['other', '其他', 'robot', 'm-flower']];
export { LEVELS };
export const MODELS = [];
const m = (id, level, theme, zh, en, play, steps, o = {}) => MODELS.push({ id, level, theme, zh, en, play, steps: steps.map((parts) => ({ parts })), ...o });

/* ---------- 小小孩的 ---------- */
m('tower', 'tiny', 'other', '小塔', 'Tower', '数一数有几块，然后轰隆一声推倒，再来一次！', [
  [['b22', 'red', 0, 0]], [['b22', 'yellow', 0, 0]], [['b22', 'lime', 0, 0]], [['b22', 'sky', 0, 0]],
]);
m('duck', 'tiny', 'animal', '小鸭子', 'Duck', '嘎嘎嘎！带小鸭子到蓝色大板上游泳。', [
  [['b24', 'yellow', 0, 0]], [['b22', 'orange', 3, 0]], [['b22', 'yellow', 2, 0]],
]);
m('car', 'tiny', 'car', '小汽车', 'Car', '推着走，嘀嘀！开到沙发下面的车库去。', [
  [['w26', 'red', 0, 0]], [['b24', 'yellow', 1, 0]], [['b22', 'sky', 2, 0]],
]);
m('icecream', 'tiny', 'food', '冰淇淋', 'Ice cream', '你要什么味道？换个颜色就换一种味道。', [
  [['cyl', 'brown', 0, 0]], [['b22', 'pink', 0, 0]], [['b22', 'white', 0, 0]], [['flower', 'red', 0, 1]],
]);
m('mushroom', 'tiny', 'other', '小蘑菇', 'Mushroom', '下雨了，让小动物躲到蘑菇下面。', [
  [['b22', 'white', 1, 0]], [['b24', 'red', 0, 0]], [['b22', 'red', 1, 0]],
]);
m('flowerpot', 'tiny', 'other', '一盆花', 'Flower pot', '闻一闻，香不香？再插几朵别的颜色。', [
  [['b22', 'orange', 0, 0]], [['flower', 'green', 0, 1]], [['flower', 'yellow', 0, 1]], [['flower', 'red', 1, 0]],
]);

/* ---------- 简单 ---------- */
m('giraffe', 'easy', 'animal', '长颈鹿', 'Giraffe', '长颈鹿够得到最高的树叶。给它搭一棵树吧。', [
  [['b22', 'orange', 0, 0], ['b22', 'orange', 4, 0]],
  [['b24', 'yellow', 0, 0], ['b22', 'yellow', 4, 0]],
  [['b24', 'orange', 2, 0]],
  [['b22', 'yellow', 4, 0]], [['b22', 'orange', 4, 0]], [['b22', 'yellow', 4, 0]],
  [['b24', 'orange', 4, 0]],
]);
m('puppy', 'easy', 'animal', '小狗', 'Puppy', '汪汪！带小狗出门散步，再给它搭个窝。', [
  [['b22', 'black', 0, 0], ['b22', 'black', 4, 0]],
  [['b24', 'white', 0, 0], ['b22', 'white', 4, 0]],
  [['b24', 'white', 3, 0]],
  [['b24', 'black', 4, -1, { r: 1 }]],
  [['b22', 'white', 4, 0]],
]);
m('snail', 'easy', 'animal', '小蜗牛', 'Snail', '蜗牛爬得慢慢的。和它比一比，谁更慢？', [
  [['p28', 'lime', 0, 0]], [['b24', 'pink', 0, 0]], [['b22', 'lav', 1, 0]],
  [['b22', 'yellow', 6, 0]], [['flower', 'orange', 6, 0], ['flower', 'orange', 6, 1]],
]);
m('caterpillar', 'easy', 'animal', '毛毛虫', 'Caterpillar', '毛毛虫吃了一个苹果、两个梨……然后变成蝴蝶！', [
  [['b24', 'green', 0, 0], ['b24', 'lime', 4, 0]],
  [['b22', 'yellow', 3, 0]],
  [['b22', 'lime', 0, 0]],
  [['b22', 'red', 6, 0]], [['b22', 'red', 6, 0]],
  [['flower', 'yellow', 7, 0], ['flower', 'yellow', 7, 1]],
]);
m('robot', 'easy', 'other', '机器人', 'Robot', '机器人只听你的话。命令它：向前走，转圈，停！', [
  [['b22', 'gray', 0, 0], ['b22', 'gray', 2, 0]],
  [['b24', 'sky', 0, 0]],
  [['b24', 'red', -2, 0], ['b24', 'red', 2, 0]],
  [['b24', 'sky', 0, 0]],
  [['b22', 'gray', 1, 0]],
  [['flower', 'yellow', 1, 0], ['flower', 'yellow', 2, 0]],
]);
m('plane', 'easy', 'car', '飞机', 'Airplane', '飞过高山，飞过大海。谁当机长？', [
  [['b24', 'blue', 0, 0], ['b24', 'blue', 4, 0]],
  [['p48', 'white', 3, -3, { r: 1 }]],
  [['b22', 'blue', 0, 0]],
  [['b22', 'sky', 5, 0]],
  [['b24', 'red', 0, -1, { r: 1 }]],
]);
m('boat', 'easy', 'car', '小船', 'Boat', '呜——开船了！地毯就是大海。', [
  [['b24', 'red', 2, 0]],
  [['b24', 'red', 0, 0], ['b24', 'red', 4, 0]],
  [['b24', 'white', 2, 0]],
  [['b22', 'white', 2, 0]],
  [['b22', 'black', 2, 0]],
  [['flower', 'orange', 7, 0]],
]);
m('turtle', 'easy', 'animal', '乌龟', 'Turtle', '乌龟背着自己的家。敲敲壳：有人在家吗？', [
  [['b22', 'lime', 0, 0], ['b22', 'lime', 4, 0]],
  [['b22', 'lime', 0, 2], ['b22', 'lime', 4, 2]],
  [['p48', 'green', 0, 0]],
  [['b24', 'green', 1, 0], ['b24', 'green', 1, 2]],
  [['b22', 'yellow', 2, 1]],
  [['b22', 'yellow', 6, 1]],
]);
m('stairs', 'easy', 'house', '小楼梯', 'Stairs', '让小人一级一级往上走，边走边数数。', [
  [['b24', 'sky', 0, 0], ['b22', 'sky', 4, 0]],
  [['b24', 'yellow', 2, 0]],
  [['b22', 'red', 4, 0]],
  [['kid', 'x', 4, 0]],
  [['flower', 'green', 0, 1]],
]);
m('numbers5', 'easy', 'other', '数字塔', 'Number tower', '从下往上念：一、二、三、四、五！倒着念就是火箭发射。', [
  [['n1', 'red', 0, 0]], [['n2', 'orange', 0, 0]], [['n3', 'gold', 0, 0]], [['n4', 'cream', 0, 0]], [['n5', 'lime', 0, 0]], [['chick', 'x', 0, 0]],
]);
m('rocket', 'easy', 'car', '火箭', 'Rocket', '五、四、三、二、一，发射！飞到月亮上去。', [
  [['b24', 'orange', 0, 0]],
  [['b24', 'red', 1, -1, { r: 1 }]],
  [['b22', 'white', 1, 0]], [['b22', 'blue', 1, 0]], [['b22', 'white', 1, 0]], [['b22', 'red', 1, 0]],
  [['cone', 'purple', 1, 0]],
]);

m('carrot', 'easy', 'food', '胡萝卜', 'Carrot', '小兔子最爱吃胡萝卜。嘿哟嘿哟，拔萝卜！', [
  [['b22', 'orange', 1, 0]], [['b22', 'orange', 1, 0]], [['b24', 'orange', 0, 0]], [['b24', 'orange', 0, 0]], [['b24', 'orange', 0, 0]],
  [['b22', 'green', 1, 0]], [['palm', 'green', 1, 0]], [['flower', 'green', 1, 0], ['flower', 'green', 2, 1]],
]);
m('watermelon', 'easy', 'food', '西瓜', 'Watermelon', '切一片大西瓜，啊呜一口！黑黑的是西瓜子，记得吐出来。', [
  [['b24', 'green', 0, 0], ['b24', 'green', 4, 0]], [['p28', 'lime', 0, 0]],
  [['b22', 'red', 1, 0], ['b22', 'red', 5, 0]], [['b22', 'black', 3, 0]], [['b24', 'red', 2, 0]], [['b22', 'red', 3, 0]],
]);
m('strawberry', 'easy', 'food', '草莓', 'Strawberry', '红红的草莓熟了。摘一个放进小篮子里。', [
  [['b22', 'red', 2, 0]], [['b24', 'red', 1, 0]], [['b24', 'red', 0, 0], ['b22', 'red', 4, 0]], [['b22', 'red', 0, 0], ['b24', 'red', 2, 0]],
  [['palm', 'green', 1, 0], ['palm', 'green', 3, 0]], [['b22', 'green', 2, 0]],
]);
m('apple', 'easy', 'food', '苹果', 'Apple', '苹果从树上掉下来，咚！洗一洗，分给谁吃？', [
  [['b24', 'red', 1, 0]], [['b24', 'red', 0, 0], ['b22', 'red', 4, 0]], [['b22', 'red', 0, 0], ['b24', 'red', 2, 0]], [['b24', 'red', 1, 0]],
  [['b22', 'brown', 2, 0]], [['palm', 'green', 3, 0]],
]);
m('banana', 'easy', 'food', '香蕉', 'Banana', '剥开皮，啊呜！小猴子也想吃，分它一半吧。', [
  [['b24', 'yellow', 3, 0]], [['b24', 'yellow', 1, 0], ['b24', 'yellow', 5, 0]], [['b22', 'yellow', 0, 0], ['b22', 'yellow', 8, 0]], [['b22', 'brown', 0, 0]], [['b22', 'lime', 9, 0]],
]);
m('corn', 'easy', 'food', '玉米', 'Corn', '剥开绿叶子，里面是黄黄的玉米。煮一锅，大家一起吃。', [
  [['b24', 'green', 1, 0]], [['b22', 'yellow', 2, 0]], [['b22', 'lime', 0, 0], ['b22', 'lime', 4, 0]], [['b22', 'lime', 0, 0], ['b22', 'lime', 4, 0]],
  [['b22', 'yellow', 2, 0]], [['b22', 'yellow', 2, 0]], [['b22', 'yellow', 2, 0]], [['b22', 'cream', 2, 0]],
]);
m('eggplant', 'easy', 'food', '茄子', 'Eggplant', '拍照的时候说什么？茄——子！', [
  [['b24', 'purple', 0, 0]], [['b24', 'purple', 0, 0]], [['b24', 'purple', 0, 0]], [['b22', 'purple', 1, 0]], [['b22', 'purple', 1, 0]], [['palm', 'green', 1, 0]], [['b22', 'green', 1, 0]],
]);
m('helicopter', 'easy', 'car', '直升机', 'Helicopter', '哒哒哒哒！直升机可以停在半空中。它看见了什么？', [
  [['b24', 'black', 3, 0]], [['b24', 'red', 1, 0], ['b22', 'sky', 5, 0]], [['b24', 'red', 3, 0]], [['b24', 'yellow', -1, 0]], [['b22', 'yellow', -1, 0]], [['b22', 'gray', 4, 0]],
  [['p28', 'lime', 1, 0]], [['p28', 'green', 4, -3, { r: 1 }]],
]);
m('submarine', 'easy', 'car', '潜水艇', 'Submarine', '咕噜咕噜，往下沉！从小窗户看出去，有没有大鲸鱼？', [
  [['b24', 'blue', 2, 0], ['b24', 'blue', 6, 0]], [['b22', 'yellow', 1, 0]], [['b24', 'yellow', 3, 0], ['b24', 'yellow', 7, 0]],
  [['b24', 'red', 1, -1, { r: 1 }]], [['b24', 'yellow', 4, 0]], [['b22', 'sky', 5, 0]], [['b22', 'red', 5, 0]], [['flower', 'orange', 6, 0]],
]);
m('seesaw', 'easy', 'other', '跷跷板', 'Seesaw', '一边一个小朋友，你上来，我下去。换两个重一点的坐上去会怎么样？', [
  [['b24', 'green', 2, 0]], [['b22', 'red', 3, 0]], [['p28', 'lime', 0, 0]], [['kid', 'x', 0, 0]], [['kid', 'x', 6, 0, { r: 2 }]],
]);

/* ---------- 多一点 ---------- */
m('dino', 'mid', 'animal', '长脖子恐龙', 'Long-neck dinosaur', '恐龙饿了，要吃大树叶。小心它的尾巴！', [
  [['b22', 'green', 3, 0], ['b22', 'green', 7, 0]],
  [['b24', 'green', 3, 0], ['b22', 'green', 7, 0]],
  [['b24', 'lime', 5, 0], ['b24', 'lime', 1, 0]],
  [['b24', 'green', 3, 0]],
  [['b22', 'lime', 7, 0]], [['b22', 'yellow', 7, 0]], [['b22', 'lime', 7, 0]],
  [['b24', 'green', 7, 0]],
  [['flower', 'orange', 4, 0], ['flower', 'orange', 5, 0]],
  [['flower', 'orange', 2, 0]],
]);
m('bridge', 'mid', 'house', '拱桥', 'Bridge', '小鹿从桥上走，小黄鸟从桥下钻过去。', [
  [['a28', 'lime', 4, 0]],
  [['b24', 'orange', 0, 0], ['b22', 'orange', 2, 0]],
  [['b24', 'orange', 12, 0], ['b22', 'orange', 12, 0]],
  [['p28', 'green', 2, 0], ['b24', 'white', 10, 0]],
  [['b22', 'white', 2, 0]],
  [['flower', 'red', 0, 1], ['flower', 'red', 15, 1]],
  [['deer', 'x', 6, 0]],
  [['chick', 'x', 7, 3, { y: 0 }]],
]);
m('firetruck', 'mid', 'car', '消防车', 'Fire truck', '呜哇呜哇！哪里着火了？快去救小猫。', [
  [['w26', 'red', 0, 0]],
  [['b24', 'red', 0, 0], ['b22', 'red', 4, 0]],
  [['b22', 'sky', 4, 0]],
  [['b22', 'white', 0, 0]],
  [['b22', 'red', 4, 0]],
  [['b24', 'yellow', 0, 0]],
  [['flower', 'mid', 4, 0], ['flower', 'red', 4, 1]],
  [['worker', 'x', 8, 0, { y: 0 }]],
]);
m('castle', 'mid', 'house', '城堡大门', 'Castle gate', '要进城堡，先说暗号！暗号由你来定。', [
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
m('elephant', 'mid', 'animal', '大象', 'Elephant', '大象用长鼻子喷水洗澡，哗啦啦！', [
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
m('numbertrain', 'mid', 'car', '数字火车', 'Number train', '呜呜！从一念到九。拿走一块，猜猜少了几？', [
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
m('tree', 'mid', 'other', '圣诞树', 'Christmas tree', '挂上小花当彩灯，底下再放一块礼物砖。', [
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
m('lighthouse', 'mid', 'house', '灯塔', 'Lighthouse', '天黑了，灯塔亮起来，小船就能找到家。', [
  [['p48', 'blue', 0, 0]],
  [['b24', 'gray', 1, 1]],
  [['b22', 'white', 2, 1]], [['b22', 'red', 2, 1]], [['b22', 'white', 2, 1]], [['b22', 'red', 2, 1]],
  [['b22', 'yellow', 2, 1]],
  [['cone', 'sky', 2, 1]],
  [['bush', 'olive', 6, 0], ['flower', 'coral', 0, 3]],
]);
m('cake', 'mid', 'food', '生日蛋糕', 'Birthday cake', '唱生日歌，许个愿，呼——吹蜡烛！', [
  [['b24', 'pink', 0, 0], ['b24', 'pink', 0, 2]],
  [['b24', 'white', 0, 0, { r: 1 }], ['b24', 'white', 2, 0, { r: 1 }]],
  [['b22', 'pink', 1, 1]],
  [['candle', 'x', 1, 1]],
  [['flower', 'red', 0, 0], ['flower', 'red', 3, 0]],
  [['flower', 'red', 0, 3], ['flower', 'red', 3, 3]],
]);

m('pineapple', 'mid', 'food', '菠萝', 'Pineapple', '外面扎扎的，里面甜甜的。摸一摸，闻一闻。', [
  [['b24', 'gold', 0, 0], ['b24', 'gold', 0, 2]], [['b24', 'yellow', 0, 0, { r: 1 }], ['b24', 'yellow', 2, 0, { r: 1 }]],
  [['b24', 'gold', 0, 0], ['b24', 'gold', 0, 2]], [['b24', 'yellow', 0, 0, { r: 1 }], ['b24', 'yellow', 2, 0, { r: 1 }]],
  [['b22', 'green', 1, 1]], [['palm', 'green', 1, 1]], [['b22', 'lime', 1, 1]], [['palm', 'green', 1, 1]], [['flower', 'green', 1, 1], ['flower', 'green', 2, 2]],
]);
m('crab', 'mid', 'animal', '螃蟹', 'Crab', '螃蟹横着走路，举起两个大钳子。你也学一学？', [
  [['b22', 'orange', 2, 0], ['b22', 'orange', 8, 0]], [['b24', 'red', 2, 0], ['b24', 'red', 6, 0]], [['b24', 'red', 3, 0], ['b22', 'red', 7, 0]],
  [['b22', 'white', 3, 0], ['b22', 'white', 7, 0]], [['b22', 'black', 3, 0], ['b22', 'black', 7, 0]],
  [['b22', 'red', 1, 0], ['b22', 'red', 9, 0]], [['b24', 'orange', -1, 0], ['b24', 'orange', 9, 0]], [['b22', 'orange', -1, 0], ['b22', 'orange', 11, 0]],
], { yaw: 20 });
m('whale', 'mid', 'animal', '鲸鱼', 'Whale', '鲸鱼浮上来喷水，哗——！快躲开，别淋湿了。', [
  [['b24', 'white', 2, 0], ['b24', 'white', 6, 0]], [['b24', 'blue', 0, 0], ['b24', 'blue', 4, 0]], [['b22', 'black', 8, 0]], [['b24', 'blue', 3, 0], ['b24', 'blue', 7, 0]],
  [['b22', 'mid', 0, 0]], [['b24', 'mid', 0, -1, { r: 1 }]], [['b22', 'sky', 7, 0]], [['flower', 'mid', 7, 0], ['flower', 'mid', 8, 1]],
]);
m('crocodile', 'mid', 'animal', '鳄鱼', 'Crocodile', '鳄鱼张开大嘴巴。帮它刷刷牙，它就不咬人了。', [
  [['b22', 'green', 2, 0], ['b22', 'green', 8, 0]], [['b24', 'green', 2, 0], ['b24', 'green', 6, 0]], [['b24', 'lime', 4, 0], ['b24', 'lime', 0, 0]], [['b22', 'green', -1, 0]],
  [['b24', 'green', 8, 0]], [['b22', 'white', 8, 0]], [['b24', 'green', 8, 0]], [['b22', 'yellow', 8, 0]], [['flower', 'green', 4, 0], ['flower', 'green', 6, 1]],
]);
m('rooster', 'mid', 'animal', '大公鸡', 'Rooster', '喔喔喔，天亮了！谁还在睡懒觉？', [
  [['b22', 'yellow', 2, 0], ['b22', 'yellow', 4, 0]], [['b24', 'orange', 1, 0], ['b22', 'orange', 5, 0]], [['b24', 'orange', 3, 0]], [['b22', 'green', 0, 0]], [['b24', 'blue', -2, 0]], [['b22', 'red', -2, 0]],
  [['b22', 'gold', 5, 0]], [['b22', 'yellow', 6, 0]], [['b22', 'gold', 5, 0]], [['b22', 'red', 5, 0]], [['flower', 'red', 5, 0], ['flower', 'red', 6, 1]],
]);
m('camel', 'mid', 'animal', '骆驼', 'Camel', '骆驼背上有两座小山。骑上去，穿过大沙漠。', [
  [['b22', 'tan', 0, 0], ['b22', 'tan', 6, 0]], [['b22', 'tan', 0, 0], ['b22', 'tan', 6, 0]], [['b24', 'tan', 0, 0], ['b24', 'tan', 4, 0]], [['b24', 'tan', 2, 0]], [['b24', 'tan', 6, 0]],
  [['b22', 'brown', 1, 0], ['b22', 'brown', 4, 0]], [['b22', 'cream', 8, 0]], [['b22', 'cream', 8, 0]], [['b24', 'cream', 8, 0]],
]);
m('peacock', 'mid', 'animal', '孔雀', 'Peacock', '孔雀开屏了！数一数，尾巴上有几种颜色？', [
  [['b24', 'green', 3, 0], ['b22', 'orange', 4, 2]], [['b24', 'blue', 4, 0, { r: 1 }]], [['b22', 'green', 2, 0], ['b22', 'green', 6, 0]], [['b24', 'lime', 1, 0], ['b24', 'lime', 5, 0]], [['b22', 'blue', 4, 2]],
  [['b22', 'sky', 0, 0], ['b22', 'sky', 8, 0]], [['b24', 'yellow', 3, 0]], [['b24', 'red', 1, 0], ['b24', 'red', 5, 0]], [['b24', 'orange', 3, 0]],
  [['flower', 'yellow', 1, 0], ['flower', 'yellow', 8, 0]], [['flower', 'coral', 4, 3]],
], { yaw: 22 });
m('tyrannosaurus', 'mid', 'animal', '霸王龙', 'T. rex', '嗷呜！霸王龙嘴巴很大，手很短。它够得到自己的头吗？', [
  [['b24', 'lime', 4, 0]], [['b24', 'green', 2, 0]], [['b24', 'green', 4, 0], ['b24', 'lime', 0, 0]], [['b24', 'lime', 5, 0]],
  [['b22', 'green', 5, 0]], [['b24', 'green', 5, 0]], [['b22', 'white', 5, 0]], [['b22', 'green', -1, 0]], [['b24', 'green', 5, 0]], [['b22', 'yellow', 5, 0]],
]);
m('crane', 'mid', 'car', '吊车', 'Crane', '吊车的长胳膊伸出去，要把大石头搬走。一、二、三，起！', [
  [['w26', 'yellow', 0, 0]], [['b24', 'yellow', 0, 0], ['b22', 'sky', 4, 0]], [['b22', 'yellow', 4, 0]], [['stone', 'x', 7, 0, { y: 0 }]],
  [['b22', 'gray', 1, 0]], [['b22', 'gray', 1, 0]], [['b22', 'gray', 1, 0]], [['b24', 'orange', 1, 0]], [['b22', 'black', 0, 0]], [['b24', 'orange', 3, 0]], [['b24', 'orange', 5, 0]], [['worker', 'x', 10, 0, { y: 0 }]],
]);
m('bulldozer', 'mid', 'car', '推土机', 'Bulldozer', '轰隆隆！把地上的积木推成一座小山。', [
  [['w26', 'yellow', 0, 0]], [['b24', 'yellow', 0, 0], ['b22', 'yellow', 4, 0]], [['b24', 'orange', 6, -1, { r: 1 }]], [['b24', 'orange', 6, -1, { r: 1 }]], [['b24', 'gray', 4, 0]],
  [['b22', 'sky', 1, 0]], [['b24', 'yellow', 0, 0]], [['b22', 'black', 4, 0]], [['flower', 'orange', 1, 0]], [['stone', 'x', 9, 0, { y: 0 }]],
]);

/* ---------- 大场景 ---------- */
m('bunshop', 'scene', 'house food', '包子铺', 'Bun shop', '老板，来一笼包子！多少钱？一个人卖，一个人买，用算盘算账。', [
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
m('stable', 'scene', 'house animal', '小马棚', 'Horse stable', '天黑了，小马要回家睡觉。先喂草，再刷毛，最后说晚安。', [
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
m('station', 'scene', 'house car', '小火车站', 'Train station', '火车进站了！要上车的小朋友请排队，不要推。', [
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
m('house', 'scene', 'house', '我们的家', 'Our house', '叮咚！谁来做客了？把小人放进去，看看他们在做什么。', [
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
m('worksite', 'scene', 'house car', '工地', 'Construction site', '挖掘机挖土，铲车运石头，工人叔叔盖高楼。安全帽戴好了吗？', [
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
m('dinopark', 'scene', 'house animal', '恐龙公园', 'Dinosaur park', '欢迎来到恐龙公园！买票进门，小声点，三角龙在睡觉。', [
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

/* ---------- 大工程（一步最多四块、两种） ---------- */
m('bigcastle', 'big', 'house', '大城堡', 'Big castle', '国王回来了，快开城门！小马在院子里等他。塔楼上谁在站岗？', [
  [['slab', 'green', 0, 0]],
  [['a28', 'black', 2, 6]],
  [['b22', 'gray', 0, 6], ['b22', 'gray', 10, 6], ['b22', 'gray', 0, 0], ['b22', 'gray', 10, 0]],
  [['b24', 'white', 2, 0], ['b24', 'white', 6, 0]],
  [['b24', 'white', 0, 2, { r: 1 }], ['b24', 'white', 10, 2, { r: 1 }]],
  [['horse', 'x', 3, 3]],
  [['b24', 'gray', 0, 0, { r: 1 }], ['b24', 'gray', 0, 4, { r: 1 }]],
  [['b24', 'gray', 10, 0, { r: 1 }], ['b24', 'gray', 10, 4, { r: 1 }]],
  [['b24', 'mid', 2, 0], ['b24', 'mid', 6, 0]],
  [['b24', 'sky', 0, 0], ['b24', 'sky', 4, 0], ['b24', 'sky', 8, 0]],
  [['b24', 'black', 0, 2, { r: 1 }], ['b24', 'black', 10, 2, { r: 1 }]],
  [['b24', 'blue', 0, 6], ['b24', 'blue', 4, 6], ['b24', 'blue', 8, 6]],
  [['b22', 'white', 0, 0], ['b22', 'white', 10, 0]],
  [['b22', 'red', 0, 0], ['b22', 'red', 10, 0]],
  [['b22', 'white', 0, 6], ['b22', 'white', 10, 6]],
  [['cyl', 'lav', 0, 6], ['cyl', 'lav', 10, 6]],
  [['cone', 'purple', 0, 6], ['cone', 'purple', 10, 6]],
  [['a24', 'sky', 4, 6]],
  [['cone', 'sky', 5, 6]],
  [['b22', 'black', 3, 0], ['b22', 'black', 7, 0]],
  [['worker', 'x', 0, 3, { r: 1 }]],
  [['man', 'x', 4, 9, { y: 0, r: 3 }], ['kid', 'x', 7, 9, { y: 0, r: 3 }]],
], { pitch: 34 });
m('shophouse', 'big', 'house', '楼下开店，楼上住人', 'Shop with a flat', '楼下卖果汁，楼上睡觉。天亮了，下楼开门做生意！', [
  [['slab', 'green', 0, 0]],
  [['door', 'red', 0, 4]],
  [['b24', 'orange', 5, 1]],
  [['juice', 'x', 5, 2], ['gift', 'x', 7, 2]],
  [['man', 'x', 3, 1]],
  [['cyl', 'lav', 0, 0], ['cyl', 'lav', 10, 0]],
  [['win', 'red', 4, 4], ['win', 'red', 8, 4]],
  [['cyl', 'lav', 0, 0], ['cyl', 'lav', 10, 0]],
  [['b22', 'white', 0, 0], ['b22', 'white', 10, 0]],
  [['sign', 'x', 4, 4], ['b24', 'white', 8, 4]],
  [['b24', 'yellow', 4, 4], ['b24', 'yellow', 8, 4]],
  [['p612', 'tan', 0, 0]],
  [['win', 'white', 0, 4], ['win', 'white', 8, 4]],
  [['win', 'yellow', 4, 4]],
  [['b24', 'pink', 5, 1], ['b22', 'white', 5, 1]],
  [['kid', 'x', 2, 1]],
  [['b22', 'sky', 0, 0], ['b22', 'sky', 10, 0]],
  [['b22', 'yellow', 0, 0], ['b22', 'yellow', 10, 0]],
  [['b22', 'sky', 0, 0], ['b22', 'sky', 10, 0]],
  [['p612', 'white', 0, 0]],
  [['flags', 'x', 4, 4]],
  [['dome', 'gold', 4, 4]],
  [['b22', 'red', 9, 1]], [['b22', 'orange', 9, 1]],
  [['bush', 'olive', 1, 1], ['bush', 'olive', 4, 1]],
  [['bush', 'olive', 10, 6], ['flower', 'red', 5, 7], ['flower', 'red', 8, 7]],
  [['dog', 'x', 1, 9, { y: 0, r: 1 }], ['man', 'x', 7, 9, { y: 0, r: 3 }]],
]);
m('firestation', 'big', 'house car', '消防局', 'Fire station', '丁零零！有人打电话来了。快下楼，上车，出发！', [
  [['p612', 'tan', 0, 0]],
  [['win', 'gray', 0, 0], ['win', 'gray', 8, 0]],
  [['b24', 'orange', 0, 0], ['b24', 'orange', 8, 0]],
  [['b24', 'white', 0, 0], ['b24', 'white', 8, 0]],
  [['door', 'white', 8, 4]],
  [['b22', 'red', 0, 4], ['b22', 'red', 6, 4]],
  [['b22', 'white', 0, 4], ['b22', 'white', 6, 4]],
  [['b22', 'red', 0, 4], ['b22', 'red', 6, 4]],
  [['a28', 'lime', 0, 4]],
  [['p612', 'white', 0, 0]],
  [['win', 'red', 8, 4]],
  [['b22', 'orange', 8, 0], ['b22', 'orange', 10, 0]],
  [['b22', 'yellow', 8, 0], ['b22', 'yellow', 10, 0]],
  [['b22', 'orange', 8, 0], ['b22', 'orange', 10, 0]],
  [['p46', 'sky', 8, 0, { r: 1 }]],
  [['worker', 'x', 8, 2, { r: 1 }], ['b22', 'blue', 10, 0]],
  [['cone', 'sky', 10, 0]],
  [['b24', 'red', 0, 4], ['b24', 'red', 4, 4]],
  [['dome', 'gold', 2, 4]],
  [['w26', 'red', 2, 9]],
  [['b24', 'red', 2, 9], ['b22', 'sky', 6, 9]],
  [['b24', 'yellow', 2, 9], ['b22', 'white', 6, 9]],
  [['flower', 'mid', 7, 9]],
  [['worker', 'x', 10, 9, { y: 0, r: 1 }], ['dog', 'x', 13, 9, { y: 0, r: 1 }]],
]);
m('zoo', 'big', 'house animal', '动物园', 'Zoo', '先买票，再进门。你最想看哪个动物？学学它怎么叫。', [
  [['p612', 'green', 0, 0]],
  [['horse', 'x', 1, 1], ['cow', 'x', 7, 1]],
  [['fence', 'brown', 0, 5], ['fence', 'brown', 6, 5]],
  [['p612', 'tan', 0, 7]],
  [['cyl', 'brown', 0, 7], ['cyl', 'lav', 10, 7]],
  [['palm', 'green', 0, 7], ['palm', 'green', 10, 7]],
  [['panda', 'x', 3, 8, { r: 1 }], ['fox', 'x', 6, 8, { r: 1 }]],
  [['bush', 'olive', 5, 10], ['bush', 'olive', 8, 10]],
  [['fence', 'brown', 0, 12], ['fence', 'brown', 6, 12]],
  [['p48', 'blue', 13, 0, { r: 1 }]],
  [['chick', 'x', 14, 4, { r: 1 }], ['stone', 'x', 14, 1]],
  [['p48', 'green', 13, 9]],
  [['deer', 'x', 14, 10, { r: 1 }], ['bush', 'olive', 18, 9]],
  [['a28', 'black', 5, 16]],
  [['b22', 'orange', 3, 16], ['b22', 'orange', 13, 16]],
  [['b22', 'yellow', 3, 16], ['b22', 'yellow', 13, 16]],
  [['b24', 'orange', 3, 16], ['b24', 'orange', 11, 16]],
  [['flags', 'x', 7, 16]],
  [['dome', 'lime', 7, 16]],
  [['cone', 'purple', 3, 16], ['cone', 'purple', 13, 16]],
  [['b24', 'red', 16, 16, { y: 0 }], ['b24', 'red', 16, 16]],
  [['fu', 'x', 16, 16], ['man', 'x', 18, 16, { r: 1 }]],
  [['man', 'x', 6, 19, { y: 0, r: 3 }], ['kid', 'x', 9, 19, { y: 0, r: 3 }]],
], { yaw: 25, pitch: 44 });
m('launchpad', 'big', 'house car', '火箭发射台', 'Rocket launch pad', '五、四、三、二、一，点火！大家一起喊，火箭就上天了。', [
  [['p612', 'white', 0, 0], ['p612', 'tan', 0, 6]],
  [['b24', 'gray', 4, 2], ['b24', 'gray', 4, 4]],
  [['b24', 'red', 2, 2], ['b24', 'red', 6, 4]],
  [['b24', 'red', 6, 0, { r: 1 }], ['b24', 'red', 4, 4, { r: 1 }]],
  [['b24', 'white', 4, 2], ['b24', 'white', 4, 4]],
  [['b24', 'blue', 4, 2, { r: 1 }], ['b24', 'blue', 6, 2, { r: 1 }]],
  [['b24', 'white', 4, 2], ['b24', 'white', 4, 4]],
  [['b24', 'sky', 4, 2, { r: 1 }], ['b24', 'sky', 6, 2, { r: 1 }]],
  [['b24', 'yellow', 4, 2], ['b24', 'yellow', 4, 4]],
  [['b22', 'white', 5, 3]],
  [['cone', 'purple', 5, 3]],
  [['cyl', 'lav', 10, 0], ['cyl', 'lav', 10, 0]],
  [['cyl', 'lav', 10, 0], ['cyl', 'lav', 10, 0]],
  [['b24', 'orange', 8, 0]],
  [['b22', 'yellow', 10, 0]],
  [['n5', 'orange', 1, 9]], [['n4', 'cream', 3, 9]], [['n3', 'orange', 5, 9]], [['n2', 'orange', 7, 9]], [['n1', 'red', 9, 9]],
  [['stone', 'x', 0, 6], ['bush', 'olive', 10, 6]],
  [['worker', 'x', 1, 13, { y: 0, r: 3 }], ['worker', 'x', 4, 13, { y: 0, r: 3 }]],
  [['kid', 'x', 8, 13, { y: 0, r: 3 }], ['dog', 'x', 10, 13, { y: 0, r: 3 }]],
]);
m('bigship', 'big', 'car', '大轮船', 'Big ship', '呜——大轮船要开很远很远。船长，下一站去哪里？', [
  [['b24', 'red', 2, 0], ['b24', 'red', 2, 2]],
  [['b24', 'black', 6, 0], ['b24', 'black', 6, 2]],
  [['b24', 'red', 10, 0], ['b24', 'red', 10, 2]],
  [['b24', 'sky', 4, 0, { r: 1 }], ['b24', 'sky', 6, 0, { r: 1 }]],
  [['b24', 'sky', 8, 0, { r: 1 }], ['b24', 'sky', 10, 0, { r: 1 }]],
  [['b24', 'blue', 0, 0], ['b24', 'blue', 0, 2]],
  [['b24', 'blue', 12, 0], ['b24', 'blue', 12, 2]],
  [['p48', 'white', 0, 0], ['p48', 'white', 8, 0]],
  [['win', 'gray', 4, 0], ['win', 'gray', 8, 0]],
  [['win', 'white', 4, 2], ['win', 'white', 8, 2]],
  [['p48', 'green', 4, 0]],
  [['cyl', 'lav', 5, 1], ['cyl', 'lav', 9, 1]],
  [['b22', 'red', 5, 1], ['b22', 'red', 9, 1]],
  [['b22', 'black', 5, 1], ['b22', 'black', 9, 1]],
  [['man', 'x', 7, 1, { r: 1 }]],
  [['b24', 'orange', 0, 0], ['b24', 'yellow', 0, 2]],
  [['b24', 'lime', 0, 1]],
  [['b22', 'white', 14, 1]],
  [['flower', 'red', 15, 1], ['kid', 'x', 12, 1]],
  [['chick', 'x', 8, 6, { y: 0 }]],
], { one: 1 });
m('stego', 'big', 'animal', '剑龙', 'Stegosaurus', '剑龙背上的尖尖是做什么的？带小恐龙一起去吃树叶。', [
  [['b22', 'green', 3, 0], ['b22', 'green', 3, 4], ['b22', 'green', 11, 0], ['b22', 'green', 11, 4]],
  [['b22', 'lime', 3, 0], ['b22', 'lime', 3, 4], ['b22', 'lime', 11, 0], ['b22', 'lime', 11, 4]],
  [['p612', 'green', 2, 0]],
  [['b24', 'lime', 4, 1, { r: 1 }], ['b24', 'lime', 6, 1, { r: 1 }]],
  [['b24', 'lime', 8, 1, { r: 1 }], ['b24', 'lime', 10, 1, { r: 1 }]],
  [['b24', 'green', 0, 2]], [['b24', 'green', -2, 2]], [['b22', 'orange', -2, 2]],
  [['b24', 'green', 12, 2]], [['b24', 'green', 14, 2]],
  [['flower', 'yellow', 16, 2], ['flower', 'yellow', 17, 3]],
  [['b24', 'yellow', 5, 1], ['b24', 'yellow', 5, 3]],
  [['b22', 'yellow', 9, 1], ['b22', 'yellow', 9, 3]],
  [['cone', 'purple', 5, 2], ['cone', 'purple', 9, 2]],
  [['cone', 'sky', 7, 2]],
  [['flower', 'orange', 5, 4], ['flower', 'orange', 8, 4]],
  [['flower', 'orange', 5, 1], ['flower', 'orange', 10, 1]],
  [['b24', 'orange', -4, 8, { y: 0 }]],
  [['cyl', 'brown', -3, 8], ['palm', 'green', -3, 8]],
  [['trex', 'x', 4, 9, { y: 0 }], ['kid', 'x', 10, 9, { y: 0, r: 3 }]],
], { one: 2, pitch: 32 });
m('bigrobot', 'big', 'other', '大机器人', 'Giant robot', '大机器人举起双手：你好！它肚子上的算盘会算几加几？', [
  [['b24', 'gray', 1, 0, { r: 1 }], ['b24', 'gray', 5, 0, { r: 1 }]],
  [['b22', 'black', 1, 1], ['b22', 'black', 5, 1]],
  [['b22', 'white', 1, 1], ['b22', 'white', 5, 1]],
  [['p48', 'white', 0, 0]],
  [['b24', 'sky', 0, 1], ['b24', 'sky', 4, 1]],
  [['b24', 'blue', 2, 1]],
  [['b22', 'blue', 0, 1], ['b22', 'blue', 6, 1]],
  [['b24', 'sky', 0, 1], ['b24', 'sky', 4, 1]],
  [['abacus', 'x', 3, 3]],
  [['flower', 'red', 1, 3], ['flower', 'yellow', 6, 3]],
  [['b24', 'red', -2, 1], ['b24', 'red', 6, 1]],
  [['b24', 'red', 2, 1]],
  [['b22', 'gray', -2, 1], ['b22', 'gray', 8, 1]],
  [['b22', 'orange', -2, 1], ['b22', 'orange', 8, 1]],
  [['flower', 'orange', -2, 2], ['flower', 'orange', 9, 2]],
  [['b24', 'yellow', 1, 1], ['b22', 'yellow', 5, 1]],
  [['b22', 'black', 1, 1], ['b22', 'black', 5, 1]],
  [['b22', 'yellow', 3, 1]],
  [['b24', 'red', 1, 1], ['b22', 'red', 5, 1]],
  [['candle', 'x', 3, 1], ['flower', 'green', 5, 2]],
  [['kid', 'x', 10, 6, { y: 0, r: 1 }]],
], { one: 1, yaw: 25, pitch: 20 });
