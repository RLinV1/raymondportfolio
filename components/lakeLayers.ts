export const width = 448;
export const height = 224;

export function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

// Only clouds and birds move. The original artwork anchors the ground.
export async function daytimeSky() {
  const image = new Image();
  image.src = "/art/open-plains.webp";
  await image.decode();
  const far = surface(width, height);
  const sky = surface(width, height);
  far.drawImage(image, 0, 0, width, height);
  const painting = far.getImageData(0, 0, width, height);
  const clouds = sky.createImageData(width, height);
  const pixels = painting.data;
  for (let y = 0; y < 101; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const color = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
      if (color === 0xe8ebd7 || color === 0xf2edd7 || color === 0x73938f) {
        // Match the sky's repeating dither on this row.
        const source = (y * width + x % 8) * 4;
        clouds.data.set(pixels.subarray(i, i + 4), i);
        pixels.copyWithin(i, source, source + 4);
      }
    }
  }
  far.putImageData(painting, 0, 0);
  sky.putImageData(clouds, 0, 0);
  return { far: far.canvas, sky: sky.canvas };
}
