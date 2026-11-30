"""Builds /public/media placeholders from the source images.
Usage: python3 scripts/prepare-assets.py <uploads_dir>
Every output is a PLACEHOLDER — swap with final art using the same filenames."""
import sys, os, math
from PIL import Image, ImageFilter, ImageDraw, ImageChops, ImageOps, ImageEnhance

U = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'media')
src = lambda n: Image.open(os.path.join(U, n)).convert('RGB')

hero = src('874f058b-image.jpg')
phone = src('98fa34a6-image.jpg')
green = src('0166f991-image.jpg')
mountains = src('050aaa0b-image.jpg')
creators = src('f72a2054-image.jpg')
trio = src('0fdf59e9-image.jpg')
mid = src('1c96ba77-image.jpg')
smoke = src('8ba57dcf-image.jpg')
close = src('4b95c49b-image.jpg')
wide = src('291240ce-image.jpg')
grass = src('42a5535a-image.jpg')

def save(im, name, **kw):
    p = os.path.join(OUT, name); im.save(p, **kw); print('wrote', name, im.size)

save(hero, 'hero-portrait.jpg', quality=88)
save(phone, 'phone-hand.jpg', quality=88)
save(mountains, 'arc-mountains.jpg', quality=86)
save(close, 'finale-close.jpg', quality=86)
save(wide, 'finale-wide.jpg', quality=86)
save(mid, 'finale-mid.jpg', quality=86)

def skin_mask(im, box, thr=28):
    """Soft alpha of warm skin pixels inside box (background + phone are near-black)."""
    m = Image.new('L', im.size, 0)
    px = im.load(); mp = m.load()
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = px[x, y]
            s = (r - b) - thr
            if r > 55 and r >= g and s > 0:
                mp[x, y] = max(0, min(255, int(s * 9)))
    return m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))

# phone-hand: fingers layer (sits above the HTML screen) + shader mask (phone+hand stay sharp)
fing = skin_mask(phone, (840, 360, 1120, 768))
fg = phone.copy(); fg.putalpha(fing)
save(fg.crop((840, 280, 1120, 768)), 'phone-hand-fingers.png')  # offset (840,280)
mask = Image.new('L', phone.size, 0)
ImageDraw.Draw(mask).polygon([(935, 285), (1085, 290), (1125, 420), (1115, 700), (1010, 768), (830, 768), (840, 520), (870, 470)], fill=255)
mask = ImageChops.lighter(mask, skin_mask(phone, (780, 330, 1140, 768), 18))
save(mask.filter(ImageFilter.GaussianBlur(10)), 'phone-hand-mask.png')

# green-screen hand + phone -> transparent cut-out + fingers-only overlay
gp = green.load(); a = Image.new('L', green.size, 255); ap = a.load()
for y in range(green.size[1]):
    for x in range(green.size[0]):
        r, g, b = gp[x, y]
        k = g - max(r, b)
        if k > 40: ap[x, y] = 0
        elif k > 10: ap[x, y] = int(255 * (40 - k) / 30)
a = a.filter(ImageFilter.GaussianBlur(0.7))
cut = green.copy()
# de-spill
cp = cut.load()
for y in range(cut.size[1]):
    for x in range(cut.size[0]):
        r, g, b = cp[x, y]
        if g > max(r, b): cp[x, y] = (r, max(r, b), b)
cut.putalpha(a)
save(cut.crop((440, 90, 960, 768)), 'hand-phone.png')  # offset (440,90)
# fingers = keyed alpha minus the near-black phone body
bright = ImageOps.grayscale(cut.convert('RGB')).point(lambda v: 255 if v > 70 else (0 if v < 40 else (v - 40) * 8))
gf = ImageChops.multiply(a, bright).filter(ImageFilter.GaussianBlur(0.6))
fingers2 = cut.convert('RGB'); fingers2.putalpha(gf)
save(fingers2.crop((440, 90, 960, 768)), 'hand-phone-fingers.png')

# grass foreground: key the green backdrop
gp = grass.load(); a = Image.new('L', grass.size, 255); ap = a.load()
for y in range(grass.size[1]):
    for x in range(grass.size[0]):
        r, g, b = gp[x, y]
        k = (g - r) + (g - b) * 0.5
        if k > 70: ap[x, y] = 0
        elif k > 25: ap[x, y] = int(255 * (70 - k) / 45)
g2 = grass.copy(); g2.putalpha(a.filter(ImageFilter.GaussianBlur(0.6)))
save(g2, 'grass-foreground.png')

# mist: luminance -> alpha, white smoke
L = ImageOps.grayscale(smoke)
L = ImageEnhance.Contrast(L).enhance(1.4)
mist = Image.new('RGBA', smoke.size, (255, 248, 240, 0)); mist.putalpha(L)
save(mist.resize((1100, 614)), 'mist.png')

# creators: 5 slices of the panel -> 3:4 portraits (upscaled placeholders)
W = creators.size[0] / 5
for i, name in enumerate(['lopez', 'whales', 'brooker', 'hale', 'mercer']):
    x0 = int(i * W) + 2; x1 = int((i + 1) * W) - 2
    w = x1 - x0; h = int(w * 4 / 3)
    c = creators.crop((x0, 305, x1, 305 + h)).resize((w * 3, h * 3), Image.LANCZOS)
    c = c.filter(ImageFilter.UnsharpMask(2, 60, 2))
    save(c, f'creators/{name}.jpg', quality=88)

# investors: grayscale circles source (3 from trio, 2 from creators panel)
for i, name in enumerate(['inv-1', 'inv-2', 'inv-3']):
    x0 = 30 + i * 330
    c = trio.crop((x0 + 40, 230, x0 + 270, 460)).resize((240, 240), Image.LANCZOS)
    save(c, f'investors/{name}.jpg', quality=85)
for i, (name, idx) in enumerate([('inv-4', 4), ('inv-5', 0)]):
    x0 = int(idx * W) + 10
    c = creators.crop((x0, 335, x0 + 160, 495)).resize((240, 240), Image.LANCZOS)
    save(c, f'investors/{name}.jpg', quality=85)

# static halftone PNG (mobile / reduced-motion fallback): real dot render of the hero
def halftone(im, cell=10, out_w=1376):
    g = im.resize((im.size[0] // cell, im.size[1] // cell), Image.BILINEAR)
    o = Image.new('RGBA', (g.size[0] * cell, g.size[1] * cell), (0, 0, 0, 0))
    d = ImageDraw.Draw(o); gp = g.load()
    for y in range(g.size[1]):
        for x in range(g.size[0]):
            r, gg, b = gp[x, y]
            lum = (0.299 * r + 0.587 * gg + 0.114 * b) / 255
            rad = math.sqrt(lum) * cell * 0.62
            if rad < 0.4: continue
            cx, cy = x * cell + cell / 2, y * cell + cell / 2
            d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(r, gg, b, 255))
    return o
save(halftone(hero, 9), 'hero-halftone.png', optimize=True)
save(halftone(phone, 9), 'phone-halftone.png', optimize=True)
