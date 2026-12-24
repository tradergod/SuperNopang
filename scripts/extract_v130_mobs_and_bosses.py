"""
Super Nopang v1.3.0 — Full Diablo II/IV Bestiary & 3-Phase Colossal Boss Sprite Pipeline
Extracts:
  - 25 new World 2~6 regular mobs from 5 Nano Banana 3 concept sheets -> game/assets/images/enemy_w{2..6}_*.png
  - 15 colossal 3-phase World Final Boss forms (W1 Carmine ~ W5 Bergar) -> game/assets/images/boss_w{1..5}_*_p{1..3}.png
  - 3 colossal 3-phase World 6 Final Boss forms (Astral Eclipse) composited from verified Nano Banana 3 W6 cosmic-horror elements -> boss_w6_astral_p{1..3}.png
Also syncs to UnityProject/Assets/Art/Images/ and generates 2 visual QA montage sheets (mobs25 + bosses18).
"""

import math
import os
import sys
import shutil
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

from rembg import remove as rembg_remove, new_session

BRAIN_DIR = r"C:\Users\nopha\.gemini\antigravity\brain\5946c9a1-8285-47c2-949a-9edf6c24b299"
OUT_DIR = r"h:\Workspace\SuperNopang\game\assets\images"
UNITY_DIR = r"h:\Workspace\SuperNopang\UnityProject\Assets\Art\Images"
SCRATCH_DIR = os.path.join(BRAIN_DIR, "scratch")
MONTAGE_MOBS = os.path.join(SCRATCH_DIR, "v130_mobs25_montage.png")
MONTAGE_BOSSES = os.path.join(SCRATCH_DIR, "v130_bosses18_montage.png")

