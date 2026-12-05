# Hero video maker: Wan 2.2 TI2V-5B (Apache 2.0) through ComfyUI, on a free Kaggle GPU.
# Kaggle notebook settings: Accelerator = GPU (T4 x2 or P100), Internet = On.
# Edit SETTINGS, then Run All (or Save Version -> Save & Run All to run with the tab closed).
# Finished clips land in /kaggle/working/hero_videos (the notebook's Output tab).

# ============================== SETTINGS ==============================
PROMPT = (
    "Extreme macro of glossy molten dark chocolate ganache slowly pouring and folding over itself "
    "in thick silky ribbons, warm golden studio light from the left catching the shine, deep crimson "
    "red backdrop, rich cocoa brown tones, slow motion, 100mm macro lens, shallow depth of field, "
    "soft film grain, calm locked-off camera, subject centred."
)
# Second prompt to try if the first doesn't look good (paste it into PROMPT above):
# "Slow-motion macro of fine cocoa powder drifting and swirling through a warm beam of golden light
#  against a deep crimson background, soft floating particles, shallow depth of field, 35mm film look,
#  calm locked-off camera, subject centred."
START_IMAGE = ""      # "" = text to video; or a direct image URL, or a path under /kaggle/input/...
PRESET = "draft"      # "landscape" 1280x704, "portrait" 704x1280, "draft" 832x480 (shorter, quicker)
VARIATIONS = 1        # how many clips to make, each with its own seed
SEED = -1             # -1 = random; or a number to repeat a clip you liked
STEPS = 20            # template default; fewer is quicker but rougher
COMFY_ARGS = []       # if you run out of GPU memory, try ["--lowvram"]
# =====================================================================

import json, os, random, shutil, subprocess, sys, time, urllib.error, urllib.request, uuid, pathlib

NEGATIVE = ("色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，低质量，JPEG压缩残留，丑陋的，残缺的，"
            "多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，背景人很多，倒着走，"
            "text, watermark, logo, captions")
PRESETS = {"landscape": (1280, 704, 121), "portrait": (704, 1280, 121), "draft": (832, 480, 81)}
COMFY_TAG = "v0.47.1"
COMFY = pathlib.Path("/tmp/ComfyUI")
OUT = pathlib.Path("/kaggle/working/hero_videos") if pathlib.Path("/kaggle/working").exists() else pathlib.Path("hero_videos")
MODELS = [  # (Hugging Face repo, file, ComfyUI models folder)
    ("Comfy-Org/Wan_2.2_ComfyUI_Repackaged", "split_files/diffusion_models/wan2.2_ti2v_5B_fp16.safetensors", "diffusion_models"),
    ("Comfy-Org/Wan_2.1_ComfyUI_repackaged", "split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors", "text_encoders"),
    ("Comfy-Org/Wan_2.2_ComfyUI_Repackaged", "split_files/vae/wan2.2_vae.safetensors", "vae"),
]
URL = "http://127.0.0.1:8188"


def run(cmd, **kw):
    print("$", " ".join(map(str, cmd)), flush=True)
    subprocess.run(cmd, check=True, **kw)


def check_gpu():
    try:
        print(subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"],
                             capture_output=True, text=True, check=True).stdout.strip())
    except Exception:
        sys.exit("No GPU found. In the notebook's Settings, set Accelerator to a GPU, then run again.")


def install_comfy():
    if not (COMFY / "main.py").exists():
        run(["git", "clone", "-q", "--depth", "1", "--branch", COMFY_TAG, "https://github.com/comfyanonymous/ComfyUI.git", str(COMFY)])
    import re
    keep = {"torch", "torchvision", "torchaudio"}
    reqs = [l for l in (COMFY / "requirements.txt").read_text().splitlines()
            if l.strip() and not l.startswith("#") and re.split(r"[<>=!~\[; ]", l.strip(), maxsplit=1)[0].lower() not in keep]
    (COMFY / "requirements-notorch.txt").write_text("\n".join(reqs) + "\n")   # keep Kaggle's CUDA build of torch
    run([sys.executable, "-m", "pip", "install", "-q", "-r", str(COMFY / "requirements-notorch.txt"), "huggingface_hub"])


def get_models():
    from huggingface_hub import hf_hub_download
    for repo, f, folder in MODELS:
        dest = COMFY / "models" / folder / pathlib.Path(f).name
        if dest.exists():
            continue
        print("Downloading", pathlib.Path(f).name, "(first run only on this machine)...", flush=True)
        src = hf_hub_download(repo, f)
        dest.parent.mkdir(parents=True, exist_ok=True)
        os.symlink(src, dest)


def start_comfy():
    try:
        urllib.request.urlopen(URL + "/system_stats", timeout=2); return
    except Exception:
        pass
    log = open("/tmp/comfyui.log", "w")
    subprocess.Popen([sys.executable, "main.py", "--listen", "127.0.0.1", "--port", "8188", *COMFY_ARGS],
                     cwd=COMFY, stdout=log, stderr=subprocess.STDOUT)
    for _ in range(300):
        try:
            urllib.request.urlopen(URL + "/system_stats", timeout=2); print("ComfyUI is up."); return
        except Exception:
            time.sleep(2)
    sys.exit("ComfyUI did not start; see /tmp/comfyui.log")


