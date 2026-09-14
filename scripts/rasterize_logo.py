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

# Target resolution: 2400 x 640
# We render with 2x supersampling (4800 x 1280) for buttery smooth anti-aliasing
SCALE = 4.0 # Base coordinate system: 600 x 160 -> 2400 x 640

W = int(620 * SCALE)
H = int(170 * SCALE)

# 2x supersampling for high quality AA
SS = 2
SW = W * SS
SH = H * SS

# Grid buffer in single-byte alpha
alpha = bytearray(SW * SH)

# Geometry definitions in base units (0 to 620 x, 0 to 170 y)
# Baseline at y = 118
# x-height: y = 38 to 118 (height = 80)
# Ascender: y = 8 to 118 (height = 110)
# Descender (g hook): y = 118 to 160

# Letter dimensions:
# Circle radius: Rout = 40 (diameter 80, from y=38 to y=118)
# Center y = 78
# Inner cutout: Rhole = 22
# Inner concentric ring: Rring_out = 14, Rring_in = 7

# Stroke thickness = Rout - Rhole = 18 base units
STROKE = 18.0
CY = 78.0
ROUT = 40.0
RHOLE = 22.0
RRING_OUT = 14.0
RRING_IN = 7.0

# 1. 'g' center x:
GX = 44.0
# 2. 'o1' center x:
O1X = 142.0
# 3. 't' left stem x:
TX = 212.0
# 4. 'h' left stem x:
HX = 264.0
# 5. 'o2' center x:
O2X = 388.0
# 6. 'n' left stem x:
NX = 460.0

def pt_in_triangle(px, py, ax, ay, bx, by, cx, cy):
    # Barycentric technique
    v0x, v0y = cx - ax, cy - ay
    v1x, v1y = bx - ax, by - ay
    v2x, v2y = px - ax, py - ay
    den = v0x * v1y - v1x * v0y
    if abs(den) < 1e-6: return False
    u = (v2x * v1y - v1x * v2y) / den
    v = (v0x * v2y - v2x * v0y) / den
    return (u >= 0) and (v >= 0) and (u + v <= 1)

# Render row by row in SS coordinate system
print("Rasterizing Gothon logo with 2x supersampling...")

factor = SCALE * SS

