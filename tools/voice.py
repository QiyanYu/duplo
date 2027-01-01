"""在 Mac mini 上录音（由 tools/voice.mjs 送过去跑），不联网。
  qwen/bin/python -I voice.py 试 <句子.json>   几种语气各录一遍，放 试听/
  vox/bin/python  -I voice.py 试 <句子.json>   同上，用 VoxCPM2
  qwen/bin/python -I voice.py 做 <句子.json>   全部录好，放 好/<编号>.m4a；录过的跳过，断了再跑会接着来
句子.json：[{id, lang, text}]"""
import json, os, subprocess, sys, time
os.environ.update(HF_HUB_OFFLINE="1", HF_HUB_DISABLE_IMPLICIT_TOKEN="1", PYTORCH_ENABLE_MPS_FALLBACK="1")
import numpy as np, soundfile as sf
家 = os.path.dirname(os.path.abspath(__file__)); FF = "/opt/homebrew/bin/ffmpeg"
语气 = {
    "平实": "用自然平稳的语气，像平时在家里跟人说话一样，亲切但不撒娇、不拖长音、不夸张，语速正常",
    "陪玩": "像妈妈坐在地毯上陪三四岁的孩子搭积木，语气轻松、温和、自然，带一点笑意，说得清楚，语速稍慢，不撒娇、不夸张",
}
用 = "平实"  # 用户 2026-12 试听过几种，选的这种；太嗲的不要


def 本地(名):  # 给文件夹，不给名字：给名字它离线时也要上网查
    from huggingface_hub import snapshot_download
    return snapshot_download(名, local_files_only=True)


def 存(音, 率, 文件):
    """去掉头尾的空白，调到一样响，存成 m4a。"""
    音 = np.asarray(音, dtype=np.float32).squeeze(); 帧 = int(率 * .02)
    响 = np.array([np.sqrt(np.mean(音[i:i + 帧] ** 2)) for i in range(0, len(音) - 帧, 帧)])
    有 = np.where(响 > max(响.max() * .015, 1e-4))[0]
    头, 尾 = max(0, (有[0] - 6) * 帧), min(len(音), (有[-1] + 8) * 帧); 音 = 音[头:尾]
    说 = 响[响 > 响.max() * .15]; 音 = 音 * (.11 / np.sqrt(np.mean(说 ** 2)))
    高 = np.abs(音).max(); 音 = 音 * min(1, .95 / 高); n = int(率 * .01)
    音[:n] *= np.linspace(0, 1, n); 音[-n:] *= np.linspace(1, 0, n)
    os.makedirs(os.path.dirname(文件), exist_ok=True); 临 = 文件 + ".wav"; sf.write(临, 音, 率)
    subprocess.run([FF, "-nostdin", "-y", "-loglevel", "error", "-i", 临, "-ac", "1", "-ar", "24000", "-c:a", "aac", "-b:a", "40k",
                    "-movflags", "+faststart", 文件 + ".半.m4a"], check=True)
    os.replace(文件 + ".半.m4a", 文件 + ".m4a"); os.remove(临); return len(音) / 率


def qwen():
    import torch
    from qwen_tts import Qwen3TTSModel
    m = Qwen3TTSModel.from_pretrained(本地("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"), device_map="mps", dtype=torch.float16)
    def 说(行, 哪种):
        中 = [not x["text"].isascii() and x["lang"] == "zh-CN" for x in 行]  # 英文用母语是英语的 Aiden；短词后面没标点会念坏，补一个
        话 = [x["text"] if x["text"][-1] in "。！？!?." else x["text"] + ("。" if z else ".") for x, z in zip(行, 中)]
        音, 率 = m.generate_custom_voice(text=话, speaker=["Serena" if z else "Aiden" for z in 中], language=["Chinese" if z else "English" for z in 中],
                                       instruct=[语气[哪种] if z else "Say it slowly and clearly to a young child, warm and natural." for z in 中])
        torch.mps.empty_cache(); return 音, 率
    return 说


def 试(行):
    if "vox" in sys.prefix:
        from voxcpm import VoxCPM
        m = VoxCPM.from_pretrained(本地("openbmb/VoxCPM2"), load_denoiser=False); 率 = m.tts_model.sample_rate
        样, 话 = f"{家}/试听/样.wav", "来，我们一起搭积木吧。先找一块红色的砖，放在桌上。对了，就是这样。"
        sf.write(样, m.generate(text=f"(年轻妈妈，声音温柔自然，像在家陪孩子玩，语速稍慢，带一点笑意){话}", cfg_value=2.0, inference_timesteps=10), 率)
        for i, x in enumerate(行, 1):
            t = time.time(); 长 = 存(m.generate(text=x["text"], prompt_wav_path=样, prompt_text=话, reference_wav_path=样, cfg_value=2.0, inference_timesteps=10), 率, f"{家}/试听/Vox-{i}")
            print("Vox", i, f"{长:.1f} 秒，录了 {time.time() - t:.1f} 秒", flush=True)
        return
    说 = qwen()
    for 哪种 in 语气:
        t = time.time(); 音, 率 = 说(行, 哪种); 长 = [存(a, 率, f"{家}/试听/{哪种}-{i}") for i, a in enumerate(音, 1)]
        print(哪种, [round(x, 1) for x in 长], f"一批录了 {time.time() - t:.1f} 秒", flush=True)


def 做(行):
    行 = sorted((x for x in 行 if not os.path.exists(f"{家}/好/{x['id']}.m4a")), key=lambda x: (x["lang"], len(x["text"])))
    说 = qwen(); 始 = time.time(); 批 = 8
    for k in range(0, len(行), 批):
        组 = 行[k:k + 批]; 音, 率 = 说(组, 用)
        for x, a in zip(组, 音): 存(a, 率, f"{家}/好/{x['id']}")
        print(f"{k + len(组)} / {len(行)}，用了 {(time.time() - 始) / 60:.0f} 分钟", flush=True)


if __name__ == "__main__":
    行 = json.load(open(os.path.join(家, sys.argv[2])))
    os.makedirs(f"{家}/试听", exist_ok=True); {"试": 试, "做": 做}[sys.argv[1]](行)