MOB_SHEETS = [
    (
        "W2_mobs5",
        os.path.join(BRAIN_DIR, "concept_w2_mobs5_1798074631037.jpg"),
        [
            {"fname": "enemy_w2_wyrmling.png", "crop": (8, 175, 315, 575), "size": (208, 208), "bottom_align": False, "flip_x": False, "rim": (72, 205, 255), "keep_multi": False},
            {"fname": "enemy_w2_harpy.png",    "crop": (280, 240, 565, 628), "size": (216, 216), "bottom_align": True,  "flip_x": True,  "rim": (96, 215, 255), "keep_multi": False},
            {"fname": "enemy_w2_wisp.png",     "crop": (510, 125, 795, 515), "size": (204, 204), "bottom_align": False, "flip_x": False, "rim": (90, 225, 255), "keep_multi": True, "min_comp_ratio": 0.008},
            {"fname": "enemy_w2_gargoyle.png", "crop": (750, 225, 1072, 648), "size": (220, 220), "bottom_align": True,  "flip_x": False, "rim": (82, 200, 250), "keep_multi": False},
            {"fname": "enemy_w2_zealot.png",   "crop": (1012, 118, 1322, 650), "size": (220, 220), "bottom_align": True, "flip_x": True,  "rim": (110, 220, 255), "keep_multi": False},
        ],
    ),
    (
        "W3_mobs5",
        os.path.join(BRAIN_DIR, "concept_w3_mobs5_1798074636697.jpg"),
        [
            {"fname": "enemy_w3_mariner.png", "crop": (18, 205, 368, 648), "size": (216, 216), "bottom_align": True,  "flip_x": False, "rim": (75, 232, 220), "keep_multi": False},
            {"fname": "enemy_w3_puffer.png",  "crop": (252, 130, 558, 450), "size": (204, 204), "bottom_align": False, "flip_x": False, "rim": (235, 68, 92),  "keep_multi": False},
            {"fname": "enemy_w3_crab.png",    "crop": (462, 328, 882, 644), "size": (224, 210), "bottom_align": True,  "flip_x": False, "rim": (220, 62, 78),  "keep_multi": False},
            {"fname": "enemy_w3_siren.png",   "crop": (795, 130, 1085, 565), "size": (212, 220), "bottom_align": False, "flip_x": False, "rim": (90, 245, 240), "keep_multi": False},
            {"fname": "enemy_w3_eel.png",     "crop": (1035, 205, 1322, 640), "size": (216, 216), "bottom_align": True, "flip_x": True,  "rim": (230, 58, 82),  "keep_multi": False},
        ],
    ),
    (
        "W4_mobs5",
        os.path.join(BRAIN_DIR, "concept_w4_mobs5_1798074665890.jpg"),
        [
            {"fname": "enemy_w4_cinder_imp.png", "crop": (18, 265, 286, 628), "size": (204, 204), "bottom_align": True,  "flip_x": False, "rim": (255, 132, 42), "keep_multi": False, "preserve_fire_rect": (202, 365, 286, 480)},
            {"fname": "enemy_w4_automaton.png",  "crop": (275, 200, 570, 635), "size": (224, 224), "bottom_align": True,  "flip_x": False, "rim": (245, 145, 58), "keep_multi": False},
            {"fname": "enemy_w4_salamander.png", "crop": (545, 365, 875, 644), "size": (220, 196), "bottom_align": True,  "flip_x": False, "rim": (255, 115, 32), "keep_multi": False},
            {"fname": "enemy_w4_hellbat.png",    "crop": (792, 130, 1110, 540), "size": (216, 216), "bottom_align": False, "flip_x": False, "rim": (245, 108, 42), "keep_multi": False},
            {"fname": "enemy_w4_slag_horror.png","crop": (952, 365, 1332, 648), "size": (220, 204), "bottom_align": True,  "flip_x": True,  "rim": (255, 130, 36), "keep_multi": False, "preserve_fire_rect": (1020, 365, 1265, 640)},
        ],
    ),
    (
        "W5_mobs5",
        os.path.join(BRAIN_DIR, "concept_w5_mobs5_1798074635497.jpg"),
        [
            {"fname": "enemy_w5_draugr.png",   "crop": (30, 200, 345, 615), "size": (216, 216), "bottom_align": True, "flip_x": False, "rim": (125, 215, 255), "keep_multi": False},
            {"fname": "enemy_w5_direwolf.png", "crop": (225, 335, 520, 612), "size": (212, 196), "bottom_align": True, "flip_x": False, "rim": (125, 215, 255), "keep_multi": False, "exclude_rects": [(225, 335, 338, 398)]},
            {"fname": "enemy_w5_spider.png",   "crop": (508, 358, 822, 618), "size": (216, 200), "bottom_align": True, "flip_x": False, "rim": (145, 228, 255), "keep_multi": False},
            {"fname": "enemy_w5_lich.png",     "crop": (765, 185, 1035, 618), "size": (216, 224), "bottom_align": True, "flip_x": True,  "rim": (110, 220, 255), "keep_multi": False},
            {"fname": "enemy_w5_beetle.png",   "crop": (1015, 355, 1336, 628), "size": (216, 200), "bottom_align": True, "flip_x": True,  "rim": (135, 222, 255), "keep_multi": False},
        ],
    ),
    (
        "W6_mobs5",
        os.path.join(BRAIN_DIR, "concept_w6_mobs5_1798074635934.jpg"),
        [
            {"fname": "enemy_w6_crawler.png", "crop": (8, 300, 360, 665), "size": (216, 208), "bottom_align": True,  "flip_x": False, "rim": (186, 108, 255), "keep_multi": False},
            {"fname": "enemy_w6_archer.png",  "crop": (310, 95, 625, 625), "size": (220, 224), "bottom_align": False, "flip_x": False, "rim": (218, 102, 255), "keep_multi": False, "preserve_glow_rect": (410, 105, 615, 445)},
            {"fname": "enemy_w6_hound.png",   "crop": (540, 340, 868, 672), "size": (216, 204), "bottom_align": True,  "flip_x": True,  "rim": (245, 182, 68),  "keep_multi": False},
            {"fname": "enemy_w6_priest.png",  "crop": (835, 155, 1132, 662), "size": (216, 224), "bottom_align": True,  "flip_x": True,  "rim": (210, 125, 255), "keep_multi": False},
            {"fname": "enemy_w6_blade.png",   "crop": (1095, 145, 1320, 650), "size": (200, 224), "bottom_align": False, "flip_x": False, "rim": (185, 98, 255),  "keep_multi": True, "min_comp_ratio": 0.008},
        ],
    ),
]

