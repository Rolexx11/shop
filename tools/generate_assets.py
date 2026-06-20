from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
PRODUCT_DIR = ROOT / "assets" / "products"
BRAND_DIR = ROOT / "assets" / "brand"
AVATAR_DIR = ROOT / "assets" / "avatars"


def font(size, bold=False):
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
    ]
    for candidate in candidates:
        path = Path(candidate)
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def save_product(filename, title, palette, kind):
    width, height = 900, 1125
    bg, accent, dark = palette
    image = Image.new("RGB", (width, height), bg)
    draw = ImageDraw.Draw(image)

    draw.rounded_rectangle((44, 44, width - 44, height - 44), radius=34, fill=(255, 255, 255))
    draw.rounded_rectangle((70, 70, width - 70, height - 200), radius=24, fill=bg)

    cx = width // 2
    if kind == "shirt":
        draw.polygon([(cx - 210, 250), (cx - 95, 185), (cx, 250), (cx + 95, 185), (cx + 210, 250), (cx + 155, 390), (cx + 98, 360), (cx + 98, 770), (cx - 98, 770), (cx - 98, 360), (cx - 155, 390)], fill=accent)
        draw.polygon([(cx - 95, 185), (cx, 250), (cx + 95, 185), (cx + 45, 165), (cx, 205), (cx - 45, 165)], fill=(255, 255, 255))
        draw.line((cx, 250, cx, 770), fill=dark, width=6)
    elif kind == "jacket":
        draw.rounded_rectangle((cx - 180, 210, cx + 180, 790), radius=38, fill=dark)
        draw.polygon([(cx - 180, 210), (cx - 40, 210), (cx - 100, 500)], fill=accent)
        draw.polygon([(cx + 180, 210), (cx + 40, 210), (cx + 100, 500)], fill=accent)
        draw.line((cx, 210, cx, 790), fill=(255, 255, 255), width=7)
        draw.rounded_rectangle((cx - 145, 560, cx - 55, 650), radius=14, outline=(255, 255, 255), width=5)
        draw.rounded_rectangle((cx + 55, 560, cx + 145, 650), radius=14, outline=(255, 255, 255), width=5)
    elif kind == "pants":
        draw.polygon([(cx - 155, 215), (cx + 155, 215), (cx + 120, 840), (cx + 10, 840), (cx, 400), (cx - 10, 840), (cx - 120, 840)], fill=accent)
        draw.rounded_rectangle((cx - 170, 190, cx + 170, 255), radius=16, fill=dark)
        draw.line((cx, 270, cx, 840), fill=dark, width=6)
    elif kind == "dress":
        draw.polygon([(cx - 70, 180), (cx + 70, 180), (cx + 230, 825), (cx - 230, 825)], fill=accent)
        draw.polygon([(cx - 160, 250), (cx - 70, 180), (cx - 115, 415)], fill=dark)
        draw.polygon([(cx + 160, 250), (cx + 70, 180), (cx + 115, 415)], fill=dark)
        draw.arc((cx - 75, 145, cx + 75, 260), 0, 180, fill=(255, 255, 255), width=8)
    elif kind == "tee":
        draw.polygon([(cx - 225, 260), (cx - 95, 190), (cx - 45, 250), (cx + 45, 250), (cx + 95, 190), (cx + 225, 260), (cx + 165, 405), (cx + 102, 372), (cx + 102, 750), (cx - 102, 750), (cx - 102, 372), (cx - 165, 405)], fill=accent)
        draw.ellipse((cx - 58, 205, cx + 58, 305), fill=bg)
        draw.rounded_rectangle((cx - 70, 430, cx + 70, 510), radius=16, fill=dark)
    elif kind == "set":
        draw.rounded_rectangle((cx - 190, 190, cx + 190, 510), radius=44, fill=accent)
        draw.rounded_rectangle((cx - 150, 560, cx - 20, 845), radius=24, fill=dark)
        draw.rounded_rectangle((cx + 20, 560, cx + 150, 845), radius=24, fill=dark)
        draw.line((cx - 110, 210, cx - 110, 510), fill=(255, 255, 255), width=8)
        draw.line((cx + 110, 210, cx + 110, 510), fill=(255, 255, 255), width=8)
    elif kind == "kurta":
        draw.rounded_rectangle((cx - 150, 180, cx + 150, 820), radius=36, fill=accent)
        draw.polygon([(cx - 150, 255), (cx - 260, 450), (cx - 190, 505), (cx - 120, 365)], fill=accent)
        draw.polygon([(cx + 150, 255), (cx + 260, 450), (cx + 190, 505), (cx + 120, 365)], fill=accent)
        draw.line((cx, 210, cx, 500), fill=dark, width=6)
        draw.rounded_rectangle((cx - 42, 205, cx + 42, 315), radius=20, outline=(255, 255, 255), width=7)
    else:
        draw.rounded_rectangle((cx - 190, 220, cx + 190, 520), radius=50, fill=accent)
        draw.rounded_rectangle((cx - 170, 550, cx + 170, 815), radius=42, fill=dark)

    draw.text((90, height - 165), title, fill=(23, 23, 23), font=font(48, bold=True))
    draw.text((90, height - 105), "Shop Collection", fill=(98, 94, 88), font=font(28))
    image.save(PRODUCT_DIR / filename)


