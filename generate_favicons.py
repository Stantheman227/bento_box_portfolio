#!/usr/bin/env python3
"""Generate favicon PNGs from the SVG design."""

from PIL import Image, ImageDraw, ImageFont
import os

def create_favicon(size, output_path):
    """Create a favicon PNG at the specified size."""
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Calculate dimensions
    center = size / 2
    radius = size * 0.45  # 45% of size to match viewBox="0 0 100 100" with r="45"

    # Draw gradient circle
    # Creating a simple gradient from #F59E0B to #FBBF24
    for i in range(int(radius * 2)):
        # Calculate gradient color
        ratio = i / (radius * 2)
        r = int(245 * (1 - ratio) + 251 * ratio)
        g = int(158 * (1 - ratio) + 191 * ratio)
        b = int(11 * (1 - ratio) + 36 * ratio)

        # Draw concentric circles to create gradient effect
        current_radius = radius - i / 2
        if current_radius > 0:
            draw.ellipse(
                [center - current_radius, center - current_radius,
                 center + current_radius, center + current_radius],
                fill=(r, g, b, 255)
            )

    # Draw text "P"
    # Font size is 40% of the SVG viewBox (40 out of 100)
    font_size = int(size * 0.4)

    try:
        # Try to use system font
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", font_size)
    except:
        try:
            font = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", font_size)
        except:
            # Fallback to default font
            font = ImageFont.load_default()

    # Text positioning - center horizontally and slightly below center vertically
    text = "P"

    # Get text bounding box
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    # Position text (SVG has y="65" which is 65% down, adjust for baseline)
    text_x = center - text_width / 2
    text_y = center * 1.3 - text_height / 2  # Approximately matches y="65" positioning

    # Draw text in dark color #08080C
    draw.text((text_x, text_y), text, fill=(8, 8, 12, 255), font=font)

    # Save the image
    img.save(output_path, 'PNG')
    print(f"Created {output_path} ({size}x{size})")


def main():
    """Generate all favicon sizes."""
    # Get the public directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    public_dir = os.path.join(script_dir, 'public')

    # Favicon sizes to generate
    sizes = {
        'favicon-16x16.png': 16,
        'favicon-32x32.png': 32,
        'apple-touch-icon.png': 180,
        'icon-192.png': 192,
        'icon-512.png': 512,
    }

    # Generate each size
    for filename, size in sizes.items():
        output_path = os.path.join(public_dir, filename)
        create_favicon(size, output_path)

    print("\nAll favicons generated successfully!")


if __name__ == '__main__':
    main()