def start_image_name():
    if not START_IMAGE:
        return None
    dest = COMFY / "input" / ("start" + (pathlib.Path(START_IMAGE.split("?")[0]).suffix or ".png"))
    dest.parent.mkdir(parents=True, exist_ok=True)
    if START_IMAGE.startswith(("http://", "https://")):
        req = urllib.request.Request(START_IMAGE, headers={"User-Agent": "Mozilla/5.0"})
        dest.write_bytes(urllib.request.urlopen(req, timeout=60).read())
    else:
        shutil.copy(START_IMAGE, dest)
    return dest.name


def workflow(seed, image):
    w, h, length = PRESETS[PRESET]
    g = {
        "37": {"class_type": "UNETLoader", "inputs": {"unet_name": "wan2.2_ti2v_5B_fp16.safetensors", "weight_dtype": "default"}},
        "38": {"class_type": "CLIPLoader", "inputs": {"clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors", "type": "wan", "device": "default"}},
        "39": {"class_type": "VAELoader", "inputs": {"vae_name": "wan2.2_vae.safetensors"}},
        "48": {"class_type": "ModelSamplingSD3", "inputs": {"shift": 8, "model": ["37", 0]}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": PROMPT, "clip": ["38", 0]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": NEGATIVE, "clip": ["38", 0]}},
        "55": {"class_type": "Wan22ImageToVideoLatent", "inputs": {"vae": ["39", 0], "width": w, "height": h, "length": length, "batch_size": 1}},
        "3": {"class_type": "KSampler", "inputs": {"seed": seed, "steps": STEPS, "cfg": 5.0, "sampler_name": "uni_pc", "scheduler": "simple",
                                                   "denoise": 1.0, "model": ["48", 0], "positive": ["6", 0], "negative": ["7", 0], "latent_image": ["55", 0]}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["39", 0]}},
        "57": {"class_type": "CreateVideo", "inputs": {"fps": 24, "images": ["8", 0]}},
        "58": {"class_type": "SaveVideo", "inputs": {"filename_prefix": "hero/wan22", "format": "auto", "codec": "auto", "video": ["57", 0]}},
    }
    if image:   # image to video: the clip starts from this picture; its aspect ratio should match the preset
        g["56"] = {"class_type": "LoadImage", "inputs": {"image": image}}
        g["55"]["inputs"]["start_image"] = ["56", 0]
    return g


def post(path, data):
    req = urllib.request.Request(URL + path, data=json.dumps(data).encode(), headers={"Content-Type": "application/json"})
    try:
        return json.loads(urllib.request.urlopen(req).read())
    except urllib.error.HTTPError as e:
        sys.exit(f"ComfyUI refused the workflow: {e.read().decode()[:2000]}")


def files_in(obj):
    if isinstance(obj, dict):
        if "filename" in obj and str(obj["filename"]).endswith((".mp4", ".webm", ".mov")):
            yield obj
        for v in obj.values():
            yield from files_in(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from files_in(v)


def generate(seed, image):
    t0 = time.time()
    pid = post("/prompt", {"prompt": workflow(seed, image), "client_id": str(uuid.uuid4())})["prompt_id"]
    print(f"Seed {seed}: queued, generating...", flush=True)
    while True:
        time.sleep(10)
        hist = json.loads(urllib.request.urlopen(f"{URL}/history/{pid}").read()).get(pid)
        if not hist:
            continue
        status = hist.get("status", {})
        if status.get("status_str") == "error":
            errs = [m[1] for m in status.get("messages", []) if m and m[0] == "execution_error"]
            why = "; ".join(f"{e.get('node_type')}: {str(e.get('exception_message', '')).strip()}" for e in errs) or "unknown error"
            sys.exit(f"Generation failed at {why}\nFull log: /tmp/comfyui.log")
        found = list(files_in(hist.get("outputs", {})))
        if found:
            f = found[0]
            src = COMFY / "output" / f.get("subfolder", "") / f["filename"]
            OUT.mkdir(parents=True, exist_ok=True)
            dest = OUT / f"hero_{PRESET}_{seed}.mp4"
            shutil.copy(src, dest)
            print(f"Done in {(time.time() - t0) / 60:.1f} min -> {dest}", flush=True)
            return dest


check_gpu()
install_comfy()
get_models()
start_comfy()
img = start_image_name()
made = []
for i in range(VARIATIONS):
    s = SEED + i if SEED >= 0 else random.randint(0, 2**48)
    made.append(generate(s, img))
(OUT / "prompt.txt").write_text(f"{PROMPT}\n\npreset={PRESET} steps={STEPS} seeds={[p.stem.split('_')[-1] for p in made]}\n", encoding="utf-8")
try:
    from IPython.display import Video, display
    for p in made:
        display(Video(str(p), embed=True, width=640))
except Exception:
    pass
print("Download the clips from the notebook's Output panel (hero_videos/).")