BOSS_SHEETS = [
    (
        "Boss_W1_Carmine",
        os.path.join(BRAIN_DIR, "concept_boss_w1_carmine_3phase_1798075181833.jpg"),
        [
            {"fname": "boss_w1_carmine_p1.png", "crop": (18, 208, 355, 692),  "size": (320, 356), "bottom_align": True,  "flip_x": False, "rim": (235, 58, 68),  "keep_multi": False},
            {"fname": "boss_w1_carmine_p2.png", "crop": (335, 86, 916, 686),  "size": (410, 420), "bottom_align": False, "flip_x": False, "rim": (248, 66, 78),  "keep_multi": False, "exclude_rects": [(840, 86, 916, 240)]},
            {"fname": "boss_w1_carmine_p3.png", "crop": (846, 5, 1338, 718),  "size": (490, 510), "bottom_align": True,  "flip_x": False, "rim": (255, 82, 54),  "keep_multi": False, "exclude_rects": [(846, 102, 915, 142)], "preserve_fire_rect": (850, 10, 1335, 700)},
        ],
    ),
    (
        "Boss_W2_Azrakal",
        os.path.join(BRAIN_DIR, "concept_boss_w2_azrakal_3phase_1798075180318.jpg"),
        [
            {"fname": "boss_w2_azrakal_p1.png", "crop": (0, 175, 405, 650),   "size": (340, 320), "bottom_align": False, "flip_x": True,  "rim": (78, 212, 255), "keep_multi": False},
            {"fname": "boss_w2_azrakal_p2.png", "crop": (315, 75, 845, 685),  "size": (420, 405), "bottom_align": False, "flip_x": True,  "rim": (96, 224, 255), "keep_multi": False, "exclude_rects": [(760, 75, 845, 250)]},
            {"fname": "boss_w2_azrakal_p3.png", "crop": (768, 5, 1344, 695),  "size": (510, 490), "bottom_align": False, "flip_x": False, "rim": (125, 225, 255), "keep_multi": True, "min_comp_ratio": 0.006},
        ],
    ),
    (
        "Boss_W3_Kraken",
        os.path.join(BRAIN_DIR, "concept_boss_w3_kraken_3phase_1798075181940.jpg"),
        [
            {"fname": "boss_w3_kraken_p1.png", "crop": (25, 245, 450, 695),   "size": (340, 340), "bottom_align": False, "flip_x": False, "rim": (80, 232, 228), "keep_multi": False},
            {"fname": "boss_w3_kraken_p2.png", "crop": (435, 140, 880, 675),  "size": (420, 420), "bottom_align": False, "flip_x": False, "rim": (96, 240, 235), "keep_multi": False},
            {"fname": "boss_w3_kraken_p3.png", "crop": (868, 18, 1344, 725),  "size": (500, 505), "bottom_align": True,  "flip_x": False, "rim": (235, 66, 92),  "keep_multi": False},
        ],
    ),
    (
        "Boss_W4_Hephaisto",
        os.path.join(BRAIN_DIR, "concept_boss_w4_hephaisto_3phase_1798075244759.jpg"),
        [
            {"fname": "boss_w4_hephaisto_p1.png", "crop": (18, 258, 405, 648),  "size": (330, 350), "bottom_align": True, "flip_x": False, "rim": (255, 132, 42), "keep_multi": False},
            {"fname": "boss_w4_hephaisto_p2.png", "crop": (390, 148, 865, 665), "size": (420, 430), "bottom_align": True, "flip_x": False, "rim": (255, 148, 48), "keep_multi": False, "preserve_fire_rect": (490, 150, 840, 400)},
            {"fname": "boss_w4_hephaisto_p3.png", "crop": (842, 24, 1344, 675), "size": (500, 515), "bottom_align": True, "flip_x": False, "rim": (255, 172, 52), "keep_multi": False, "preserve_fire_rect": (880, 25, 1300, 560)},
        ],
    ),
    (
        "Boss_W5_Bergar",
        os.path.join(BRAIN_DIR, "concept_boss_w5_bergar_3phase_1798075245979.jpg"),
        [
            {"fname": "boss_w5_bergar_p1.png", "crop": (25, 282, 455, 690),   "size": (350, 330), "bottom_align": True,  "flip_x": True,  "rim": (125, 222, 255), "keep_multi": False},
            {"fname": "boss_w5_bergar_p2.png", "crop": (368, 222, 865, 690),  "size": (430, 415), "bottom_align": True,  "flip_x": False, "rim": (138, 232, 255), "keep_multi": False, "exclude_rects": [(760, 222, 865, 330)]},
            {"fname": "boss_w5_bergar_p3.png", "crop": (768, 32, 1344, 715),  "size": (515, 495), "bottom_align": False, "flip_x": True,  "rim": (148, 238, 255), "keep_multi": True, "min_comp_ratio": 0.005},
        ],
    ),
]