def save_hero():
    width, height = 1920, 1080
    image = Image.new("RGB", (width, height), (23, 23, 23))
    draw = ImageDraw.Draw(image)
    for y in range(height):
        blend = y / height
        color = (
            int(24 + 30 * blend),
            int(28 + 18 * blend),
            int(31 + 10 * blend),
        )
        draw.line((0, y, width, y), fill=color)

    panels = [
        (1070, 140, 1360, 850, (0, 127, 115), "MEN"),
        (1320, 220, 1620, 910, (217, 91, 67), "WOMEN"),
        (830, 260, 1100, 900, (224, 168, 38), "KIDS"),
    ]
    for x1, y1, x2, y2, color, label in panels:
        shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        sd = ImageDraw.Draw(shadow)
        sd.rounded_rectangle((x1 + 18, y1 + 18, x2 + 18, y2 + 18), radius=36, fill=(0, 0, 0, 80))
        shadow = shadow.filter(ImageFilter.GaussianBlur(20))
        image.paste(Image.alpha_composite(image.convert("RGBA"), shadow).convert("RGB"))
        draw.rounded_rectangle((x1, y1, x2, y2), radius=36, fill=color)
        draw.rounded_rectangle((x1 + 30, y1 + 30, x2 - 30, y2 - 30), radius=24, outline=(255, 255, 255), width=4)
        draw.text((x1 + 48, y2 - 120), label, fill=(255, 255, 255), font=font(52, bold=True))

    draw.line((120, 150, 710, 150), fill=(255, 255, 255), width=8)
    for x in (210, 340, 470, 600):
        draw.line((x, 150, x - 70, 370), fill=(220, 214, 204), width=5)
        draw.arc((x - 110, 340, x - 30, 390), 180, 360, fill=(220, 214, 204), width=5)
    draw.rounded_rectangle((120, 760, 680, 840), radius=8, fill=(56, 58, 58))
    draw.rounded_rectangle((120, 880, 520, 930), radius=8, fill=(48, 50, 50))
    image.save(BRAND_DIR / "hero-shop-collection.png")


def save_favicon():
    image = Image.new("RGB", (128, 128), (0, 127, 115))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((10, 10, 118, 118), radius=20, fill=(0, 127, 115))
    draw.text((24, 36), "SC", fill=(255, 255, 255), font=font(42, bold=True))
    image.save(BRAND_DIR / "favicon.png")


def save_avatar(filename, bg, accent, label):
    size = 256
    image = Image.new("RGB", (size, size), bg)
    draw = ImageDraw.Draw(image)
    draw.ellipse((24, 24, 232, 232), fill=accent)
    draw.ellipse((86, 58, 170, 142), fill=(255, 255, 255))
    draw.rounded_rectangle((62, 150, 194, 224), radius=46, fill=(255, 255, 255))
    draw.text((28, 22), label, fill=bg, font=font(30, bold=True))
    image.save(AVATAR_DIR / filename)


def main():
    PRODUCT_DIR.mkdir(parents=True, exist_ok=True)
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    AVATAR_DIR.mkdir(parents=True, exist_ok=True)

    products = [
        ("linen-shirt.png", "Breeze Linen Shirt", ((232, 244, 239), (0, 127, 115), (22, 75, 70)), "shirt"),
        ("urban-jacket.png", "Urban Utility Jacket", ((232, 232, 229), (98, 104, 102), (23, 23, 23)), "jacket"),
        ("easy-chinos.png", "Easy Stretch Chinos", ((237, 242, 229), (101, 128, 83), (50, 68, 49)), "pants"),
        ("summer-dress.png", "Sunlit Midi Dress", ((252, 235, 229), (217, 91, 67), (143, 54, 42)), "dress"),
        ("denim-jacket.png", "Cropped Denim Jacket", ((229, 238, 247), (50, 111, 168), (30, 62, 94)), "jacket"),
        ("wide-leg-trouser.png", "Wide Leg Trouser", ((236, 234, 232), (45, 45, 45), (18, 18, 18)), "pants"),
        ("kids-tee.png", "Everyday Graphic Tee", ((255, 246, 214), (224, 168, 38), (50, 111, 168)), "tee"),
        ("kids-dungaree.png", "Playtime Dungaree Set", ((229, 241, 250), (50, 111, 168), (217, 91, 67)), "set"),
        ("school-jacket.png", "School Day Jacket", ((229, 233, 243), (44, 72, 118), (224, 168, 38)), "jacket"),
        ("oversized-tee.png", "Oversized Washed Tee", ((242, 238, 231), (170, 162, 151), (0, 127, 115)), "tee"),
        ("festive-kurta.png", "Festive Cotton Kurta", ((255, 242, 209), (224, 168, 38), (154, 92, 30)), "kurta"),
        ("co-ord-set.png", "Weekend Co-ord Set", ((229, 241, 234), (117, 154, 124), (217, 91, 67)), "set"),
    ]

    for product in products:
        save_product(*product)
    save_hero()
    save_favicon()
    avatars = [
        ("avatar-teal.png", (229, 244, 240), (0, 127, 115), "01"),
        ("avatar-coral.png", (252, 235, 229), (217, 91, 67), "02"),
        ("avatar-gold.png", (255, 246, 214), (224, 168, 38), "03"),
        ("avatar-blue.png", (229, 238, 247), (50, 111, 168), "04"),
        ("avatar-ink.png", (238, 238, 236), (23, 23, 23), "05"),
        ("avatar-sage.png", (229, 241, 234), (117, 154, 124), "06"),
    ]
    for avatar in avatars:
        save_avatar(*avatar)


if __name__ == "__main__":
    main()
