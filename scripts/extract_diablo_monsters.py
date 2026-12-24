"""
Super Nopang v1.2.0 — Diablo II/IV Monster Sprite Extraction Pipeline
Extracts all 23 transparent RGBA Diablo monster sprites from 7 Nano Banana concept sheets
using rembg (isnet-general-use neural matting, with cv2.grabCut fallback), edge feathering,
dark-fringe cleanup, and subtle world-signature dark gothic rim-lighting.

Also syncs sprites to UnityProject/Assets/Art/Images/ and generates a visual QA montage sheet.
"""

import os
import sys
import shutil
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

try:
    from rembg import remove as rembg_remove, new_session
    HAS_REMBG = True
except Exception:
    HAS_REMBG = False

BRAIN_DIR = r"C:\Users\nopha\.gemini\antigravity\brain\580b975b-cd95-4de8-8572-88d88bff1bb8"
OUT_DIR = r"h:\Workspace\SuperNopang\game\assets\images"
UNITY_DIR = r"h:\Workspace\SuperNopang\UnityProject\Assets\Art\Images"
MONTAGE_OUT = r"C:\Users\nopha\.gemini\antigravity\brain\40601950-bbb4-478f-a0c7-b8fbdbb34d35\scratch\diablo_monsters_montage.png"

# Each monster entry:
#   fname: output filename
#   crop: (x0, y0, x1, y1) in 1344x756 source image
#   size: (target_w, target_h) within 180..240px
#   bottom_align: bool (True for grounded, False for flying/wheel/floating)
#   flip_x: bool (True to standardize directional monsters to face RIGHT)
#   rim: (R, G, B) world-signature dark gothic rim-light
#   exclude_rects: list of (rx0, ry0, rx1, ry1) in FULL image coords to suppress neighbor overlap
#   keep_multi: bool (True if monster has detached floating pieces like orbs/stones/halo)
#   min_comp_ratio: float (minimum connected component area ratio vs largest component)
SHEETS = [
    (
        "W1_cathedral",
        os.path.join(BRAIN_DIR, "concept_w1_cathedral_1798041744155.jpg"),
        [
            {
                "fname": "enemy_gargoyle.png",
                "crop": (0, 120, 470, 736),
                "size": (216, 216),
                "bottom_align": False,
                "flip_x": False,
                "rim": (225, 48, 58),
                "exclude_rects": [],
                "keep_multi": False,
            },
            {
                "fname": "enemy_shield_templar.png",
                "crop": (468, 36, 912, 736),
                "size": (224, 224),
                "bottom_align": True,
                "flip_x": True,  # Tower shield faces RIGHT (front!)
                "rim": (240, 185, 82),
                "exclude_rects": [(842, 360, 912, 736), (892, 36, 912, 360)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_brute.png",
                "crop": (838, 72, 1344, 736),
                "size": (240, 240),
                "bottom_align": True,
                "flip_x": True,
                "rim": (235, 92, 42),
                "exclude_rects": [(838, 72, 875, 360)],
                "keep_multi": False,
            },
        ],
    ),
    (
        "W1_mobs5",
        os.path.join(BRAIN_DIR, "concept_w1_mobs5_1798042392307.jpg"),
        [
            {
                "fname": "enemy_imp.png",
                "crop": (4, 195, 326, 705),
                "size": (192, 192),
                "bottom_align": True,
                "flip_x": False,
                "rim": (235, 90, 50),
                "exclude_rects": [(295, 195, 326, 260)],
                "keep_multi": False,
                "preserve_fire_rect": (200, 238, 298, 392),
            },
            {
                "fname": "enemy_skeleton.png",
                "crop": (272, 24, 545, 712),
                "size": (208, 208),
                "bottom_align": True,
                "flip_x": True,
                "rim": (220, 185, 145),
                "exclude_rects": [(272, 265, 318, 712)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_cultist.png",
                "crop": (512, 195, 836, 728),
                "size": (204, 204),
                "bottom_align": True,
                "flip_x": False,
                "rim": (225, 45, 65),
                "exclude_rects": [(760, 445, 836, 728)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_ghoul.png",
                "crop": (752, 350, 1036, 728),
                "size": (196, 196),
                "bottom_align": True,
                "flip_x": False,
                "rim": (210, 145, 145),
                "exclude_rects": [(752, 350, 825, 420), (1012, 350, 1036, 555)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_blood_bat.png",
                "crop": (1012, 255, 1344, 708),
                "size": (208, 208),
                "bottom_align": False,
                "flip_x": False,
                "rim": (235, 42, 62),
                "exclude_rects": [],
                "keep_multi": False,
            },
        ],
    ),
    (
        "W2_storm_sky",
        os.path.join(BRAIN_DIR, "concept_w2_storm_sky_1798041778593.jpg"),
        [
            {
                "fname": "enemy_storm_wyvern.png",
                "crop": (0, 32, 542, 672),
                "size": (236, 236),
                "bottom_align": False,
                "flip_x": False,
                "rim": (72, 205, 255),
                "exclude_rects": [(455, 250, 542, 672), (392, 495, 470, 672)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_sky_lancer.png",
                "crop": (395, 82, 955, 702),
                "size": (232, 232),
                "bottom_align": False,
                "flip_x": True,  # Lance points forward-right!
                "rim": (92, 220, 255),
                "exclude_rects": [(395, 82, 535, 235)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_thunder_turret.png",
                "crop": (930, 110, 1335, 675),
                "size": (216, 216),
                "bottom_align": False,
                "flip_x": False,
                "rim": (82, 210, 255),
                "exclude_rects": [],
                "keep_multi": True,
                "min_comp_ratio": 0.008,
            },
        ],
    ),
    (
        "W3_blood_sea",
        os.path.join(BRAIN_DIR, "concept_w3_blood_sea_1798041813925.jpg"),
        [
            {
                "fname": "enemy_abyss_jelly.png",
                "crop": (15, 55, 442, 718),
                "size": (216, 216),
                "bottom_align": False,
                "flip_x": False,
                "rim": (90, 238, 248),
                "exclude_rects": [],
                "keep_multi": False,
            },
            {
                "fname": "enemy_blood_angler.png",
                "crop": (375, 100, 915, 736),
                "size": (228, 228),
                "bottom_align": False,
                "flip_x": False,
                "rim": (240, 68, 98),
                "exclude_rects": [(375, 100, 425, 440)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_coral_spitter.png",
                "crop": (882, 78, 1338, 715),
                "size": (220, 220),
                "bottom_align": True,
                "flip_x": True,  # Mouth faces RIGHT!
                "rim": (105, 228, 212),
                "exclude_rects": [(882, 78, 915, 310)],
                "keep_multi": False,
            },
        ],
    ),
    (
        "W4_hellforge",
        os.path.join(BRAIN_DIR, "concept_w4_hellforge_1798041872878.jpg"),
        [
            {
                "fname": "enemy_clockwork_saw.png",
                "crop": (20, 55, 488, 695),
                "size": (220, 220),
                "bottom_align": False,  # Centered for smooth spin!
                "flip_x": False,
                "rim": (255, 130, 42),
                "exclude_rects": [],
                "keep_multi": False,
            },
            {
                "fname": "enemy_slag_bomber.png",
                "crop": (475, 92, 888, 732),
                "size": (220, 220),
                "bottom_align": True,
                "flip_x": False,
                "rim": (255, 145, 40),
                "exclude_rects": [],
                "keep_multi": False,
            },
            {
                "fname": "enemy_forge_golem.png",
                "crop": (842, 35, 1335, 708),
                "size": (240, 240),
                "bottom_align": True,
                "flip_x": True,
                "rim": (255, 128, 36),
                "exclude_rects": [],
                "keep_multi": False,
            },
        ],
    ),
    (
        "W5_frost_necropolis",
        os.path.join(BRAIN_DIR, "concept_w5_frost_necropolis_1798041939299.jpg"),
        [
            {
                "fname": "enemy_frost_wraith.png",
                "crop": (10, 72, 488, 692),
                "size": (220, 220),
                "bottom_align": False,
                "flip_x": False,
                "rim": (125, 218, 255),
                "exclude_rects": [(335, 72, 488, 275)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_ice_bomber.png",
                "crop": (338, 36, 1008, 662),
                "size": (232, 232),
                "bottom_align": False,
                "flip_x": False,
                "rim": (140, 225, 255),
                "exclude_rects": [(338, 285, 475, 662), (912, 295, 1008, 662)],
                "keep_multi": False,
                "preserve_bright_rects": [(710, 62, 995, 285)],
            },
            {
                "fname": "enemy_frost_wendigo.png",
                "crop": (865, 92, 1332, 722),
                "size": (240, 240),
                "bottom_align": True,
                "flip_x": False,
                "rim": (130, 215, 255),
                "exclude_rects": [(865, 92, 995, 225)],
                "keep_multi": False,
            },
        ],
    ),
    (
        "W6_astral_void",
        os.path.join(BRAIN_DIR, "concept_w6_astral_void_1798041984759.jpg"),
        [
            {
                "fname": "enemy_void_blinker.png",
                "crop": (20, 78, 495, 732),
                "size": (224, 224),
                "bottom_align": True,
                "flip_x": False,
                "rim": (198, 95, 255),
                "exclude_rects": [(425, 78, 495, 330)],
                "keep_multi": False,
            },
            {
                "fname": "enemy_astral_orbiter.png",
                "crop": (425, 110, 920, 638),
                "size": (224, 224),
                "bottom_align": False,
                "flip_x": False,
                "rim": (185, 110, 255),
                "exclude_rects": [],
                "keep_multi": True,
                "min_comp_ratio": 0.015,
            },
            {
                "fname": "enemy_void_archon.png",
                "crop": (918, 0, 1332, 732),
                "size": (240, 240),
                "bottom_align": True,
                "flip_x": False,
                "rim": (220, 125, 255),
                "exclude_rects": [],
                "keep_multi": True,
                "min_comp_ratio": 0.008,
            },
        ],
    ),
]


def grabcut_fallback(crop_rgb: Image.Image) -> Image.Image:
    """OpenCV GrabCut fallback when rembg is unavailable."""
    bgr = cv2.cvtColor(np.array(crop_rgb), cv2.COLOR_RGB2BGR)
    h, w = bgr.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    rect = (max(4, int(w * 0.06)), max(4, int(h * 0.04)), max(8, int(w * 0.88)), max(8, int(h * 0.90)))
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(bgr, mask, rect, bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
    fg = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    fg = cv2.GaussianBlur(fg, (3, 3), 0.7)
    rgba = np.dstack([np.array(crop_rgb), fg])
    return Image.fromarray(rgba, "RGBA")


def refine_alpha_and_components(rgba: Image.Image, keep_multi=False, min_comp_ratio=0.012) -> Image.Image:
    """Clean stray low-alpha smoke/floor haze, filter unwanted edge fragments, and feather edges."""
    arr = np.array(rgba, dtype=np.uint8)
    alpha = arr[:, :, 3]
    h, w = alpha.shape

    # Suppress very faint dark smoke / floor mist (< 42) while keeping crisp soft edges
    alpha_f = alpha.astype(np.float32)
    alpha_f = np.clip((alpha_f - 36.0) / (245.0 - 36.0) * 255.0, 0.0, 255.0)
    alpha_clean = alpha_f.astype(np.uint8)

    # Connected component filtering on binary foreground
    bin_mask = (alpha_clean >= 48).astype(np.uint8)
    num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(bin_mask, connectivity=8)
    if num_labels > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        # Score each component by area * proximity to crop center so main monster always wins
        cx0, cy0 = w * 0.5, h * 0.52
        best_idx = 1
        best_score = -1.0
        for idx in range(1, num_labels):
            area = float(stats[idx, cv2.CC_STAT_AREA])
            dx = (centroids[idx][0] - cx0) / max(1.0, w)
            dy = (centroids[idx][1] - cy0) / max(1.0, h)
            dist = np.hypot(dx, dy)
            score = area * max(0.15, 1.25 - dist * 1.1)
            if score > best_score:
                best_score = score
                best_idx = idx
        main_area = float(stats[best_idx, cv2.CC_STAT_AREA])

        keep = np.zeros((h, w), dtype=np.uint8)
        keep[labels == best_idx] = 1
        if keep_multi:
            for idx in range(1, num_labels):
                if idx == best_idx:
                    continue
                area = float(stats[idx, cv2.CC_STAT_AREA])
                # Discard tiny noise or border-hugging scraps
                x_l = stats[idx, cv2.CC_STAT_LEFT]
                y_t = stats[idx, cv2.CC_STAT_TOP]
                cw_c = stats[idx, cv2.CC_STAT_WIDTH]
                ch_c = stats[idx, cv2.CC_STAT_HEIGHT]
                touches_lr_edge = (x_l <= 2) or (x_l + cw_c >= w - 2)
                if area >= main_area * min_comp_ratio and not (touches_lr_edge and area < main_area * 0.08):
                    keep[labels == idx] = 1
        else:
            # Allow close secondary pieces (e.g., thin detached weapon tip / wing tip) if large enough & away from L/R edge
            for idx in range(1, num_labels):
                if idx == best_idx:
                    continue
                area = float(stats[idx, cv2.CC_STAT_AREA])
                x_l = stats[idx, cv2.CC_STAT_LEFT]
                cw_c = stats[idx, cv2.CC_STAT_WIDTH]
                touches_lr_edge = (x_l <= 2) or (x_l + cw_c >= w - 2)
                if area >= main_area * 0.035 and not touches_lr_edge:
                    keep[labels == idx] = 1

        # Slight dilation on keep mask so soft anti-aliased edge pixels around kept components survive
        keep_dil = cv2.dilate(keep, np.ones((5, 5), np.uint8), iterations=1)
        alpha_clean = np.where(keep_dil > 0, alpha_clean, 0).astype(np.uint8)

    # Subtle 1px edge feathering for crisp anti-aliased silhouette
    alpha_blur = cv2.GaussianBlur(alpha_clean, (3, 3), 0.55)
    # Keep solid interior opaque, feather only boundary band
    interior = cv2.erode((alpha_clean >= 220).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1)
    alpha_final = np.where(interior > 0, alpha_clean, alpha_blur)

    arr[:, :, 3] = alpha_final
    return Image.fromarray(arr, "RGBA")


def trim_and_fit(img_rgba: Image.Image, target_w: int, target_h: int, pad=8, bottom_align=True) -> Image.Image:
    a = np.array(img_rgba.split()[3])
    ys, xs = np.where(a >= 30)
    if len(xs) == 0:
        return img_rgba.resize((target_w, target_h), Image.Resampling.LANCZOS)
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


def apply_diablo_rim_light(img_rgba: Image.Image, rim_rgb=(220, 60, 60), glow_strength=66) -> Image.Image:
    """Apply crisp 1.5px dark ink outline + subtle world-themed Diablo rim-light for dark-stage readability."""
    a = img_rgba.split()[3]
    # 1) Subtle outer world-color rim glow
    dilated_glow = a.filter(ImageFilter.MaxFilter(5))
    glow_alpha = dilated_glow.filter(ImageFilter.GaussianBlur(1.8))
    ga = np.array(glow_alpha, dtype=np.float32) * (glow_strength / 255.0)
    glow_arr = np.zeros((img_rgba.height, img_rgba.width, 4), dtype=np.uint8)
    glow_arr[:, :, 0] = rim_rgb[0]
    glow_arr[:, :, 1] = rim_rgb[1]
    glow_arr[:, :, 2] = rim_rgb[2]
    glow_arr[:, :, 3] = np.clip(ga, 0, 255).astype(np.uint8)
    glow_img = Image.fromarray(glow_arr, "RGBA")

    # 2) Tight 1px dark gothic ink outline directly behind sprite edge
    ink_alpha = np.array(a.filter(ImageFilter.MaxFilter(3)), dtype=np.float32) * 0.85
    ink_arr = np.zeros((img_rgba.height, img_rgba.width, 4), dtype=np.uint8)
    ink_arr[:, :, 0] = 10
    ink_arr[:, :, 1] = 6
    ink_arr[:, :, 2] = 14
    ink_arr[:, :, 3] = np.clip(ink_alpha, 0, 255).astype(np.uint8)
    ink_img = Image.fromarray(ink_arr, "RGBA")

    # 3) Slight contrast & vibrance boost on sprite RGB so dark Diablo armor reads clearly at game scale
    s_arr = np.array(img_rgba, dtype=np.float32)
    rgb = s_arr[:, :, :3]
    rgb = np.clip((rgb - 12.0) * 1.08 + 16.0, 0.0, 255.0)
    s_arr[:, :, :3] = rgb
    boosted = Image.fromarray(s_arr.astype(np.uint8), "RGBA")

    out = Image.alpha_composite(glow_img, ink_img)
    out = Image.alpha_composite(out, boosted)
    return out


def make_checkerboard(w, h, cell=14):
    yy, xx = np.indices((h, w))
    c = ((xx // cell) + (yy // cell)) % 2
    bg = np.where(c[:, :, None] == 0, [52, 54, 64, 255], [34, 36, 44, 255]).astype(np.uint8)
    return Image.fromarray(bg, "RGBA")


def build_montage(results, out_path):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    cols = 6
    rows = (len(results) + cols - 1) // cols
    tile_w, tile_h = 250, 276
    canvas = Image.new("RGBA", (cols * tile_w, rows * tile_h), (16, 12, 24, 255))
    draw = ImageDraw.Draw(canvas)

    for idx, (fname, img_path, size_bytes) in enumerate(results):
        r, c = divmod(idx, cols)
        x0, y0 = c * tile_w, r * tile_h
        # Checkerboard top half, dark gothic dungeon bottom half to verify transparency on BOTH!
        chk = make_checkerboard(tile_w - 8, tile_h - 36, cell=12)
        canvas.paste(chk, (x0 + 4, y0 + 4))
        spr = Image.open(img_path).convert("RGBA")
        # Fit nicely inside 236x236 box
        sw, sh = spr.size
        ox = x0 + 4 + (tile_w - 8 - sw) // 2
        oy = y0 + 4 + (tile_h - 36 - sh) // 2
        canvas.alpha_composite(spr, (ox, oy))
        draw.rectangle([x0 + 4, y0 + 4, x0 + tile_w - 5, y0 + tile_h - 33], outline=(180, 145, 78, 255), width=2)
        label = f"{fname.replace('enemy_', '').replace('.png', '')} ({sw}x{sh}, {size_bytes//1024}KB)"
        draw.text((x0 + 10, y0 + tile_h - 26), label, fill=(255, 232, 168, 255))

    canvas.convert("RGB").save(out_path, quality=94)
    print(f"[MONTAGE] Saved visual QA sheet -> {out_path}")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    session = None
    if HAS_REMBG:
        model_name = os.environ.get("REMBG_MODEL", "isnet-general-use")
        print(f"[INIT] Loading rembg session: {model_name} ...")
        session = new_session(model_name)
    else:
        print("[INIT] rembg not installed; using OpenCV GrabCut fallback.")

    only_set = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    results = []
    for sheet_name, src_path, monsters in SHEETS:
        if not os.path.exists(src_path):
            print(f"[ERROR] Missing source sheet: {src_path}")
            sys.exit(1)
        src_img = None
        for spec in monsters:
            fname = spec["fname"]
            out_path = os.path.join(OUT_DIR, fname)
            if only_set and fname not in only_set and fname.replace("enemy_", "").replace(".png", "") not in only_set:
                if os.path.exists(out_path):
                    results.append((fname, out_path, os.path.getsize(out_path)))
                    continue
            if src_img is None:
                src_img = Image.open(src_path).convert("RGB")
                print(f"\n=== Sheet: {sheet_name} ({src_img.size}) ===")
            x0, y0, x1, y1 = spec["crop"]
            cell = src_img.crop((x0, y0, x1, y1)).copy()

            # Pre-mask excluded neighbor overlap rectangles to neutral dark backdrop so rembg ignores neighbors
            if spec.get("exclude_rects"):
                c_arr = np.array(cell)
                # Sample median dark border color of crop for clean suppression
                border_px = np.vstack([c_arr[0, :, :], c_arr[-1, :, :]])
                fill_col = np.percentile(border_px, 15, axis=0).astype(np.uint8)
                for (rx0, ry0, rx1, ry1) in spec["exclude_rects"]:
                    lx0 = max(0, rx0 - x0)
                    ly0 = max(0, ry0 - y0)
                    lx1 = min(cell.width, rx1 - x0)
                    ly1 = min(cell.height, ry1 - y0)
                    if lx1 > lx0 and ly1 > ly0:
                        c_arr[ly0:ly1, lx0:lx1] = fill_col
                cell = Image.fromarray(c_arr, "RGB")

            if HAS_REMBG and session is not None:
                rgba = rembg_remove(cell, session=session)
                if not isinstance(rgba, Image.Image):
                    rgba = Image.fromarray(rgba)
                rgba = rgba.convert("RGBA")
            else:
                rgba = grabcut_fallback(cell)

            # Zero out alpha strictly inside exclude_rects too (belt-and-suspenders!)
            if spec.get("exclude_rects"):
                r_arr = np.array(rgba)
                for (rx0, ry0, rx1, ry1) in spec["exclude_rects"]:
                    lx0 = max(0, rx0 - x0)
                    ly0 = max(0, ry0 - y0)
                    lx1 = min(rgba.width, rx1 - x0)
                    ly1 = min(rgba.height, ry1 - y0)
                    if lx1 > lx0 and ly1 > ly0:
                        r_arr[ly0:ly1, lx0:lx1, 3] = 0
                rgba = Image.fromarray(r_arr, "RGBA")

            # Preserve glowing fire/flame pixels (e.g. imp's burning torch) with original RGB intact
            if spec.get("preserve_fire_rect"):
                fx0, fy0, fx1, fy1 = spec["preserve_fire_rect"]
                lx0 = max(0, fx0 - x0); ly0 = max(0, fy0 - y0)
                lx1 = min(rgba.width, fx1 - x0); ly1 = min(rgba.height, fy1 - y0)
                if lx1 > lx0 and ly1 > ly0:
                    r_arr = np.array(rgba)
                    sub_rgb = np.array(cell)[ly0:ly1, lx0:lx1].astype(np.float32)
                    r_ch, g_ch, b_ch = sub_rgb[:, :, 0], sub_rgb[:, :, 1], sub_rgb[:, :, 2]
                    fire_score = np.clip((r_ch - b_ch - 52.0) * 2.5, 0.0, 255.0)
                    fire_alpha = np.where((r_ch > 135) & (r_ch - b_ch > 60), fire_score, 0.0).astype(np.uint8)
                    fire_alpha = cv2.GaussianBlur(fire_alpha, (3, 3), 0.7)
                    take_fire = fire_alpha > r_arr[ly0:ly1, lx0:lx1, 3]
                    r_arr[ly0:ly1, lx0:lx1, :3] = np.where(take_fire[:, :, None], sub_rgb.astype(np.uint8), r_arr[ly0:ly1, lx0:lx1, :3])
                    r_arr[ly0:ly1, lx0:lx1, 3] = np.maximum(r_arr[ly0:ly1, lx0:lx1, 3], fire_alpha)
                    rgba = Image.fromarray(r_arr, "RGBA")

            # Preserve bright skeletal/icy wings or daggers against dark backdrop (e.g. ice_bomber right wing)
            if spec.get("preserve_bright_rects"):
                r_arr = np.array(rgba)
                cell_rgb = np.array(cell)
                for (bx0, by0, bx1, by1) in spec["preserve_bright_rects"]:
                    lx0 = max(0, bx0 - x0); ly0 = max(0, by0 - y0)
                    lx1 = min(rgba.width, bx1 - x0); ly1 = min(rgba.height, by1 - y0)
                    if lx1 > lx0 and ly1 > ly0:
                        sub = cell_rgb[ly0:ly1, lx0:lx1]
                        gray = cv2.cvtColor(sub, cv2.COLOR_RGB2GRAY)
                        # Dark snow sky is < 52; icy bone wings & icicle spear are > 68
                        mask = ((gray > 68) & (sub[:, :, 2] > 68)).astype(np.uint8) * 255
                        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
                        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
                        mask = cv2.GaussianBlur(mask, (3, 3), 0.6)
                        take = mask > r_arr[ly0:ly1, lx0:lx1, 3]
                        r_arr[ly0:ly1, lx0:lx1, :3] = np.where(take[:, :, None], sub, r_arr[ly0:ly1, lx0:lx1, :3])
                        r_arr[ly0:ly1, lx0:lx1, 3] = np.maximum(r_arr[ly0:ly1, lx0:lx1, 3], mask)
                rgba = Image.fromarray(r_arr, "RGBA")

            rgba = refine_alpha_and_components(
                rgba,
                keep_multi=spec.get("keep_multi", False),
                min_comp_ratio=spec.get("min_comp_ratio", 0.012),
            )
            if spec.get("flip_x", False):
                rgba = rgba.transpose(Image.Transpose.FLIP_LEFT_RIGHT)

            tw, th = spec["size"]
            fitted = trim_and_fit(rgba, tw, th, pad=8, bottom_align=spec.get("bottom_align", True))
            final_img = apply_diablo_rim_light(fitted, rim_rgb=spec["rim"], glow_strength=64)

            out_path = os.path.join(OUT_DIR, fname)
            final_img.save(out_path, format="PNG", optimize=True)
            fsize = os.path.getsize(out_path)
            print(f"  -> {fname:26s} {tw}x{th}  {fsize:6d} bytes")
            results.append((fname, out_path, fsize))

    # Sync enemy_*.png to UnityProject/Assets/Art/Images/
    if os.path.isdir(UNITY_DIR):
        synced = 0
        for fname, out_path, _ in results:
            dst = os.path.join(UNITY_DIR, fname)
            shutil.copy2(out_path, dst)
            synced += 1
        print(f"\n[UNITY] Synced {synced} Diablo monster sprites to {UNITY_DIR}")

    total_kb = sum(sz for _, _, sz in results) / 1024.0
    print(f"\n[DONE] Extracted {len(results)} sprites (total {total_kb:.1f} KB)")
    build_montage(results, MONTAGE_OUT)


if __name__ == "__main__":
    main()
