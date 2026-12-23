"""Feed graded-in-Metal 4K camera footage to render.swift, one exposure per frame.
Download only at offline render time. Shot credits and licences are in README.md.
"""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import os
from pathlib import Path
import struct
import subprocess
import sys

ROOT = Path(os.environ.get("CINEMA_CACHE", ".tools/cinema")) / "raw"
SOURCES = {
    "2711145.mp4": ("https://videos.pexels.com/video-files/2711145/2711145-uhd_3840_2160_24fps.mp4",
        "c44125fc2a04a56fb0fdcb30cd77cce1e1d43c5a08296ba4727b52ea18c08994"),
    "34376752.jpg": ("https://images.pexels.com/photos/34376752/pexels-photo-34376752.jpeg",
        "7c44318c59ca0b91a5197bba2d26875d364bf745fcf5b528241faf822975c68a"),
    "6186126.mp4": ("https://videos.pexels.com/video-files/6186126/6186126-uhd_3840_2160_24fps.mp4",
        "4a9a6747c8eaa691c64a8cc0f620b201efb2095a898704dbaa4e7b0b60c5788a"),
    "31346765.mp4": ("https://videos.pexels.com/video-files/31346765/13378072_3840_2160_60fps.mp4",
        "adfa086eee9377a9d0e7524fdd7a66d42218069d2b3d2fde6dceaa2f16a7f5fb"),
    "31035215.mp4": ("https://videos.pexels.com/video-files/31035215/13265013_4096_2160_30fps.mp4",
        "542a60ffef725de8298713f97056d25ffacbca857afb8360d838eb00405e8b6a"),
    "12356023.mp4": ("https://videos.pexels.com/video-files/12356023/12356023-uhd_4096_2160_30fps.mp4",
        "add1eca0e192da6f5954bee8c77b59abfdbeb622e3000604a10a86679d3da04c"),
    "21968630.jpg": ("https://images.pexels.com/photos/21968630/pexels-photo-21968630.jpeg",
        "60fb1f89c1436ea80f3cf90ffdfacb0c9eece8682655f6bb051b715c0e416bcb"),
    "1723096.mp4": ("https://videos.pexels.com/video-files/1723096/1723096-uhd_3840_2160_25fps.mp4",
        "b091c22adf36f8fa006e8bb3c81015dc8311f8334d6aa3e8ef1584788a9e42be"),
    "29461566.jpg": ("https://images.pexels.com/photos/29461566/pexels-photo-29461566.jpeg",
        "88334cfd529c93086a5011e2a057d5cb925280ad5bde3c1a59c3c4f31df1bd2c"),
    "dark_rock_diff_2k.jpg": ("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/dark_rock/dark_rock_diff_2k.jpg",
        "0f01bfec36ec4546e23576a10c52ef073f9eb815826c5fce2a1cdb08cd8188b8"),
    "dark_rock_disp_2k.jpg": ("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/dark_rock/dark_rock_disp_2k.jpg",
        "b72e529899ee15361d5b3ca14a75d6bbfecb7164388a4bf76a70809bbd978b77"),
    "dark_rock_nor_gl_2k.jpg": ("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/dark_rock/dark_rock_nor_gl_2k.jpg",
        "abb3c5f1f932693537333a6d467c3e79bb810afa84416d0deaa10ead9fb4f628"),
}

# First frame, optional live plate, in-point (s), capture fps, optional still.
# The last camera plate continues as glints and bounced light on the shore.
EDITS = [
    (0, 2711145, .125, 24, "34376752.jpg"),
    (103, None, 0, 0, "34376752.jpg"),
    (186, 6186126, 4.4, 24000/1001, None),
    (252, 31346765, 3.48, 60, None),
    (326, 31035215, 3.3, 30000/1001, None),
    (370, 12356023, 3.45, 30000/1001, "21968630.jpg"),
    (443, None, 0, 0, "21968630.jpg"),
    (544, 1723096, 4.6, 25, "29461566.jpg"),
    (617, 1723096, 4.6 + (617-544)/25, 25, "29461566.jpg"),
]


def fetch(name):
    url, expected = SOURCES[name]
    path = ROOT / name
    if path.is_file():
        return
    pending = path.with_suffix(".partial")
    subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", str(pending), url], check=True)
    digest = hashlib.sha256()
    with pending.open("rb") as f:
        for block in iter(lambda: f.read(1024**2), b""):
            digest.update(block)
    if digest.hexdigest() != expected:
        raise ValueError(f"{name} changed. Check the source and in-points before rendering.")
    pending.replace(path)


def stream(width, height, start, frames):
    if start < 0 or frames < 1 or start + frames > 900:
        raise ValueError("Shot out of range")
    ROOT.mkdir(exist_ok=True, parents=True)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(fetch, SOURCES))
    stops = [edit[0] for edit in EDITS[1:]] + [900]
    for (first, clip, offset, fps, still), end in zip(EDITS, stops):
        at = max(start, first)
        count = min(start + frames, end) - at
        if count <= 0:
            continue
        # render.swift reads one little-endian header per run, then a single
        # backdrop if present, followed by one live RGBA frame per exposure.
        flags = int(clip is not None) | (int(still is not None) << 1)
        sys.stdout.buffer.write(struct.pack("<II", count, flags))
        sys.stdout.buffer.flush()
        if still:
            subprocess.run([
                os.environ.get("FFMPEG", "ffmpeg"), "-nostdin", "-v", "error", "-i", str(ROOT / still),
                "-vf", f"scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,crop={width}:{height}",
                "-frames:v", "1", "-pix_fmt", "rgba", "-f", "rawvideo", "-"
            ], check=True)
        if not clip:
            continue
        seek = offset + (at - first) / fps
        filters = f"crop=ih*16/9:ih,scale={width}:{height}:in_color_matrix=bt709:flags=lanczos"
        if first == 617:
            # Soften the specular shimmer in the defocused background only.
            # Read a handle on each side to center the exposure even on seeks.
            seek -= 1 / fps
            filters += ",tmix=frames=3:weights='1 3 1',trim=start_frame=2"
        subprocess.run([
            os.environ.get("FFMPEG", "ffmpeg"), "-nostdin", "-v", "error", "-ss", f"{seek:.7f}",
            "-i", str(ROOT / f"{clip}.mp4"), "-map", "0:v:0", "-frames:v", str(count),
            "-vf", filters,
            "-fps_mode", "passthrough", "-pix_fmt", "rgba", "-f", "rawvideo", "-"
        ], check=True)


if __name__ == "__main__":
    stream(*map(int, sys.argv[1:]))
