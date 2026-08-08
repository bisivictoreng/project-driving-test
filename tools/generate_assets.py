from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def ensure_dirs():
    for name in ["signs", "road-markings", "hand-signals", "bonnet", "controls"]:
        (PUBLIC / name).mkdir(parents=True, exist_ok=True)


def crop_save(img, box, out, size=None):
    crop = img.crop(tuple(map(int, box)))
    if size:
        crop.thumbnail(size, Image.Resampling.LANCZOS)
    crop.save(out, "WEBP", quality=92, method=6)


def crop_masked(img, search_box, out, kind, pad=8):
    search_box = tuple(map(int, search_box))
    crop = img.crop(search_box)
    pixels = crop.load()
    xs = []
    ys = []
    for y in range(crop.height):
        for x in range(crop.width):
            r, g, b = pixels[x, y]
            keep = False
            if kind == "red":
                keep = r > 145 and g < 115 and b < 115
            elif kind == "yellow":
                keep = r > 170 and g > 130 and b < 115
            elif kind == "orange":
                keep = r > 175 and 70 < g < 170 and b < 90
            elif kind == "blue":
                keep = b > 115 and r < 120 and g < 160
            elif kind == "dark":
                keep = r < 95 and g < 95 and b < 95
            if keep:
                xs.append(x)
                ys.append(y)
    if not xs:
        crop_save(img, search_box, out)
        return
    left = max(min(xs) - pad, 0)
    top = max(min(ys), 0)
    right = min(max(xs) + pad, crop.width)
    bottom = min(max(ys) + pad, crop.height)
    crop_save(crop, (left, top, right, bottom), out)


def crop_clean(img, box, out, kind):
    box = tuple(map(int, box))
    crop = img.crop(box)
    pixels = crop.load()
    ys = []
    for y in range(crop.height):
        for x in range(crop.width):
            r, g, b = pixels[x, y]
            keep = False
            if kind == "red":
                keep = r > 145 and g < 115 and b < 115
            elif kind == "yellow":
                keep = r > 170 and g > 130 and b < 115
            elif kind == "orange":
                keep = r > 175 and 70 < g < 170 and b < 90
            elif kind == "blue":
                keep = b > 115 and r < 125 and g < 175
            if keep:
                ys.append(y)
    if ys:
        top = max(min(ys) - 1, 0)
        bottom = min(max(ys) + 2, crop.height)
        draw = crop.load()
        for y in range(0, top):
            for x in range(crop.width):
                draw[x, y] = (255, 255, 255)
        for y in range(bottom, crop.height):
            for x in range(crop.width):
                draw[x, y] = (255, 255, 255)
    crop.save(out, "WEBP", quality=92, method=6)


