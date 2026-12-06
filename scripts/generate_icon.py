from pathlib import Path
from PIL import Image, ImageDraw


def generate_icon(out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    size = 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Deep Navy (#1F2A44) rounded square background with Soft Gold (#C6A75E) border
    pad = 24
    radius = 110
    draw.rounded_rectangle(
        [pad, pad, size - pad, size - pad],
        radius=radius,
        fill=(31, 42, 68, 255),
        outline=(198, 167, 94, 255),
        width=10,
    )

    # Subtle inner gold line
    draw.rounded_rectangle(
        [pad + 20, pad + 20, size - pad - 20, size - pad - 20],
        radius=radius - 18,
        outline=(232, 220, 200, 75),
        width=3,
    )

    # Warm Beige (#E8DCC8) book cover
    book_left = 138
    book_top = 104
    book_right = 382
    book_bottom = 406
    draw.rounded_rectangle(
        [book_left, book_top, book_right, book_bottom],
        radius=26,
        fill=(232, 220, 200, 255),
    )

    # Book spine accent
    draw.rounded_rectangle(
        [book_left, book_top, book_left + 38, book_bottom],
        radius=16,
        fill=(212, 196, 170, 255),
    )
    draw.line(
        [(book_left + 38, book_top + 6), (book_left + 38, book_bottom - 6)],
        fill=(198, 167, 94, 220),
        width=4,
    )

    # Page edge at bottom
    draw.rounded_rectangle(
        [book_left + 20, book_bottom - 42, book_right - 14, book_bottom - 14],
        radius=10,
        fill=(246, 241, 231, 255),
    )

    # Navy cross with subtle gold highlight
    cx = (book_left + 38 + book_right) // 2
    cy = 230
    arm_w = 24
    draw.rounded_rectangle(
        [cx - arm_w // 2, cy - 72, cx + arm_w // 2, cy + 84],
        radius=8,
        fill=(31, 42, 68, 255),
    )
    draw.rounded_rectangle(
        [cx - 56, cy - 30, cx + 56, cy - 30 + arm_w],
        radius=8,
        fill=(31, 42, 68, 255),
    )

    # Soft Gold bookmark ribbon
    ribbon_x = book_right - 66
    draw.polygon(
        [
            (ribbon_x, book_bottom - 14),
            (ribbon_x + 34, book_bottom - 14),
            (ribbon_x + 34, book_bottom + 26),
            (ribbon_x + 17, book_bottom + 10),
            (ribbon_x, book_bottom + 26),
        ],
        fill=(198, 167, 94, 255),
    )

    img.save(out_dir / "app_icon.png", format="PNG")
    img.save(
        out_dir / "app_icon.ico",
        format="ICO",
        sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)],
    )
    print("Updated Navy-Beige-Gold app icon.")


if __name__ == "__main__":
    generate_icon(Path(__file__).parent / "assets")
