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

# Let's mathematically define the exact Gothon brandmark from the screenshot:
# Width: 1200, Height: 360
# Baseline at Y = 250
# x-height top at Y = 90 (height = 160, diameter = 160, R = 80)
# Ascender top at Y = 30
# Descender bottom at Y = 318

CY = 170.0        # Center Y of bowls
ROUT = 80.0       # Outer circle radius of bowls (diameter 160)
RHOLE = 45.0      # Inner hole radius of bowls (stroke = 35)
STROKE = 35.0

# In 'g' and first 'o':
# There is a concentric ring AND a center dot (bullseye/camera lens):
# Outer ring: r = 30 to 22
# Center solid dot: r = 10
RRING_OUT = 31.0
RRING_IN = 21.0
RDOT = 9.5

# Letter horizontal positions:
GX = 120.0
O1X = 296.0
TX = 432.0
HX = 512.0
O2X = 740.0
NX = 840.0

MIN_X = 36.0
MIN_Y = 26.0
CROP_W = 934.0
CROP_H = 296.0

SCALE = 3.0
SS = 2
SS_FACTOR = SCALE * SS

OUT_W = int(CROP_W * SCALE)
OUT_H = int(CROP_H * SCALE)
SW = OUT_W * SS
SH = OUT_H * SS

print(f"Rasterizing Gothon logo: {OUT_W}x{OUT_H} (internal: {SW}x{SH})...")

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
        elif dg <= RDOT:
            hit = True
        
        # Descender hook:
        if (GX + ROUT - STROKE) <= x <= (GX + ROUT) and CY <= y <= 248:
            hit = True
        if y >= 244 and x <= (GX + ROUT):
            d_hook = math.hypot(x - GX, y - 246)
            if 40.0 <= d_hook <= (ROUT - 1.0):
                if not (x < (GX - 82 + STROKE) and y < 266):
                    hit = True

        # === LETTER o1 ===
        do1 = math.hypot(x - O1X, y - CY)
        if RHOLE <= do1 <= ROUT:
            hit = True
        elif RRING_IN <= do1 <= RRING_OUT:
            hit = True
        elif do1 <= RDOT:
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
            if y <= 150:
                dh = math.hypot(x - (HX + 63), y - 150)
                if 28.0 <= dh <= 63.0 and y >= 90:
                    hit = True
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
                if 28.0 <= dn <= 63.0 and y >= 90:
                    hit = True
            if (NX + 126 - STROKE) <= x <= (NX + 126) and 140 <= y <= 250:
                hit = True

        if hit:
            alpha[row_offset + sx] = 255

print("Downsampling alpha buffer...")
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

destinations = [
    "src/assets/Gothon.png",
    "public/assets/Gothon.png",
    "public/assets/gothon.png",
    "public/Gothon.png",
    "public/gothon.png",
    "dist/assets/Gothon.png",
    "dist/assets/gothon.png",
    "dist/Gothon.png",
    "dist/gothon.png"
]

for dest in destinations:
    write_png(dest, OUT_W, OUT_H, out_buf)
    print(f"Wrote {dest}")

print("Logo generation complete!")
