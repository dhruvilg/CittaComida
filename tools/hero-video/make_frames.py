"""Turn a clip into a frame sequence for the scroll-scrubbed film on the home page.

usage: python tools/hero-video/make_frames.py CLIP.mp4 [--out public/film/ganache] [--count 96]
                                              [--trim-start 0] [--trim-end 0] [--quality 72]

Writes <out>/lg/0001.webp ... (1280 wide), <out>/sm/0001.webp ... (720 wide), <out>/poster.jpg and
<out>/manifest.json, which the ScrubFilm section reads. Scrolling plays the frames forward and back,
so the clip needs no loop. Needs ffmpeg and ffprobe. Never touches the input clip.
"""
import argparse, json, pathlib, shutil, subprocess, sys


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg failed:\n" + " ".join(map(str, cmd)) + "\n" + r.stderr[-1500:])
    return r.stdout


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clip")
    ap.add_argument("--out", default="public/film/ganache")
    ap.add_argument("--count", type=int, default=96, help="frames to keep (more = smoother, heavier)")
    ap.add_argument("--trim-start", type=float, default=0.0)
    ap.add_argument("--trim-end", type=float, default=0.0)
    ap.add_argument("--quality", type=int, default=72)
    a = ap.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is not installed")
    src = pathlib.Path(a.clip).resolve()
    dur = float(json.loads(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(src)]))["format"]["duration"])
    start, end = a.trim_start, dur - a.trim_end
    if end - start < 1:
        sys.exit(f"Too little left after trimming a {dur:.2f}s clip.")
    fps = a.count / (end - start)
    out = pathlib.Path(a.out)
    for size, width in (("lg", 1280), ("sm", 720)):
        d = out / size
        if d.exists():
            shutil.rmtree(d)
        d.mkdir(parents=True)
        sh(["ffmpeg", "-v", "error", "-ss", str(start), "-to", str(end), "-i", str(src),
            "-vf", f"fps={fps:.6f},scale={width}:-2:flags=lanczos", "-frames:v", str(a.count),
            "-c:v", "libwebp", "-quality", str(a.quality), "-compression_level", "6", str(d / "%04d.webp")])
    n = len(list((out / "lg").glob("*.webp")))
    sh(["ffmpeg", "-y", "-v", "error", "-i", str(out / "lg" / "0001.webp"), "-q:v", "3", str(out / "poster.jpg")])
    w, h = map(int, sh(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                        "-of", "csv=p=0", str(out / "lg" / "0001.webp")]).strip().split(","))
    (out / "manifest.json").write_text(json.dumps({"count": n, "width": w, "height": h}))
    kb = lambda s: sum(p.stat().st_size for p in (out / s).glob("*.webp")) / 1024
    print(f"{n} frames, {w}x{h}; lg {kb('lg'):.0f} KB, sm {kb('sm'):.0f} KB -> {out}")


if __name__ == "__main__":
    main()