def refine_alpha_and_components(rgba: Image.Image, keep_multi=False, min_comp_ratio=0.012) -> Image.Image:
    arr = np.array(rgba, dtype=np.uint8)
    alpha = arr[:, :, 3]
    binary = (alpha >= 28).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(binary, connectivity=8)
    if num_labels > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        max_area = int(areas.max())
        keep_mask = np.zeros_like(binary)
        for lbl_idx in range(1, num_labels):
            area = int(stats[lbl_idx, cv2.CC_STAT_AREA])
            if keep_multi:
                if area >= max(36, int(max_area * min_comp_ratio)):
                    keep_mask[labels == lbl_idx] = 1
            else:
                if area == max_area or area >= max(160, int(max_area * 0.06)):
                    keep_mask[labels == lbl_idx] = 1
        alpha = np.where(keep_mask == 1, alpha, 0).astype(np.uint8)

    # Gentle edge feathering and dark halo defringe
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0.55)
    alpha = np.where(alpha < 14, 0, alpha).astype(np.uint8)
    arr[:, :, 3] = alpha
    return Image.fromarray(arr, "RGBA")


def trim_and_fit(img_rgba: Image.Image, target_w: int, target_h: int, pad=10, bottom_align=True) -> Image.Image:
    a = np.array(img_rgba.split()[3])
    ys, xs = np.where(a >= 24)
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
    a = img_rgba.split()[3]
    # Crisp 2px dark gothic ink outline
    ink_dil = a.filter(ImageFilter.MaxFilter(5))
    ink = Image.new("RGBA", img_rgba.size, (14, 8, 20, 0))
    i_arr = np.array(ink)
    i_arr[:, :, 3] = np.clip(np.array(ink_dil, dtype=np.float32) * 0.85, 0, 255).astype(np.uint8)
    ink_img = Image.fromarray(i_arr, "RGBA")

    # Signature colored rim glow
    glow_dil = a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2.6))
    glow = Image.new("RGBA", img_rgba.size, rim_rgb + (0,))
    g_arr = np.array(glow)
    g_arr[:, :, 3] = np.clip(np.array(glow_dil, dtype=np.float32) * (glow_strength / 255.0), 0, 255).astype(np.uint8)
    glow_img = Image.fromarray(g_arr, "RGBA")

    # Subtle contrast boost for gameplay readability
    s_arr = np.array(img_rgba, dtype=np.float32)
    rgb = np.clip((s_arr[:, :, :3] - 10.0) * 1.08 + 14.0, 0.0, 255.0)
    s_arr[:, :, :3] = rgb
    boosted = Image.fromarray(s_arr.astype(np.uint8), "RGBA")

    out = Image.alpha_composite(glow_img, ink_img)
    out = Image.alpha_composite(out, boosted)
    return out


