# /// script
# requires-python = ">=3.10"
# dependencies = ["Pillow"]
# ///
"""Draw original focus-card artwork. Run with: uv run scripts/render-assets.py."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SCALE = 4
WHITE = '#f2f3f5'
DARK = '#15171b'

def icon(size):
    scale = size * SCALE / 128
    image = Image.new('RGBA', (size * SCALE, size * SCALE))
    draw = ImageDraw.Draw(image)
    def box(values):
        return tuple(round(value * scale) for value in values)
    draw.rounded_rectangle(box((16, 16, 112, 112)), radius=round(23 * scale),
                           fill=DARK, outline='#555a63', width=max(1, round(scale)))
    for points in [[(36,56),(36,36),(56,36)], [(72,36),(92,36),(92,56)],
                   [(36,72),(36,92),(56,92)], [(72,92),(92,92),(92,72)]]:
        coords = [(round(x * scale), round(y * scale)) for x, y in points]
        draw.line(coords, fill=WHITE, width=max(1, round(5 * scale)), joint='curve')
        for x, y in coords:
            r = 2.5 * scale
            draw.ellipse((x-r, y-r, x+r, y+r), fill=WHITE)
    draw.rounded_rectangle(box((48,48,80,80)), radius=round(5 * scale), fill=WHITE)
    draw.line(box((55,60,73,60)), fill=DARK, width=max(1, round(2.5 * scale)))
    draw.line(box((55,68,68,68)), fill=DARK, width=max(1, round(2.5 * scale)))
    return image.resize((size,size), Image.Resampling.LANCZOS)

(ROOT / 'icons').mkdir(exist_ok=True)
(ROOT / 'store').mkdir(exist_ok=True)
for size in (16,32,48,128):
    target = ROOT / 'icons' / f'icon-{size}.png'
    icon(size).save(target)
    print(target.relative_to(ROOT))

promo = Image.new('RGB', (440*SCALE,280*SCALE), '#0d0f12')
badge = icon(128*SCALE)
promo.paste(badge, (14*SCALE,20*SCALE), badge)
draw = ImageDraw.Draw(promo)
font_candidates = [Path('/System/Library/Fonts/Helvetica.ttc'),
                   Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')]
font_path = next((path for path in font_candidates if path.is_file()), None)
def font(size):
    return ImageFont.truetype(str(font_path), size*SCALE) if font_path else ImageFont.load_default(size=size*SCALE)
draw.text((32*SCALE,165*SCALE), 'Instax', font=font(34), fill=WHITE)
draw.text((34*SCALE,211*SCALE), 'One post at a time.', font=font(18), fill='#a3aab5')
promo.resize((440,280),Image.Resampling.LANCZOS).save(ROOT / 'store/promo-small.png')
print('store/promo-small.png')
