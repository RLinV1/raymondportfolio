import {
  BoxGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, PlaneGeometry, SRGBColorSpace, Texture,
} from "three";

export type ModelName = "laptop" | "Languages" | "Frameworks" | "Infrastructure" |
  "AI & Machine Learning" | "Engineering" | "Programs" | "Teaching" | "lantern";

const ink = 0x192e4a, blue = 0x446789, teal = 0x53c8ca, ice = 0xa6dbef;
const gold = 0xffb252, light = 0xffedbb, coral = 0xec7863, white = 0xdfe9ea;

// All the cuboids on a rigid part share one draw call.
class Blocks {
  private parts: { matrix: Matrix4; color: Color }[] = [];
  add(color: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    this.parts.push({ matrix: new Matrix4().makeScale(w, h, d).setPosition(x, y, z), color: new Color(color) });
  }
  mesh() {
    const mesh = new InstancedMesh(new BoxGeometry(), new MeshLambertMaterial(), this.parts.length);
    this.parts.forEach(({ matrix, color }, index) => {
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, color);
    });
    return mesh;
  }
}

export function makeModel(name: ModelName, image?: HTMLImageElement) {
  const model = new Group();
  const hinge = new Group();
  const parts = new Blocks();
  const box = parts.add.bind(parts);

  switch (name) {
    case "laptop": {
      if (!image) throw new Error("Missing project cover");
      const screen = new Texture(image);
      screen.colorSpace = SRGBColorSpace;
      screen.needsUpdate = true;
      // Map just the product screenshot inside each illustrated cover.
      const margin = image.src.includes("hireloop") ? [28, 65] :
        image.src.includes("hirecode") ? [40, 25] : image.src.includes("plutus") ? [28, 93] : [0, 0];
      screen.offset.set(margin[0] / image.naturalWidth, margin[1] / image.naturalHeight);
      screen.repeat.set(1 - 2 * screen.offset.x, 1 - 2 * screen.offset.y);
      const ratio = (image.naturalWidth - 2 * margin[0]) / (image.naturalHeight - 2 * margin[1]);
      const height = Math.min(9.2, 15.5 / ratio);
      const display = new Mesh(new PlaneGeometry(height * ratio, height), new MeshBasicMaterial({ map: screen }));
      display.position.set(0, 5.05, 0.29);

      const lid = new Blocks();
      lid.add(0x7695b6, 0, 5, 0, 16.6, 10, 0.42);
      lid.add(0x101e32, 0, 5, 0.2, 16.35, 9.8, 0.15);
      lid.add(ice, 0, 9.78, 0.29, 0.14, 0.12, 0.04);
      hinge.position.set(0, -3.25, -4.3);
      hinge.add(lid.mesh(), display);
      model.add(hinge);
      box(blue, 0, -3.68, 0, 16.6, 0.55, 9.4);
      box(0x8ba8c2, 0, -3.4, 0, 16.6, 0.18, 9.4);
      box(ink, 0, -3.26, -1.1, 15.3, 0.15, 5.25);
      for (let row = 0; row < 5; row++) {
        for (let key = 0; key < 15; key++) {
          if (row === 4 && key > 4 && key < 10) continue;
          const space = row === 4 && key === 4;
          box(row === 0 && key === 0 ? coral : 0x38516e, space ? -0.5 : key - 7,
            -3.13, row - 3.1, space ? 5.85 : 0.84, 0.14, 0.79);
        }
      }
      box(0x6887a9, 0, -3.28, 3.08, 5, 0.08, 2.25);
      box(ice, -6.9, -3.65, 4.71, 0.65, 0.12, 0.04);
      break;
    }
    case "Languages":
      box(white, 0, 1, -0.6, 12, 10, 8);
      box(blue, 0, 1.5, 3.4, 10.5, 7.4, 0.7);
      box(ink, 0, 1.5, 3.8, 9.6, 6.4, 0.3);
      for (let i = -1; i <= 1; i++) box(teal, -1.6 - Math.abs(i), 1.6 + i, 4, 1.1, 1.1, 0.3);
      box(ice, 1.4, 0.6, 4, 3, 0.8, 0.3);
      box(coral, 4, -3, 3.5, 1.2, 0.6, 0.4);
      box(blue, 0, -4.6, 0, 9, 1.2, 6);
      box(white, 0, -5, 5, 12, 0.9, 4);
      for (let i = 0; i < 3; i++) box(blue, 0, -4.4, 4 + i, i === 2 ? 6 : 10, 0.4, 0.7);
      break;
    case "Frameworks":
      [0x557cd4, teal, gold].forEach((color, index) => {
        const y = index * 3.6 - 3.6;
        box(color, 0, y, 0, 10, 2, 10);
        for (const x of [-3, 3]) for (const z of [-3, 3]) box(color, x, y + 1.4, z, 2, 0.8, 2);
      });
      break;
    case "Infrastructure":
      for (let y = -4; y <= 4; y += 4) {
        box(blue, 0, y, 0, 12, 3.6, 9);
        box(ink, 0, y, 4.5, 11, 2.6, 0.4);
        for (let x = -4; x <= 0; x++) box(ice, x, y, 4.8, 0.5, 1.4, 0.3);
        box(y ? teal : gold, 3.5, y, 4.8, 1.4, 1.3, 0.3);
      }
      break;
    case "AI & Machine Learning":
      box(white, 0, 0, 0, 12, 9, 8);
      box(ink, 0, 0, 4, 10.5, 6, 0.8);
      for (const side of [-1, 1]) {
        box(teal, side * 2.5, 0.6, 4.5, 1.3, 2.4, 0.4);
        box(blue, side * 6.5, 0, 0, 1.5, 4, 4);
      }
      box(ice, 0, -1.5, 4.5, 2.2, 0.65, 0.3);
      box(blue, 0, 5.5, 0, 0.7, 2.2, 0.7);
      box(coral, 0, 7, 0, 2, 2, 2);
      box(blue, 0, -5, 0, 7, 1, 5);
      break;
    case "Engineering":
      box(blue, 0, -1, 0, 14, 9, 6);
      box(ink, 0, 0, 0, 14.2, 0.8, 6.2);
      box(0x638bb1, 0, 2, 0, 14.4, 3.4, 6.4);
      for (const x of [-4, 4]) box(gold, x, 0, 3.4, 1.7, 2.5, 0.7);
      for (const x of [-2.5, 2.5]) box(ink, x, 4.6, 0, 1.3, 2, 1.5);
      box(light, 0, 5.8, 0, 6.3, 1.2, 1.5);
      break;
    case "Programs":
      box(ink, 0, -6, 0, 9, 2.4, 6);
      box(gold, 0, -6, 3, 5, 1.2, 0.4);
      box(gold, 0, -3, 0, 2.4, 4, 2.4);
      box(gold, 0, -0.9, 0, 6, 2, 5);
      box(gold, 0, 2.4, 0, 9, 5, 7);
      box(light, 0, 5.5, 0, 10, 1.4, 8);
      box(0xc68736, 0, 6.21, 0, 8.3, 0.1, 6.2);
      box(light, 0, 2.5, 3.6, 2.5, 0.8, 0.2);
      box(light, 0, 2.5, 3.6, 0.8, 2.5, 0.2);
      for (const side of [-1, 1]) {
        box(gold, 6 * side, 4, 0, 4, 1, 1.5);
        box(gold, 7.5 * side, 2.2, 0, 1, 4.2, 1.5);
        box(gold, 6 * side, 0.5, 0, 4, 1, 1.5);
      }
      break;
    case "Teaching":
      [teal, 0x738ee1, coral].forEach((color, index) => {
        const y = index * 3.6 - 3.6, x = index === 1 ? 1 : -0.5;
        box(light, x, y, 0, 11.7, 2, 8.5);
        box(color, x - 5.6, y, 0, 1.4, 2.6, 9);
        for (const side of [-1, 1]) box(color, x, y + side * 1.3, 0, 12.5, 0.6, 9);
      });
      box(gold, 2, 3.5, 4.7, 1.7, 3.4, 0.6);
      break;
    case "lantern":
      box(gold, 0, -1, 0, 7, 8, 7);
      box(light, 0, -1, 3.6, 3, 7, 0.3);
      for (const x of [-4, 4]) for (const z of [-4, 4]) box(blue, x, -1, z, 1, 8, 1);
      for (const y of [-5.5, 3.5]) box(blue, 0, y, 0, 10, 1.5, 10);
      box(ice, 0, 4.7, 0, 7, 1, 7);
      box(blue, 0, 6, 0, 4, 2, 4);
  }
  model.add(parts.mesh());
  return { model, hinge };
}