def extract_one(src_img: Image.Image, spec: dict, session) -> Image.Image:
    x0, y0, x1, y1 = spec["crop"]
    cell = src_img.crop((x0, y0, x1, y1)).copy()
    if spec.get("exclude_rects"):
        c_arr = np.array(cell)
        border_px = np.vstack([c_arr[0, :, :], c_arr[-1, :, :]])
        fill_col = np.percentile(border_px, 15, axis=0).astype(np.uint8)
        for (rx0, ry0, rx1, ry1) in spec["exclude_rects"]:
            lx0 = max(0, rx0 - x0); ly0 = max(0, ry0 - y0)
            lx1 = min(cell.width, rx1 - x0); ly1 = min(cell.height, ry1 - y0)
            if lx1 > lx0 and ly1 > ly0:
                c_arr[ly0:ly1, lx0:lx1] = fill_col
        cell = Image.fromarray(c_arr, "RGB")

    rgba = rembg_remove(cell, session=session)
    if not isinstance(rgba, Image.Image):
        rgba = Image.fromarray(rgba)
    rgba = rgba.convert("RGBA")

    if spec.get("exclude_rects"):
        r_arr = np.array(rgba)
        for (rx0, ry0, rx1, ry1) in spec["exclude_rects"]:
            lx0 = max(0, rx0 - x0); ly0 = max(0, ry0 - y0)
            lx1 = min(rgba.width, rx1 - x0); ly1 = min(rgba.height, ry1 - y0)
            if lx1 > lx0 and ly1 > ly0:
                r_arr[ly0:ly1, lx0:lx1, 3] = 0
        rgba = Image.fromarray(r_arr, "RGBA")

    if spec.get("preserve_fire_rect"):
        fx0, fy0, fx1, fy1 = spec["preserve_fire_rect"]
        lx0 = max(0, fx0 - x0); ly0 = max(0, fy0 - y0)
        lx1 = min(rgba.width, fx1 - x0); ly1 = min(rgba.height, fy1 - y0)
        if lx1 > lx0 and ly1 > ly0:
            r_arr = np.array(rgba)
            sub_rgb = np.array(cell)[ly0:ly1, lx0:lx1].astype(np.float32)
            r_ch, g_ch, b_ch = sub_rgb[:, :, 0], sub_rgb[:, :, 1], sub_rgb[:, :, 2]
            fire_score = np.clip((r_ch - b_ch - 52.0) * 2.4, 0.0, 255.0)
            fire_alpha = np.where((r_ch > 138) & (r_ch - b_ch > 58), fire_score, 0.0).astype(np.uint8)
            fire_alpha = cv2.GaussianBlur(fire_alpha, (3, 3), 0.7)
            take = fire_alpha > r_arr[ly0:ly1, lx0:lx1, 3]
            r_arr[ly0:ly1, lx0:lx1, :3] = np.where(take[:, :, None], sub_rgb.astype(np.uint8), r_arr[ly0:ly1, lx0:lx1, :3])
            r_arr[ly0:ly1, lx0:lx1, 3] = np.maximum(r_arr[ly0:ly1, lx0:lx1, 3], fire_alpha)
            rgba = Image.fromarray(r_arr, "RGBA")

    if spec.get("preserve_glow_rect"):
        gx0, gy0, gx1, gy1 = spec["preserve_glow_rect"]
        lx0 = max(0, gx0 - x0); ly0 = max(0, gy0 - y0)
        lx1 = min(rgba.width, gx1 - x0); ly1 = min(rgba.height, gy1 - y0)
        if lx1 > lx0 and ly1 > ly0:
            r_arr = np.array(rgba)
            sub_rgb = np.array(cell)[ly0:ly1, lx0:lx1].astype(np.float32)
            r_ch, g_ch, b_ch = sub_rgb[:, :, 0], sub_rgb[:, :, 1], sub_rgb[:, :, 2]
            mag_score = np.clip(((r_ch + b_ch) * 0.5 - g_ch - 32.0) * 3.0, 0.0, 255.0)
            mag_alpha = np.where((b_ch > 135) & (r_ch > 110) & ((r_ch + b_ch) * 0.5 - g_ch > 35), mag_score, 0.0).astype(np.uint8)
            mag_alpha = cv2.GaussianBlur(mag_alpha, (3, 3), 0.7)
            take = mag_alpha > r_arr[ly0:ly1, lx0:lx1, 3]
            r_arr[ly0:ly1, lx0:lx1, :3] = np.where(take[:, :, None], sub_rgb.astype(np.uint8), r_arr[ly0:ly1, lx0:lx1, :3])
            r_arr[ly0:ly1, lx0:lx1, 3] = np.maximum(r_arr[ly0:ly1, lx0:lx1, 3], mag_alpha)
            rgba = Image.fromarray(r_arr, "RGBA")

    rgba = refine_alpha_and_components(
        rgba,
        keep_multi=spec.get("keep_multi", False),
        min_comp_ratio=spec.get("min_comp_ratio", 0.012),
    )
    if spec.get("flip_x", False):
        rgba = rgba.transpose(Image.Transpose.FLIP_LEFT_RIGHT)

    tw, th = spec["size"]
    fitted = trim_and_fit(rgba, tw, th, pad=10, bottom_align=spec.get("bottom_align", True))
    return apply_diablo_rim_light(fitted, rim_rgb=spec["rim"], glow_strength=66)


