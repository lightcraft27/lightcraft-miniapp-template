"""生成 tabBar 图标（81x81 PNG，普通灰 + 选中蓝）。
图标风格：极简线条，2px stroke，居中。
"""
from PIL import Image, ImageDraw
from pathlib import Path

OUT = Path(__file__).parent.parent / "miniprogram" / "images"
OUT.mkdir(parents=True, exist_ok=True)

SIZE = 81
STROKE = 4
GREY = (153, 153, 153, 255)
BLUE = (74, 144, 226, 255)


def new_canvas():
    img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    return img, ImageDraw.Draw(img)


def draw_todo(d, c):
    # 三条带勾的待办线
    for i, y in enumerate([22, 41, 60]):
        # 勾选框
        d.rectangle([14, y - 7, 28, y + 7], outline=c, width=STROKE)
        if i == 0:
            # 第一条已完成的勾
            d.line([(17, y), (21, y + 4), (26, y - 4)], fill=c, width=STROKE)
        # 横线
        d.line([(34, y), (66, y)], fill=c, width=STROKE)


def draw_stats(d, c):
    # 三根高低不一的柱状图
    bars = [(18, 50), (36, 30), (54, 38)]  # (x, top)
    for x, top in bars:
        d.rectangle([x, top, x + 12, 66], outline=c, width=STROKE)
    # 底部基线
    d.line([(12, 68), (72, 68)], fill=c, width=STROKE)


def draw_archive(d, c):
    # 归档盒（盖子 + 盒身 + 把手）
    # 盖子
    d.rectangle([14, 22, 67, 36], outline=c, width=STROKE)
    # 盒身
    d.rectangle([18, 36, 63, 64], outline=c, width=STROKE)
    # 把手
    d.line([(34, 48), (47, 48)], fill=c, width=STROKE)


def draw_settings(d, c):
    # 齿轮（八瓣）+ 中心圆
    cx, cy, r_out, r_in = 40, 40, 26, 11
    # 八个矩形齿
    import math
    for i in range(8):
        ang = i * math.pi / 4
        x = cx + int(r_out * math.cos(ang))
        y = cy + int(r_out * math.sin(ang))
        d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=c)
    # 主圆
    d.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], outline=c, width=STROKE)
    # 中心孔
    d.ellipse([cx - r_in, cy - r_in, cx + r_in, cy + r_in], outline=c, width=STROKE)


ICONS = {
    "tab-todo": draw_todo,
    "tab-stats": draw_stats,
    "tab-archive": draw_archive,
    "tab-settings": draw_settings,
}

for name, drawer in ICONS.items():
    for state, color in [("", GREY), ("-active", BLUE)]:
        img, draw = new_canvas()
        drawer(draw, color)
        path = OUT / f"{name}{state}.png"
        img.save(path, "PNG")
        print(f"✓ {path.name}")

print(f"\n生成完毕，输出目录：{OUT}")
