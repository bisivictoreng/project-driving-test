from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
import numpy as np


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
PAGE1 = Path(r"C:\Users\bisiv\Downloads\WhatsApp Image 2026-07-18 at 12.55.30 (1).jpeg")
PAGE2 = Path(r"C:\Users\bisiv\Downloads\WhatsApp Image 2026-07-18 at 12.55.30 (2).jpeg")


def centered_box(cx, cy, w, h):
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def clamp_box(box, size):
    width, height = size
    left, top, right, bottom = box
    return (
        max(0, int(round(left))),
        max(0, int(round(top))),
        min(width, int(round(right))),
        min(height, int(round(bottom))),
    )


def mask_for(arr, kind):
    r = arr[:, :, 0].astype(int)
    g = arr[:, :, 1].astype(int)
    b = arr[:, :, 2].astype(int)
    if kind == "red":
        return (r > 145) & (g < 125) & (b < 125) & ((r - g) > 35)
    if kind == "blue":
        return (b > 95) & (r < 145) & (g < 185) & ((b - r) > 20)
    if kind == "orange":
        return (r > 160) & (g > 65) & (g < 190) & (b < 130) & ((r - b) > 55)
    if kind == "yellow":
        return (r > 160) & (g > 115) & (b < 140) & ((r - b) > 45)
    if kind == "nonwhite":
        return (r < 238) | (g < 238) | (b < 238)
    raise ValueError(f"Unknown mask kind: {kind}")


def expand_box(box, pad, size):
    if isinstance(pad, int):
        pad = (pad, pad, pad, pad)
    left_pad, top_pad, right_pad, bottom_pad = pad
    left, top, right, bottom = box
    return clamp_box((left - left_pad, top - top_pad, right + right_pad, bottom + bottom_pad), size)


def bbox_from_mask(img, search_box, kind, pad=10):
    search_box = clamp_box(search_box, img.size)
    crop = img.crop(search_box)
    arr = np.asarray(crop)
    mask = mask_for(arr, kind)
    ys, xs = np.where(mask)
    if not len(xs):
        if kind != "nonwhite":
            return bbox_from_mask(img, search_box, "nonwhite", pad)
        return search_box
    left = int(xs.min()) + search_box[0]
    top = int(ys.min()) + search_box[1]
    right = int(xs.max()) + 1 + search_box[0]
    bottom = int(ys.max()) + 1 + search_box[1]
    return expand_box((left, top, right, bottom), pad, img.size)


def save_crop(img, box, out, canvas_pad=8):
    out.parent.mkdir(parents=True, exist_ok=True)
    crop = img.crop(clamp_box(box, img.size))
    if canvas_pad:
        canvas = Image.new("RGB", (crop.width + canvas_pad * 2, crop.height + canvas_pad * 2), "white")
        canvas.paste(crop, (canvas_pad, canvas_pad))
        crop = canvas
    crop.save(out, "WEBP", quality=94, method=6)


def clean_outside_colored_body(crop, kind):
    arr = np.asarray(crop).copy()
    mask = mask_for(arr, kind)
    if int(mask.sum()) < 40:
        return crop

    height, width = mask.shape
    for x in range(width):
        ys = np.where(mask[:, x])[0]
        if not len(ys):
            arr[:, x] = 255
            continue
        top = max(0, int(ys.min()) - 1)
        bottom = min(height, int(ys.max()) + 2)
        arr[:top, x] = 255
        arr[bottom:, x] = 255
    return Image.fromarray(arr)


def crop_mask(img, search_box, out, kind, source_pad=(3, 0, 3, 3), canvas_pad=10):
    out.parent.mkdir(parents=True, exist_ok=True)
    crop = img.crop(bbox_from_mask(img, search_box, kind, source_pad))
    if kind in {"red", "blue", "orange", "yellow"}:
        crop = clean_outside_colored_body(crop, kind)
    if canvas_pad:
        canvas = Image.new("RGB", (crop.width + canvas_pad * 2, crop.height + canvas_pad * 2), "white")
        canvas.paste(crop, (canvas_pad, canvas_pad))
        crop = canvas
    crop.save(out, "WEBP", quality=94, method=6)


def sign_path(number):
    return PUBLIC / "signs" / f"sign-{number:03d}.webp"


def marking_path(number):
    return PUBLIC / "road-markings" / f"sign-{number:03d}.webp"


