"""Builds the theory test questions of the road-safety site (/road-safety #theory).

Source: the official question bank of the Ministry of Transport for the
computerized theory test ("מאגר השאלות והתשובות הרשמי למבחן נהיגה עיוני
ממוחשב"), published as open data on data.gov.il. Only the questions of
licence B (private car) are kept: the bank marks them «В» (a Cyrillic B).

Writes:
  public/js/road-theory-data.js     window.ROAD_THEORY (loaded on demand by road-safety.js)
  public/images/road/theory/*.webp  the questions' pictures (signs and road drawings), white surroundings see-through

Run:  python -I scripts/build-road-theory.py [--from saved.json] [--raw dir-for-the-bank-jpegs]
A new run keeps the pictures already downloaded. After a run, bump ?v= of
road-theory-data.js in road-safety.js (THEORY_DATA).
"""

import datetime
import html
import io
import json
import os
import re
import sys
import tempfile
import time
import urllib.request

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_JS = os.path.join(ROOT, "public", "js", "road-theory-data.js")
OUT_IMG = os.path.join(ROOT, "public", "images", "road", "theory")
API = "https://data.gov.il/api/3/action/datastore_search?resource_id=bf7cb748-f220-474b-a4d5-2d59f93db28d&limit=5000"
SOURCE_PAGE = "https://data.gov.il/dataset/tqhe"  # licence: Creative Commons Attribution
PIC = "https://www.gov.il/BlobFolder/generalpage/tq_pic_{folder}/he/TQ_PIC_{name}.jpg"

# The bank's categories, in the order the site shows them.
CATS = ["חוקי התנועה", "תמרורים", "בטיחות", "הכרת הרכב"]

# Two questions whose picture address is broken in the bank; their pictures
# are on gov.il under the usual name (checked by eye on 2026-12-05).
FIX_PIC = {"0907": ("02", "3907"), "0574": ("02", "3574")}
# A question with a broken picture address that needs no picture.
NO_PIC = {"0120"}

# The site shows no pictures of women or girls (religious schools use it).
# Each box is (left, top, right, bottom) in the bank's 350px-wide picture,
# found by eye on a grid (2026-12-05):
#   blur  – a woman or a girl in a road scene is blurred, the scene stays
#   face  – the photo on the driving licence becomes a plain silhouette
#   crop  – only this part of the picture is kept
EDITS = {
    "1-3091": [("face", (14, 50, 96, 166))],
    "1-31688": [("face", (14, 50, 96, 166))],
    "1-3242": [("crop", (205, 0, 350, 230))],
    "2-3906": [("blur", (159, 75, 193, 142))],
    "2-3909": [("blur", (251, 71, 278, 141))],
    "2-3910": [("blur", (81, 73, 104, 137))],
    "2-3898": [("blur", (227, 44, 291, 205))],
    "2-3915": [("blur", (236, 68, 280, 172))],
    "2-3926": [("blur", (179, 109, 193, 155))],
    "2-3905": [("blur", (294, 96, 329, 164))],
    "1-3144": [("blur", (253, 106, 282, 170))],
}


