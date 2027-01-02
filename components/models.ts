import {
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  CanvasTexture,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  Quaternion,
} from "three";

export type Interest =
  "AI & Machine Learning" | "Network" | "Languages" | "Database" | "DDIA" | "Basketball" | "Badminton";
export type ModelName =
  | Interest
  | "laptop"
  | "Frameworks"
  | "Infrastructure"
  | "AI & Machine Learning"
  | "Engineering"
  | "Programs"
  | "Teaching"
  | "lantern";

const ink = 0x192e4a,
  blue = 0x446789,
  teal = 0x53c8ca,
  ice = 0xa6dbef;
const gold = 0xffb252,
  light = 0xffedbb,
  coral = 0xec7863,
  white = 0xdfe9ea;

// All the cuboids on a rigid part share one draw call.
export class Blocks {
  private parts: { matrix: Matrix4; color: Color }[] = [];
  add(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rotation = new Quaternion(),
  ) {
    this.parts.push({
      matrix: new Matrix4().compose(new Vector3(x, y, z), rotation, new Vector3(w, h, d)),
      color: new Color(color),
    });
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
    case "Network": {
      const columns = [
        [-4, 0, 4],
        [-6, -2, 2, 6],
        [-3, 3],
      ].map((ys, i) => ys.map((y) => new Vector3(i * 6 - 6, y, i === 1 ? 2 : -1)));
      columns.forEach((layer, i) =>
        layer.forEach((point) => {
          box([ice, teal, gold][i], point.x, point.y, point.z, 2.3, 2.3, 2.3);
          columns[i + 1]?.forEach((next) => {
            const delta = next.clone().sub(point);
            const mid = next.clone().lerp(point, 0.5);
            const length = delta.length();
            box(
              0x8ebce6,
              mid.x,
              mid.y,
              mid.z,
              0.22,
              length,
              0.22,
              new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), delta.normalize()),
            );
          });
        }),
      );
      break;
    }
    case "Database":
      for (const y of [-4, 0, 4]) {
        const layer = new Mesh(
          new CylinderGeometry(6, 6, 3.25, 24),
          new MeshLambertMaterial({ color: y ? 0x508fd2 : 0x53b8bd, flatShading: true }),
        );
        layer.position.y = y;
        model.add(layer);
        box(light, 0, y, 6, 1.3, 0.9, 0.3);
        box(ink, 2, y, 5.7, 1, 0.9, 0.5);
      }
      break;
    case "DDIA": {
      box(light, 0, 0, 0, 10, 14, 2.5);
      for (const z of [-1.5, 1.5]) box(0xc14549, 0, 0, z, 10.6, 14.6, 0.55);
      box(0x932834, -5, 0, 0, 1, 14.6, 3.5);
      box(gold, 3, -7, 0, 1.1, 2, 0.2);
      const cover = document.createElement("canvas");
      cover.width = 320;
      cover.height = 460;
      const ctx = cover.getContext("2d")!;
      ctx.fillStyle = "#bd454c";
      ctx.fillRect(0, 0, 320, 460);
      ctx.fillStyle = "#fff7df";
      ctx.font = "bold 90px monospace";
      ctx.fillText("DDIA", 32, 106);
      ctx.font = "bold 26px monospace";
      ctx.fillText("PART II", 36, 149);
      ctx.font = "19px monospace";
      ctx.fillText("DISTRIBUTED DATA", 36, 419);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = (i + j) % 3 === 0 ? "#ffc786" : "#fff0d1";
          ctx.fillRect(35 + i * 50, 190 + j * 46, 12 + 4 * j, 12 + 4 * j);
        }
      const map = new CanvasTexture(cover);
      map.colorSpace = SRGBColorSpace;
      const title = new Mesh(new PlaneGeometry(9.6, 14.5), new MeshBasicMaterial({ map }));
      title.position.set(0.5, 0, 1.8);
      model.add(title);
      break;
    }
    case "Basketball": {
      const ball = new Mesh(
        new SphereGeometry(7, 28, 18),
        new MeshLambertMaterial({ color: 0xf48338, flatShading: true }),
      );
      model.add(ball);
      for (const angle of [0, Math.PI / 2]) {
        const band = new Mesh(new TorusGeometry(7, 0.16, 5, 48), new MeshBasicMaterial({ color: 0x422239 }));
        band.rotation.set(angle, Math.PI / 2 - angle, 0);
        model.add(band);
      }
      for (const side of [-1, 1]) {
        const seam = new Mesh(
          new TorusGeometry(5.5, 0.16, 5, 40),
          new MeshBasicMaterial({ color: 0x422239 }),
        );
        seam.rotation.y = Math.PI / 2;
        seam.position.x = side * 4.32;
        model.add(seam);
      }
      break;
    }
    case "Badminton": {
      for (let i = 0; i < 14; i++) {
        const angle = (i * Math.PI) / 7,
          x = Math.cos(angle),
          z = Math.sin(angle);
        const rotation = new Quaternion().setFromUnitVectors(
          new Vector3(0, 1, 0),
          new Vector3(3 * x, 11, 3 * z).normalize(),
        );
        box(white, x * 3.45, 1, z * 3.45, 0.48, 11, 0.48, rotation);
        const feather = new Mesh(
          new CylinderGeometry(1.1, 0.42, 7.5, 5),
          new MeshLambertMaterial({ color: 0xfff8e3 }),
        );
        feather.quaternion.copy(rotation);
        feather.position.set(x * 4, 3.2, z * 4);
        model.add(feather);
      }
      const cap = new Mesh(new SphereGeometry(2.55, 14, 12), new MeshLambertMaterial({ color: 0xf6e4c7 }));
      cap.position.y = -5;
      model.add(cap);
      const collar = new Mesh(
        new CylinderGeometry(2.7, 2.6, 1.8, 16),
        new MeshLambertMaterial({ color: 0x279983 }),
      );
      collar.position.y = -4;
      model.add(collar);
      break;
    }
    case "laptop": {
      if (!image) throw new Error("Missing project cover");
      // Snapshot decoded pixels before a lazy-loaded image leaves the viewport.
      const cover = document.createElement("canvas");
      cover.width = image.naturalWidth;
      cover.height = image.naturalHeight;
      cover.getContext("2d")!.drawImage(image, 0, 0);
      const screen = new CanvasTexture(cover);
      screen.colorSpace = SRGBColorSpace;
      screen.needsUpdate = true;
      // Map just the product screenshot inside each illustrated cover.
      const margin = image.src.includes("hireloop")
        ? [28, 65]
        : image.src.includes("hirecode")
          ? [40, 25]
          : image.src.includes("plutus")
            ? [28, 93]
            : [0, 0];
      screen.offset.set(margin[0] / image.naturalWidth, margin[1] / image.naturalHeight);
      screen.repeat.set(1 - 2 * screen.offset.x, 1 - 2 * screen.offset.y);
      const ratio = (image.naturalWidth - 2 * margin[0]) / (image.naturalHeight - 2 * margin[1]);
      const height = Math.min(9.2, 15.5 / ratio);
      const display = new Mesh(
        new PlaneGeometry(height * ratio, height),
        new MeshBasicMaterial({ map: screen }),
      );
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
          box(
            row === 0 && key === 0 ? coral : 0x38516e,
            space ? -0.5 : key - 7,
            -3.13,
            row - 3.1,
            space ? 5.85 : 0.84,
            0.14,
            0.79,
          );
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
        const y = index * 3.6 - 3.6,
          x = index === 1 ? 1 : -0.5;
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
  if (name !== "Basketball") model.add(parts.mesh());
  return { model, hinge };
}
