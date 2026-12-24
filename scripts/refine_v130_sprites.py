"""
Targeted refinement pass for the 7 v1.3.0 sprites where isnet-general-use under-segmented
dark wings, bright weapon tips, or luminous crowns:
  - enemy_w2_zealot.png (lightning trident tip)
  - enemy_w5_draugr.png (icy battle axe blade)
  - boss_w1_carmine_p3.png (upper twin flaming blades)
  - boss_w2_azrakal_p2.png & boss_w2_azrakal_p3.png (colossal storm wings, halo, monoliths)
  - boss_w3_kraken_p3.png (bone-coral crown & glowing eyes)
  - boss_w5_bergar_p3.png (colossal skeletal ice wings, dragon head, crown & 6 orbiting frost scythes)
"""

import os
import shutil
import cv2
import numpy as np
from PIL import Image
from rembg import remove as rembg_remove, new_session

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extract_v130_mobs_and_bosses import (
    BRAIN_DIR, OUT_DIR, UNITY_DIR, MONTAGE_MOBS, MONTAGE_BOSSES,
    MOB_SHEETS, BOSS_SHEETS,
    refine_alpha_and_components, trim_and_fit, apply_diablo_rim_light, build_montage
)


def grabcut_assisted(cell_rgb: np.ndarray, base_alpha: np.ndarray, extra_fg_mask: np.ndarray, bg_border=10) -> np.ndarray:
    h, w = cell_rgb.shape[:2]
    gc_mask = np.full((h, w), cv2.GC_PR_BGD, dtype=np.uint8)
    gc_mask[:bg_border, :] = cv2.GC_BGD
    gc_mask[:, :bg_border] = cv2.GC_BGD
    gc_mask[:, -bg_border:] = cv2.GC_BGD
    gc_mask[base_alpha > 180] = cv2.GC_FGD
    gc_mask[(base_alpha > 40) & (base_alpha <= 180)] = cv2.GC_PR_FGD
    gc_mask[extra_fg_mask > 128] = cv2.GC_PR_FGD
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    try:
        cv2.grabCut(cell_rgb, gc_mask, None, bgd, fgd, 4, cv2.GC_INIT_WITH_MASK)
        out = np.where((gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
        out = np.maximum(out, base_alpha)
        return out
    except Exception:
        return np.maximum(base_alpha, extra_fg_mask)


def save_refined(rgba: Image.Image, fname: str, size: tuple, rim: tuple, bottom_align=True, flip_x=False, keep_multi=False, min_comp_ratio=0.006):
    rgba = refine_alpha_and_components(rgba, keep_multi=keep_multi, min_comp_ratio=min_comp_ratio)
    if flip_x:
        rgba = rgba.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    fitted = trim_and_fit(rgba, size[0], size[1], pad=10, bottom_align=bottom_align)
    final_img = apply_diablo_rim_light(fitted, rim_rgb=rim, glow_strength=68)
    out_path = os.path.join(OUT_DIR, fname)
    final_img.save(out_path, format="PNG", optimize=True)
    if os.path.isdir(UNITY_DIR):
        shutil.copy2(out_path, os.path.join(UNITY_DIR, fname))
    print(f"  [REFINED] {fname:28s} {final_img.size}  {os.path.getsize(out_path):6d} bytes")


def main():
    session = new_session("isnet-general-use")

    # 1. enemy_w2_zealot.png — preserve glowing cyan lightning trident tip
    img = Image.open(os.path.join(BRAIN_DIR, "concept_w2_mobs5_1798074631037.jpg")).convert("RGB")
    x0, y0, x1, y1 = (1012, 118, 1322, 650)
    cell = img.crop((x0, y0, x1, y1))
    rgba = rembg_remove(cell, session=session).convert("RGBA")
    arr = np.array(rgba); rgb = np.array(cell)
    # Trident region: local x 0..115, y 0..235
    sub = rgb[0:235, 0:115]
    trident_mask = ((sub[:, :, 2].astype(int) > 95) & ((sub[:, :, 2].astype(int) - sub[:, :, 0].astype(int) > 15) | (cv2.cvtColor(sub, cv2.COLOR_RGB2GRAY) > 105))).astype(np.uint8) * 255
    trident_mask = cv2.morphologyEx(trident_mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    trident_mask = cv2.GaussianBlur(trident_mask, (3, 3), 0.7)
    arr[0:235, 0:115, 3] = np.maximum(arr[0:235, 0:115, 3], trident_mask)
    arr[0:235, 0:115, :3] = np.where((trident_mask > 20)[:, :, None], sub, arr[0:235, 0:115, :3])
    save_refined(Image.fromarray(arr, "RGBA"), "enemy_w2_zealot.png", (220, 220), (110, 220, 255), bottom_align=True, flip_x=True)

    # 2. enemy_w5_draugr.png — preserve icy battle axe blade
    img = Image.open(os.path.join(BRAIN_DIR, "concept_w5_mobs5_1798074635497.jpg")).convert("RGB")
    x0, y0, x1, y1 = (30, 200, 345, 615)
    cell = img.crop((x0, y0, x1, y1))
    rgba = rembg_remove(cell, session=session).convert("RGBA")
    arr = np.array(rgba); rgb = np.array(cell)
    # Axe head region: local x 195..315, y 95..230
    sub = rgb[95:230, 195:315]
    gray = cv2.cvtColor(sub, cv2.COLOR_RGB2GRAY)
    axe_mask = ((gray > 62) & (sub[:, :, 2] > 60)).astype(np.uint8) * 255
    axe_mask = cv2.morphologyEx(axe_mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    axe_mask = cv2.GaussianBlur(axe_mask, (3, 3), 0.6)
    arr[95:230, 195:315, 3] = np.maximum(arr[95:230, 195:315, 3], axe_mask)
    arr[95:230, 195:315, :3] = np.where((axe_mask > 20)[:, :, None], sub, arr[95:230, 195:315, :3])
    save_refined(Image.fromarray(arr, "RGBA"), "enemy_w5_draugr.png", (216, 216), (125, 215, 255), bottom_align=True, flip_x=False)

    # 3. boss_w1_carmine_p3.png — restore full upper twin flaming greatswords & stained glass halo
    img = Image.open(os.path.join(BRAIN_DIR, "concept_boss_w1_carmine_3phase_1798075181833.jpg")).convert("RGB")
    x0, y0, x1, y1 = (846, 5, 1338, 718)
    cell = img.crop((x0, y0, x1, y1))
    rgba = rembg_remove(cell, session=session).convert("RGBA")
    arr = np.array(rgba); rgb = np.array(cell)
    r, g, b = rgb[:, :, 0].astype(np.float32), rgb[:, :, 1].astype(np.float32), rgb[:, :, 2].astype(np.float32)
    fire_m = np.where((r > 105) & (r - b > 36), np.clip((r - b - 28) * 3.5, 0, 255), 0).astype(np.uint8)
    fire_m = cv2.morphologyEx(fire_m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    fire_m = cv2.GaussianBlur(fire_m, (3, 3), 0.7)
    arr[:, :, 3] = np.maximum(arr[:, :, 3], fire_m)
    arr[:, :, :3] = np.where((fire_m > 30)[:, :, None], rgb, arr[:, :, :3])
    arr[97:138, 0:68, 3] = 0  # suppress tiny P2 wingtip intrusion on far-left
    save_refined(Image.fromarray(arr, "RGBA"), "boss_w1_carmine_p3.png", (490, 510), (255, 82, 54), bottom_align=True, flip_x=False)

    # 4. boss_w2_azrakal_p2.png — restore colossal thunder wings using texture/color + GrabCut
    img = Image.open(os.path.join(BRAIN_DIR, "concept_boss_w2_azrakal_3phase_1798075180318.jpg")).convert("RGB")
    x0, y0, x1, y1 = (295, 72, 835, 688)
    cell = img.crop((x0, y0, x1, y1))
    c_arr = np.array(cell).copy()
    # Mask out P3 wing intrusion at top-right corner
    c_arr[0:180, 465:540] = (32, 38, 44)
    cell_clean = Image.fromarray(c_arr, "RGB")
    rgba = rembg_remove(cell_clean, session=session).convert("RGBA")
    arr = np.array(rgba); rgb = np.array(cell_clean)
    # Brownish wing membranes (R > B + 6) + bright cyan lightning arcs + high-gradient wing bones
    r, g, b = rgb[:, :, 0].astype(np.float32), rgb[:, :, 1].astype(np.float32), rgb[:, :, 2].astype(np.float32)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    lap = cv2.Laplacian(gray, cv2.CV_32F)
    edge_density = cv2.GaussianBlur(np.abs(lap), (15, 15), 4.0)
    wing_hint = (((r - b > 4) & (r > 52)) | ((b > 145) & (g > 135)) | (edge_density > 4.8)).astype(np.uint8) * 255
    # Restrict wing hint to upper-left & mid wing bounding area (avoid bottom rocky fog)
    wing_hint[460:, :] = 0
    wing_hint[:10, :] = 0
    wing_hint[:, -35:] = 0
    wing_hint = cv2.morphologyEx(wing_hint, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    alpha2 = grabcut_assisted(rgb, arr[:, :, 3], wing_hint, bg_border=8)
    alpha2[0:185, 465:540] = 0
    arr[:, :, 3] = alpha2
    arr[:, :, :3] = rgb
    save_refined(Image.fromarray(arr, "RGBA"), "boss_w2_azrakal_p2.png", (420, 405), (96, 224, 255), bottom_align=False, flip_x=True)

    # 5. boss_w2_azrakal_p3.png — restore 6 storm wings, golden-cyan thundercloud halo & floating monoliths
    x0, y0, x1, y1 = (740, 2, 1344, 695)
    cell = img.crop((x0, y0, x1, y1))
    rgba = rembg_remove(cell, session=session).convert("RGBA")
    arr = np.array(rgba); rgb = np.array(cell)
    r, g, b = rgb[:, :, 0].astype(np.float32), rgb[:, :, 1].astype(np.float32), rgb[:, :, 2].astype(np.float32)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    lap = cv2.Laplacian(gray, cv2.CV_32F)
    edge_density = cv2.GaussianBlur(np.abs(lap), (13, 13), 3.5)
    # Wings have warm gold/brown membrane OR bright gold/cyan lightning OR high texture
    wing_hint = (((r - b > 6) & (r > 58)) | ((b > 148) & (g > 138)) | ((r > 135) & (g > 120)) | (edge_density > 5.2)).astype(np.uint8) * 255
    wing_hint[580:, :] = 0
    wing_hint = cv2.morphologyEx(wing_hint, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    alpha3 = grabcut_assisted(rgb, arr[:, :, 3], wing_hint, bg_border=6)
    # Also directly keep bright golden-cyan halo & lightning bolts in upper region
    halo_glow = np.where((gray > 140) & ((b > 145) | (r > 145)), np.clip((gray - 105) * 2.5, 0, 255), 0).astype(np.uint8)
    halo_glow[420:, :] = 0
    alpha3 = np.maximum(alpha3, halo_glow)
    arr[:, :, 3] = alpha3
    arr[:, :, :3] = rgb
    save_refined(Image.fromarray(arr, "RGBA"), "boss_w2_azrakal_p3.png", (510, 490), (125, 225, 255), bottom_align=False, flip_x=False, keep_multi=True, min_comp_ratio=0.004)

    # 6. boss_w3_kraken_p3.png — restore towering bone-coral crown, glowing purple eyes & full upper body
    img = Image.open(os.path.join(BRAIN_DIR, "concept_boss_w3_kraken_3phase_1798075181940.jpg")).convert("RGB")
    x0, y0, x1, y1 = (868, 18, 1344, 718)
    cell = img.crop((x0, y0, x1, y1))
    rgba = rembg_remove(cell, session=session).convert("RGBA")
    arr = np.array(rgba); rgb = np.array(cell)
    r, g, b = rgb[:, :, 0].astype(np.float32), rgb[:, :, 1].astype(np.float32), rgb[:, :, 2].astype(np.float32)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    # Water background is dark greenish-teal (G >= R and B >= R, low R < 35). Kraken crown/body has R > 34 or purple eyes or high contrast!
    kraken_hint = (((r > 36) & (r >= g * 0.88)) | ((b > 110) & (r > 70)) | (gray > 72)).astype(np.uint8) * 255
    # Exclude bottom cathedral ruin spires at very bottom corners
    kraken_hint[565:, :105] = 0
    kraken_hint[565:, -95:] = 0
    kraken_hint = cv2.morphologyEx(kraken_hint, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    alpha_k = grabcut_assisted(rgb, arr[:, :, 3], kraken_hint, bg_border=6)
    arr[:, :, 3] = alpha_k
    arr[:, :, :3] = rgb
    save_refined(Image.fromarray(arr, "RGBA"), "boss_w3_kraken_p3.png", (500, 505), (235, 66, 92), bottom_align=True, flip_x=False)

    # 7. boss_w5_bergar_p3.png — restore colossal skeletal ice wings, roaring dragon head, ice crown & 6 orbiting frost scythes!
    img = Image.open(os.path.join(BRAIN_DIR, "concept_boss_w5_bergar_3phase_1798075245979.jpg")).convert("RGB")
    x0, y0, x1, y1 = (615, 22, 1344, 718)
    cell = img.crop((x0, y0, x1, y1))
    c_arr = np.array(cell).copy()
    # Mask out P2 wing & tail at bottom-left corner of expanded crop
    c_arr[260:, 0:185] = (14, 18, 26)
    cell_clean = Image.fromarray(c_arr, "RGB")
    rgba = rembg_remove(cell_clean, session=session).convert("RGBA")
    arr = np.array(rgba); rgb = np.array(cell_clean)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    b_ch = rgb[:, :, 2].astype(np.int32)
    r_ch = rgb[:, :, 0].astype(np.int32)
    # Dark snow night sky is gray < 48; skeletal wings, dragon skull, ice crown, blue breath & 6 frost scythes are bright icy cyan/bone!
    ice_fg = (((gray > 54) & (b_ch > 58)) | ((b_ch - r_ch > 18) & (b_ch > 65))).astype(np.uint8) * 255
    # Suppress snow ground below feet (y > 655) & P2 bottom-left
    ice_fg[655:, :] = 0
    ice_fg[260:, 0:190] = 0
    ice_fg = cv2.morphologyEx(ice_fg, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    ice_fg = cv2.morphologyEx(ice_fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    alpha_b = np.maximum(arr[:, :, 3], ice_fg)
    alpha_b[260:, 0:190] = 0
    arr[:, :, 3] = alpha_b
    arr[:, :, :3] = rgb
    save_refined(Image.fromarray(arr, "RGBA"), "boss_w5_bergar_p3.png", (515, 495), (148, 238, 255), bottom_align=False, flip_x=True, keep_multi=True, min_comp_ratio=0.004)

    # Rebuild both montages for final visual verification
    mob_results = [(s["fname"], os.path.join(OUT_DIR, s["fname"]), os.path.getsize(os.path.join(OUT_DIR, s["fname"])))
                   for _, _, specs in MOB_SHEETS for s in specs]
    boss_results = [(s["fname"], os.path.join(OUT_DIR, s["fname"]), os.path.getsize(os.path.join(OUT_DIR, s["fname"])))
                    for _, _, specs in BOSS_SHEETS for s in specs]
    for k in ("boss_w6_astral_p1.png", "boss_w6_astral_p2.png", "boss_w6_astral_p3.png"):
        p = os.path.join(OUT_DIR, k)
        boss_results.append((k, p, os.path.getsize(p)))
    build_montage(mob_results, MONTAGE_MOBS, cols=5, tile_w=250, tile_h=276)
    build_montage(boss_results, MONTAGE_BOSSES, cols=3, tile_w=360, tile_h=388)
    print("[DONE] All 7 refinements complete & montages updated!")


if __name__ == "__main__":
    main()