def generate_page1(page1):
    x8 = [126, 241, 355, 466, 578, 692, 804, 921]
    for index, number in enumerate(range(1, 9)):
        crop_mask(page1, centered_box(x8[index], 176, 112, 112), sign_path(number), "red")

    for index, number in enumerate(range(9, 17)):
        kind = "nonwhite" if number == 9 else "red"
        search = (75, 280, 175, 370) if number == 9 else centered_box(x8[index], 315, 112, 112)
        crop_mask(page1, search, sign_path(number), kind)

    row3 = {
        17: (133, 465, "red"),
        18: (245, 465, "red"),
        19: (359, 465, "red"),
        20: (535, 465, "nonwhite"),
        21: (701, 465, "red"),
        22: (819, 465, "red"),
        23: (934, 465, "nonwhite"),
    }
    for number, (cx, cy, kind) in row3.items():
        width = 180 if number == 20 else 118
        height = 150 if number == 20 else 118
        if number == 20:
            search = (455, 410, 620, 535)
        elif number == 23:
            search = (885, 410, 985, 535)
        else:
            search = centered_box(cx, cy, width, height)
        crop_mask(page1, search, sign_path(number), kind)

    row4 = {
        24: (192, 612, 210, 110, "blue", 12),
        25: (361, 616, 90, 115, "blue", 10),
        26: (473, 616, 105, 115, "blue", 10),
        27: (584, 616, 105, 115, "blue", 10),
        28: (706, 614, 125, 125, "blue", 10),
        29: (822, 616, 125, 125, "blue", 10),
        30: (939, 614, 100, 130, "blue", 10),
    }
    for number, (cx, cy, width, height, kind, pad) in row4.items():
        source_pad = (pad, 0, pad, pad)
        crop_mask(page1, centered_box(cx, cy, width, height), sign_path(number), kind, source_pad=source_pad)

    rows = [
        (31, [145, 271, 398, 517, 636, 764, 896], 743),
        (38, [150, 271, 399, 522, 648, 771, 894], 872),
        (45, [152, 271, 400, 524, 650, 778, 897], 1000),
    ]
    for start, xs, cy in rows:
        for offset, cx in enumerate(xs):
            crop_mask(page1, centered_box(cx, cy, 118, 118), sign_path(start + offset), "orange")

    crossover_boxes = {
        52: (100, 1082, 207, 1164),
        53: (224, 1084, 323, 1165),
        54: (356, 1084, 453, 1165),
        55: (484, 1084, 568, 1165),
    }
    for number, box in crossover_boxes.items():
        save_crop(page1, box, sign_path(number), canvas_pad=8)

    for number, cx in zip(range(56, 59), [652, 781, 901]):
        crop_mask(page1, centered_box(cx, 1114, 118, 118), sign_path(number), "orange")

    marking_boxes = {
        59: (64, 1210, 231, 1318),
        60: (256, 1210, 423, 1318),
        61: (448, 1210, 616, 1318),
        62: (640, 1210, 809, 1318),
        63: (833, 1210, 1007, 1318),
        64: (64, 1352, 231, 1459),
        65: (256, 1352, 423, 1459),
        66: (448, 1352, 616, 1459),
        67: (640, 1352, 809, 1459),
        68: (833, 1352, 1007, 1459),
    }
    for number, box in marking_boxes.items():
        save_crop(page1, box, sign_path(number), canvas_pad=6)
        save_crop(page1, box, marking_path(number), canvas_pad=6)


def generate_page2(page2):
    x7 = [111, 246, 380, 523, 664, 811, 949]
    y8 = [176, 294, 413, 533, 657, 790, 919, 1046]
    number = 70
    for cy in y8:
        for cx in x7:
            if number > 125:
                break
            source_pad = (3, 0, 28, 3) if number == 123 else (3, 0, 3, 3)
            crop_mask(page2, centered_box(cx, cy, 122, 122), sign_path(number), "yellow", source_pad=source_pad)
            number += 1

    save_crop(page2, (72, 1148, 392, 1214), sign_path(126), canvas_pad=6)
    crop_mask(page2, centered_box(524, 1185, 120, 120), sign_path(127), "yellow")
    save_crop(page2, (678, 1146, 996, 1214), sign_path(128), canvas_pad=6)

    for number, (cx, cy) in {
        129: (111, 1294),
        130: (246, 1294),
        131: (384, 1295),
        132: (523, 1292),
        133: (666, 1295),
        134: (810, 1292),
        135: (952, 1293),
        136: (113, 1417),
    }.items():
        crop_mask(page2, centered_box(cx, cy, 116, 116), sign_path(number), "blue")

    bus_tram_windows = {
        137: (190, 1368, 330, 1468),
        138: (360, 1368, 490, 1468),
        139: (532, 1368, 660, 1468),
        140: (700, 1368, 830, 1468),
        141: (862, 1368, 986, 1468),
    }
    for number, box in bus_tram_windows.items():
        crop_mask(page2, box, sign_path(number), "blue")


def make_contact_sheet(numbers, out):
    thumbs = []
    font = ImageFont.load_default()
    for number in numbers:
        path = sign_path(number)
        img = Image.open(path).convert("RGB")
        canvas = Image.new("RGB", (160, 150), "white")
        draw = ImageDraw.Draw(canvas)
        thumb = img.copy()
        thumb.thumbnail((140, 105), Image.Resampling.LANCZOS)
        canvas.paste(thumb, ((160 - thumb.width) // 2, 28 + (105 - thumb.height) // 2))
        draw.text((8, 8), f"{number:03d}", fill="black", font=font)
        thumbs.append(canvas)
    cols = 7
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 160, rows * 150), "white")
    for index, thumb in enumerate(thumbs):
        sheet.paste(thumb, ((index % cols) * 160, (index // cols) * 150))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)


def main():
    page1 = Image.open(PAGE1).convert("RGB")
    page2 = Image.open(PAGE2).convert("RGB")
    generate_page1(page1)
    generate_page2(page2)
    make_contact_sheet(list(range(1, 69)), ROOT / "tmp" / "road-signs-page1-contact.jpg")
    make_contact_sheet(list(range(70, 142)), ROOT / "tmp" / "road-signs-page2-contact.jpg")


if __name__ == "__main__":
    main()
