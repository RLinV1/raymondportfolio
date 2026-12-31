import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Orthographic coordinates match the 1200 x 930 hardware wrapper. Only the
// chassis is rasterized. The running app remains accessible HTML over the glass.
export function drawMonitor(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return;
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true });
  renderer.setSize(1440, 1116, false);
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1200, 0, -930, 1, 2000);
  camera.position.z = 900;
  const key = new DirectionalLight(0xfff8ed, 2.05);
  key.position.set(-4, 8, 7);
  const bounce = new DirectionalLight(0xb9d5ff, 0.95);
  bounce.position.set(6, 2, 4);
  scene.add(key, bounce, new AmbientLight(0xd0def9, 1.18));
  const metal = new MeshPhongMaterial({ color: 0xc5cbd3, specular: 0x777b80, shininess: 20 });
  const charcoal = new MeshPhongMaterial({ color: 0x101115, specular: 0x292b34, shininess: 55 });
  const silver = new MeshPhongMaterial({ color: 0xeeeff2, specular: 0x777b80, shininess: 14 });
  function box(
    parent: Group | Scene,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
    mat = metal,
  ) {
    const item = new Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
    item.position.set(x, -y, z);
    parent.add(item);
    return item;
  }
  // Pedestal, curved foot, and machined screen edge.
  box(scene, 600, 717, -40, 205, 161, 28, 6).rotation.x = -0.13;
  box(scene, 600, 785, -16, 333, 122, 10, 5).rotation.x = -1.32;
  box(scene, 600, 344, 0, 1164, 674, 34, 15);
  box(scene, 600, 344, 14, 1159, 669, 12, 6, charcoal);
  const keyboard = new Group();
  keyboard.position.set(543, -868, 0);
  keyboard.rotation.x = -1.09;
  scene.add(keyboard);
  box(keyboard, 0, 0, 0, 642, 170, 11, 5);
  box(keyboard, 0, 0, 6, 629, 159, 3, 1, charcoal);
  const rows = [
    "esc 1 2 3 4 5 6 7 8 9 0 - = del",
    "tab Q W E R T Y U I O P [ ] /",
    "caps A S D F G H J K L ; ' return",
    "shift Z X C V B N M , . ? shift",
    "fn ctrl opt cmd _ cmd opt ◀ ▲ ▼ ▶",
  ];
  const labels = document.createElement("canvas");
  labels.width = 1258;
  labels.height = 318;
  const ctx = labels.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.fillStyle = "#edf2fa";
  ctx.font = "500 20px Arial";
  rows.forEach((line, row) => {
    const keys = line.split(" ");
    const units = keys.map((k) => (k === "_" ? 5.4 : k === "shift" ? 2 : k.length > 1 ? 1.48 : 1));
    const unit = 629 / units.reduce((a, b) => a + b, 0);
    let left = 0;
    keys.forEach((key, i) => {
      const w = unit * units[i];
      const x = left + w / 2,
        y = 15.9 + row * 31.8;
      box(keyboard, x - 314.5, y - 79.5, 10, w - 3.3, 28.5, 8, 3.8, charcoal);
      if (key !== "_") ctx.fillText(key, x * 2, y * 2 + 6);
      left += w;
    });
  });
  const map = new CanvasTexture(labels);
  map.colorSpace = SRGBColorSpace;
  const letters = new Mesh(new PlaneGeometry(629, 159), new MeshBasicMaterial({ map, transparent: true }));
  letters.position.z = 14.2;
  keyboard.add(letters);
  const mouse = new Group();
  mouse.position.set(990, -873, 0);
  mouse.rotation.set(-1.03, 0, -0.12);
  scene.add(mouse);
  const shell = new Mesh(new SphereGeometry(1, 36, 26), silver);
  shell.scale.set(52, 87, 27);
  mouse.add(shell);
  const seam = new Mesh(new BoxGeometry(1.5, 56, 1), charcoal);
  seam.position.set(0, 22, 26.7);
  seam.rotation.x = -0.09;
  mouse.add(seam);
  box(mouse, 0, -29, 27, 7, 21, 4, 2, charcoal);
  renderer.render(scene, camera);
  canvas.dataset.ready = "true";
  return () => {
    scene.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    map.dispose();
    letters.material.dispose();
    metal.dispose();
    silver.dispose();
    charcoal.dispose();
    renderer.dispose();
  };
}