def centered_box(cx, cy, w, h):
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def generate_signs():
    page1 = Image.open(r"C:\Users\bisiv\Downloads\WhatsApp Image 2026-07-18 at 12.55.30 (1).jpeg").convert("RGB")
    page2 = Image.open(r"C:\Users\bisiv\Downloads\WhatsApp Image 2026-07-18 at 12.55.30 (2).jpeg").convert("RGB")

    # Page 1: regular sign grid. Tight lower boxes avoid the original numbering.
    x8 = [137, 267, 397, 527, 657, 787, 917, 1042]
    for i, n in enumerate(range(1, 9)):
        crop_masked(page1, centered_box(x8[i], 176, 126, 126), PUBLIC / "signs" / f"sign-{n:03d}.webp", "red")
    for i, n in enumerate(range(9, 17)):
        if n == 9:
            crop_save(page1, centered_box(x8[i], 318, 82, 82), PUBLIC / "signs" / f"sign-{n:03d}.webp")
        else:
            crop_masked(page1, centered_box(x8[i], 306, 126, 126), PUBLIC / "signs" / f"sign-{n:03d}.webp", "red")

    boxes = {
        17: (centered_box(137, 435, 98, 98), "red"),
        18: (centered_box(267, 435, 98, 98), "red"),
        19: (centered_box(397, 435, 98, 98), "red"),
        20: (455, 395, 615, 505),
        21: (centered_box(786, 435, 98, 98), "red"),
        22: (centered_box(916, 435, 98, 98), "red"),
        23: (990, 375, 1078, 500),
        24: ((78, 520, 285, 610), "blue"),
        25: ((366, 519, 430, 610), "blue"),
        26: ((480, 516, 585, 613), "blue"),
        27: ((610, 516, 715, 613), "blue"),
        28: (centered_box(786, 560, 118, 118), "blue"),
        29: (centered_box(916, 560, 118, 118), "blue"),
        30: ((1010, 515, 1080, 635), "blue"),
    }
    for n, value in boxes.items():
        if n in [20, 23]:
            crop_save(page1, value, PUBLIC / "signs" / f"sign-{n:03d}.webp")
        elif n in [17, 18, 19, 21, 22]:
            box, kind = value
            crop_masked(page1, box, PUBLIC / "signs" / f"sign-{n:03d}.webp", kind)
        else:
            box, kind = value
            crop_masked(page1, box, PUBLIC / "signs" / f"sign-{n:03d}.webp", kind)

    x7 = [137, 267, 397, 527, 657, 787, 917]
    roadwork_rows = {
        31: (x7, 690),
        38: (x7, 825),
        45: (x7, 960),
    }
    for start, (xs, y) in roadwork_rows.items():
        for offset, x in enumerate(xs):
            n = start + offset
            crop_masked(page1, centered_box(x, y, 124, 124), PUBLIC / "signs" / f"sign-{n:03d}.webp", "orange")

    more_boxes = {
        52: (70, 1040, 205, 1135),
        53: (198, 1040, 335, 1135),
        54: (328, 1040, 465, 1135),
        55: (458, 1040, 595, 1135),
        56: centered_box(657, 1085, 124, 124),
        57: centered_box(787, 1085, 124, 124),
        58: centered_box(917, 1085, 124, 124),
        59: (68, 1180, 276, 1276),
        60: (328, 1180, 536, 1276),
        61: (588, 1180, 796, 1276),
        62: (728, 1180, 936, 1276),
        63: (820, 1170, 1074, 1284),
        64: (68, 1320, 276, 1418),
        65: (328, 1320, 536, 1418),
        66: (588, 1320, 796, 1418),
        67: (728, 1320, 936, 1418),
        68: (842, 1320, 1048, 1418),
    }
    for n, box in more_boxes.items():
        out_dir = "road-markings" if n >= 59 else "signs"
        if 56 <= n <= 58:
            crop_masked(page1, box, PUBLIC / out_dir / f"sign-{n:03d}.webp", "orange")
        else:
            crop_save(page1, box, PUBLIC / out_dir / f"sign-{n:03d}.webp")
        if n >= 59:
            crop_save(page1, box, PUBLIC / "signs" / f"sign-{n:03d}.webp")

    # Page 2: warning/mandatory/bus/tram signs.
    x7p2 = [110, 244, 378, 512, 646, 780, 914]
    y8p2 = [178, 305, 431, 557, 683, 809, 935, 1061]
    n = 70
    for y in y8p2:
        for x in x7p2:
            if n > 125:
                break
            crop_masked(page2, centered_box(x, y, 122, 122), PUBLIC / "signs" / f"sign-{n:03d}.webp", "yellow")
            n += 1

    special2 = {
        126: (74, 1138, 394, 1207),
        127: centered_box(513, 1172, 104, 128),
        128: (694, 1138, 1014, 1207),
        129: centered_box(109, 1320, 92, 92),
        130: centered_box(243, 1320, 92, 92),
        131: centered_box(377, 1320, 92, 92),
        132: centered_box(511, 1320, 92, 92),
        133: centered_box(646, 1320, 92, 92),
        134: centered_box(780, 1320, 92, 92),
        135: centered_box(914, 1320, 92, 92),
        136: centered_box(109, 1446, 92, 92),
        137: (205, 1386, 337, 1466),
        138: (339, 1386, 471, 1466),
        139: (520, 1386, 652, 1466),
        140: (710, 1386, 842, 1466),
        141: (873, 1386, 1005, 1466),
    }
    for num, value in special2.items():
        if 129 <= num <= 141:
            crop_masked(page2, value, PUBLIC / "signs" / f"sign-{num:03d}.webp", "blue")
        elif num == 127:
            crop_masked(page2, value, PUBLIC / "signs" / f"sign-{num:03d}.webp", "yellow")
        else:
            crop_save(page2, value, PUBLIC / "signs" / f"sign-{num:03d}.webp")


def generate_signs():
    # Use the audited recropper for road-sign sheets. The legacy fixed grid above
    # is intentionally shadowed because it can include neighbouring signs/numbers.
    from regenerate_road_sign_assets import PAGE1, PAGE2, generate_page1, generate_page2

    page1 = Image.open(PAGE1).convert("RGB")
    page2 = Image.open(PAGE2).convert("RGB")
    generate_page1(page1)
    generate_page2(page2)


def generate_pdf_assets():
    page3 = Image.open(ROOT / "tmp" / "pdf-pages" / "material-03.png").convert("RGB")
    page9 = Image.open(ROOT / "tmp" / "pdf-pages" / "material-09.png").convert("RGB")
    page10 = Image.open(ROOT / "tmp" / "pdf-pages" / "material-10.png").convert("RGB")

    hand_boxes = {
        "front-turn-right": (455, 1155, 690, 1352),
        "front-turn-left": (455, 1378, 690, 1568),
        "front-straight-on": (455, 1603, 690, 1792),
        "behind-move-right": (1018, 1155, 1253, 1352),
        "behind-turn-left": (1018, 1378, 1253, 1568),
        "behind-slow-stop": (1018, 1603, 1253, 1792),
    }
    for name, box in hand_boxes.items():
        crop_save(page3, box, PUBLIC / "hand-signals" / f"{name}.webp")

    crop_save(page9, (300, 360, 1120, 1655), PUBLIC / "bonnet" / "overview-labelled.webp")
    bonnet_boxes = {
        "brake-fluid": (535, 735, 640, 850),
        "dipstick": (688, 800, 790, 890),
        "engine-oil": (680, 860, 790, 970),
        "coolant": (280, 800, 500, 1015),
        "windscreen-washer": (565, 1110, 690, 1240),
    }
    for name, box in bonnet_boxes.items():
        crop_save(page9, box, PUBLIC / "bonnet" / f"{name}.webp")

    controls = {
        "lights-stalk": (225, 510, 700, 630),
        "wipers-stalk": (735, 510, 1195, 635),
        "hazard-lights": (400, 910, 1010, 1000),
        "demisters": (395, 1230, 1012, 1410),
    }
    for name, box in controls.items():
        crop_save(page10, box, PUBLIC / "controls" / f"{name}.webp")


if __name__ == "__main__":
    ensure_dirs()
    generate_signs()
    generate_pdf_assets()