def edit(im, name):
    for kind, box in EDITS.get(name, []):
        # Inside the picture: past its edge PIL would add black.
        box = (max(0, box[0]), max(0, box[1]), min(box[2], im.width), min(box[3], im.height))
        if kind == "crop":
            im = im.crop(box)
        elif kind == "blur":
            part = im.crop(box)
            w, h = part.size
            # Pixelate, then soften: only a shape is left.
            small = part.resize((max(1, w // 7), max(1, h // 7)), Image.BILINEAR)
            part = small.resize((w, h), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3))
            mask = Image.new("L", (w, h), 0)
            ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), radius=min(w, h) // 3, fill=255)
            im.paste(part, box[:2], mask.filter(ImageFilter.GaussianBlur(1.5)))
        elif kind == "face":
            x0, y0, x1, y1 = box
            d = ImageDraw.Draw(im)
            d.rounded_rectangle(box, radius=6, fill=(214, 224, 238))
            cx, w = (x0 + x1) // 2, x1 - x0
            r = w // 4
            head_y = y0 + (y1 - y0) * 2 // 5
            d.ellipse((cx - r, head_y - r, cx + r, head_y + r), fill=(140, 154, 172))
            d.pieslice((x0 + 6, head_y + r + 4, x1 - 6, y1 + (y1 - y0) // 2), 180, 360, fill=(140, 154, 172))
    return im


def fetch_bank(saved):
    if saved:
        with open(saved, encoding="utf-8") as f:
            return json.load(f)
    req = urllib.request.Request(API, headers={"User-Agent": "Mozilla/5.0 (pleyi theory build)"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read().decode("utf-8"))


def clean(text):
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text).replace("\u00a0", " ")
    return re.sub(r"\s+", " ", text).strip()


def parse(rec):
    """One record -> (number, category, question, right, [wrong ×3], (folder, name) or None)."""
    m = re.match(r"\s*(\d+)\.\s*(.*)$", rec["title2"], re.S)
    num, question = m.group(1), clean(m.group(2))
    body = rec["description4"]
    items = re.findall(r"<li>(.*?)</li>", body[body.find("<ul>"): body.find("</ul>")], re.S)
    right, wrong = None, []
    for item in items:
        text = clean(item)
        if f'id="correctAnswer{num}"' in item:
            right = text
        else:
            wrong.append(text)
    if right is None or len(wrong) != 3:
        raise ValueError(f"question {num}: {len(items)} answers, right={right is not None}")
    pic = None
    src = re.search(r"<img[^>]*src=['\"]?([^'\" >]+)", body)
    if num in FIX_PIC:
        pic = FIX_PIC[num]
    elif src and num not in NO_PIC:
        p = re.search(r"tq_pic_(\d+)/he/TQ_PIC_(\w+)\.jpg", src.group(1), re.I)
        if not p:
            raise ValueError(f"question {num}: unknown picture {src.group(1)}")
        pic = (p.group(1), p.group(2))
    return num, rec["category"].strip(), question, right, wrong, pic


def see_through(raw, name):
    """The picture (after its EDITS) with its white surroundings made
    transparent (only the white that touches the edge: a sign's own white
    stays), cropped to what's left, as WebP. The site shows no white boxes."""
    im = edit(Image.open(io.BytesIO(raw)).convert("RGB"), name)
    w, h = im.size
    # A pixel is white only when all three channels are light.
    r, g, b = [c.point(lambda v: 255 if v > 228 else 0) for c in im.split()]
    white = ImageChops.multiply(ImageChops.multiply(r, g), b)
    for x in range(w):
        for y in (0, h - 1):
            if white.getpixel((x, y)) == 255:
                ImageDraw.floodfill(white, (x, y), 128, thresh=0)
    for y in range(h):
        for x in (0, w - 1):
            if white.getpixel((x, y)) == 255:
                ImageDraw.floodfill(white, (x, y), 128, thresh=0)
    gone = white.point(lambda v: 255 if v == 128 else 0)
    # The light halo of the JPEG round the drawing goes too.
    near = gone.filter(ImageFilter.MaxFilter(3))
    pale = im.convert("L").point(lambda v: 255 if v > 200 else 0)
    gone = ImageChops.lighter(gone, ImageChops.multiply(near, pale))
    alpha = ImageChops.invert(gone)
    out = im.convert("RGBA")
    out.putalpha(alpha)
    box = alpha.getbbox()
    if box:
        pad = 4
        out = out.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(w, box[2] + pad), min(h, box[3] + pad)))
    buf = io.BytesIO()
    out.save(buf, "WEBP", quality=84, method=6)
    return buf.getvalue(), out.size


def download(pic, raw_dir):
    """The picture's file in /images/road/theory/. The bank's
    JPEG is kept in raw_dir, so a new run needn't download it again."""
    folder, name = pic
    jpg = f"{int(folder)}-{name}.jpg"
    file = f"{int(folder)}-{name}.webp"
    raw_path = os.path.join(raw_dir, jpg)
    if os.path.exists(raw_path):
        with open(raw_path, "rb") as f:
            raw = f.read()
    else:
        req = urllib.request.Request(PIC.format(folder=folder, name=name), headers={"User-Agent": "Mozilla/5.0 (pleyi theory build)"})
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
        if not raw.startswith(b"\xff\xd8"):
            raise ValueError(f"{jpg}: not a jpeg")
        with open(raw_path, "wb") as f:
            f.write(raw)
        time.sleep(0.15)
    path = os.path.join(OUT_IMG, file)
    # An edited picture is made again each run, so a changed box shows up.
    if not os.path.exists(path) or f"{int(folder)}-{name}" in EDITS:
        data, _ = see_through(raw, f"{int(folder)}-{name}")
        with open(path, "wb") as f:
            f.write(data)
    return file


def main():
    saved = sys.argv[sys.argv.index("--from") + 1] if "--from" in sys.argv else None
    raw_dir = sys.argv[sys.argv.index("--raw") + 1] if "--raw" in sys.argv else os.path.join(tempfile.gettempdir(), "pleyi-road-theory")
    bank = fetch_bank(saved)["result"]["records"]
    os.makedirs(OUT_IMG, exist_ok=True)
    os.makedirs(raw_dir, exist_ok=True)
    rows, seen = [], set()
    for rec in bank:
        if not re.search(r"«[ВB]»", rec["description4"]):
            continue
        num, cat, question, right, wrong, pic = parse(rec)
        if num in seen:
            continue
        seen.add(num)
        if cat not in CATS:
            raise ValueError(f"question {num}: unknown category {cat}")
        file = download(pic, raw_dir) if pic else ""
        rows.append([int(num), CATS.index(cat), question, right, *wrong, file])
    rows.sort(key=lambda r: r[0])

    counts = [sum(1 for r in rows if r[1] == i) for i in range(len(CATS))]
    pics = sum(1 for r in rows if r[-1])
    lines = ",\n".join("    " + json.dumps(r, ensure_ascii=False) for r in rows)
    js = f"""/* The theory test questions for a private car (licence B): the official
   bank of the Ministry of Transport, open data on data.gov.il
   ({SOURCE_PAGE}).
   Built by scripts/build-road-theory.py — don't edit by hand.
   q: [number in the bank, category (cats), question, right answer,
       three wrong answers, picture in /images/road/theory/ or ""] */
window.ROAD_THEORY = {{
  built: "{datetime.date.today().isoformat()}",
  cats: {json.dumps(CATS, ensure_ascii=False)},
  q: [
{lines}
  ],
}};
"""
    with open(OUT_JS, "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    print(f"{len(rows)} questions {dict(zip(CATS, counts))}, {pics} with a picture")
    print(f"{OUT_JS}: {os.path.getsize(OUT_JS) // 1024} KB")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