def draw_eclipse_halo(canvas: Image.Image, cx: int, cy: int, radius: int, gold=(245, 190, 72), violet=(192, 92, 255), rings=3, black_sun=False):
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    # Soft violet-magenta cosmic aura
    for r in range(int(radius * 1.45), int(radius * 0.4), -8):
        frac = 1.0 - (r - radius * 0.4) / max(1.0, radius * 1.05)
        a = int(34 * (frac ** 1.4))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(violet[0], violet[1], violet[2], a))
    # Tilted golden astrolabe rings
    for k in range(rings):
        rx = int(radius * (0.78 + k * 0.16))
        ry = int(rx * (0.36 + k * 0.18))
        draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=(gold[0], gold[1], gold[2], 210), width=4)
        draw.ellipse([cx - ry, cy - rx, cx + ry, cy + rx], outline=(violet[0], violet[1], violet[2], 150), width=2)
    if black_sun:
        # Blazing Golden Eclipse Corona + Pitch-Black Sun Core
        cr = int(radius * 0.56)
        draw.ellipse([cx - cr - 12, cy - cr - 12, cx + cr + 12, cy + cr + 12], fill=(255, 188, 66, 130))
        draw.ellipse([cx - cr - 5, cy - cr - 5, cx + cr + 5, cy + cr + 5], fill=(255, 240, 175, 225))
        draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=(8, 4, 14, 255))
        draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], outline=(255, 198, 72, 255), width=4)
    overlay = overlay.filter(ImageFilter.GaussianBlur(1.2))
    return Image.alpha_composite(overlay, canvas)


def draw_constellation_wings(canvas: Image.Image, cx: int, cy: int, span: int, count_per_side=3):
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for side in (-1, 1):
        for k in range(count_per_side):
            ang = (-0.52 + k * 0.36) * side
            x0, y0 = cx + side * 26, cy - 18 + k * 28
            x1 = cx + side * int(span * (0.95 - k * 0.12))
            y1 = cy - int(span * (0.58 - k * 0.36))
            xm = (x0 + x1) // 2 + side * 14
            ym = (y0 + y1) // 2 - 22
            pts = [(x0, y0), (xm, ym), (x1, y1), (x1 - side * 28, y1 + 48), (x0, y0 + 36)]
            draw.polygon(pts, fill=(168, 72, 248, 128), outline=(245, 200, 110, 225))
            # Glowing constellation veins
            draw.line([(x0, y0 + 10), (xm, ym + 12), (x1 - side * 8, y1 + 12)], fill=(255, 232, 165, 210), width=3)
            draw.ellipse([xm - 5, ym + 7, xm + 5, ym + 17], fill=(255, 245, 210, 240))
    glow = overlay.filter(ImageFilter.GaussianBlur(4.0))
    base = Image.alpha_composite(glow, overlay)
    return Image.alpha_composite(base, canvas)


