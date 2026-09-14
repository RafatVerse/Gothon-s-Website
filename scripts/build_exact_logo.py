import math
import os
import struct
import zlib

def write_png(filename, width, height, rgba_data):
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    
    header = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
    raw = b''.join(b'\x00' + rgba_data[y*width*4 : (y+1)*width*4] for y in range(height))
    idat = chunk(b'IDAT', zlib.compress(raw, 9))
    iend = chunk(b'IEND', b'')
    os.makedirs(os.path.dirname(filename) or '.', exist_ok=True)
    with open(filename, 'wb') as f:
        f.write(header + ihdr + idat + iend)

# Coordinate system:
# Total canvas: 1200 width, 360 height
# Baseline at Y = 250
# x-height top at Y = 90 (height = 160, diameter = 160, R = 80)
# Ascender top at Y = 30 (height above baseline = 220)
# Descender bottom at Y = 318 (depth below baseline = 68)

CANVAS_W = 1200
CANVAS_H = 360

# Letter dimensions
CY = 170.0        # Center Y for circular bowls: (90 + 250) / 2 = 170
ROUT = 80.0       # Outer circle radius of bowls (diameter 160)
RHOLE = 44.0      # Inner hole radius of bowls (stroke = 36)
STROKE = 36.0     # Main stroke width = ROUT - RHOLE

# Concentric ring inside 'g' and first 'o':
RRING_OUT = 27.0
RRING_IN = 14.0

# Letter horizontal positions:
# Tight kerning matching user's image
# 1. 'g' center:
GX = 120.0
# Right edge of g bowl is at GX + ROUT = 200.0
# 2. 'o1' center:
# Gap between g and o1 ~ 18px -> 200 + 18 + 80 = 298.0
O1X = 296.0
# Right edge of o1 is at O1X + ROUT = 376.0
# 3. 't':
# t stem x:
TX = 432.0
# Crossbar extends left to 404.0 (gap to o1 is 404 - 376 = 28)
# t stem width = STROKE = 36.0 (right edge of t stem = 468.0)
# 4. 'h':
# h left stem x:
HX = 512.0
# Crossbar bridges from TX to HX + STROKE
# h arch width = 126.0 -> right stem at HX + 126 - STROKE = 602.0 to 638.0
# Right edge of h is at 638.0
# 5. 'o2' center:
# Gap between h and o2 ~ 22px -> 638 + 22 + 80 = 740.0
O2X = 740.0
# Right edge of o2 is at 740 + 80 = 820.0
# 6. 'n':
# Left stem of n at 820 + 20 = 840.0
NX = 840.0
# Right edge of n at NX + 126 = 966.0

# Total content width: from GX - ROUT (40) to NX + 126 (966) = 926 px
# Content height: from 30 to 318 = 288 px
# Let's crop bounding box tightly in export:
# Left = 36, Right = 970 -> width ~ 934
# Top = 26, Bottom = 322 -> height ~ 296

