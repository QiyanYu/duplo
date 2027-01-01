"""核对录音：本机 Qwen3-ASR 把 voice/ 里每句转回文字，和原句比；再看长短对不对。不联网。
  ~/.local/share/pronounce-check/venv/bin/python -I tools/voicecheck.py <句子.json> <录音文件夹> <记录.json>
句子.json：node tools/voice.mjs 列 > 句子.json。核过的记下来，再跑只核新的；一般用 voice.mjs 核 来跑。结果里 对=false 的要人看一眼（同音字、外来词会误报）。"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.environ.setdefault("HF_HOME", os.path.expanduser("~/.local/share/pronounce-check/hf")); os.environ["HF_HUB_OFFLINE"] = "1"
import numpy as np, torch
from transformers import AutoProcessor, Qwen3ASRForConditionalGeneration as Q
句 = json.load(open(sys.argv[1])); 夹 = sys.argv[2]; 记 = json.load(open(sys.argv[3])) if os.path.exists(sys.argv[3]) else {}
def 时(f): return os.path.getmtime(f)
待 = [x for x in 句 if os.path.exists(f"{夹}/{x['id']}.m4a") and abs(记.get(x["id"], {}).get("时", 0) - 时(f"{夹}/{x['id']}.m4a")) > .01]
n = "Qwen/Qwen3-ASR-1.7B-hf"; p = AutoProcessor.from_pretrained(n); m = Q.from_pretrained(n, dtype=torch.float16).to("mps").eval()
数 = str.maketrans("0123456789", "零一二三四五六七八九")
净 = lambda t: re.sub(r"[^\w]", "", t.lower().replace("é", "e")).translate(数).replace("两", "二").replace("儿", "")
def 读(x):
    r = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", f"{夹}/{x['id']}.m4a", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768
待.sort(key=lambda x: (x["lang"], len(x["text"]))); 批 = 16
同 = str.maketrans("它她嘀哟", "他他滴呦"); 叹 = re.compile("[呜嗯哦喔嗷啊哗哇呼]|丁零零|叮铃铃")
def 判(原, 听, 秒):
    """返回（念得对不对，一秒几个字）。呜、哗这类声音，原句里有的才不比；原句没有、多念出来的算错。"""
    甲, 乙 = 净(原).translate(同), 净(听).translate(同); 中 = bool(re.search("[一-鿿]", 原)); 快 = len(甲) / (1 if 中 else 3.5) / 秒
    if 叹.search(甲): 甲, 乙 = 叹.sub("", 甲), 叹.sub("", 乙)
    return 甲 == 乙 and (1.8 if 中 and len(原) > 2 else .9) < 快 < 6.05, round(快, 1)
for k in range(0, len(待), 批):
    for 语, 码 in ((True, "zh"), (False, "en")):
        组 = [x for x in 待[k:k + 批] if (x["lang"] == "zh-CN" and not x["text"].isascii()) == 语]
        if not 组: continue
        with ThreadPoolExecutor(8) as 池: 音 = list(池.map(读, 组))
        i = p.apply_transcription_request([np.pad(a, (3200, 3200)) for a in 音], language=[码] * len(组)).to("mps")
        i = {n: (v.to(m.dtype) if v.dtype.is_floating_point else v) for n, v in i.items()}
        with torch.no_grad(): g = m.generate(**i, max_new_tokens=120, do_sample=False)
        for x, a, o in zip(组, 音, p.decode(g[:, i["input_ids"].shape[1]:], return_format="transcription_only")):
            听, 秒 = o.strip(), len(a) / 16000
            记[x["id"]] = dict(时=时(f"{夹}/{x['id']}.m4a"), 秒=round(秒, 1), 原=x["text"], 听=听)
    json.dump(记, open(sys.argv[3], "w"), ensure_ascii=False)
for v in 记.values(): v["对"], v["快"] = 判(v["原"], v["听"], v["秒"])
json.dump(记, open(sys.argv[3], "w"), ensure_ascii=False)
有 = {x["id"] for x in 句}; 错 = [k for k, v in 记.items() if k in 有 and not v["对"] and not v.get("行")]; print(f"核了 {len(待)}，一共 {len(记)}，要看 {len(错)}")
