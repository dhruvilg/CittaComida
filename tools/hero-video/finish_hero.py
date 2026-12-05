"""Turn a generated clip into a website hero: seamless loop, web encodes, poster and an HTML snippet.

usage: python finish_hero.py CLIP.mp4 --out public/hero [--name hero] [--loop 1.0] [--trim-start 0] [--trim-end 0]
                             [--width 0] [--crf 23] [--no-webm]
Needs ffmpeg and ffprobe on PATH. Never overwrites the input clip.
"""
import argparse, json, pathlib, shutil, subprocess, sys


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg failed:\n" + " ".join(map(str, cmd)) + "\n" + r.stderr[-1500:])
    return r.stdout


def probe(path):
    d = json.loads(sh(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                       "stream=width,height,r_frame_rate:format=duration", "-of", "json", str(path)]))
    num, den = d["streams"][0]["r_frame_rate"].split("/")
    return float(d["format"]["duration"]), d["streams"][0]["width"], d["streams"][0]["height"], float(num) / float(den)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clip"); ap.add_argument("--out", required=True); ap.add_argument("--name", default="hero")
    ap.add_argument("--loop", type=float, default=1.0, help="crossfade seconds so the end flows into the start; 0 = no loop blend")
    ap.add_argument("--pingpong", action="store_true",
                    help="play forward then backward: a seamless loop for clips where the camera moves (a crossfade would ghost)")
    ap.add_argument("--trim-start", type=float, default=0.0); ap.add_argument("--trim-end", type=float, default=0.0)
    ap.add_argument("--width", type=int, default=0, help="resize to this width (0 = keep); enlarging only softens, it adds no detail")
    ap.add_argument("--crf", type=int, default=23); ap.add_argument("--no-webm", action="store_true")
    a = ap.parse_args()
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        sys.exit("ffmpeg is not installed (Windows: winget install --id Gyan.FFmpeg -e; macOS: brew install ffmpeg)")
    src = pathlib.Path(a.clip).resolve(); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    dur, w, h, fps = probe(src)
    start, end = a.trim_start, dur - a.trim_end
    length = end - start
    if length <= 0.5:
        sys.exit(f"Nothing left after trimming ({dur:.2f}s clip).")
    f = 0.0 if a.pingpong else a.loop
    if f and f * 2 >= length:
        sys.exit(f"--loop {f} is too long for a {length:.2f}s clip; use less than {length / 2:.2f}.")
    scale = f",scale={a.width}:-2:flags=lanczos" if a.width else ""
    base = f"fps={fps:g},format=yuv420p,setsar=1"
    if a.pingpong:
        # forward, then reversed without its first and last frame, so neither turn repeats a frame
        n = int(round(length * fps))
        if n < 4:
            sys.exit("Clip too short for --pingpong.")
        fc = (f"[0:v]trim={start}:{end},setpts=PTS-STARTPTS,{base},split[a][b];"
              f"[b]reverse,trim=start_frame=1:end_frame={n - 1},setpts=PTS-STARTPTS[r];"
              f"[a][r]concat=n=2:v=1{scale}[v]")
    elif f:
        # body = [start+f, end]; its last f seconds blend into [start, start+f], so the last frame meets the first.
        fc = (f"[0:v]trim={start + f}:{end},setpts=PTS-STARTPTS,{base}[a];"
              f"[0:v]trim={start}:{start + f},setpts=PTS-STARTPTS,{base}[b];"
              f"[a][b]xfade=transition=fade:duration={f}:offset={length - 2 * f}{scale}[v]")
    else:
        fc = f"[0:v]trim={start}:{end},setpts=PTS-STARTPTS,{base}{scale}[v]"
    master = out / f"{a.name}.mp4"
    if master.resolve() == src:
        sys.exit("--out would overwrite the input clip; pick another folder or --name.")
    sh(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-filter_complex", fc, "-map", "[v]", "-an",
        "-c:v", "libx264", "-preset", "slow", "-crf", str(a.crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(master)])
    if not a.no_webm:
        sh(["ffmpeg", "-y", "-v", "error", "-i", str(master), "-an", "-c:v", "libvpx-vp9", "-b:v", "0",
            "-crf", str(a.crf + 10), "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", str(out / f"{a.name}.webm")])
    sh(["ffmpeg", "-y", "-v", "error", "-i", str(master), "-frames:v", "1", "-q:v", "3", str(out / f"{a.name}-poster.jpg")])
    webm = "" if a.no_webm else f'\n    <source src="{a.name}.webm" type="video/webm">'
    (out / f"{a.name}-snippet.html").write_text(f"""<!-- Hero background video. Paths are relative to this folder; adjust to where it is served from. -->
<div class="hero-media">
  <video class="hero-media__video" autoplay muted loop playsinline preload="metadata"
         poster="{a.name}-poster.jpg" aria-hidden="true" tabindex="-1">{webm}
    <source src="{a.name}.mp4" type="video/mp4">
  </video>
  <div class="hero-media__shade"></div>
</div>
<style>
  .hero-media {{ position: absolute; inset: 0; overflow: hidden; z-index: -1;
                 background: url("{a.name}-poster.jpg") center / cover; }}
  .hero-media__video {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
  /* keeps headline text readable over any frame; tune to the footage */
  .hero-media__shade {{ position: absolute; inset: 0; background: linear-gradient(to bottom, rgb(0 0 0 / .15), rgb(0 0 0 / .55)); }}
  @media (prefers-reduced-motion: reduce) {{ .hero-media__video {{ display: none; }} }}
</style>
<script>
  // Respect reduced motion and save battery when the hero is off screen.
  (() => {{
    const v = document.querySelector('.hero-media__video'); if (!v) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {{ v.removeAttribute('autoplay'); v.pause(); return; }}
    new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {{}}) : v.pause()).observe(v);
  }})();
</script>
""", encoding="utf-8")
    d2, w2, h2, _ = probe(master)
    print(f"{master.name}: {w2}x{h2}, {d2:.2f}s, {master.stat().st_size / 1e6:.1f} MB")
    for p in sorted(out.glob(f"{a.name}*")):
        if p != master:
            print(f"{p.name}: {p.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
