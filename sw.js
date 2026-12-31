// tools/build.mjs 生成的，不要手改。第一次打开时把整个 app 存在手机里，以后没网也能开。
const V = 'duplo-cc1ccb9552';
const FILES = ["./","index.html","style.css","app.js","stage.js","parts.js","catalog.js","models.js","words.js","manifest.webmanifest","vendor/BufferGeometryUtils.js","vendor/OrbitControls.js","vendor/RoundedBoxGeometry.js","vendor/three.core.js","vendor/three.module.js","img/boat.webp","img/bridge.webp","img/bunshop.webp","img/cake.webp","img/car.webp","img/castle.webp","img/caterpillar.webp","img/dino.webp","img/dinopark.webp","img/duck.webp","img/elephant.webp","img/firetruck.webp","img/flowerpot.webp","img/giraffe.webp","img/house.webp","img/icecream.webp","img/icon-180.png","img/icon-192.png","img/icon-512.png","img/lighthouse.webp","img/mushroom.webp","img/numbers5.webp","img/numbertrain.webp","img/plane.webp","img/puppy.webp","img/robot.webp","img/rocket.webp","img/snail.webp","img/stable.webp","img/stairs.webp","img/station.webp","img/tower.webp","img/tree.webp","img/turtle.webp","img/worksite.webp"];
addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('duplo-') && k !== V).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