def build_w6_astral_3phase(session):
    """
    Constructs 3 escalating colossal cosmic-god forms for World 6 Final Boss (Astral Eclipse)
    using verified Nano Banana 3 World 6 Diablo art (Void Archon + Eclipse Eye + Astrolabe Priest + Obsidian Blade).
    """
    w6_sheet = Image.open(os.path.join(BRAIN_DIR, "concept_w6_astral_void_1798041984759.jpg")).convert("RGB")
    archon_raw = extract_one(w6_sheet, {"crop": (850, 12, 1344, 725), "size": (420, 440), "bottom_align": True, "flip_x": False, "rim": (195, 102, 255), "keep_multi": True}, session)
    eye_raw = extract_one(w6_sheet, {"crop": (455, 55, 900, 685), "size": (320, 320), "bottom_align": False, "flip_x": False, "rim": (245, 185, 68), "keep_multi": True}, session)
    blade_spr = Image.open(os.path.join(OUT_DIR, "enemy_w6_blade.png")).convert("RGBA")
    priest_spr = Image.open(os.path.join(OUT_DIR, "enemy_w6_priest.png")).convert("RGBA")

    out_files = []

    # P1: Herald of Eclipse (340x360) — Void Archon + Astrolabe Halo
    p1 = Image.new("RGBA", (340, 360), (0, 0, 0, 0))
    body1 = trim_and_fit(archon_raw, 300, 325, pad=6, bottom_align=True)
    p1.alpha_composite(body1, (20, 28))
    p1 = draw_eclipse_halo(p1, 170, 128, 108, rings=3, black_sun=False)
    p1 = apply_diablo_rim_light(p1, rim_rgb=(196, 102, 255), glow_strength=68)
    p1_path = os.path.join(OUT_DIR, "boss_w6_astral_p1.png")
    p1.save(p1_path, format="PNG", optimize=True)
    out_files.append(("boss_w6_astral_p1.png", p1_path, os.path.getsize(p1_path)))

    # P2: Celestial Seraph (430x450) — Larger Archon + 6 Constellation Wings + Twin Floating Blades + Astrolabe Rings
    p2 = Image.new("RGBA", (430, 450), (0, 0, 0, 0))
    body2 = trim_and_fit(archon_raw, 360, 395, pad=6, bottom_align=True)
    p2.alpha_composite(body2, (35, 45))
    b_left = blade_spr.resize((125, 145), Image.Resampling.LANCZOS).rotate(24, expand=True)
    b_right = blade_spr.transpose(Image.Transpose.FLIP_LEFT_RIGHT).resize((125, 145), Image.Resampling.LANCZOS).rotate(-24, expand=True)
    p2.alpha_composite(b_left, (12, 130))
    p2.alpha_composite(b_right, (430 - b_right.width - 12, 130))
    p2 = draw_constellation_wings(p2, 215, 200, span=195, count_per_side=3)
    p2 = draw_eclipse_halo(p2, 215, 145, 138, rings=4, black_sun=True)
    p2 = apply_diablo_rim_light(p2, rim_rgb=(218, 108, 255), glow_strength=74)
    p2_path = os.path.join(OUT_DIR, "boss_w6_astral_p2.png")
    p2.save(p2_path, format="PNG", optimize=True)
    out_files.append(("boss_w6_astral_p2.png", p2_path, os.path.getsize(p2_path)))

    # P3: Colossal Creator God Astral Eclipse (520x520) — Giant Black Sun Eclipse Eye Crown + Towering Archon + 6 Orbiting Blades + 6 Constellation Wings
    p3 = Image.new("RGBA", (520, 520), (0, 0, 0, 0))
    body3 = trim_and_fit(archon_raw, 430, 445, pad=6, bottom_align=True)
    # Enhance contrast/intensity for god-form
    body3_rgb = ImageEnhance.Contrast(body3.convert("RGB")).enhance(1.14)
    body3 = Image.merge("RGBA", (*body3_rgb.split(), body3.split()[3]))
    p3.alpha_composite(body3, (45, 72))

    # Towering Eclipse Eye Crown above shoulders
    eye_crown = eye_raw.resize((210, 210), Image.Resampling.LANCZOS)
    p3.alpha_composite(eye_crown, (155, 8))

    # 6 Orbiting Cursed Obsidian Greatswords in a cosmic fan halo
    for deg in (-62, -36, -14, 14, 36, 62):
        rad = math.radians(deg)
        rot_b = blade_spr.resize((105, 128), Image.Resampling.LANCZOS).rotate(-deg, expand=True)
        bx = int(260 + math.sin(rad) * 208 - rot_b.width / 2)
        by = int(220 - math.cos(rad) * 165 - rot_b.height / 2)
        bx = max(0, min(520 - rot_b.width, bx))
        by = max(0, min(520 - rot_b.height, by))
        p3.alpha_composite(rot_b, (bx, by))

    p3 = draw_constellation_wings(p3, 260, 240, span=245, count_per_side=3)
    p3 = draw_eclipse_halo(p3, 260, 145, 175, rings=4, black_sun=True)
    p3 = apply_diablo_rim_light(p3, rim_rgb=(245, 175, 72), glow_strength=82)
    p3_path = os.path.join(OUT_DIR, "boss_w6_astral_p3.png")
    p3.save(p3_path, format="PNG", optimize=True)
    out_files.append(("boss_w6_astral_p3.png", p3_path, os.path.getsize(p3_path)))

    # Also save boss_astral.png (alias to P1) for backward compatibility!
    shutil.copy2(p1_path, os.path.join(OUT_DIR, "boss_astral.png"))
    return out_files


