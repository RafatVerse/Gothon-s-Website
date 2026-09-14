import os
import subprocess

# SVG description matching the exact branding of "gothon":
# viewBox: 0 0 1000 280
# Features:
# 1. g:
#    - upper bowl center at (140, 100), radius 70. Counter radius 40.
#    - inside counter: concentric ring center (140, 100), outer r=24, inner r=10.
#    - lower hook: curves down from right of bowl (x=210, y=100) down to y=230, curving left to x=70, curving up to y=200.
# 2. o1:
#    - center (300, 140), radius 70, counter radius 40.
#    - inside counter: concentric ring center (300, 140), outer r=24, inner r=10.
# 3. t:
#    - stem: x=415 to x=450, y=70 to y=210.
#    - square dot on top: x=415 to x=450, y=20 to y=55.
#    - crossbar: x=385 to x=495, y=70 to y=105. Connected to h!
# 4. h:
#    - left stem: x=460 to x=495, y=40 to y=210. (joined with t crossbar).
#    - arch shoulder: curves from left stem at y=105 across to right stem at x=595 to x=630, y=105 to y=210.
# 5. o2:
#    - center (730, 140), radius 70, counter radius 40.
#    - inside counter: sharp compass navigation arrow pointing 45 deg up-right.
# 6. n:
#    - left stem: x=830 to x=865, y=70 to y=210.
#    - arch shoulder: curves from left stem across to right stem at x=965 to x=1000, y=70 to y=210.

svg_content = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 280" width="1100" height="280">
  <defs>
    <style>
      .w { fill: #FFFFFF; }
    </style>
  </defs>

  <!-- === LETTER g === -->
  <!-- Upper bowl outer & inner cut -->
  <path class="w" fill-rule="evenodd" d="
    M 140 30
    A 70 70 0 1 1 70 100
    A 70 70 0 0 1 140 30 Z
    M 140 60
    A 40 40 0 1 0 180 100
    A 40 40 0 0 0 140 60 Z
  " />
  <!-- g concentric ring -->
  <path class="w" fill-rule="evenodd" d="
    M 140 78
    A 22 22 0 1 1 118 100
    A 22 22 0 0 1 140 78 Z
    M 140 91
    A 9 9 0 1 0 149 100
    A 9 9 0 0 0 140 91 Z
  " />
  <!-- g lower descender hook -->
  <path class="w" d="
    M 180 160
    C 180 215 140 245 80 245
    C 45 245 20 230 10 215
    L 30 190
    C 42 205 60 215 80 215
    C 120 215 150 195 150 160
    Z
  " />

  <!-- === FIRST LETTER o === -->
  <path class="w" fill-rule="evenodd" d="
    M 310 70
    A 70 70 0 1 1 240 140
    A 70 70 0 0 1 310 70 Z
    M 310 100
    A 40 40 0 1 0 350 140
    A 40 40 0 0 0 310 100 Z
  " />
  <!-- o1 concentric ring -->
  <path class="w" fill-rule="evenodd" d="
    M 310 118
    A 22 22 0 1 1 288 140
    A 22 22 0 0 1 310 118 Z
    M 310 131
    A 9 9 0 1 0 319 140
    A 9 9 0 0 0 310 131 Z
  " />

  <!-- === LETTER t === -->
  <!-- Square dot above stem -->
  <rect class="w" x="425" y="0" width="34" height="42" />
  <!-- Stem and horizontal bar connecting to h -->
  <path class="w" d="
    M 425 60
    L 425 72
    L 395 72
    L 395 104
    L 425 104
    L 425 210
    L 460 210
    L 460 104
    L 520 104
    L 520 72
    L 460 72
    L 460 60
    Z
  " />

  <!-- === LETTER h === -->
  <!-- Left tall stem (connected seamlessly with t crossbar) -->
  <path class="w" d="
    M 488 40
    L 522 40
    L 522 210
    L 488 210
    Z
  " />
  <!-- h arch & right stem -->
  <path class="w" d="
    M 522 108
    C 545 80 580 70 615 70
    C 665 70 690 98 690 145
    L 690 210
    L 656 210
    L 656 148
    C 656 115 640 102 610 102
    C 575 102 556 122 556 158
    L 556 210
    L 522 210
    Z
  " />

  <!-- === SECOND LETTER o === -->
  <path class="w" fill-rule="evenodd" d="
    M 790 70
    A 70 70 0 1 1 720 140
    A 70 70 0 0 1 790 70 Z
    M 790 100
    A 40 40 0 1 0 830 140
    A 40 40 0 0 0 790 100 Z
  " />
  <!-- Compass pointer inside second o -->
  <!-- Sharp cursor pointing northeast (45 deg) -->
  <polygon class="w" points="
    814,116
    782,142
    794,136
    772,158
    770,156
    792,134
    786,122
  " />
  <!-- cleaner chevron dart arrow pointing 45 degrees -->
  <path class="w" d="
    M 818 112
    L 796 160
    L 788 138
    L 766 130
    Z
  " />

  <!-- === LETTER n === -->
  <path class="w" d="
    M 890 72
    L 924 72
    L 924 95
    C 945 78 975 70 1010 70
    C 1060 70 1085 98 1085 145
    L 1085 210
    L 1051 210
    L 1051 148
    C 1051 115 1035 102 1005 102
    C 970 102 951 122 951 158
    L 951 210
    L 917 210
    L 917 72
    Z
  " />
</svg>'''

os.makedirs('public', exist_ok=True)
os.makedirs('public/assets', exist_ok=True)

with open('public/gothon.svg', 'w') as f:
    f.write(svg_content)

# Convert to high-res transparent PNG (2200x560)
cmd = "convert -background none -density 300 public/gothon.svg -resize 2200x560 public/gothon.png"
subprocess.run(cmd, shell=True, check=True)

# Also copy to public/assets/gothon.png
subprocess.run("cp public/gothon.png public/assets/gothon.png", shell=True, check=True)
subprocess.run("cp public/gothon.png public/assets/Gothon.png", shell=True, check=True)
subprocess.run("cp public/gothon.png public/Gothon.png", shell=True, check=True)

print("Logo assets generated successfully!")
