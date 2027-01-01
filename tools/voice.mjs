// 录音：node tools/voice.mjs 查   看还有哪几句没录、哪些旧录音没用了（删掉），更新 voice/list.json
//       node tools/voice.mjs 录   把没录的送到 mini 上录（tools/voice.py），录好取回来
//       node tools/voice.mjs 核 记录.json   本机听一遍对不对（tools/voicecheck.py），核过的不再核
//       node tools/voice.mjs 重 记录.json   没念对的每句录 8 遍，挑一遍好的换上
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
import { allLines } from '../lines.js'; import { voiceId } from '../voice.js';
const R = path.resolve(import.meta.dirname, '..'), D = path.join(R, 'voice'); fs.mkdirSync(D, { recursive: true });
const lines = allLines().map(([lang, text]) => ({ id: voiceId(text, lang), lang, text })), ids = new Set(lines.map((l) => l.id));
if (ids.size !== lines.length) throw new Error('两句话撞了同一个编号');
const have = () => new Set(fs.readdirSync(D).filter((f) => f.endsWith('.m4a')).map((f) => f.slice(0, -4)));
const need = () => { const h = have(); return lines.filter((l) => !h.has(l.id)); };
if (process.argv[2] === '列') { fs.writeFileSync(1, JSON.stringify(lines)); process.exit(0); }
const sh = (c, a) => execFileSync(c, a, { stdio: 'inherit' });
const record = (list, out) => { // 送到 mini 录，录好取回 out
  const f = '/tmp/duplo-lines.json'; fs.writeFileSync(f, JSON.stringify(list)); fs.mkdirSync(out, { recursive: true });
  sh('scp', ['-q', f, path.join(R, 'tools/voice.py'), 'mini:配音/']);
  sh('ssh', ['mini', 'cd 配音 && qwen/bin/python -I voice.py 做 duplo-lines.json']);
  sh('rsync', ['-a', '--include=*.m4a', '--exclude=*', 'mini:配音/好/', out + '/']);
  sh('ssh', ['mini', 'find 配音/好 -name "*.m4a" -delete']); // 取回来了，mini 上不留
};
if (process.argv[2] === '录' && need().length) record(need(), D);
const check = (list, dir, rec) => { // 本机把录音转回文字，和原句比
  const f = '/tmp/duplo-check.json'; fs.writeFileSync(f, JSON.stringify(list));
  sh(path.join(os.homedir(), '.local/share/pronounce-check/venv/bin/python'), ['-I', path.join(R, 'tools/voicecheck.py'), f, dir, rec]); return JSON.parse(fs.readFileSync(rec));
};
if (process.argv[2] === '核') check(lines, D, process.argv[3]);
if (process.argv[2] === '重') { // 没念对的（记录里 对=false、行 不是 true）每句录 8 遍（长的 4 遍），挑念对的、快慢居中的那遍
  const rec = JSON.parse(fs.readFileSync(process.argv[3])), C = '/tmp/duplo-try'; fs.rmSync(C, { recursive: true, force: true });
  const bad = lines.filter((l) => rec[l.id] && !rec[l.id].对 && !rec[l.id].行), tries = bad.flatMap((l) => Array.from({ length: l.text.length > 12 ? 4 : 8 }, (_, k) => ({ ...l, id: `${l.id}~${k}` })));
  if (bad.length) {
    record(tries, C); const r = check(tries, C, path.join(C, '记录.json')), still = [];
    for (const l of bad) {
      const ok = tries.filter((t) => t.id.startsWith(l.id + '~') && r[t.id]?.对).sort((a, b) => r[a.id].秒 - r[b.id].秒);
      if (!ok.length) { still.push(l.text + ' → ' + tries.filter((t) => t.id.startsWith(l.id + '~')).map((t) => r[t.id]?.听).join(' ')); continue; }
      const t = ok[ok.length >> 1]; fs.copyFileSync(path.join(C, t.id + '.m4a'), path.join(D, l.id + '.m4a'));
      rec[l.id] = { ...r[t.id], 时: fs.statSync(path.join(D, l.id + '.m4a')).mtimeMs / 1000, 对几: ok.length };
    }
    fs.writeFileSync(process.argv[3], JSON.stringify(rec)); console.log(`重录 ${bad.length} 句，挑到 ${bad.length - still.length} 句\n还不行：\n  ` + still.join('\n  '));
  }
}
let gone = 0; for (const id of have()) if (!ids.has(id)) { fs.unlinkSync(path.join(D, id + '.m4a')); gone++; }
fs.writeFileSync(path.join(D, 'list.json'), JSON.stringify(Object.fromEntries([...have()].sort().map((id) => [id, fs.statSync(path.join(D, id + '.m4a')).size]))));
const n = need(), mb = [...have()].reduce((s, id) => s + fs.statSync(path.join(D, id + '.m4a')).size, 0) / 1e6;
console.log(`录音 ${have().size} / ${lines.length} 句，${mb.toFixed(1)} MB${gone ? `，删了旧的 ${gone} 句` : ''}`);
if (n.length) console.log(`⚠️ 还有 ${n.length} 句没录，会用手机的机器音读。补录：node tools/voice.mjs 录\n  ` + n.slice(0, 5).map((l) => l.text).join('\n  '));