# SVG representation for ultra-crisp vector rendering
svg_code = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="36 26 934 296" width="934" height="296">
  <defs>
    <style>
      .white-shape {{ fill: #FFFFFF; fill-rule: evenodd; }}
    </style>
  </defs>

  <!-- === LETTER g === -->
  <!-- Outer bowl and inner cutout -->
  <path class="white-shape" d="
    M {GX} {CY - ROUT}
    A {ROUT} {ROUT} 0 1 1 {GX - ROUT} {CY}
    A {ROUT} {ROUT} 0 0 1 {GX} {CY - ROUT} Z
    M {GX} {CY - RHOLE}
    A {RHOLE} {RHOLE} 0 1 0 {GX + RHOLE} {CY}
    A {RHOLE} {RHOLE} 0 0 0 {GX} {CY - RHOLE} Z
  " />
  <!-- g concentric ring -->
  <path class="white-shape" d="
    M {GX} {CY - RRING_OUT}
    A {RRING_OUT} {RRING_OUT} 0 1 1 {GX - RRING_OUT} {CY}
    A {RRING_OUT} {RRING_OUT} 0 0 1 {GX} {CY - RRING_OUT} Z
    M {GX} {CY - RRING_IN}
    A {RRING_IN} {RRING_IN} 0 1 0 {GX + RRING_IN} {CY}
    A {RRING_IN} {RRING_IN} 0 0 0 {GX} {CY - RRING_IN} Z
  " />
  <!-- g descender hook: Avant Garde smooth circular curve -->
  <path class="white-shape" d="
    M {GX + ROUT - STROKE} {CY}
    L {GX + ROUT} {CY}
    L {GX + ROUT} 248
    C {GX + ROUT} 296, {GX + 44} 318, {GX} 318
    C {GX - 46} 318, {GX - 82} 296, {GX - 82} 266
    L {GX - 82 + STROKE} 266
    C {GX - 82 + STROKE} 278, {GX - 26} 286, {GX} 286
    C {GX + 26} 286, {GX + ROUT - STROKE} 272, {GX + ROUT - STROKE} 244
    Z
  " />

  <!-- === FIRST LETTER o === -->
  <!-- Outer circle and inner cutout -->
  <path class="white-shape" d="
    M {O1X} {CY - ROUT}
    A {ROUT} {ROUT} 0 1 1 {O1X - ROUT} {CY}
    A {ROUT} {ROUT} 0 0 1 {O1X} {CY - ROUT} Z
    M {O1X} {CY - RHOLE}
    A {RHOLE} {RHOLE} 0 1 0 {O1X + RHOLE} {CY}
    A {RHOLE} {RHOLE} 0 0 0 {O1X} {CY - RHOLE} Z
  " />
  <!-- o1 concentric ring -->
  <path class="white-shape" d="
    M {O1X} {CY - RRING_OUT}
    A {RRING_OUT} {RRING_OUT} 0 1 1 {O1X - RRING_OUT} {CY}
    A {RRING_OUT} {RRING_OUT} 0 0 1 {O1X} {CY - RRING_OUT} Z
    M {O1X} {CY - RRING_IN}
    A {RRING_IN} {RRING_IN} 0 1 0 {O1X + RRING_IN} {CY}
    A {RRING_IN} {RRING_IN} 0 0 0 {O1X} {CY - RRING_IN} Z
  " />

  <!-- === LETTER t === -->
  <!-- Detached square dot floating at ascender height -->
  <rect class="white-shape" x="{TX}" y="30" width="{STROKE}" height="{STROKE}" />
  <!-- Stem from under crossbar to baseline -->
  <rect class="white-shape" x="{TX}" y="90" width="{STROKE}" height="160" />
  <!-- Crossbar extending left and bridging right into h -->
  <rect class="white-shape" x="{TX - 28}" y="90" width="{HX - TX + STROKE + 28}" height="{STROKE}" />

  <!-- === LETTER h === -->
  <!-- Left tall ascender stem -->
  <rect class="white-shape" x="{HX}" y="30" width="{STROKE}" height="220" />
  <!-- Arch & right stem -->
  <path class="white-shape" d="
    M {HX + STROKE} 126
    C {HX + 50} 94, {HX + 80} 90, {HX + 90} 90
    C {HX + 116} 90, {HX + 126} 112, {HX + 126} 144
    L {HX + 126} 250
    L {HX + 126 - STROKE} 250
    L {HX + 126 - STROKE} 148
    C {HX + 126 - STROKE} 126, {HX + 110} 122, {HX + 90} 122
    C {HX + 74} 122, {HX + STROKE} 134, {HX + STROKE} 156
    Z
  " />

  <!-- === SECOND LETTER o === -->
  <!-- Outer circle and inner cutout -->
  <path class="white-shape" d="
    M {O2X} {CY - ROUT}
    A {ROUT} {ROUT} 0 1 1 {O2X - ROUT} {CY}
    A {ROUT} {ROUT} 0 0 1 {O2X} {CY - ROUT} Z
    M {O2X} {CY - RHOLE}
    A {RHOLE} {RHOLE} 0 1 0 {O2X + RHOLE} {CY}
    A {RHOLE} {RHOLE} 0 0 0 {O2X} {CY - RHOLE} Z
  " />
  <!-- Compass / Navigation arrow inside counter pointing northeast (45 deg) -->
  <path class="white-shape" d="
    M {O2X + 27} {CY - 27}
    L {O2X + 6} {CY + 22}
    L {O2X - 6} {CY + 7}
    L {O2X - 22} {CY - 6}
    Z
  " />

  <!-- === LETTER n === -->
  <!-- Left vertical stem -->
  <rect class="white-shape" x="{NX}" y="90" width="{STROKE}" height="160" />
  <!-- Arch & right stem -->
  <path class="white-shape" d="
    M {NX + STROKE} 126
    C {NX + 50} 94, {NX + 80} 90, {NX + 90} 90
    C {NX + 116} 90, {NX + 126} 112, {NX + 126} 144
    L {NX + 126} 250
    L {NX + 126 - STROKE} 250
    L {NX + 126 - STROKE} 148
    C {NX + 126 - STROKE} 126, {NX + 110} 122, {NX + 90} 122
    C {NX + 74} 122, {NX + STROKE} 134, {NX + STROKE} 156
    Z
  " />
</svg>
'''

with open("public/gothon.svg", "w") as f:
    f.write(svg_code)

print("Saved pristine SVG to public/gothon.svg")

# Now rasterize to high-res PNG (2802 x 888 at 3x resolution with 2x supersampling = 6x internal)
SCALE = 3.0
SS = 2
SS_FACTOR = SCALE * SS

# Target dimensions based on bounding box
MIN_X = 36.0
MIN_Y = 26.0
CROP_W = 934.0
CROP_H = 296.0

OUT_W = int(CROP_W * SCALE)
OUT_H = int(CROP_H * SCALE)
SW = OUT_W * SS
SH = OUT_H * SS

print(f"Rasterizing PNG: {OUT_W}x{OUT_H} (supersampled internal buffer: {SW}x{SH})...")

alpha = bytearray(SW * SH)

def pt_in_triangle(px, py, ax, ay, bx, by, cx, cy):
    v0x, v0y = cx - ax, cy - ay
    v1x, v1y = bx - ax, by - ay
    v2x, v2y = px - ax, py - ay
    den = v0x * v1y - v1x * v0y
    if abs(den) < 1e-6: return False
    u = (v2x * v1y - v1x * v2y) / den
    v = (v0x * v2y - v2x * v0y) / den
    return (u >= 0) and (v >= 0) and (u + v <= 1)

# Render row by row
for sy in range(SH):
    y = MIN_Y + sy / SS_FACTOR
    row_offset = sy * SW
    for sx in range(SW):
        x = MIN_X + sx / SS_FACTOR
        hit = False

        # === LETTER g ===
        dg = math.hypot(x - GX, y - CY)
        if RHOLE <= dg <= ROUT:
            hit = True
        elif RRING_IN <= dg <= RRING_OUT:
            hit = True
        
        # Descender hook:
        # Vertical right stem from y=CY to y=248
        if (GX + ROUT - STROKE) <= x <= (GX + ROUT) and CY <= y <= 248:
            hit = True
        # Curved loop at bottom:
        # Center around (GX, 246)
        if y >= 244 and x <= (GX + ROUT):
            d_hook = math.hypot(x - GX, y - 246)
            if 40.0 <= d_hook <= (ROUT - 2.0):
                if not (x < (GX - 82 + STROKE) and y < 266):
                    hit = True

        # === LETTER o1 ===
        do1 = math.hypot(x - O1X, y - CY)
        if RHOLE <= do1 <= ROUT:
            hit = True
        elif RRING_IN <= do1 <= RRING_OUT:
            hit = True

        # === LETTER t ===
        # Square dot above
        if TX <= x <= (TX + STROKE) and 30 <= y <= (30 + STROKE):
            hit = True
        # Crossbar (including left tab and bridge to h)
        if (TX - 28) <= x <= (HX + STROKE) and 90 <= y <= (90 + STROKE):
            hit = True
        # Vertical stem
        if TX <= x <= (TX + STROKE) and 90 <= y <= 250:
            hit = True

        # === LETTER h ===
        # Left tall stem
        if HX <= x <= (HX + STROKE) and 30 <= y <= 250:
            hit = True
        # Arch of h
        if (HX + STROKE) <= x <= (HX + 126) and 90 <= y <= 250:
            # Arch curve
            if y <= 150:
                dh = math.hypot(x - (HX + 63), y - 150)
                if 27.0 <= dh <= 63.0 and y >= 90:
                    hit = True
            # Right stem
            if (HX + 126 - STROKE) <= x <= (HX + 126) and 140 <= y <= 250:
                hit = True

        # === LETTER o2 ===
        do2 = math.hypot(x - O2X, y - CY)
        if RHOLE <= do2 <= ROUT:
            hit = True
        # Arrow inside o2
        if do2 < RHOLE:
            tip_x, tip_y = O2X + 27.0, CY - 27.0
            r_wing_x, r_wing_y = O2X + 6.0, CY + 22.0
            l_wing_x, l_wing_y = O2X - 22.0, CY - 6.0
            notch_x, notch_y = O2X - 6.0, CY + 7.0
            if pt_in_triangle(x, y, tip_x, tip_y, r_wing_x, r_wing_y, notch_x, notch_y) or \
               pt_in_triangle(x, y, tip_x, tip_y, l_wing_x, l_wing_y, notch_x, notch_y):
                hit = True

        # === LETTER n ===
        # Left stem
        if NX <= x <= (NX + STROKE) and 90 <= y <= 250:
            hit = True
        # Arch of n
        if (NX + STROKE) <= x <= (NX + 126) and 90 <= y <= 250:
            if y <= 150:
                dn = math.hypot(x - (NX + 63), y - 150)
                if 27.0 <= dn <= 63.0 and y >= 90:
                    hit = True
            if (NX + 126 - STROKE) <= x <= (NX + 126) and 140 <= y <= 250:
                hit = True

        if hit:
            alpha[row_offset + sx] = 255

print("Downsampling supersampled alpha buffer...")
out_buf = bytearray(OUT_W * OUT_H * 4)

for y in range(OUT_H):
    for x in range(OUT_W):
        sy0 = y * SS
        sx0 = x * SS
        a0 = alpha[sy0 * SW + sx0]
        a1 = alpha[sy0 * SW + sx0 + 1]
        a2 = alpha[(sy0 + 1) * SW + sx0]
        a3 = alpha[(sy0 + 1) * SW + sx0 + 1]
        avg_a = (a0 + a1 + a2 + a3) // 4
        
        idx = (y * OUT_W + x) * 4
        out_buf[idx + 0] = 255
        out_buf[idx + 1] = 255
        out_buf[idx + 2] = 255
        out_buf[idx + 3] = avg_a

for target_path in [
    "public/gothon.png",
    "public/Gothon.png",
    "public/assets/gothon.png",
    "public/assets/Gothon.png",
    "dist/gothon.png",
    "dist/Gothon.png",
    "dist/assets/gothon.png",
    "dist/assets/Gothon.png",
]:
    write_png(target_path, OUT_W, OUT_H, out_buf)
    print(f"Wrote {target_path}")

print("All exact logo formats generated successfully!")
