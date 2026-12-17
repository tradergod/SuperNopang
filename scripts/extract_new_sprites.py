import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

BRAIN_DIR = r"C:\Users\nopha\.gemini\antigravity\brain\b0427ea0-34ed-4373-8a7a-3cade6cff322"
OUT_DIR = r"h:\Workspace\SuperNopang\game\assets\images"

SHEETS = {
    "princess": (
        os.path.join(BRAIN_DIR, "gen_princess_sheet_1797521493606.jpg"),
        2,
        [
            ("princess_captive.png", (200, 236), True, (215, 245, 255)),
            ("princess_freed.png",   (200, 236), True, (255, 240, 185)),
        ],
    ),
    "pets": (
        os.path.join(BRAIN_DIR, "gen_pets_sheet_1797521488938.jpg"),
        3,
        [
            ("pet_belli.png", (128, 128), False, (255, 236, 165)),
            ("pet_bony.png",  (128, 128), True,  (185, 242, 255)),
            ("pet_lulu.png",  (128, 128), False, (225, 200, 255)),
        ],
    ),
    "bosses": (
        os.path.join(BRAIN_DIR, "gen_bosses_sheet_v3_1797521601543.jpg"),
        3,
        [
            ("boss_valtor.png",  (280, 280), True,  (255, 185, 105)),
            ("boss_morgoth.png", (280, 280), True,  (180, 235, 255)),
            ("boss_lunaris.png", (280, 280), False, (225, 195, 255)),
        ],
    ),
}


def remove_chroma_green(img_rgb: Image.Image, spill_despill=True) -> Image.Image:
    arr = np.array(img_rgb.convert("RGBA"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    h, w = r.shape

    max_rb = np.maximum(r, b)
    green_excess = g - max_rb
    is_bg_candidate = (g > 105) & (green_excess > 32)

    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True; q.append((0, x))
        if is_bg_candidate[h - 1, x]:
            visited[h - 1, x] = True; q.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0]:
            visited[y, 0] = True; q.append((y, 0))
        if is_bg_candidate[y, w - 1]:
            visited[y, w - 1] = True; q.append((y, w - 1))

    # Interior green pockets (tiny holes inside iron chains, crown filigree, wing gaps)
    # None of these 8 sprites use green pigment, so any strong chroma-green pocket is background!
    pure_green = (g > 120) & (green_excess > 42)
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

    pad_v = np.pad(visited, 1, mode="constant", constant_values=True)
    near_bg = (
        pad_v[:-2, 1:-1] | pad_v[2:, 1:-1] | pad_v[1:-1, :-2] | pad_v[1:-1, 2:]
        | pad_v[:-2, :-2] | pad_v[:-2, 2:] | pad_v[2:, :-2] | pad_v[2:, 2:]
    )
    pad_n = np.pad(near_bg, 1, mode="constant", constant_values=True)
    near_bg2 = pad_n[:-2, 1:-1] | pad_n[2:, 1:-1] | pad_n[1:-1, :-2] | pad_n[1:-1, 2:]

    fringe = near_bg2 & (~visited)
    fringe_green = fringe & (green_excess > 10)
    alpha[fringe_green] = np.clip(255.0 - (green_excess[fringe_green] - 10.0) * 8.5, 0.0, 255.0)

    if spill_despill:
        spill_mask = near_bg2 & (g > max_rb)
        arr[spill_mask, 1] = np.minimum(arr[spill_mask, 1], max_rb[spill_mask] * 0.90 + 4.0)

    arr[:, :, 3] = alpha
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")


def find_split_xs(img_rgb: Image.Image, n_cols: int):
    """Automatically locate pure chroma-green vertical valley splits between sprites."""
    arr = np.array(img_rgb, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    non_green = ((g - np.maximum(r, b)) <= 45).sum(axis=0)
    w = arr.shape[1]
    xs = [0]
    for k in range(1, n_cols):
        center = int(round(w * k / n_cols))
        lo = max(1, center - int(w * 0.08))
        hi = min(w - 1, center + int(w * 0.08))
        best_x = lo + int(np.argmin(non_green[lo:hi]))
        xs.append(best_x)
    xs.append(w)
    return xs


def trim_and_fit(img_rgba: Image.Image, target_w, target_h, pad=6, bottom_align=True) -> Image.Image:
    # Ignore tiny stray dust pixels (alpha < 25) when computing bbox
    a = np.array(img_rgba.split()[3])
    mask = a >= 25
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return img_rgba
    bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    cropped = img_rgba.crop(bbox)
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


def add_subtle_rim_glow(img_rgba: Image.Image, color=(255, 255, 255), alpha_strength=58) -> Image.Image:
    a = img_rgba.split()[3]
    dilated = a.filter(ImageFilter.MaxFilter(5))
    glow_alpha = dilated.filter(ImageFilter.GaussianBlur(1.5))
    glow = Image.new("RGBA", img_rgba.size, color + (0,))
    ga = np.array(glow_alpha, dtype=np.float32) * (alpha_strength / 255.0)
    g_arr = np.array(glow)
    g_arr[:, :, 3] = np.clip(ga, 0, 255).astype(np.uint8)
    glow_img = Image.fromarray(g_arr, "RGBA")
    return Image.alpha_composite(glow_img, img_rgba)


for key, (src_path, n_cols, specs) in SHEETS.items():
    img = Image.open(src_path).convert("RGB")
    splits = find_split_xs(img, n_cols)
    print(f"[{key}] image={img.size} splits={splits}")
    for idx, (fname, size, bottom_align, rim_col) in enumerate(specs):
        cell = img.crop((splits[idx], 0, splits[idx + 1], img.size[1]))
        rgba = remove_chroma_green(cell)
        fitted = trim_and_fit(rgba, size[0], size[1], pad=6, bottom_align=bottom_align)
        fitted = add_subtle_rim_glow(fitted, color=rim_col, alpha_strength=58)
        out_path = os.path.join(OUT_DIR, fname)
        fitted.save(out_path, optimize=True)
        print(f"  -> saved {out_path} ({os.path.getsize(out_path)} bytes)")
