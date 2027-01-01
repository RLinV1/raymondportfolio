"""Rebuild the About classifier with numpy, Pillow and scikit-learn.

Pass the local path to https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz.
Only the learned weights, biases and ten synthetic samples ship with the site.
"""
import hashlib
import json
import sys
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

# Alternate writing styles. Each tuple contains separate pen strokes.
paths[2].append([0, 4, 2, 1, 6, 0, 9, 2, 8, 6, 0, 14, 3, 12, 9, 15, 12, 14])
paths[4].append(([3, 0, 0, 9, 11, 9], [8, 1, 8, 15]))
paths[7].append(([0, 0, 11, 0, 4, 15], [3, 8, 10, 8]))
paths[8].append(([5, 7, 1, 6, 0, 3, 2, 0, 7, 0, 9, 3, 8, 6, 5, 7],
                 [5, 7, 1, 9, 0, 12, 2, 15, 8, 15, 10, 12, 9, 9, 5, 7]))
paths[9].append(([9, 4, 7, 1, 3, 0, 0, 3, 1, 7, 5, 8, 9, 5], [9, 2, 9, 15]))


def render(path, vary):
    lines = path if isinstance(path, tuple) else (path,)
    xy = np.concatenate([np.array(line, dtype=float).reshape(-1, 2) for line in lines])
    if vary:
        xy += rng.normal(0, 0.55, xy.shape)
        xy[:, 0] *= rng.uniform(0.65, 1.6)
        xy[:, 0] += xy[:, 1] * rng.uniform(-0.23, 0.23)
    xy -= (xy.max(0) + xy.min(0)) / 2
    w, h = np.ptp(xy, axis=0)
    scale = 54 / max(h, w * 0.6)
    xy *= [min(scale, 40 / max(w, 1)), scale]
    xy += 32
    image = Image.new("L", (64, 64))
    draw = ImageDraw.Draw(image)
    width = int(rng.integers(6, 12)) if vary else 9
    offset = 0
    for line in lines:
        end = offset + len(line) // 2
        draw.line(xy[offset:end].flatten().tolist(), fill=255, width=width, joint="curve")
        offset = end
    for x, y in xy:
        draw.ellipse((x-width/2,y-width/2,x+width/2,y+width/2), fill=255)
    return np.asarray(image.resize((8, 8), Image.Resampling.BOX)).flatten() / 255


def normalize(pixels):
    # Match the centered, aspect-limited pen canvas used in DigitLab.
    image = Image.fromarray(pixels)
    image = image.crop(image.getbbox())
    w, h = image.size
    size = (min(49, round(63 * w / h)), 63)
    grid = Image.new("L", (64, 64))
    grid.paste(image.resize(size, Image.Resampling.BILINEAR), ((64 - size[0]) // 2, 0))
    return np.asarray(grid.resize((8, 8), Image.Resampling.BOX)).flatten()


source = Path(sys.argv[1])
if hashlib.sha256(source.read_bytes()).hexdigest() != "731c5ac602752760c8e48fbffcf8c3b850d9dc2a2aedcf2cc48468fc17b673d1":
    raise ValueError("Expected the Keras MNIST archive")
with np.load(source, allow_pickle=False) as data:
    train = np.stack([normalize(p) for p in data["x_train"]]) / 255
    test = np.stack([normalize(p) for p in data["x_test"]]) / 255
    labels, expected = data["y_train"], data["y_test"]

x, y = load_digits(return_X_y=True)
samples = [render(group[0], False) for group in paths]
extra = [render(group[i % len(group)], True) for group in paths for i in range(900)]
x = np.vstack([train, x/16, extra]).astype(np.float32)
y = np.r_[labels, y, np.repeat(np.arange(10), 900)]
model = MLPClassifier((48, 16), random_state=17, max_iter=55, learning_rate_init=0.003,
                      early_stopping=True, n_iter_no_change=8).fit(x, y)
assert list(model.predict(samples)) == list(range(10))
print(f"MNIST test accuracy ({len(test)} examples): {model.score(test, expected):.2%}")
payload = dict(weights=[w.astype(float).T.round(5).tolist() for w in model.coefs_],
               bias=[b.astype(float).round(5).tolist() for b in model.intercepts_],
               samples=np.round(samples, 3).tolist())
(Path(__file__).resolve().parents[1] / "components/digits.json").write_text(json.dumps(payload, separators=(",", ":"))+"\n")
