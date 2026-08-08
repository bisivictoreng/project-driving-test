from pathlib import Path
import hashlib
import re

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
QUESTIONS = ROOT / "src" / "data" / "questions.ts"
SIGNS = ROOT / "public" / "signs"
MARKINGS = ROOT / "public" / "road-markings"


EXPECTED_SIGN_NUMBERS = [*range(1, 69), *range(70, 142)]


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    text = QUESTIONS.read_text(encoding="utf-8")
    answer_ids = [int(match) for match in re.findall(r"\[\s*(\d+),\s*\"", text)]
    generated_paths = re.findall(r"image:\s*`([^`]+)`", text)
    literal_paths = re.findall(r'image:\s*"([^"]+)"', text)
    image_templates_ok = "/signs/sign-${String(number).padStart(3, \"0\")}.webp" in text

    missing_expected = [n for n in EXPECTED_SIGN_NUMBERS if not (SIGNS / f"sign-{n:03d}.webp").exists()]
    unexpected = [
        p.name
        for p in SIGNS.glob("sign-*.webp")
        if int(p.stem.split("-")[1]) not in EXPECTED_SIGN_NUMBERS
    ]
    zero_or_invalid = []
    sizes = {}
    hashes = {}
    for number in EXPECTED_SIGN_NUMBERS:
        path = SIGNS / f"sign-{number:03d}.webp"
        try:
            with Image.open(path) as img:
                width, height = img.size
            if path.stat().st_size <= 0 or width <= 0 or height <= 0:
                zero_or_invalid.append(path.name)
            sizes[number] = (width, height, path.stat().st_size)
            hashes.setdefault(sha256(path), []).append(number)
        except Exception as exc:
            zero_or_invalid.append(f"{path.name}: {exc}")

    duplicate_hashes = {digest: nums for digest, nums in hashes.items() if len(nums) > 1}
    marking_mismatches = []
    for number in range(59, 69):
        sign = SIGNS / f"sign-{number:03d}.webp"
        marking = MARKINGS / f"sign-{number:03d}.webp"
        if not marking.exists():
            marking_mismatches.append(f"missing road-markings/sign-{number:03d}.webp")
        elif sha256(sign) != sha256(marking):
            marking_mismatches.append(f"sign-{number:03d}.webp differs between signs and road-markings")

    print(f"expected_sign_assets={len(EXPECTED_SIGN_NUMBERS)}")
    print(f"question_answer_ids={len(answer_ids)}")
    print(f"unique_question_answer_ids={len(set(answer_ids))}")
    print(f"image_template_present={image_templates_ok}")
    print(f"literal_image_paths={len(literal_paths)}")
    print(f"missing_expected={missing_expected}")
    print(f"unexpected_sign_files={unexpected}")
    print(f"zero_or_invalid={zero_or_invalid}")
    print(f"duplicate_image_hashes={duplicate_hashes}")
    print(f"marking_mismatches={marking_mismatches}")
    print("smallest_files=")
    for number, (width, height, size) in sorted(sizes.items(), key=lambda item: item[1][2])[:10]:
        print(f"  sign-{number:03d}.webp {width}x{height} {size} bytes")
    print("largest_dimensions=")
    for number, (width, height, size) in sorted(sizes.items(), key=lambda item: item[1][0] * item[1][1], reverse=True)[:10]:
        print(f"  sign-{number:03d}.webp {width}x{height} {size} bytes")


if __name__ == "__main__":
    main()
