"""Optional offline rebuild of the tiny About demo. Requires numpy, Pillow and scikit-learn."""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier

# UCI Optical Recognition of Handwritten Digits (E. Alpaydin & C. Kaynak)
# bundled with scikit-learn, plus variations on these hand-drawn paths.
paths = [
    [[5, 0, 2, 1, 0, 5, 0, 10, 2, 14, 5, 15, 8, 14, 10, 10, 10, 5, 8, 1, 5, 0]],
    [[0, 4, 4, 0, 4, 15], [0, 0, 0, 15], [0, 4, 4, 0, 4, 15, 0, 15, 8, 15]],
    [[0, 3, 3, 0, 7, 0, 10, 3, 9, 6, 0, 15, 11, 15]],
    [[0, 1, 7, 0, 10, 2, 9, 5, 4, 7, 9, 9, 10, 12, 7, 15, 2, 15, 0, 14]],
    [[7, 0, 0, 10, 11, 10, 8, 10, 8, 0, 8, 15], [1, 0, 0, 9, 10, 9, 8, 9, 8, 0, 8, 15]],
    [[10, 0, 1, 0, 0, 7, 6, 6, 10, 8, 10, 12, 7, 15, 2, 15, 0, 14]],
    [[9, 0, 4, 1, 0, 7, 0, 12, 3, 15, 8, 15, 10, 12, 9, 8, 5, 7, 0, 9]],
    [[0, 0, 11, 0, 3, 15]],
    [[5, 7, 1, 5, 1, 2, 4, 0, 7, 0, 10, 3, 9, 5, 1, 10, 0, 13, 3, 15, 8, 15, 10, 12, 9, 10, 5, 7]],
    [[10, 4, 8, 1, 4, 0, 0, 3, 0, 6, 3, 8, 7, 8, 10, 5, 10, 2, 9, 10, 6, 15]],
]
rng = np.random.default_rng(12)


def render(path, vary):
    xy = np.array(path, dtype=float).reshape(-1, 2)
    if vary:
        xy += rng.normal(0, 0.55, xy.shape)
        xy[:, 0] *= rng.uniform(0.65, 1.2)
        xy[:, 0] += xy[:, 1] * rng.uniform(-0.23, 0.23)
    xy -= (xy.max(0) + xy.min(0)) / 2
    xy *= 54 / np.ptp(xy, axis=0).max()
    xy += 32
    image = Image.new("L", (64, 64))
    draw = ImageDraw.Draw(image)
    width = int(rng.integers(6, 12)) if vary else 9
    draw.line(xy.flatten().tolist(), fill=255, width=width, joint="curve")
    for x, y in xy:
        draw.ellipse((x-width/2,y-width/2,x+width/2,y+width/2), fill=255)
    return np.asarray(image.resize((8, 8), Image.Resampling.BOX)).flatten() / 255


x, y = load_digits(return_X_y=True)
samples = [render(group[0], False) for group in paths]
extra = [render(group[i % len(group)], True) for group in paths for i in range(180)]
x = np.vstack([x/16, extra])
y = np.r_[y, np.repeat(np.arange(10), 180)]
model = MLPClassifier((16,), random_state=17, max_iter=350, learning_rate_init=0.006).fit(x, y)
assert list(model.predict(samples)) == list(range(10))
payload = dict(weights=[w.T.round(5).tolist() for w in model.coefs_],
               bias=[b.round(5).tolist() for b in model.intercepts_],
               samples=np.round(samples, 3).tolist())
(Path(__file__).resolve().parents[1] / "components/digits.json").write_text(json.dumps(payload, separators=(",", ":"))+"\n")