def make_checkerboard(w, h, cell=14):
    yy, xx = np.indices((h, w))
    c = ((xx // cell) + (yy // cell)) % 2
    bg = np.where(c[:, :, None] == 0, [50, 52, 62, 255], [32, 34, 42, 255]).astype(np.uint8)
    return Image.fromarray(bg, "RGBA")


def build_montage(results, out_path, cols=5, tile_w=260, tile_h=286):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    rows = (len(results) + cols - 1) // cols
    canvas = Image.new("RGBA", (cols * tile_w, rows * tile_h), (14, 10, 22, 255))
    draw = ImageDraw.Draw(canvas)
    for idx, (fname, img_path, size_bytes) in enumerate(results):
        r, c = divmod(idx, cols)
        x0, y0 = c * tile_w, r * tile_h
        chk = make_checkerboard(tile_w - 8, tile_h - 36, cell=12)
        canvas.paste(chk, (x0 + 4, y0 + 4))
        spr = Image.open(img_path).convert("RGBA")
        # Fit inside preview tile preserving aspect ratio
        max_w, max_h = tile_w - 16, tile_h - 44
        sc = min(1.0, max_w / spr.width, max_h / spr.height)
        if sc < 1.0:
            spr_show = spr.resize((int(spr.width * sc), int(spr.height * sc)), Image.Resampling.LANCZOS)
        else:
            spr_show = spr
        ox = x0 + 4 + (tile_w - 8 - spr_show.width) // 2
        oy = y0 + 4 + (tile_h - 36 - spr_show.height) // 2
        canvas.alpha_composite(spr_show, (ox, oy))
        draw.rectangle([x0 + 4, y0 + 4, x0 + tile_w - 5, y0 + tile_h - 33], outline=(190, 152, 82, 255), width=2)
        label = f"{fname.replace('.png', '')} ({spr.width}x{spr.height}, {size_bytes//1024}KB)"
        draw.text((x0 + 10, y0 + tile_h - 26), label, fill=(255, 232, 168, 255))
    canvas.convert("RGB").save(out_path, quality=92)
    print(f"[MONTAGE] Saved -> {out_path}")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(SCRATCH_DIR, exist_ok=True)
    model_name = os.environ.get("REMBG_MODEL", "isnet-general-use")
    print(f"[INIT] Loading rembg session: {model_name} ...")
    session = new_session(model_name)

    mob_results = []
    for sheet_name, src_path, specs in MOB_SHEETS:
        src_img = Image.open(src_path).convert("RGB")
        print(f"\n=== Mob Sheet: {sheet_name} ({src_img.size}) ===")
        for spec in specs:
            out_img = extract_one(src_img, spec, session)
            out_path = os.path.join(OUT_DIR, spec["fname"])
            out_img.save(out_path, format="PNG", optimize=True)
            sz = os.path.getsize(out_path)
            print(f"  -> {spec['fname']:28s} {out_img.size}  {sz:6d} bytes")
            mob_results.append((spec["fname"], out_path, sz))

    boss_results = []
    for sheet_name, src_path, specs in BOSS_SHEETS:
        src_img = Image.open(src_path).convert("RGB")
        print(f"\n=== Boss Sheet: {sheet_name} ({src_img.size}) ===")
        for spec in specs:
            out_img = extract_one(src_img, spec, session)
            out_path = os.path.join(OUT_DIR, spec["fname"])
            out_img.save(out_path, format="PNG", optimize=True)
            sz = os.path.getsize(out_path)
            print(f"  -> {spec['fname']:28s} {out_img.size}  {sz:6d} bytes")
            boss_results.append((spec["fname"], out_path, sz))

    print("\n=== Building W6 Astral Eclipse 3-Phase Boss Sprites ===")
    w6_boss_res = build_w6_astral_3phase(session)
    for fname, out_path, sz in w6_boss_res:
        im = Image.open(out_path)
        print(f"  -> {fname:28s} {im.size}  {sz:6d} bytes")
        boss_results.append((fname, out_path, sz))

    # Sync all extracted PNGs to UnityProject
    if os.path.isdir(UNITY_DIR):
        all_res = mob_results + boss_results
        for fname, out_path, _ in all_res:
            shutil.copy2(out_path, os.path.join(UNITY_DIR, fname))
        shutil.copy2(os.path.join(OUT_DIR, "boss_astral.png"), os.path.join(UNITY_DIR, "boss_astral.png"))
        print(f"\n[UNITY] Synced {len(all_res)+1} sprites to {UNITY_DIR}")

    build_montage(mob_results, MONTAGE_MOBS, cols=5, tile_w=250, tile_h=276)
    build_montage(boss_results, MONTAGE_BOSSES, cols=3, tile_w=360, tile_h=388)
    print(f"\n[DONE] Mobs: {len(mob_results)}, Bosses: {len(boss_results)}")


if __name__ == "__main__":
    main()
