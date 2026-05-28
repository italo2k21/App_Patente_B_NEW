#!/usr/bin/env python3
"""
Generate missing traffic sign/signal images for the Patente B quiz app.
Categories: Traffic lights, road markings, traffic police, vehicle dashboard symbols, misc.
"""

from PIL import Image, ImageDraw, ImageFont
import os
import json

OUTPUT_DIR = "/home/z/my-project/public/signs"
SIZE = 400

def get_font(size=20):
    """Get a font, with fallbacks"""
    font_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    ]
    for fp in font_paths:
        if os.path.exists(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()

def save_img(img, name):
    """Save image as JPEG"""
    path = os.path.join(OUTPUT_DIR, name)
    if name.endswith('.png'):
        img.save(path, 'PNG')
    else:
        img.save(path, 'JPEG', quality=95)
    print(f"  Saved: {name}")

# ============================================================
# TRAFFIC LIGHTS
# ============================================================

def draw_traffic_light_box(draw, x, y, w, h, active_color=None, num_lights=3, light_size=28):
    """Draw a standard traffic light housing"""
    # Housing
    draw.rounded_rectangle([x, y, x+w, y+h], radius=12, fill='#2a2a2a', outline='#1a1a1a', width=2)
    # Lights
    colors = [('red', '#ff0000', '#4a0000'), ('yellow', '#ffcc00', '#4a4a00'), ('green', '#00cc00', '#004a00')]
    for i, (name, on_color, off_color) in enumerate(colors[:num_lights]):
        cy = y + 25 + i * (h - 40) // (num_lights - 1 if num_lights > 1 else 1) if num_lights > 1 else y + h // 2
        cx = x + w // 2
        color = on_color if active_color == name else off_color
        draw.ellipse([cx-light_size, cy-light_size, cx+light_size, cy+light_size], fill=color, outline='#333333', width=1)
        if active_color == name:
            # Glow effect
            for r in range(light_size + 8, light_size, -1):
                alpha_color = on_color
                draw.ellipse([cx-r, cy-r, cx+r, cy+r], outline=alpha_color, width=1)

def gen_semaforo_veicolare_normale(filename, active='red'):
    """Standard 3-light traffic light"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Pole
    d.rectangle([185, 300, 215, 400], fill='#666666', outline='#444444')
    # Light housing
    draw_traffic_light_box(d, 160, 40, 80, 270, active_color=active)
    # Label
    font = get_font(14)
    d.text((200, 360), "Semaforo", fill='#333', font=font, anchor='mm')
    d.text((200, 380), "veicolare", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_semaforo_verde(filename):
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    d.rectangle([185, 300, 215, 400], fill='#666666', outline='#444444')
    draw_traffic_light_box(d, 160, 40, 80, 270, active_color='green')
    font = get_font(14)
    d.text((200, 360), "Luce verde", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_luce_gialla_lampeggiante(filename):
    """Flashing yellow light"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Just the yellow light flashing
    d.rectangle([170, 280, 230, 400], fill='#666666', outline='#444444')
    draw_traffic_light_box(d, 155, 100, 90, 200, active_color='yellow')
    # Flash indicator
    font = get_font(16)
    d.text((200, 330), "LAMPEGGIANTE", fill='#ff9900', font=font, anchor='mm')
    save_img(img, filename)

def gen_luce_gialla_lampeggiante_bc(filename):
    """Flashing yellow light types B and C (smaller, side-mounted)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Type B - small rectangular
    d.rounded_rectangle([40, 100, 150, 180], radius=8, fill='#2a2a2a', outline='#1a1a1a', width=2)
    d.ellipse([65, 115, 125, 170], fill='#ffcc00', outline='#333')
    font = get_font(14)
    d.text((95, 200), "Tipo B", fill='#333', font=font, anchor='mm')
    # Type C - small circular
    d.rounded_rectangle([230, 100, 340, 180], radius=8, fill='#2a2a2a', outline='#1a1a1a', width=2)
    d.ellipse([255, 115, 315, 170], fill='#ffcc00', outline='#333')
    d.text((285, 200), "Tipo C", fill='#333', font=font, anchor='mm')
    # Labels
    d.text((200, 260), "Luce gialla lampeggiante", fill='#333', font=font, anchor='mm')
    d.text((200, 280), "(affiancata al semaforo)", fill='#666', font=font, anchor='mm')
    save_img(img, filename)

def gen_luci_rosse_lampeggianti(filename):
    """Flashing red lights (railway crossing)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Two red flashing lights side by side
    for cx in [120, 280]:
        d.rounded_rectangle([cx-40, 100, cx+40, 200], radius=8, fill='#2a2a2a', outline='#1a1a1a', width=2)
        d.ellipse([cx-28, 118, cx+28, 182], fill='#ff0000', outline='#333')
    # Pole
    d.rectangle([190, 200, 210, 350], fill='#666', outline='#444')
    # Label
    font = get_font(13)
    d.text((200, 320), "Luci rosse lampeggianti", fill='#333', font=font, anchor='mm')
    d.text((200, 340), "passaggio a livello", fill='#666', font=font, anchor='mm')
    save_img(img, filename)

def gen_semaforo_corsia(filename):
    """Lane traffic lights (green/red above each lane)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Draw 3 lanes
    lane_w = 80
    for i in range(3):
        x = 60 + i * (lane_w + 20)
        # Lane markings
        d.rectangle([x, 200, x+lane_w, 380], fill='#888', outline='#666')
        # Lane arrow
        font = get_font(30)
        arrows = ['^', '^', '^']
        d.text((x+lane_w//2, 290), arrows[i], fill='white', font=font, anchor='mm')
        # Traffic light above lane
        cx = x + lane_w // 2
        d.rounded_rectangle([cx-20, 60, cx+20, 140], radius=6, fill='#2a2a2a', outline='#1a1a1a', width=2)
        # Green/red lights
        colors = [('#00cc00', '#004a00'), ('#00cc00', '#004a00'), ('#ff0000', '#4a0000')]
        # Green
        d.ellipse([cx-12, 72, cx+12, 96], fill=colors[i][0] if i < 2 else colors[i][1], outline='#333')
        # Red
        d.ellipse([cx-12, 108, cx+12, 132], fill=colors[i][1] if i < 2 else colors[i][0], outline='#333')
    # Label
    font = get_font(12)
    d.text((200, 370), "Semafori di corsia", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_semaforo_pedonale(filename):
    """Pedestrian traffic light (red/green man)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Housing
    d.rectangle([160, 60, 240, 280], fill='#2a2a2a', outline='#1a1a1a', width=2)
    d.rectangle([185, 280, 215, 400], fill='#666', outline='#444')
    # Red man (standing)
    d.ellipse([185, 80, 215, 110], fill='#ff0000')  # head
    d.rectangle([190, 112, 210, 150], fill='#ff0000')  # body
    d.rectangle([188, 155, 196, 175], fill='#ff0000')  # left leg
    d.rectangle([204, 155, 212, 175], fill='#ff0000')  # right leg
    # Green man (walking)
    d.ellipse([185, 190, 215, 220], fill='#00cc00')
    d.polygon([(190, 222), (210, 222), (215, 250), (185, 250)], fill='#00cc00')  # body
    d.rectangle([183, 255, 193, 270], fill='#00cc00')  # left leg (walking)
    d.rectangle([207, 255, 217, 270], fill='#00cc00')  # right leg
    # Label
    font = get_font(12)
    d.text((200, 310), "Semaforo pedonale", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_semaforo_ciclisti(filename):
    """Cyclist traffic light"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Housing
    d.rounded_rectangle([140, 60, 260, 260], radius=10, fill='#2a2a2a', outline='#1a1a1a', width=2)
    d.rectangle([185, 260, 215, 380], fill='#666', outline='#444')
    # Red bicycle symbol
    d.ellipse([165, 85, 195, 115], fill='#ff0000')  # wheel1
    d.ellipse([205, 85, 235, 115], fill='#ff0000')  # wheel2
    d.arc([175, 75, 225, 125], 0, 360, fill='#ff0000', width=3)  # frame
    # Green bicycle symbol
    d.ellipse([165, 175, 195, 205], fill='#00cc00')
    d.ellipse([205, 175, 235, 205], fill='#00cc00')
    d.arc([175, 165, 225, 215], 0, 360, fill='#00cc00', width=3)
    # Label
    font = get_font(12)
    d.text((200, 340), "Semaforo ciclisti", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_semaforo_trasporto_pubblico(filename):
    """Public transport bus traffic light (white horizontal bar)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Housing
    d.rounded_rectangle([140, 80, 260, 320], radius=10, fill='#2a2a2a', outline='#1a1a1a', width=2)
    d.rectangle([185, 320, 215, 400], fill='#666', outline='#444')
    # White horizontal bar (BUS signal)
    d.rectangle([170, 130, 230, 145], fill='white', outline='#ccc')
    # Red
    d.ellipse([175, 200, 225, 250], fill='#ff0000', outline='#333')
    # Yellow
    d.ellipse([175, 260, 225, 310], fill='#4a4a00', outline='#333')
    # Label
    font = get_font(11)
    d.text((200, 360), "Semaforo trasporto", fill='#333', font=font, anchor='mm')
    d.text((200, 378), "pubblico (BUS)", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_semaforo_onda_verde(filename):
    """Green wave traffic lights (speed advisory)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Multiple traffic lights showing green wave
    for i in range(3):
        x = 60 + i * 120
        # Housing
        d.rounded_rectangle([x, 60, x+60, 220], radius=8, fill='#2a2a2a', outline='#1a1a1a', width=2)
        # Only green light active
        d.ellipse([x+12, 155, x+48, 195], fill='#00cc00', outline='#333')
        # Speed number
        font = get_font(14)
        speeds = ['50', '40', '30']
        d.text((x+30, 260), speeds[i], fill='#1cb0f6', font=font, anchor='mm')
        d.text((x+30, 278), "km/h", fill='#666', font=get_font(10), anchor='mm')
    # Arrow showing direction
    d.line([(90, 300), (310, 300)], fill='#1cb0f6', width=3)
    d.polygon([(310, 290), (330, 300), (310, 310)], fill='#1cb0f6')
    # Label
    font = get_font(12)
    d.text((200, 350), "Semafori onda verde", fill='#333', font=font, anchor='mm')
    d.text((200, 370), "(velocita consigliata)", fill='#666', font=font, anchor='mm')
    save_img(img, filename)

def gen_semaforo_corsie_reversibili(filename):
    """Reversible lane signals (red X, green arrow)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # 3 lane signals above lanes
    for i in range(3):
        x = 50 + i * 110
        # Lane
        d.rectangle([x, 220, x+90, 370], fill='#888', outline='#666')
        # Signal above
        d.rounded_rectangle([x+15, 60, x+75, 180], radius=6, fill='#2a2a2a', outline='#1a1a1a', width=2)
        cx = x + 45
        if i == 0:
            # Green down arrow
            d.polygon([(cx, 85), (cx+18, 130), (cx+8, 130), (cx+8, 165), (cx-8, 165), (cx-8, 130), (cx-18, 130)], fill='#00cc00')
        elif i == 1:
            # Green down arrow
            d.polygon([(cx, 85), (cx+18, 130), (cx+8, 130), (cx+8, 165), (cx-8, 165), (cx-8, 130), (cx-18, 130)], fill='#00cc00')
        else:
            # Red X
            d.line([(cx-15, 85), (cx+15, 165)], fill='#ff0000', width=6)
            d.line([(cx+15, 85), (cx-15, 165)], fill='#ff0000', width=6)
        # Lane arrow
        font = get_font(25)
        d.text((cx, 300), "^", fill='white', font=font, anchor='mm')
    font = get_font(11)
    d.text((200, 385), "Semafori corsie reversibili", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

# ============================================================
# ROAD MARKINGS (HORIZONTAL SIGNAGE)
# ============================================================

def gen_striscia_discontinua(filename):
    """Dashed white center line"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    # Road surface (dark gray)
    d.rectangle([50, 0, 350, 400], fill='#444444')
    # Center dashed white line
    for y in range(0, 400, 40):
        d.rectangle([195, y, 205, y+25], fill='white')
    # Direction arrows
    font = get_font(20)
    d.text((130, 180), "^", fill='#ccc', font=font, anchor='mm')
    d.text((270, 180), "v", fill='#ccc', font=font, anchor='mm')
    # Label
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(12)
    d.text((200, 380), "Striscia bianca discontinua", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_striscia_continua(filename):
    """Solid white center line"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([50, 0, 350, 400], fill='#444444')
    # Center solid white line
    d.rectangle([195, 0, 205, 360], fill='white')
    # Direction arrows
    font = get_font(20)
    d.text((130, 180), "^", fill='#ccc', font=font, anchor='mm')
    d.text((270, 180), "v", fill='#ccc', font=font, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(12)
    d.text((200, 380), "Striscia bianca continua", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_doppia_continua(filename):
    """Double solid white center line"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([50, 0, 350, 400], fill='#444444')
    # Double solid white line
    d.rectangle([190, 0, 198, 360], fill='white')
    d.rectangle([202, 0, 210, 360], fill='white')
    font = get_font(20)
    d.text((130, 180), "^", fill='#ccc', font=font, anchor='mm')
    d.text((270, 180), "v", fill='#ccc', font=font, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(12)
    d.text((200, 380), "Doppia striscia continua", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_continua_discontinua(filename, continua_left=True):
    """Solid + dashed white line (solid on one side, dashed on other)"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([50, 0, 350, 400], fill='#444444')
    if continua_left:
        # Solid on left, dashed on right
        d.rectangle([190, 0, 198, 360], fill='white')  # solid
        for y in range(0, 360, 40):
            d.rectangle([202, y, 210, y+25], fill='white')  # dashed
        # Arrow on right side (where dashed is)
        font = get_font(16)
        d.text((160, 200), "^", fill='#ccc', font=font, anchor='mm')
        d.text((260, 200), "v", fill='#ccc', font=font, anchor='mm')
    else:
        # Dashed on left, solid on right
        for y in range(0, 360, 40):
            d.rectangle([190, y, 198, y+25], fill='white')  # dashed
        d.rectangle([202, 0, 210, 360], fill='white')  # solid
        font = get_font(16)
        d.text((160, 200), "^", fill='#ccc', font=font, anchor='mm')
        d.text((260, 200), "v", fill='#ccc', font=font, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    label = "Continua + discontinua" if continua_left else "Discontinua + continua"
    d.text((200, 380), label, fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_striscia_trasversale(filename):
    """Transverse continuous white line (stop line)"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([50, 0, 350, 400], fill='#444444')
    # Transverse stop line
    d.rectangle([50, 160, 350, 175], fill='white')
    # Road direction
    font = get_font(20)
    d.text((200, 250), "^", fill='#ccc', font=font, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 380), "Striscia trasversale continua", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_attraversamento_pedonale(filename):
    """Pedestrian crosswalk (zebra stripes)"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([50, 0, 350, 400], fill='#444444')
    # Zebra crossing
    for i in range(8):
        d.rectangle([60, 140 + i*20, 340, 150 + i*20], fill='white' if i % 2 == 0 else '#444444')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(12)
    d.text((200, 380), "Attraversamento pedonale", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_freccia_direzionale(filename):
    """Directional arrows on road"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([50, 0, 350, 400], fill='#444444')
    # Forward arrow
    d.polygon([(200, 60), (230, 120), (215, 120), (215, 200), (185, 200), (185, 120), (170, 120)], fill='white')
    # Left arrow
    d.polygon([(100, 280), (100, 310), (70, 310), (120, 350), (170, 310), (140, 310), (140, 280)], fill='white')
    # Right arrow
    d.polygon([(260, 280), (260, 310), (230, 310), (280, 350), (330, 310), (300, 310), (300, 280)], fill='white')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(12)
    d.text((200, 380), "Frecce direzionali", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_corsie_preselezione(filename):
    """Lane selection arrows"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # 3 lanes with lane lines
    for x in [130, 270]:
        for y in range(0, 360, 40):
            d.rectangle([x, y, x+4, y+25], fill='white')
    # Lane A - left arrow only
    d.polygon([(75, 120), (95, 90), (95, 105), (75, 170), (55, 105), (55, 90)], fill='white')
    # Lane B - straight and right
    d.polygon([(200, 100), (220, 130), (210, 130), (210, 200), (190, 200), (190, 130), (180, 130)], fill='white')
    # Lane C - straight only
    d.polygon([(325, 100), (345, 130), (335, 130), (335, 200), (315, 200), (315, 130), (305, 130)], fill='white')
    # Labels
    font = get_font(14)
    d.text((75, 240), "A", fill='#1cb0f6', font=font, anchor='mm')
    d.text((200, 240), "B", fill='#1cb0f6', font=font, anchor='mm')
    d.text((325, 240), "C", fill='#1cb0f6', font=font, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 380), "Corsie di preselezione", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_isola_traffico(filename):
    """Traffic island"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # Island (hatched area)
    d.ellipse([140, 120, 260, 250], fill='#cccccc', outline='white', width=2)
    # Hatching inside island
    for i in range(8):
        y = 140 + i * 15
        d.line([(155, y), (245, y)], fill='#999', width=1)
    # Surrounding road
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(12)
    d.text((200, 380), "Isola di traffico", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_striscia_guida_incrocio(filename):
    """Intersection guide lines (curved dashed lines)"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # Curved guide lines
    points = [(100, 200), (130, 170), (170, 150), (200, 145)]
    for i in range(len(points)-1):
        d.line([points[i], points[i+1]], fill='white', width=3)
    # More curved lines on right
    points2 = [(300, 200), (270, 170), (230, 150), (200, 145)]
    for i in range(len(points2)-1):
        d.line([points2[i], points2[i+1]], fill='white', width=3)
    # Vehicle labels
    font = get_font(16)
    d.text((100, 220), "A", fill='#1cb0f6', font=font, anchor='mm')
    d.text((300, 220), "B", fill='#ff4b4b', font=font, anchor='mm')
    d.text((200, 120), "C", fill='#58cc02', font=font, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 380), "Strisce di guida incrocio", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_divieto_sosta(filename):
    """No parking road marking (yellow zig-zag)"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # Yellow zig-zag lines (bus stop / no parking)
    zigzag_points = []
    for i in range(10):
        x = 80 + i * 25
        y = 180 if i % 2 == 0 else 140
        zigzag_points.append((x, y))
    for i in range(len(zigzag_points)-1):
        d.line([zigzag_points[i], zigzag_points[i+1]], fill='#ffcc00', width=4)
    # Bottom zig-zag
    zigzag_points2 = []
    for i in range(10):
        x = 80 + i * 25
        y = 220 if i % 2 == 0 else 260
        zigzag_points2.append((x, y))
    for i in range(len(zigzag_points2)-1):
        d.line([zigzag_points2[i], zigzag_points2[i+1]], fill='#ffcc00', width=4)
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 380), "Segnalazione divieto sosta", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_fermata_autobus(filename):
    """Bus stop marking"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # BUS text on road
    font = get_font(40)
    d.text((200, 180), "BUS", fill='white', font=font, anchor='mm')
    # Yellow zig-zag border
    for i in range(8):
        x = 100 + i * 25
        d.line([(x, 120), (x+12, 100), (x+25, 120)], fill='#ffcc00', width=3)
        d.line([(x, 250), (x+12, 270), (x+25, 250)], fill='#ffcc00', width=3)
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(12)
    d.text((200, 380), "Fermata autobus", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_iscrizioni_pavimentazione(filename):
    """Road surface inscriptions (speed markings, etc.)"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # Speed number on road
    font = get_font(60)
    d.text((200, 160), "30", fill='white', font=font, anchor='mm')
    # Rallentatore text
    font_sm = get_font(14)
    d.text((200, 220), "rallentatore", fill='#ccc', font=font_sm, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 380), "Iscrizioni pavimentazione", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_striscia_laterale(filename):
    """Lateral dashed white line"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # Right side dashed line
    for y in range(0, 360, 40):
        d.rectangle([320, y, 328, y+25], fill='white')
    # Center dashed line
    for y in range(0, 360, 40):
        d.rectangle([195, y, 203, y+25], fill='white')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 380), "Striscia laterale discontinua", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_passaggio_livello(filename):
    """Railway crossing marking"""
    img = Image.new('RGB', (SIZE, SIZE), '#666666')
    d = ImageDraw.Draw(img)
    d.rectangle([30, 0, 370, 400], fill='#444444')
    # Railway tracks
    d.line([(30, 200), (370, 200)], fill='#888', width=3)
    d.line([(30, 210), (370, 210)], fill='#888', width=3)
    # Cross ties
    for x in range(50, 370, 20):
        d.line([(x, 195), (x, 215)], fill='#999', width=2)
    # Advance warning triangles
    for i in range(3):
        x = 80 + i * 30
        d.polygon([(x, 160), (x+15, 140), (x+30, 160)], fill='white', outline='red')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 380), "Segnalaz. passaggio a livello", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

# ============================================================
# TRAFFIC POLICE GESTURES
# ============================================================

def gen_vigile(filename, gesture_type):
    """Traffic police officer gestures"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    
    cx, cy = 200, 160  # Center of figure
    
    # Head
    d.ellipse([cx-18, cy-80, cx+18, cy-44], fill='#ffb366', outline='#cc8833', width=2)
    # Hat
    d.rectangle([cx-22, cy-85, cx+22, cy-75], fill='#1a3a6a', outline='#0a2a5a', width=2)
    d.rectangle([cx-28, cy-75, cx+28, cy-70], fill='#1a3a6a', outline='#0a2a5a', width=2)
    # Body
    d.rectangle([cx-20, cy-44, cx+20, cy+20], fill='#1a3a6a', outline='#0a2a5a', width=2)
    # Belt
    d.rectangle([cx-20, cy+5, cx+20, cy+12], fill='#333', outline='#222')
    # Legs
    d.rectangle([cx-18, cy+20, cx-5, cy+70], fill='#1a1a4a', outline='#0a0a3a')
    d.rectangle([cx+5, cy+20, cx+18, cy+70], fill='#1a1a4a', outline='#0a0a3a')
    # Shoes
    d.ellipse([cx-22, cy+65, cx-3, cy+80], fill='#222')
    d.ellipse([cx+3, cy+65, cx+22, cy+80], fill='#222')
    
    if gesture_type == 'braccia_aperte_perpendicolari':
        # Arms open perpendicular (STOP)
        d.rectangle([cx-60, cy-35, cx-20, cy-25], fill='#1a3a6a', outline='#0a2a5a')
        d.rectangle([cx+20, cy-35, cx+60, cy-25], fill='#1a3a6a', outline='#0a2a5a')
        # Hands
        d.ellipse([cx-68, cy-38, cx-55, cy-22], fill='#ffb366')
        d.ellipse([cx+55, cy-38, cx+68, cy-22], fill='#ffb366')
        label = "Braccia aperte\n(perpendicolari)\n= DIVIETO PASSAGGIO"
    
    elif gesture_type == 'braccia_aperte_profilo':
        # Arms open in profile (passage allowed for cross traffic)
        d.rectangle([cx-60, cy-35, cx-20, cy-25], fill='#1a3a6a', outline='#0a2a5a')
        d.rectangle([cx+20, cy-35, cx+60, cy-25], fill='#1a3a6a', outline='#0a2a5a')
        d.ellipse([cx-68, cy-38, cx-55, cy-22], fill='#ffb366')
        d.ellipse([cx+55, cy-38, cx+68, cy-22], fill='#ffb366')
        # Show profile indicator (arrow showing direction)
        d.polygon([(50, cy-30), (80, cy-10), (50, cy+10)], fill='#58cc02')
        d.polygon([(350, cy-30), (320, cy-10), (350, cy+10)], fill='#58cc02')
        label = "Braccia aperte\n(di profilo)\n= CONSENTITO PASSAGGIO"
    
    elif gesture_type == 'braccio_alzato':
        # One arm raised (precaution - like yellow light)
        d.rectangle([cx+20, cy-70, cx+32, cy-25], fill='#1a3a6a', outline='#0a2a5a')
        d.ellipse([cx+18, cy-80, cx+34, cy-65], fill='#ffb366')
        # Left arm at side
        d.rectangle([cx-35, cy-5, cx-20, cy+5], fill='#1a3a6a', outline='#0a2a5a')
        label = "Braccio alzato\n= PRECAUZIONE\n(luce gialla)"
    
    elif gesture_type == 'braccia_angolo_retto':
        # Arms at right angle (left turn allowed)
        # Right arm to side
        d.rectangle([cx+20, cy-35, cx+60, cy-25], fill='#1a3a6a', outline='#0a2a5a')
        d.ellipse([cx+55, cy-38, cx+68, cy-22], fill='#ffb366')
        # Left arm bent up at right angle
        d.rectangle([cx-40, cy-35, cx-20, cy-25], fill='#1a3a6a', outline='#0a2a5a')
        d.rectangle([cx-48, cy-60, cx-38, cy-35], fill='#1a3a6a', outline='#0a2a5a')
        d.ellipse([cx-55, cy-68, cx-38, cy-55], fill='#ffb366')
        label = "Braccia ad angolo retto\n= SVOLTA A SINISTRA"
    
    # Label
    d.rectangle([0, 260, 400, 400], fill='#f0f0f0')
    font = get_font(13)
    lines = label.split('\n')
    for i, line in enumerate(lines):
        d.text((200, 290 + i * 22), line, fill='#333', font=font, anchor='mm')
    save_img(img, filename)

# ============================================================
# VEHICLE DASHBOARD SYMBOLS
# ============================================================

def gen_simbolo(filename, symbol_type):
    """Vehicle dashboard warning symbols"""
    img = Image.new('RGB', (SIZE, SIZE), '#1a1a2e')
    d = ImageDraw.Draw(img)
    
    cx, cy = 200, 160
    r = 80
    
    # Symbol circle background
    d.ellipse([cx-r, cy-r, cx+r, cy+r], fill='#2a2a3e', outline='#444', width=3)
    
    symbol_color = '#ffcc00'  # Default yellow/amber
    
    if symbol_type == 'proiettori_profondita':
        # High beam headlights - blue rays
        symbol_color = '#1cb0f6'
        # Headlight shape
        d.ellipse([cx-40, cy-25, cx, cy+25], fill=None, outline=symbol_color, width=4)
        # Rays
        for i in range(-2, 3):
            d.line([(cx+5, cy+i*12), (cx+50, cy+i*18)], fill=symbol_color, width=3)
    
    elif symbol_type == 'proiettori_anabbaglianti':
        # Low beam headlights - green
        symbol_color = '#58cc02'
        # Headlight shape with downward rays
        d.ellipse([cx-40, cy-25, cx, cy+25], fill=None, outline=symbol_color, width=4)
        # Downward slanted rays
        d.line([(cx+5, cy-12), (cx+40, cy+20)], fill=symbol_color, width=3)
        d.line([(cx+5, cy+5), (cx+35, cy+30)], fill=symbol_color, width=3)
    
    elif symbol_type == 'indicatori_direzione':
        # Turn signal - green arrow
        symbol_color = '#58cc02'
        # Left arrow
        d.polygon([(cx-35, cy), (cx-10, cy-25), (cx-10, cy-12), (cx+35, cy-12), (cx+35, cy+12), (cx-10, cy+12), (cx-10, cy+25)], fill=symbol_color)
    
    elif symbol_type == 'segnalazione_pericolo':
        # Hazard warning - red triangle with exclamation
        symbol_color = '#ff4b4b'
        d.polygon([(cx, cy-40), (cx+40, cy+25), (cx-40, cy+25)], fill=None, outline=symbol_color, width=4)
        d.rectangle([cx-4, cy-20, cx+4, cy+5], fill=symbol_color)
        d.ellipse([cx-5, cy+10, cx+5, cy+20], fill=symbol_color)
    
    elif symbol_type == 'pressione_olio':
        # Oil pressure - red oil can
        symbol_color = '#ff4b4b'
        # Oil can shape
        d.rectangle([cx-30, cy-10, cx+15, cy+10], fill=None, outline=symbol_color, width=3)
        d.line([(cx+15, cy-5), (cx+35, cy-20)], fill=symbol_color, width=3)
        # Drop
        d.ellipse([cx-10, cy+15, cx+5, cy+30], fill=symbol_color)
    
    elif symbol_type == 'liquido_freni':
        # Brake fluid - red circle with !
        symbol_color = '#ff4b4b'
        d.ellipse([cx-30, cy-30, cx+30, cy+30], fill=None, outline=symbol_color, width=4)
        # Brackets
        d.arc([cx-38, cy-15, cx-25, cy+15], 90, 270, fill=symbol_color, width=3)
        d.arc([cx+25, cy-15, cx+38, cy+15], 270, 90, fill=symbol_color, width=3)
        d.rectangle([cx-4, cy-18, cx+4, cy+5], fill=symbol_color)
        d.ellipse([cx-5, cy+10, cx+5, cy+20], fill=symbol_color)
    
    elif symbol_type == 'cinture_sicurezza':
        # Seatbelt - figure with belt
        symbol_color = '#ff4b4b'
        # Person
        d.ellipse([cx-10, cy-30, cx+10, cy-10], fill=None, outline=symbol_color, width=3)
        # Belt diagonal
        d.line([(cx-25, cy+30), (cx+25, cy-15)], fill=symbol_color, width=4)
        # Body
        d.arc([cx-15, cy-10, cx+15, cy+20], 0, 180, fill=symbol_color, width=3)
    
    # Label
    d.rectangle([0, 280, 400, 400], fill='#1a1a2e')
    font = get_font(13)
    labels = {
        'proiettori_profondita': 'Proiettori di profondita',
        'proiettori_anabbaglianti': 'Proiettori anabbaglianti',
        'indicatori_direzione': 'Indicatori di direzione',
        'segnalazione_pericolo': 'Segnalaz. luminosa pericolo',
        'pressione_olio': "Spia pressione dell'olio",
        'liquido_freni': 'Spia liquido dei freni',
        'cinture_sicurezza': 'Spia cinture di sicurezza',
    }
    d.text((200, 320), labels.get(symbol_type, symbol_type), fill='#e0e0e0', font=font, anchor='mm')
    save_img(img, filename)

# ============================================================
# MISC / OTHER SIGNS
# ============================================================

def gen_preavviso_incroci(filename):
    """Advance direction sign for urban intersections"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Blue rectangular sign
    d.rounded_rectangle([40, 40, 360, 360], radius=15, fill='#1a6ab5', outline='#0a4a85', width=3)
    # White road lines inside
    d.line([(100, 100), (100, 200)], fill='white', width=4)
    d.line([(200, 200), (200, 300)], fill='white', width=4)
    d.line([(300, 100), (300, 200)], fill='white', width=4)
    d.line([(100, 200), (300, 200)], fill='white', width=4)
    # Direction arrows
    d.polygon([(95, 80), (105, 80), (100, 60)], fill='white')
    d.polygon([(295, 80), (305, 80), (300, 60)], fill='white')
    d.polygon([(195, 300), (205, 300), (200, 320)], fill='white')
    # Place names
    font = get_font(12)
    d.text((100, 75), "CENTRO", fill='white', font=font, anchor='mm')
    d.text((300, 75), "STAZIONE", fill='white', font=font, anchor='mm')
    d.text((200, 340), "ARENA", fill='white', font=font, anchor='mm')
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    d.text((200, 380), "Preavviso incroci urbani", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_preselezione_urbana(filename):
    """Urban lane preselection sign"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Blue rectangular sign
    d.rounded_rectangle([40, 40, 360, 320], radius=15, fill='#1a6ab5', outline='#0a4a85', width=3)
    # 3 lanes with arrows
    for i, (x, arrow) in enumerate([(120, '<'), (200, '^'), (280, '>')]):
        d.line([(x, 80), (x, 240)], fill='white', width=3)
        d.line([(x-30, 160), (x+30, 160)], fill='white', width=2)
    font = get_font(24)
    d.text((120, 150), "<", fill='white', font=font, anchor='mm')
    d.text((200, 150), "^", fill='white', font=font, anchor='mm')
    d.text((280, 150), ">", fill='white', font=font, anchor='mm')
    # Lane labels
    font = get_font(11)
    d.text((120, 220), "SOLO SX", fill='white', font=font, anchor='mm')
    d.text((200, 220), "DRITTO", fill='white', font=font, anchor='mm')
    d.text((280, 220), "SOLO DX", fill='white', font=font, anchor='mm')
    d.rectangle([0, 340, 400, 400], fill='#f0f0f0')
    d.text((200, 370), "Preselezione urbana", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_pannello_carichi_sporgenti(filename):
    """Protruding load panel (red and white striped)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Red and white striped panel
    d.rectangle([100, 60, 300, 300], fill='white', outline='#333', width=2)
    # Diagonal red stripes
    for i in range(-5, 10):
        x1 = 100 + i * 40
        x2 = x1 + 200
        d.polygon([(max(100, x1), 60), (max(100, x2), 300), (max(100, x2-30), 300), (max(100, x1-30), 60)], fill='#ff0000')
    # Clip to rectangle
    d.rectangle([0, 0, 99, 400], fill='#f0f0f0')
    d.rectangle([301, 0, 400, 400], fill='#f0f0f0')
    d.rectangle([0, 0, 400, 59], fill='#f0f0f0')
    d.rectangle([0, 301, 400, 400], fill='#f0f0f0')
    # Redraw border
    d.rectangle([100, 60, 300, 300], fill=None, outline='#333', width=2)
    # Label
    font = get_font(12)
    d.text((200, 340), "Pannello carichi sporgenti", fill='#333', font=font, anchor='mm')
    d.text((200, 360), "(bandiera rossa 50x50 cm)", fill='#666', font=font, anchor='mm')
    save_img(img, filename)

def gen_pannello_merci_pericolose(filename):
    """Dangerous goods transport panel (orange)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Orange rectangular panel
    d.rectangle([80, 80, 320, 280], fill='#ff8c00', outline='#333', width=3)
    # Divider line
    d.line([(80, 160), (320, 160)], fill='#333', width=2)
    # Hazard numbers (Kemler code)
    font = get_font(30)
    d.text((200, 130), "33", fill='black', font=font, anchor='mm')
    d.text((200, 220), "1203", fill='black', font=font, anchor='mm')
    # Label
    font = get_font(12)
    d.text((200, 320), "Pannello merci pericolose", fill='#333', font=font, anchor='mm')
    d.text((200, 340), "(retroriflettente arancione)", fill='#666', font=font, anchor='mm')
    save_img(img, filename)

def gen_strisce_retroriflettenti(filename):
    """Retroreflective strips on vehicles"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Truck outline
    d.rectangle([100, 100, 300, 300], fill='#4a6a8a', outline='#333', width=2)
    # Reflective strips (red/white alternating)
    for i in range(6):
        color = '#ff0000' if i % 2 == 0 else 'white'
        d.rectangle([105, 105 + i * 30, 295, 125 + i * 30], fill=color)
    # Label
    font = get_font(12)
    d.text((200, 340), "Strisce retroriflettenti", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_fascia_oraria(filename):
    """Time restriction panel"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # White rectangular panel
    d.rounded_rectangle([80, 60, 320, 300], radius=8, fill='white', outline='#333', width=2)
    # Time text
    font = get_font(20)
    d.text((200, 120), "8.00 - 20.00", fill='black', font=font, anchor='mm')
    # Days
    font = get_font(14)
    d.text((200, 170), "tutti i giorni", fill='#333', font=font, anchor='mm')
    # Arrow pointing to sign
    d.line([(200, 210), (200, 260)], fill='#1cb0f6', width=2)
    d.polygon([(190, 255), (210, 255), (200, 270)], fill='#1cb0f6')
    # Label
    font = get_font(12)
    d.text((200, 340), "Fascia oraria", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_delineatore_ostacolo(filename):
    """Obstacle delineator"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Post with reflectors
    d.rectangle([185, 100, 215, 350], fill='#888', outline='#666', width=2)
    # Red/white reflectors
    d.ellipse([175, 120, 225, 160], fill='white', outline='#ccc', width=2)
    d.ellipse([175, 120, 225, 160], fill=None, outline='#ff0000', width=4)
    d.ellipse([180, 200, 220, 230], fill='#ff0000', outline='#cc0000', width=2)
    d.ellipse([180, 260, 220, 290], fill='white', outline='#ccc', width=2)
    # Arrow showing obstacle
    d.line([(100, 140), (170, 140)], fill='#ff4b4b', width=3)
    d.polygon([(100, 130), (100, 150), (80, 140)], fill='#ff4b4b')
    # Label
    font = get_font(12)
    d.text((200, 370), "Delineatore di ostacolo", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_cantiere_mobile(filename):
    """Mobile work site sign"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Yellow background sign
    d.polygon([(200, 40), (360, 180), (360, 340), (40, 340), (40, 180)], fill='#ffcc00', outline='#333', width=2)
    # Worker figure
    d.ellipse([185, 80, 215, 110], fill='black')  # head
    d.rectangle([185, 115, 215, 170], fill='black')  # body
    d.rectangle([180, 175, 195, 220], fill='black')  # left leg
    d.rectangle([205, 175, 220, 220], fill='black')  # right leg
    # Shovel
    d.line([(215, 130), (250, 100)], fill='black', width=3)
    d.ellipse([245, 90, 260, 110], fill='black')
    # Label
    font = get_font(12)
    d.text((200, 370), "Cantiere mobile", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_tunnel_uscita(filename):
    """Tunnel emergency exit sign"""
    img = Image.new('RGB', (SIZE, SIZE), '#1a3a1a')
    d = ImageDraw.Draw(img)
    # Green square sign
    d.rectangle([60, 60, 340, 340], fill='#006600', outline='#004400', width=3)
    # Running man symbol
    d.ellipse([170, 80, 200, 110], fill='white')
    d.polygon([(165, 115), (205, 115), (210, 180), (160, 180)], fill='white')
    d.rectangle([163, 185, 178, 230], fill='white')
    d.rectangle([192, 185, 207, 230], fill='white')
    # Door/opening
    d.rectangle([230, 80, 280, 230], fill='white', outline='#006600', width=2)
    d.line([(255, 80), (255, 230)], fill='#006600', width=2)
    # Arrow
    d.polygon([(210, 140), (220, 130), (220, 150)], fill='white')
    # Label
    font = get_font(14)
    d.text((200, 280), "USCITA DI", fill='white', font=font, anchor='mm')
    d.text((200, 300), "EMERGENZA", fill='white', font=font, anchor='mm')
    save_img(img, filename)

def gen_posizione_veicoli_carreggiata(filename):
    """Vehicle position on roadway diagram"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Road with lanes
    d.rectangle([40, 30, 360, 330], fill='#444444')
    # Center line (dashed)
    for y in range(30, 330, 40):
        d.rectangle([195, y, 205, y+25], fill='white')
    # Lane edge lines
    d.rectangle([40, 30, 48, 330], fill='white')
    d.rectangle([352, 30, 360, 330], fill='white')
    # Vehicle A (right lane, correct position)
    d.rounded_rectangle([100, 120, 170, 180], radius=5, fill='#1cb0f6', outline='#1899d6')
    font = get_font(16)
    d.text((135, 150), "A", fill='white', font=font, anchor='mm')
    # Vehicle B (right lane, further ahead)
    d.rounded_rectangle([100, 200, 170, 260], radius=5, fill='#58cc02', outline='#46a302')
    d.text((135, 230), "B", fill='white', font=font, anchor='mm')
    # Direction arrows
    d.polygon([(135, 100), (145, 115), (125, 115)], fill='white')
    d.polygon([(135, 280), (145, 265), (125, 265)], fill='white')
    # Label
    d.rectangle([0, 340, 400, 400], fill='#f0f0f0')
    font = get_font(11)
    d.text((200, 370), "Posizione sulla carreggiata", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_comportamento_strada(filename):
    """Road behavior diagram"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Two-lane road
    d.rectangle([40, 30, 360, 330], fill='#444444')
    # Double center line
    d.rectangle([193, 30, 197, 330], fill='#ffcc00')
    d.rectangle([203, 30, 207, 330], fill='#ffcc00')
    # Edge lines
    d.rectangle([40, 30, 48, 330], fill='white')
    d.rectangle([352, 30, 360, 330], fill='white')
    # Vehicles in both directions
    d.rounded_rectangle([100, 120, 170, 180], radius=5, fill='#1cb0f6', outline='#1899d6')
    d.text((135, 150), "A", fill='white', font=get_font(16), anchor='mm')
    d.rounded_rectangle([230, 200, 300, 260], radius=5, fill='#ff4b4b', outline='#e53e3e')
    d.text((265, 230), "B", fill='white', font=get_font(16), anchor='mm')
    # Label
    d.rectangle([0, 340, 400, 400], fill='#f0f0f0')
    d.text((200, 370), "Strada a doppio senso", fill='#333', font=get_font(11), anchor='mm')
    save_img(img, filename)

def gen_norme_precedenza(filename):
    """Right-of-way rules diagram"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Intersection
    d.rectangle([0, 160, 400, 240], fill='#444444')  # horizontal road
    d.rectangle([160, 0, 240, 400], fill='#444444')  # vertical road
    # Vehicle A (from south, turning right)
    d.rounded_rectangle([180, 280, 220, 320], radius=4, fill='#1cb0f6')
    d.text((200, 300), "A", fill='white', font=get_font(14), anchor='mm')
    # Vehicle B (from west, going straight)
    d.rounded_rectangle([80, 180, 120, 220], radius=4, fill='#ff4b4b')
    d.text((100, 200), "B", fill='white', font=get_font(14), anchor='mm')
    # Right of way indicator
    d.polygon([(100, 165), (110, 155), (90, 155)], fill='#58cc02')
    # Label
    d.rectangle([0, 360, 400, 400], fill='#f0f0f0')
    d.text((200, 380), "Norme sulla precedenza", fill='#333', font=get_font(12), anchor='mm')
    save_img(img, filename)

def gen_uso_corsie(filename):
    """Lane usage diagram"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Three-lane road (one direction)
    d.rectangle([30, 30, 370, 330], fill='#444444')
    # Lane dividers
    for x in [140, 260]:
        for y in range(30, 330, 40):
            d.rectangle([x, y, x+4, y+25], fill='white')
    # Edge lines
    d.rectangle([30, 30, 38, 330], fill='white')
    d.rectangle([362, 30, 370, 330], fill='white')
    # Lane labels
    font = get_font(14)
    d.text((85, 180), "1", fill='white', font=font, anchor='mm')
    d.text((200, 180), "2", fill='white', font=font, anchor='mm')
    d.text((315, 180), "3", fill='white', font=font, anchor='mm')
    # Slow vehicle on right, fast on left
    d.rounded_rectangle([65, 100, 105, 150], radius=4, fill='#58cc02')
    d.rounded_rectangle([280, 220, 320, 270], radius=4, fill='#ff4b4b')
    # Label
    d.rectangle([0, 340, 400, 400], fill='#f0f0f0')
    d.text((200, 370), "Uso delle corsie", fill='#333', font=get_font(12), anchor='mm')
    save_img(img, filename)

def gen_direzione_obbligatoria(filename):
    """Mandatory direction sign (blue circle with white arrow)"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Blue circle
    d.ellipse([40, 40, 360, 360], fill='#1a6ab5', outline='#0a4a85', width=4)
    # White right arrow
    d.polygon([(100, 170), (250, 170), (250, 130), (330, 200), (250, 270), (250, 230), (100, 230)], fill='white')
    # Label
    font = get_font(12)
    d.text((200, 380), "Direzione obbligatoria", fill='#333', font=font, anchor='mm')
    save_img(img, filename)

def gen_andamento_strada(filename):
    """Road direction sign"""
    img = Image.new('RGB', (SIZE, SIZE), '#f0f0f0')
    d = ImageDraw.Draw(img)
    # Blue rectangular sign
    d.rounded_rectangle([40, 40, 360, 360], radius=12, fill='#1a6ab5', outline='#0a4a85', width=3)
    # Road path line
    d.line([(80, 200), (150, 200), (200, 130), (250, 200), (320, 200)], fill='white', width=5)
    # Arrow at end
    d.polygon([(310, 185), (330, 200), (310, 215)], fill='white')
    # Label
    font = get_font(12)
    d.text((200, 380), "Andamento strada principale", fill='#333', font=font, anchor='mm')
    save_img(img, filename)


# ============================================================
# MAIN - Generate all missing images
# ============================================================

if __name__ == '__main__':
    print("Generating missing traffic sign images...")
    
    # === TRAFFIC LIGHTS ===
    print("\n--- Traffic Lights ---")
    gen_semaforo_veicolare_normale('sign_semaforo_veicolare_normale.jpeg', 'red')
    gen_semaforo_verde('sign_semaforo_verde.jpeg')
    gen_luce_gialla_lampeggiante('sign_luce_gialla_lampeggiante.jpeg')
    gen_luce_gialla_lampeggiante_bc('sign_luce_gialla_lampeggiante_bc.jpeg')
    gen_luci_rosse_lampeggianti('sign_luci_rosse_lampeggianti.jpeg')
    gen_semaforo_corsia('sign_semaforo_corsia.jpeg')
    gen_semaforo_pedonale('sign_semaforo_pedonale.jpeg')
    gen_semaforo_ciclisti('sign_semaforo_ciclisti.jpeg')
    gen_semaforo_trasporto_pubblico('sign_semaforo_trasporto_pubblico.jpeg')
    gen_semaforo_onda_verde('sign_semaforo_onda_verde.jpeg')
    gen_semaforo_corsie_reversibili('sign_semaforo_corsie_reversibili.jpeg')
    
    # === ROAD MARKINGS ===
    print("\n--- Road Markings ---")
    gen_striscia_discontinua('sign_striscia_discontinua.jpeg')
    gen_striscia_continua('sign_striscia_continua.jpeg')
    gen_doppia_continua('sign_doppia_continua.jpeg')
    gen_continua_discontinua('sign_continua_discontinua.jpeg', True)
    gen_continua_discontinua('sign_discontinua_continua.jpeg', False)
    gen_striscia_trasversale('sign_striscia_trasversale.jpeg')
    gen_attraversamento_pedonale('sign_attraversamento_pedonale.jpeg')
    gen_freccia_direzionale('sign_freccia_direzionale.jpeg')
    gen_corsie_preselezione('sign_corsie_preselezione.jpeg')
    gen_isola_traffico('sign_isola_traffico.jpeg')
    gen_striscia_guida_incrocio('sign_striscia_guida_incrocio.jpeg')
    gen_divieto_sosta('sign_divieto_sosta_marking.jpeg')
    gen_fermata_autobus('sign_fermata_autobus.jpeg')
    gen_iscrizioni_pavimentazione('sign_iscrizioni_pavimentazione.jpeg')
    gen_striscia_laterale('sign_striscia_laterale.jpeg')
    gen_passaggio_livello('sign_passaggio_livello_marking.jpeg')
    
    # === TRAFFIC POLICE ===
    print("\n--- Traffic Police ---")
    gen_vigile('sign_vigile_braccia_aperte_perp.jpeg', 'braccia_aperte_perpendicolari')
    gen_vigile('sign_vigile_braccia_aperte_profilo.jpeg', 'braccia_aperte_profilo')
    gen_vigile('sign_vigile_braccio_alzato.jpeg', 'braccio_alzato')
    gen_vigile('sign_vigile_braccia_angolo.jpeg', 'braccia_angolo_retto')
    
    # === VEHICLE SYMBOLS ===
    print("\n--- Vehicle Dashboard Symbols ---")
    gen_simbolo('sign_simbolo_proiettori_profondita.jpeg', 'proiettori_profondita')
    gen_simbolo('sign_simbolo_proiettori_anabbaglianti.jpeg', 'proiettori_anabbaglianti')
    gen_simbolo('sign_simbolo_indicatori_direzione.jpeg', 'indicatori_direzione')
    gen_simbolo('sign_simbolo_segnalazione_pericolo.jpeg', 'segnalazione_pericolo')
    gen_simbolo('sign_simbolo_pressione_olio.jpeg', 'pressione_olio')
    gen_simbolo('sign_simbolo_liquido_freni.jpeg', 'liquido_freni')
    gen_simbolo('sign_simbolo_cinture_sicurezza.jpeg', 'cinture_sicurezza')
    
    # === MISC ===
    print("\n--- Miscellaneous ---")
    gen_preavviso_incroci('sign_preavviso_incroci_urbani.jpeg')
    gen_preselezione_urbana('sign_preselezione_urbana.jpeg')
    gen_pannello_carichi_sporgenti('sign_pannello_carichi_sporgenti.jpeg')
    gen_pannello_merci_pericolose('sign_pannello_merci_pericolose.jpeg')
    gen_strisce_retroriflettenti('sign_strisce_retroriflettenti.jpeg')
    gen_fascia_oraria('sign_fascia_oraria.jpeg')
    gen_delineatore_ostacolo('sign_delineatore_ostacolo.jpeg')
    gen_cantiere_mobile('sign_cantiere_mobile.jpeg')
    gen_tunnel_uscita('sign_tunnel_uscita_emergenza.jpeg')
    gen_posizione_veicoli_carreggiata('sign_posizione_veicoli_carreggiata.jpeg')
    gen_comportamento_strada('sign_strada_doppio_senso.jpeg')
    gen_norme_precedenza('sign_norme_precedenza.jpeg')
    gen_uso_corsie('sign_uso_corsie.jpeg')
    gen_direzione_obbligatoria('sign_direzione_obbligatoria.jpeg')
    gen_andamento_strada('sign_andamento_strada.jpeg')
    
    print("\nDone! All images generated.")