for sy in range(SH):
    y = sy / factor
    row_offset = sy * SW
    for sx in range(SW):
        x = sx / factor
        hit = False

        # === LETTER g ===
        # Upper bowl
        dg = math.hypot(x - GX, y - CY)
        if RHOLE <= dg <= ROUT:
            hit = True
        elif RRING_IN <= dg <= RRING_OUT:
            hit = True
        # Lower hook of g:
        # Descender hook: curves from right side of g (GX + ROUT - STROKE to GX + ROUT) down to y=156, curves left to x=GX - ROUT + 10, curves up to y=136
        if y >= CY and x <= GX + ROUT + 0.5:
            # Right edge of hook:
            # outer ellipse or capsule
            dy_hook = y - CY
            # Outer boundary: x between GX - ROUT and GX + ROUT
            # Lower boundary: y <= 156
            if CY <= y <= 156:
                # distance to bottom hook curve
                # Left hook curve center at (GX - 8, 126), radius ~ 30
                # Let's model the g tail smoothly:
                # Vertical right stem: from y=CY to y=126, x from GX+ROUT-STROKE to GX+ROUT
                if CY <= y <= 130 and (GX + ROUT - STROKE) <= x <= (GX + ROUT):
                    hit = True
                # Bottom curved loop:
                # Center of loop around (GX, 126), outer radius ~ 40, inner radius ~ 22
                d_loop = math.hypot(x - (GX - 2), y - 122)
                if 20.0 <= d_loop <= 38.0 and y >= 122 and x <= (GX + ROUT):
                    hit = True
                # Left upward tip of hook:
                if 108 <= y <= 136 and (GX - 40) <= x <= (GX - 22):
                    hit = True

        # === LETTER o1 ===
        do1 = math.hypot(x - O1X, y - CY)
        if RHOLE <= do1 <= ROUT:
            hit = True
        elif RRING_IN <= do1 <= RRING_OUT:
            hit = True

        # === LETTER t ===
        # Vertical stem: x from TX to TX + STROKE, y from 52 to 118
        if TX <= x <= (TX + STROKE) and 52 <= y <= 118:
            hit = True
        # Square dot above stem: y from 12 to 34, x from TX to TX + STROKE
        if TX <= x <= (TX + STROKE) and 12 <= y <= 34:
            hit = True
        # Crossbar at x-height: y from 48 to 48 + STROKE (height = STROKE)
        # Extends from TX - 14 across to HX + STROKE (connects directly into h!)
        if (TX - 14) <= x <= (HX + STROKE) and 48 <= y <= (48 + STROKE):
            hit = True

        # === LETTER h ===
        # Left stem: tall ascender from y=12 to 118, x from HX to HX + STROKE
        if HX <= x <= (HX + STROKE) and 12 <= y <= 118:
            hit = True
        # Arch of h:
        # Center of arch circle at (HX + 34, 76), outer radius ~ 34, inner radius ~ 16
        if x >= (HX + STROKE - 2) and y >= 48:
            dh = math.hypot(x - (HX + 35), y - 76)
            # Arch top curve:
            if 17.0 <= dh <= 35.0 and y <= 76 and x <= (HX + 70):
                hit = True
            # Right vertical stem down to baseline: x from HX + 52 to HX + 70, y from 76 to 118
            if (HX + 52) <= x <= (HX + 70) and 76 <= y <= 118:
                hit = True

        # === LETTER o2 ===
        do2 = math.hypot(x - O2X, y - CY)
        if RHOLE <= do2 <= ROUT:
            hit = True
        # Sharp compass/navigation arrow inside counter pointing ~45 deg (northeast)
        # Tip at (O2X + 13, CY - 13)
        # Rear-left wing at (O2X - 12, CY - 3)
        # Rear-right wing at (O2X + 3, CY + 12)
        # Rear notch at (O2X - 4, CY + 4)
        if do2 < RHOLE:
            tip_x, tip_y = O2X + 13.0, CY - 13.0
            wl_x, wl_y = O2X - 11.0, CY - 2.0
            wr_x, wr_y = O2X + 2.0, CY + 11.0
            notch_x, notch_y = O2X - 3.5, CY + 3.5
            
            # Triangle 1: (tip, wl, notch)
            # Triangle 2: (tip, wr, notch)
            if pt_in_triangle(x, y, tip_x, tip_y, wl_x, wl_y, notch_x, notch_y) or \
               pt_in_triangle(x, y, tip_x, tip_y, wr_x, wr_y, notch_x, notch_y):
                hit = True

        # === LETTER n ===
        # Left stem: x from NX to NX + STROKE, y from 48 to 118
        if NX <= x <= (NX + STROKE) and 48 <= y <= 118:
            hit = True
        # Arch of n (same dimensions as arch of h):
        if x >= (NX + STROKE - 2) and y >= 48:
            dn = math.hypot(x - (NX + 35), y - 76)
            if 17.0 <= dn <= 35.0 and y <= 76 and x <= (NX + 70):
                hit = True
            if (NX + 52) <= x <= (NX + 70) and 76 <= y <= 118:
                hit = True

        if hit:
            alpha[row_offset + sx] = 255

print("Downsampling 2x supersampled buffer to RGBA...")
out_buf = bytearray(W * H * 4)

for y in range(H):
    for x in range(W):
        # 2x2 box filter
        sy0 = y * SS
        sx0 = x * SS
        a0 = alpha[sy0 * SW + sx0]
        a1 = alpha[sy0 * SW + sx0 + 1]
        a2 = alpha[(sy0 + 1) * SW + sx0]
        a3 = alpha[(sy0 + 1) * SW + sx0 + 1]
        avg_a = (a0 + a1 + a2 + a3) // 4
        
        idx = (y * W + x) * 4
        out_buf[idx + 0] = 255 # Pure white
        out_buf[idx + 1] = 255
        out_buf[idx + 2] = 255
        out_buf[idx + 3] = avg_a

# Save high-res PNG
write_png("public/gothon.png", W, H, out_buf)
write_png("public/Gothon.png", W, H, out_buf)
write_png("public/assets/gothon.png", W, H, out_buf)
write_png("public/assets/Gothon.png", W, H, out_buf)

print(f"Generated PNG logo: {W}x{H} at public/gothon.png and public/assets/Gothon.png successfully!")
