"""Render the no-JavaScript attract loop. Requires Python/Pillow and Node.js."""
import json
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
assets = root / "assets"
timeline = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
import { createScene, demoStep, sprites } from './workshop-scene.js';
const frames = [], scene = createScene();
for (let i = 0; i < 600; i++) {
  if (demoStep(scene, 0.05)) break;
  frames.push(sprites(scene));
}
console.log(JSON.stringify(frames));
"""], cwd=root))
sheet = Image.open(assets / "lab-actors.png").convert("RGBA")
frames = []
for actors in timeline:
    frame = Image.new("RGBA", (360, 120))
    draw = ImageDraw.Draw(frame)
    for col, row, x, y in actors:
        if row < 6:
            draw.ellipse((x-8, y-2, x+8, y+1), fill=(32, 20, 36, 145))
    for col, row, x, y in actors:
        tile = sheet.crop((30*col, 38*row, 30*(col+1), 38*(row+1)))
        frame.alpha_composite(tile, (x-15, y-37))
    frames.append(frame)
frames[0].save(assets / "lab-rest.webp", lossless=True)
frames[0].save(assets / "lab-patrol.webp", save_all=True, append_images=frames[1:],
               loop=0, duration=50, lossless=True, method=4)
print(f"{len(frames)} frames at 20 fps")
