import os
import numpy as np
from PIL import Image, ImageDraw

ASSET_IMG_DIR = r"h:\Workspace\SuperNopang\game\assets\images"


def add_stone_noise(img: Image.Image, sigma=6.5, seed=42) -> Image.Image:
    rng = np.random.default_rng(seed)
    arr = np.array(img, dtype=np.float32)
    alpha = arr[:, :, 3]
    noise = rng.normal(0.0, sigma, (arr.shape[0], arr.shape[1], 1))
    arr[:, :, :3] = np.clip(arr[:, :, :3] + noise, 0, 255)
    arr[:, :, 3] = alpha
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def build_round2_gothic_tiles_and_brazier():
    """
    Round 2 UX Art Director Spec (ENV-01 & ENV-03):
    - ZERO cold icy SF blue/cyan pixels on ground/platforms!
    - Warm desaturated weathered ash-stone palette (#1c191f ~ #28232c body, matte bone-ash #b8aea2 top edge
      with chiseled notches & deep undercut shadow -> 100% platform readability + 100% Diablo art harmony!)
    - Ornate wrought-iron 3-claw Gothic Brazier sprite (prop_brazier.png, 48x84)
    """
    # 1. Ground Top Tile (64x64) — Weathered Ash-Stone
    t = Image.new("RGBA", (64, 64), (15, 13, 18, 255))
    d = ImageDraw.Draw(t)
    bricks = [
        (1, 14, 29, 36, (31, 27, 34, 255)),
        (31, 14, 62, 36, (26, 23, 29, 255)),
        (0, 38, 18, 62, (25, 22, 28, 255)),
        (20, 38, 46, 62, (34, 30, 37, 255)),
        (48, 38, 63, 62, (28, 24, 31, 255)),
    ]
    for x0, y0, x1, y1, col in bricks:
        d.rectangle([x0, y0, x1, y1], fill=col, outline=(10, 8, 12, 255), width=2)
        d.line([(x0 + 2, y0 + 2), (x1 - 2, y0 + 2)], fill=(54, 48, 56, 255), width=1)
        d.line([(x0 + 2, y0 + 2), (x0 + 2, y1 - 2)], fill=(46, 41, 48, 255), width=1)
    # Diagonal stone weathering cracks
    d.line([(12, 18), (17, 26), (14, 34)], fill=(11, 9, 13, 255), width=1)
    d.line([(43, 41), (39, 50), (42, 58)], fill=(11, 9, 13, 255), width=1)

    # Top Carved Stone Cap with Matte Bone-Ash Bevel Rim (ZERO plastic cyan!)
    d.rectangle([0, 2, 63, 12], fill=(64, 58, 56, 255), outline=(10, 8, 12, 255), width=2)
    # y=2..3: matte weathered bone-ash highlight (#b8aea2)
    d.rectangle([1, 2, 62, 4], fill=(184, 174, 162, 255))
    # y=5..7: chiseled weathered stone slope (#6c645e)
    d.rectangle([1, 5, 62, 7], fill=(108, 100, 94, 255))
    # y=8..10: shadowed stone underside (#423c3a)
    d.rectangle([1, 8, 62, 10], fill=(66, 60, 58, 255))
    # Irregular weathered notches along top stone rim so it feels hand-carved, not plastic!
    for nx in [11, 27, 45, 56]:
        d.rectangle([nx, 2, nx + 2, 5], fill=(46, 41, 44, 255))
    for sx in [20, 44]:
        d.line([(sx, 2), (sx, 12)], fill=(18, 15, 20, 255), width=2)
    # Deep undercut projection shadow
    d.rectangle([0, 12, 63, 16], fill=(9, 7, 11, 235))
    t = add_stone_noise(t, sigma=6.5, seed=101)
    t.save(os.path.join(ASSET_IMG_DIR, "tile_ground_top.png"))

    # 2. Ground Fill Tile (64x64)
    f = Image.new("RGBA", (64, 64), (13, 11, 16, 255))
    d = ImageDraw.Draw(f)
    fill_bricks = [
        (1, 1, 29, 29, (27, 23, 30, 255)),
        (31, 1, 62, 29, (23, 20, 26, 255)),
        (0, 31, 17, 62, (22, 19, 25, 255)),
        (19, 31, 47, 62, (29, 25, 32, 255)),
        (49, 31, 63, 62, (24, 21, 27, 255)),
    ]
    for x0, y0, x1, y1, col in fill_bricks:
        d.rectangle([x0, y0, x1, y1], fill=col, outline=(9, 7, 11, 255), width=2)
        d.line([(x0 + 2, y0 + 2), (x1 - 2, y0 + 2)], fill=(42, 37, 45, 255), width=1)
    d.line([(25, 35), (30, 48), (27, 57)], fill=(9, 7, 11, 255), width=1)
    f = add_stone_noise(f, sigma=5.5, seed=102)
    f.save(os.path.join(ASSET_IMG_DIR, "tile_ground_fill.png"))

    # 3. Floating 1-Way Gothic Ruined Ash-Stone Slab Platform (64x34) — ZERO SF metal!
    p = Image.new("RGBA", (64, 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(p)
    # Jagged ancient broken stone slab polygon
    poly = [
        (2, 3), (61, 3), (62, 14), (56, 21), (50, 18), (43, 26),
        (36, 21), (31, 25), (24, 20), (17, 27), (10, 19), (3, 22), (1, 13)
    ]
    d.polygon(poly, fill=(44, 39, 44, 255), outline=(10, 8, 12, 255))
    # Subtle stone shadow facet on lower half
    d.polygon([(4, 13), (60, 13), (55, 20), (43, 24), (31, 23), (17, 25), (4, 20)], fill=(28, 24, 30, 255))
    # Matte weathered ash-stone jump edge (same warm palette as ground!)
    d.rectangle([3, 3, 60, 5], fill=(186, 176, 164, 255))
    d.rectangle([3, 6, 60, 8], fill=(112, 104, 98, 255))
    d.rectangle([3, 9, 60, 11], fill=(64, 58, 58, 255))
    # Chipped notches & vertical cracks
    for nx in [14, 34, 51]:
        d.rectangle([nx, 3, nx + 2, 5], fill=(42, 38, 40, 255))
    d.line([(22, 4), (20, 19)], fill=(14, 12, 16, 255), width=2)
    d.line([(44, 4), (46, 18)], fill=(14, 12, 16, 255), width=2)
    # Subtle dark moss/ash stain patches
    d.rectangle([8, 10, 16, 14], fill=(54, 56, 48, 255))
    d.rectangle([47, 10, 55, 13], fill=(54, 56, 48, 255))
    p = add_stone_noise(p, sigma=5.0, seed=103)
    p.save(os.path.join(ASSET_IMG_DIR, "tile_platform.png"))

    # 4. Breakable Sculpted Bloodstone Brick with Deep Magma Fissures (64x64)
    b = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(b)
    d.rounded_rectangle([2, 2, 61, 61], radius=4, fill=(48, 28, 30, 255), outline=(12, 8, 10, 255), width=3)
    # Recessed sculpted sub-stones
    sub_stones = [
        (5, 5, 30, 21, (58, 34, 36, 255)), (33, 5, 58, 21, (46, 27, 29, 255)),
        (5, 24, 18, 40, (44, 26, 28, 255)), (21, 24, 44, 40, (60, 35, 36, 255)), (47, 24, 58, 40, (48, 28, 30, 255)),
        (5, 43, 30, 58, (54, 31, 33, 255)), (33, 43, 58, 58, (46, 26, 28, 255)),
    ]
    for x0, y0, x1, y1, col in sub_stones:
        d.rectangle([x0, y0, x1, y1], fill=col, outline=(16, 9, 12, 255), width=2)
        d.line([(x0 + 2, y0 + 2), (x1 - 2, y0 + 2)], fill=(96, 58, 56, 255), width=1)
    # Warm magma glow seeping subtly through central stone fissures
    fissure = [(20, 14), (27, 22), (34, 26), (31, 36), (39, 46), (45, 51)]
    d.line(fissure, fill=(180, 52, 18, 255), width=5)
    d.line(fissure, fill=(245, 140, 36, 255), width=2)
    d.line([(27, 22), (34, 26), (31, 36)], fill=(255, 228, 142, 255), width=1)
    d.line([(34, 26), (46, 29)], fill=(230, 110, 28, 255), width=2)
    b = add_stone_noise(b, sigma=5.0, seed=104)
    b.save(os.path.join(ASSET_IMG_DIR, "tile_brick.png"))

    # 5. Used Block (Weathered Dark Iron-Riveted Stone)
    u = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(u)
    d.rounded_rectangle([2, 2, 61, 61], radius=5, fill=(38, 35, 40, 255), outline=(12, 10, 14, 255), width=3)
    d.rounded_rectangle([8, 8, 55, 55], radius=3, fill=(27, 24, 29, 255), outline=(66, 60, 68, 255), width=2)
    for (rx, ry) in [(12, 12), (51, 12), (12, 51), (51, 51)]:
        d.ellipse([rx - 3, ry - 3, rx + 3, ry + 3], fill=(112, 104, 110, 255), outline=(14, 11, 16, 255))
    u = add_stone_noise(u, sigma=4.5, seed=105)
    u.save(os.path.join(ASSET_IMG_DIR, "tile_used_block.png"))

    # 6. Ornate Diablo Gothic Wrought-Iron Brazier (prop_brazier.png, 48x84)
    br = Image.new("RGBA", (48, 84), (0, 0, 0, 0))
    d = ImageDraw.Draw(br)
    iron_dark = (22, 18, 28, 255)
    iron_mid = (46, 40, 56, 255)
    iron_hi = (98, 88, 112, 255)
    outline = (8, 6, 12, 255)

    # 3-Claw Gothic Iron Pedestal Base (y=68..83)
    d.polygon([(8, 83), (16, 70), (32, 70), (40, 83), (33, 83), (28, 76), (20, 76), (15, 83)], fill=iron_dark, outline=outline)
    d.polygon([(19, 82), (24, 71), (29, 82)], fill=iron_mid, outline=outline)
    d.line([(16, 71), (32, 71)], fill=iron_hi, width=1)

    # Fluted Gothic Iron Stem with Collars (y=36..71)
    d.rectangle([20, 36, 28, 71], fill=iron_dark, outline=outline, width=1)
    d.line([(22, 38), (22, 70)], fill=iron_mid, width=2)
    d.line([(23, 38), (23, 68)], fill=iron_hi, width=1)
    # Ornamental collars on stem
    for cy in [44, 58, 68]:
        d.rounded_rectangle([17, cy, 31, cy + 5], radius=2, fill=iron_mid, outline=outline, width=1)
        d.line([(19, cy + 1), (29, cy + 1)], fill=iron_hi, width=1)

    # Ribbed Spiked Gothic Fire Bowl (y=18..38)
    d.polygon([(6, 22), (42, 22), (35, 36), (13, 36)], fill=iron_dark, outline=outline)
    # Vertical iron cage ribs on bowl
    for rx in [12, 18, 24, 30, 36]:
        d.line([(rx, 21), (int(24 + (rx - 24) * 0.6), 36)], fill=iron_mid, width=2)
    # Ornate Gothic Rim Spikes (crown around bowl)
    for sx in [6, 14, 24, 34, 42]:
        d.polygon([(sx - 2, 22), (sx, 14), (sx + 2, 22)], fill=iron_mid, outline=outline)
    # Horizontal riveted band
    d.rectangle([8, 23, 40, 27], fill=iron_mid, outline=outline, width=1)
    for rx in [11, 18, 24, 30, 37]:
        d.point((rx, 25), fill=iron_hi)

    # Glowing Red-Orange Coal Bed inside bowl (y=17..23)
    d.ellipse([10, 17, 38, 24], fill=(140, 28, 18, 255))
    d.ellipse([13, 18, 35, 23], fill=(235, 96, 24, 255))
    d.ellipse([17, 19, 31, 22], fill=(255, 214, 102, 255))

    br = add_stone_noise(br, sigma=3.5, seed=106)
    br.save(os.path.join(ASSET_IMG_DIR, "prop_brazier.png"))
    print("Round 2 Weathered Ash-Stone Tileset + Ornate Gothic Brazier generated cleanly!")


if __name__ == "__main__":
    build_round2_gothic_tiles_and_brazier()
