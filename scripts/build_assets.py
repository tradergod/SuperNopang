import os
import math
import wave
import struct
import shutil
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

BRAIN_DIR = r"C:\Users\nopha\.gemini\antigravity\brain\0c37a5cc-92b4-45fd-a80a-63bbf997a985"
ROOT_DIR = r"h:\Workspace\SuperNopang"
CONCEPT_DIR = os.path.join(ROOT_DIR, "docs", "concept_art")
ASSET_IMG_DIR = os.path.join(ROOT_DIR, "game", "assets", "images")
ASSET_SFX_DIR = os.path.join(ROOT_DIR, "game", "assets", "sfx")
ICON_DIR = os.path.join(ROOT_DIR, "game", "assets", "icons")

for d in [CONCEPT_DIR, ASSET_IMG_DIR, ASSET_SFX_DIR, ICON_DIR]:
    os.makedirs(d, exist_ok=True)


def find_brain_file(prefix):
    for fn in sorted(os.listdir(BRAIN_DIR)):
        if fn.startswith(prefix) and fn.endswith((".jpg", ".png")):
            return os.path.join(BRAIN_DIR, fn)
    raise FileNotFoundError(f"Could not find file with prefix {prefix} in {BRAIN_DIR}")


def remove_chroma_green(img_rgb: Image.Image, spill_despill=True) -> Image.Image:
    """
    Flood-fill + soft-matte green chroma-key removal with green-spill suppression.
    Preserves crisp black outlines and cyan/blue highlights inside sprites.
    """
    arr = np.array(img_rgb.convert("RGBA"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    h, w = r.shape

    # Green dominance metric: high for pure chroma green, low for cyan/blue/skin/steel/red
    # Note: cyan eyes have high B (~200-255) alongside G, while chroma green has B < 100 and R < 110.
    max_rb = np.maximum(r, b)
    green_excess = g - max_rb

    # Seed mask: definitely background green pixels connected to borders
    is_bg_candidate = (g > 110) & (green_excess > 35)

    # Flood fill from all 4 borders + interior pure green pockets (like between legs/arms)
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_candidate[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    # Also seed any super-pure neon green pockets inside sprite loops (e.g., under cape/between legs)
    pure_green = (g > 200) & (r < 95) & (b < 95)
    ys, xs = np.where(pure_green)
    for y, x in zip(ys, xs):
        if not visited[y, x]:
            visited[y, x] = True
            q.append((y, x))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if is_bg_candidate[ny, nx]:
                    visited[ny, nx] = True
                    q.append((ny, nx))

    alpha = np.where(visited, 0.0, 255.0)

    # Soft feather 1-2px fringe pixels adjacent to background that have green tint
    # Dilate visited by 2 pixels to find boundary band
    pad_v = np.pad(visited, 1, mode="constant", constant_values=True)
    near_bg = (
        pad_v[:-2, 1:-1] | pad_v[2:, 1:-1] | pad_v[1:-1, :-2] | pad_v[1:-1, 2:]
        | pad_v[:-2, :-2] | pad_v[:-2, 2:] | pad_v[2:, :-2] | pad_v[2:, 2:]
    )
    pad_n = np.pad(near_bg, 1, mode="constant", constant_values=True)
    near_bg2 = pad_n[:-2, 1:-1] | pad_n[2:, 1:-1] | pad_n[1:-1, :-2] | pad_n[1:-1, 2:]

    fringe = near_bg2 & (~visited)
    # In the fringe, attenuate alpha if green excess is moderate
    fringe_green = fringe & (green_excess > 12)
    alpha[fringe_green] = np.clip(255.0 - (green_excess[fringe_green] - 12.0) * 8.0, 0.0, 255.0)

    # Despill green reflection on boundary edges
    if spill_despill:
        spill_mask = near_bg2 & (g > max_rb)
        arr[spill_mask, 1] = np.minimum(arr[spill_mask, 1], max_rb[spill_mask] * 0.92 + 4.0)

    arr[:, :, 3] = alpha
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
    return out


def trim_and_fit(img_rgba: Image.Image, target_w=None, target_h=None, pad=4, bottom_align=True) -> Image.Image:
    bbox = img_rgba.getbbox()
    if bbox is None:
        return img_rgba
    cropped = img_rgba.crop(bbox)
    if target_w is None or target_h is None:
        return cropped
    cw, ch = cropped.size
    avail_w = target_w - pad * 2
    avail_h = target_h - pad * 2
    scale = min(avail_w / max(1, cw), avail_h / max(1, ch))
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    ox = (target_w - nw) // 2
    oy = (target_h - nh - pad) if bottom_align else (target_h - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def add_subtle_rim_glow(img_rgba: Image.Image, color=(255, 255, 255), alpha_strength=55) -> Image.Image:
    """Adds a very subtle 1-2px bright rim aura around characters/items for razor-sharp dark-BG readability."""
    a = img_rgba.split()[3]
    dilated = a.filter(ImageFilter.MaxFilter(5))
    glow_alpha = dilated.filter(ImageFilter.GaussianBlur(1.5))
    glow = Image.new("RGBA", img_rgba.size, color + (0,))
    ga = np.array(glow_alpha, dtype=np.float32) * (alpha_strength / 255.0)
    g_arr = np.array(glow)
    g_arr[:, :, 3] = np.clip(ga, 0, 255).astype(np.uint8)
    glow_img = Image.fromarray(g_arr, "RGBA")
    return Image.alpha_composite(glow_img, img_rgba)


def make_seamless_bg(path: str, out_path: str, darken=0.82):
    img = Image.open(path).convert("RGB")
    img = img.resize((1280, 720), Image.Resampling.LANCZOS)
    # Slightly darken & keep desaturated for awesome figure-ground readability
    img = ImageEnhance.Brightness(img).enhance(darken)
    img = ImageEnhance.Contrast(img).enhance(0.95)
    # Create a horizontally seamless 2560x720 mirror-blended strip OR clean 1280x720 with mirrored edge feather
    # Actually 1280x720 with smooth horizontal mirror-pair (2560x720) guarantees 0% seam on infinite parallax!
    w, h = img.size
    flipped = img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    strip = Image.new("RGB", (w * 2, h))
    strip.paste(img, (0, 0))
    strip.paste(flipped, (w, 0))
    # Resize to crisp 1920x540 (keeps APK super fast & lightweight while ultra sharp on mobile)
    strip = strip.resize((1920, 540), Image.Resampling.LANCZOS)
    strip.save(out_path, quality=88, optimize=True)
    print(f"Saved parallax BG: {out_path} ({strip.size})")


def extract_grid_sprites(src_path, cols, rows, names, target_size, bottom_align=True, rim_color=None):
    img = Image.open(src_path).convert("RGB")
    w, h = img.size
    cw = w / cols
    ch = h / rows
    idx = 0
    for r in range(rows):
        for c in range(cols):
            if idx >= len(names):
                break
            box = (int(round(c * cw)), int(round(r * ch)), int(round((c + 1) * cw)), int(round((r + 1) * ch)))
            cell = img.crop(box)
            rgba = remove_chroma_green(cell)
            fitted = trim_and_fit(rgba, target_size[0], target_size[1], pad=6, bottom_align=bottom_align)
            if rim_color is not None:
                fitted = add_subtle_rim_glow(fitted, color=rim_color, alpha_strength=60)
            out_p = os.path.join(ASSET_IMG_DIR, names[idx])
            fitted.save(out_p)
            print(f"Saved sprite: {out_p} ({fitted.size})")
            idx += 1


def create_procedural_tiles():
    """Creates high-contrast gothic platform tiles with bright luminous top rim edges (like concept_world_gameplay)."""
    # 1. Ground Top Tile (64x64)
    t = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(t)
    # Dark stone body
    d.rectangle([0, 6, 63, 63], fill=(44, 42, 54, 255))
    # Stone brick subdivisions
    d.rectangle([2, 16, 30, 36], fill=(56, 54, 68, 255), outline=(22, 20, 28, 255), width=2)
    d.rectangle([32, 16, 61, 36], fill=(50, 48, 62, 255), outline=(22, 20, 28, 255), width=2)
    d.rectangle([0, 38, 18, 61], fill=(48, 46, 58, 255), outline=(22, 20, 28, 255), width=2)
    d.rectangle([20, 38, 48, 61], fill=(58, 56, 70, 255), outline=(22, 20, 28, 255), width=2)
    d.rectangle([50, 38, 63, 61], fill=(46, 44, 56, 255), outline=(22, 20, 28, 255), width=2)
    # Top stone cap with LUMINOUS CYAN-SILVER RIM (critical for 10/10 figure-ground clarity!)
    d.rectangle([0, 2, 63, 15], fill=(92, 118, 138, 255), outline=(20, 24, 34, 255), width=2)
    d.rectangle([1, 3, 62, 7], fill=(175, 232, 250, 255))
    d.rectangle([2, 2, 61, 4], fill=(230, 252, 255, 255))
    # Subtle stone cracks & rivets
    d.line([(20, 3), (20, 14)], fill=(38, 52, 66, 255), width=2)
    d.line([(45, 3), (45, 14)], fill=(38, 52, 66, 255), width=2)
    t.save(os.path.join(ASSET_IMG_DIR, "tile_ground_top.png"))

    # 2. Ground Fill Tile (64x64)
    f = Image.new("RGBA", (64, 64), (32, 30, 40, 255))
    d = ImageDraw.Draw(f)
    d.rectangle([2, 2, 30, 30], fill=(42, 40, 52, 255), outline=(18, 16, 24, 255), width=2)
    d.rectangle([32, 2, 61, 30], fill=(38, 36, 48, 255), outline=(18, 16, 24, 255), width=2)
    d.rectangle([0, 32, 16, 61], fill=(36, 34, 46, 255), outline=(18, 16, 24, 255), width=2)
    d.rectangle([18, 32, 46, 61], fill=(44, 42, 54, 255), outline=(18, 16, 24, 255), width=2)
    d.rectangle([48, 32, 63, 61], fill=(38, 36, 48, 255), outline=(18, 16, 24, 255), width=2)
    f.save(os.path.join(ASSET_IMG_DIR, "tile_ground_fill.png"))

    # 3. Breakable Gothic Brick Block (64x64)
    b = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(b)
    d.rounded_rectangle([2, 2, 61, 61], radius=6, fill=(118, 72, 60, 255), outline=(22, 14, 16, 255), width=3)
    d.line([(4, 22), (59, 22)], fill=(28, 16, 18, 255), width=3)
    d.line([(4, 42), (59, 42)], fill=(28, 16, 18, 255), width=3)
    d.line([(32, 4), (32, 22)], fill=(28, 16, 18, 255), width=3)
    d.line([(18, 22), (18, 42)], fill=(28, 16, 18, 255), width=3)
    d.line([(46, 22), (46, 42)], fill=(28, 16, 18, 255), width=3)
    d.line([(32, 42), (32, 59)], fill=(28, 16, 18, 255), width=3)
    # Bright warm highlight on top
    d.line([(6, 5), (57, 5)], fill=(225, 162, 130, 255), width=3)
    b.save(os.path.join(ASSET_IMG_DIR, "tile_brick.png"))

    # 4. Used Empty Block (64x64)
    u = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(u)
    d.rounded_rectangle([2, 2, 61, 61], radius=6, fill=(68, 66, 76, 255), outline=(22, 20, 26, 255), width=3)
    d.rounded_rectangle([8, 8, 55, 55], radius=3, fill=(52, 50, 60, 255), outline=(92, 90, 102, 255), width=2)
    for (rx, ry) in [(11, 11), (50, 11), (11, 50), (50, 50)]:
        d.ellipse([rx - 2, ry - 2, rx + 2, ry + 2], fill=(135, 132, 148, 255))
    u.save(os.path.join(ASSET_IMG_DIR, "tile_used_block.png"))

    # 5. Floating Platform / Bone-Stone Slab (64x32)
    p = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(p)
    d.rounded_rectangle([1, 2, 62, 29], radius=6, fill=(66, 76, 94, 255), outline=(18, 20, 28, 255), width=3)
    d.rectangle([4, 4, 59, 9], fill=(175, 232, 250, 255))
    d.rectangle([5, 3, 58, 6], fill=(235, 252, 255, 255))
    d.line([(22, 10), (22, 27)], fill=(30, 34, 44, 255), width=2)
    d.line([(44, 10), (44, 27)], fill=(30, 34, 44, 255), width=2)
    p.save(os.path.join(ASSET_IMG_DIR, "tile_platform.png"))

    # 6. Hazard Iron-Blood Spikes (64x32)
    s = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(s)
    for i in range(4):
        bx = i * 16
        d.polygon([(bx + 1, 31), (bx + 8, 3), (bx + 15, 31)], fill=(195, 205, 220, 255), outline=(20, 16, 22, 255))
        d.polygon([(bx + 5, 13), (bx + 8, 3), (bx + 11, 13)], fill=(255, 58, 74, 255))
    d.rectangle([0, 27, 63, 31], fill=(50, 44, 56, 255), outline=(18, 14, 20, 255))
    s.save(os.path.join(ASSET_IMG_DIR, "tile_spike.png"))
    print("Created procedural gothic tileset (6 tiles)")


def create_app_icons(nopang_idle_path: str):
    """Creates crisp Android launcher icons from Nopang + crimson eclipse medallion."""
    hero = Image.open(nopang_idle_path).convert("RGBA")
    base = Image.new("RGBA", (512, 512), (16, 11, 20, 255))
    d = ImageDraw.Draw(base)
    # Glowing crimson eclipse circle behind Nopang
    for r in range(220, 140, -4):
        t = (220 - r) / 80.0
        col = (int(90 + 165 * t), int(18 + 30 * t), int(30 + 25 * t), 255)
        d.ellipse([256 - r, 256 - r, 256 + r, 256 + r], fill=col)
    d.ellipse([256 - 142, 256 - 142, 256 + 142, 256 + 142], fill=(22, 12, 26, 255))
    # Gold ornate ring
    d.ellipse([18, 18, 494, 494], outline=(245, 200, 82, 255), width=14)
    d.ellipse([30, 30, 482, 482], outline=(110, 220, 255, 200), width=5)
    # Place Nopang hero prominently
    h_fit = trim_and_fit(hero, 410, 410, pad=4, bottom_align=False)
    base.paste(h_fit, (51, 56), h_fit)
    base.save(os.path.join(ICON_DIR, "ic_launcher_512.png"))
    for sz in [48, 72, 96, 144, 192]:
        base.resize((sz, sz), Image.Resampling.LANCZOS).save(os.path.join(ICON_DIR, f"ic_launcher_{sz}.png"))
    print("Created Android launcher icons (48..512px)")


def write_wav(path, samples, sr=22050):
    samples = np.clip(samples, -1.0, 1.0)
    ints = (samples * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(ints.tobytes())


def generate_sfx():
    sr = 22050

    def env(t, attack=0.005, decay=0.15):
        return np.minimum(1.0, t / max(1e-4, attack)) * np.exp(-t / max(1e-4, decay))

    # Jump (crisp upward pitch sweep)
    t = np.linspace(0, 0.18, int(sr * 0.18), False)
    freq = 260 + 520 * (t / 0.18) ** 0.7
    phase = 2 * np.pi * np.cumsum(freq) / sr
    s = (0.55 * np.sin(phase) + 0.25 * np.sign(np.sin(phase))) * env(t, 0.004, 0.08)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_jump.wav"), s, sr)

    # Sword slash (metallic whoosh + sharp clang)
    t = np.linspace(0, 0.16, int(sr * 0.16), False)
    noise = np.random.default_rng(1).uniform(-1, 1, len(t))
    freq = 900 * np.exp(-t * 14) + 180
    phase = 2 * np.pi * np.cumsum(freq) / sr
    s = (0.45 * noise * env(t, 0.005, 0.05) + 0.45 * np.sin(phase) * env(t, 0.002, 0.06))
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_slash.wav"), s, sr)

    # Coin clink (classic Mario/WonderBoy dual chime B5 -> E6)
    t = np.linspace(0, 0.28, int(sr * 0.28), False)
    f1, f2 = 987.77, 1318.51
    split = int(sr * 0.075)
    sig = np.zeros_like(t)
    sig[:split] = np.sin(2 * np.pi * f1 * t[:split])
    sig[split:] = np.sin(2 * np.pi * f2 * t[split:])
    s = 0.65 * sig * env(t, 0.003, 0.11)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_coin.wav"), s, sr)

    # Stomp / enemy hit
    t = np.linspace(0, 0.14, int(sr * 0.14), False)
    freq = 320 * np.exp(-t * 18) + 95
    phase = 2 * np.pi * np.cumsum(freq) / sr
    s = 0.75 * np.tanh(2.2 * np.sin(phase)) * env(t, 0.003, 0.06)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_stomp.wav"), s, sr)

    # Block bump / treasure
    t = np.linspace(0, 0.15, int(sr * 0.15), False)
    freq = 180 + 220 * np.exp(-t * 25)
    phase = 2 * np.pi * np.cumsum(freq) / sr
    s = 0.65 * np.sin(phase) * env(t, 0.002, 0.05)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_block.wav"), s, sr)

    # Shield block (metallic ring)
    t = np.linspace(0, 0.22, int(sr * 0.22), False)
    s = (0.4 * np.sin(2 * np.pi * 1120 * t) + 0.35 * np.sin(2 * np.pi * 1680 * t)) * env(t, 0.002, 0.08)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_shield.wav"), s, sr)

    # Fireball / Magic cast
    t = np.linspace(0, 0.26, int(sr * 0.26), False)
    noise = np.random.default_rng(7).uniform(-1, 1, len(t))
    freq = 640 * np.exp(-t * 6) + 120
    phase = 2 * np.pi * np.cumsum(freq) / sr
    s = (0.4 * np.sin(phase) + 0.35 * noise) * env(t, 0.01, 0.11)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_fireball.wav"), s, sr)

    # Shop purchase / upgrade fanfare (arpeggio)
    notes = [523.25, 659.25, 783.99, 1046.50]
    segs = []
    for f in notes:
        tt = np.linspace(0, 0.085, int(sr * 0.085), False)
        segs.append((0.5 * np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(4 * np.pi * f * tt)) * env(tt, 0.003, 0.06))
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_buy.wav"), np.concatenate(segs), sr)

    # Wonder Flower Reality Warp! (shimmering ascending chord sweep)
    t = np.linspace(0, 0.75, int(sr * 0.75), False)
    f_sweep = 260 * (2 ** (t * 2.2))
    p1 = 2 * np.pi * np.cumsum(f_sweep) / sr
    p2 = 2 * np.pi * np.cumsum(f_sweep * 1.25) / sr
    p3 = 2 * np.pi * np.cumsum(f_sweep * 1.5) / sr
    vibrato = 1 + 0.08 * np.sin(2 * np.pi * 14 * t)
    s = 0.26 * (np.sin(p1) + np.sin(p2) + np.sin(p3)) * vibrato * env(t, 0.02, 0.35)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_wonder.wav"), s, sr)

    # Hurt
    t = np.linspace(0, 0.22, int(sr * 0.22), False)
    freq = 240 - 150 * (t / 0.22)
    phase = 2 * np.pi * np.cumsum(freq) / sr
    s = 0.6 * np.sign(np.sin(phase)) * env(t, 0.003, 0.09)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_hurt.wav"), s, sr)

    # Boss roar
    t = np.linspace(0, 0.65, int(sr * 0.65), False)
    noise = np.random.default_rng(13).uniform(-1, 1, len(t))
    freq = 115 - 45 * (t / 0.65) + 12 * np.sin(2 * np.pi * 22 * t)
    phase = 2 * np.pi * np.cumsum(freq) / sr
    s = (0.55 * np.tanh(3 * np.sin(phase)) + 0.28 * noise) * env(t, 0.03, 0.32)
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_boss_roar.wav"), s, sr)

    # Victory fanfare
    vnotes = [(523.25, 0.12), (659.25, 0.12), (783.99, 0.12), (1046.50, 0.35), (783.99, 0.12), (1046.50, 0.45)]
    vsegs = []
    for f, dur in vnotes:
        tt = np.linspace(0, dur, int(sr * dur), False)
        vsegs.append((0.45 * np.sin(2 * np.pi * f * tt) + 0.22 * np.sin(4 * np.pi * f * tt)) * env(tt, 0.005, dur * 0.7))
    write_wav(os.path.join(ASSET_SFX_DIR, "sfx_victory.wav"), np.concatenate(vsegs), sr)
    print("Generated 12 retro-gothic WAV sound effects!")


def build_verification_sheet():
    """Renders all extracted transparent sprites on Stage 1 dark Diablo BG to verify zero green fringe & crisp readability."""
    bg = Image.open(os.path.join(ASSET_IMG_DIR, "bg_stage1.jpg")).convert("RGBA").crop((0, 0, 1280, 540))
    canvas = bg.resize((1280, 720), Image.Resampling.LANCZOS)
    # Draw sample ground strip
    tile_top = Image.open(os.path.join(ASSET_IMG_DIR, "tile_ground_top.png")).convert("RGBA")
    tile_fill = Image.open(os.path.join(ASSET_IMG_DIR, "tile_ground_fill.png")).convert("RGBA")
    for x in range(0, 1280, 64):
        canvas.alpha_composite(tile_top, (x, 592))
        canvas.alpha_composite(tile_fill, (x, 656))

    sprites = [
        ("nopang_idle.png", (60, 464)),
        ("nopang_run1.png", (190, 464)),
        ("nopang_jump.png", (320, 410)),
        ("nopang_slash.png", (450, 464)),
        ("enemy_imp.png", (640, 480)),
        ("enemy_skeleton.png", (760, 464)),
        ("enemy_gargoyle.png", (880, 350)),
        ("enemy_brute.png", (980, 450)),
        ("boss_malakor.png", (1020, 140)),
        ("item_coin.png", (100, 220)),
        ("item_potion.png", (190, 220)),
        ("item_wonder_flower.png", (290, 210)),
        ("item_chest.png", (410, 220)),
        ("item_sword.png", (520, 220)),
        ("tile_question.png", (620, 220)),
        ("prop_shop_door.png", (720, 190)),
        ("prop_shrine.png", (850, 190)),
    ]
    for fn, pos in sprites:
        sp = Image.open(os.path.join(ASSET_IMG_DIR, fn)).convert("RGBA")
        canvas.alpha_composite(sp, pos)

    out_verify = os.path.join(BRAIN_DIR, "verify_sprites_on_dark.png")
    canvas.convert("RGB").save(out_verify)
    print(f"Saved sprite verification sheet: {out_verify}")


def main():
    # 1. Copy concept art showcase files
    concept_map = {
        "key_art_title": "key_art_title.jpg",
        "concept_nopang_sheet": "concept_nopang_sheet.jpg",
        "concept_world_gameplay": "concept_world_gameplay.jpg",
    }
    for prefix, dest_name in concept_map.items():
        src = find_brain_file(prefix)
        shutil.copy2(src, os.path.join(CONCEPT_DIR, dest_name))
        print(f"Copied concept art: {dest_name}")
    # Also copy key art into game assets for the Title Screen!
    title_src = find_brain_file("key_art_title")
    Image.open(title_src).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS).save(
        os.path.join(ASSET_IMG_DIR, "title_bg.jpg"), quality=88, optimize=True
    )

    # 2. Build seamless parallax backgrounds
    make_seamless_bg(find_brain_file("bg_stage1_cathedral"), os.path.join(ASSET_IMG_DIR, "bg_stage1.jpg"), darken=0.80)
    make_seamless_bg(find_brain_file("bg_stage2_catacombs"), os.path.join(ASSET_IMG_DIR, "bg_stage2.jpg"), darken=0.80)
    make_seamless_bg(find_brain_file("bg_stage3_eclipse"), os.path.join(ASSET_IMG_DIR, "bg_stage3.jpg"), darken=0.82)

    # 3. Extract Nopang 6-pose sprite sheet
    extract_grid_sprites(
        find_brain_file("nopang_sprite_sheet"),
        cols=3, rows=2,
        names=[
            "nopang_idle.png", "nopang_run1.png", "nopang_run2.png",
            "nopang_jump.png", "nopang_slash.png", "nopang_victory.png"
        ],
        target_size=(144, 136),
        bottom_align=True,
        rim_color=(140, 225, 255)
    )

    # 4. Extract 4 enemies
    extract_grid_sprites(
        find_brain_file("gothic_enemy_sprites_2x2"),
        cols=2, rows=2,
        names=["enemy_imp.png", "enemy_skeleton.png", "enemy_gargoyle.png", "enemy_brute.png"],
        target_size=(128, 128),
        bottom_align=True,
        rim_color=(255, 165, 110)
    )

    # 5. Extract Boss Lord Malakor
    boss_img = Image.open(find_brain_file("sprite_boss_malakor")).convert("RGB")
    boss_rgba = remove_chroma_green(boss_img)
    boss_fit = trim_and_fit(boss_rgba, 260, 260, pad=8, bottom_align=True)
    boss_fit = add_subtle_rim_glow(boss_fit, color=(255, 95, 55), alpha_strength=70)
    boss_fit.save(os.path.join(ASSET_IMG_DIR, "boss_malakor.png"))
    print("Saved boss_malakor.png")

    # 6. Extract 8 items/props
    extract_grid_sprites(
        find_brain_file("sprite_items"),
        cols=4, rows=2,
        names=[
            "item_coin.png", "item_potion.png", "item_wonder_flower.png", "item_chest.png",
            "item_sword.png", "tile_question.png", "prop_shop_door.png", "prop_shrine.png"
        ],
        target_size=(96, 96),
        bottom_align=False,
        rim_color=(255, 235, 150)
    )
    # Resize door & shrine slightly larger for crisp world presence, and tile_question to crisp 64x64
    for fn, sz, ba in [("prop_shop_door.png", (116, 128), True), ("prop_shrine.png", (88, 120), True), ("tile_question.png", (64, 64), False)]:
        src_items = Image.open(find_brain_file("sprite_items")).convert("RGB")
        w, h = src_items.size
        col_map = {"tile_question.png": (1, 1), "prop_shop_door.png": (2, 1), "prop_shrine.png": (3, 1)}
        c, r = col_map[fn]
        cell = src_items.crop((int(c * w / 4), int(r * h / 2), int((c + 1) * w / 4), int((r + 1) * h / 2)))
        rgba = remove_chroma_green(cell)
        fitted = trim_and_fit(rgba, sz[0], sz[1], pad=2 if fn == "tile_question.png" else 4, bottom_align=ba)
        fitted.save(os.path.join(ASSET_IMG_DIR, fn))

    # 7. Procedural high-contrast gothic tileset
    create_procedural_tiles()

    # 8. App launcher icons
    create_app_icons(os.path.join(ASSET_IMG_DIR, "nopang_idle.png"))

    # 9. Retro-gothic SFX WAVs
    generate_sfx()

    # 10. Verification contact sheet
    build_verification_sheet()
    print("ALL ASSETS BUILT SUCCESSFULLY!")


if __name__ == "__main__":
    main()
