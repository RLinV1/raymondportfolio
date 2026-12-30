import {
  AmbientLight, BoxGeometry, BufferGeometry, CanvasTexture, Color, DirectionalLight,
  Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, NearestFilter, PerspectiveCamera, PlaneGeometry, Points,
  PointsMaterial, Scene, SRGBColorSpace, WebGLRenderer,
} from "three";
import { height, daytimeSky, surface, width } from "./lakeLayers";

function pixelMap(canvas: HTMLCanvasElement) {
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.minFilter = map.magFilter = NearestFilter;
  map.generateMipmaps = false;
  return map;
}

// A pair of hinged voxel wings. Each wing takes one draw call.
function butterfly(night: boolean) {
  const insect = new Group();
  const pattern = ["   11", "  121", " 1221", "1231 ", "131  ", "1221 ", " 11  "];
  const colors = night ? [0x59cafa, 0xe3ffff, 0x92edff] : [0x533448, 0xffa039, 0xffdd78];
  const geometry = new BoxGeometry(1, 1, 0.45);
  const material = new MeshLambertMaterial();
  const wings = [-1, 1].map(side => {
    const wing = new InstancedMesh(geometry, material, 35);
    let count = 0;
    pattern.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const index = Number(row[x]);
        if (!index) continue;
        wing.setMatrixAt(count, new Matrix4().makeTranslation(side * (x + 0.5), 3 - y, 0));
        wing.setColorAt(count++, new Color(colors[index - 1]));
      }
    });
    wing.count = count;
    insect.add(wing);
    return wing;
  });
  const body = new Mesh(geometry, new MeshBasicMaterial({ color: night ? 0xeaffff : 0x322543 }));
  body.scale.set(0.8, 4.5, 1.5);
  insect.add(body);
  return { insect, wings };
}

function halo() {
  const ctx = surface(64, 64);
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(0.3, "#ffffff61");
  glow.addColorStop(1, "#ffffff00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(ctx.canvas);
}

export async function createLake(canvas: HTMLCanvasElement, night: boolean, signal: AbortSignal) {
  const art = night ? null : await daytimeSky();
  if (signal.aborted) return;
  const gl = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power", antialias: false });
  if (!gl) return;
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true });
  // Render at twice the pixel-art grid, independent of screen size or device DPR.
  renderer.setSize(width * 2, height * 2, false);
  const scene = new Scene();
  const distance = 400;
  const camera = new PerspectiveCamera(360 / Math.PI * Math.atan(height / (2 * distance)), width / height, 1, 800);
  camera.position.z = distance;
  const landscape = art && new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ map: pixelMap(art.far) }));
  if (landscape) scene.add(landscape);
  const clouds = art && landscape && new Mesh(landscape.geometry,
    new MeshBasicMaterial({ map: pixelMap(art.sky), alphaTest: 0.5 }));
  if (clouds) {
    clouds.scale.setScalar(0.94);
    clouds.position.z = distance * 0.06;
    scene.add(clouds);
  }

  const stage = new Group();
  stage.position.z = 112;
  const scale = 1 - stage.position.z / distance;
  stage.scale.setScalar(scale);
  scene.add(stage);
  const light = new DirectionalLight(0xffffff, 1.55);
  light.position.set(-3, 5, 5);
  scene.add(light, new AmbientLight(0xffffff, 2.35));
  const { insect, wings } = butterfly(night);
  stage.add(insect);

  const glowMap = halo();
  const lamp = new Mesh(new PlaneGeometry(54, 54), new MeshBasicMaterial({
    map: glowMap, transparent: true, color: 0xffbd60, depthWrite: false,
  }));
  lamp.position.set(119.5, -12, 1);
  lamp.visible = night;
  stage.add(lamp);
  const aura = new Mesh(new PlaneGeometry(30, 30), new MeshBasicMaterial({
    map: glowMap, transparent: true, opacity: 0.34, color: 0x73efff, depthWrite: false,
  }));
  aura.visible = night;
  stage.add(aura);

  const count = night ? 50 : 32;
  const motes = Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * width, y: Math.random() * 192, z: Math.random() * 240 - 46,
  }));
  const dust = new BufferGeometry();
  const positions = new Float32BufferAttribute(new Float32Array(count * 3), 3);
  const colors = new Float32BufferAttribute(new Float32Array(count * 4), 4);
  dust.setAttribute("position", positions);
  dust.setAttribute("color", colors);
  const points = new Points(dust, new PointsMaterial({
    size: 3.5, vertexColors: true, transparent: true, opacity: 0.87, depthWrite: false,
  }));
  points.frustumCulled = false;
  scene.add(points);

  let panX = 0, panY = 0, time = 0, slowFrames = 0;
  function render(dt: number, x: number, y: number, scroll: number) {
    // Fall back to the artwork's native resolution after sustained slow
    // frames, ignoring isolated pauses during a route or theme change.
    if (canvas.width > width) {
      slowFrames = dt > 0.06 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 15) renderer.setSize(width, height, false);
    }
    time += dt;
    const ease = 1 - Math.exp(-dt * 4);
    panX += (x * 14 - panX) * ease;
    panY += (y * 7 + scroll * 15 - panY) * ease;
    camera.position.set(panX, panY, distance);
    // Keep all terrain and the lantern aligned with the CSS cat sprite.
    landscape?.position.set(panX, panY, 0);
    if (clouds) {
      clouds.position.x = panX * 0.8 + Math.sin(time * 0.085) * 18;
      clouds.position.y = panY * 0.8;
    }
    stage.position.x = panX;
    stage.position.y = panY;

    const flap = 0.74 + Math.sin(time * 13) * 0.65;
    wings[0].rotation.y = flap;
    wings[1].rotation.y = -flap;
    insect.position.set(
      39 + 15 * Math.sin(time * 0.65) + 4 * Math.cos(time * 1.55) + panX * 0.32,
      2 + 10 * Math.sin(time * 1.3) + 2 * Math.sin(time * 3.6),
      8 + 9 * Math.cos(time * 0.65),
    );
    insect.rotation.set(0.4, Math.sin(time * 0.65) * 0.6, -0.5 * Math.cos(time * 0.65));
    aura.position.copy(insect.position);
    aura.position.z -= 3;
    lamp.material.opacity = 0.49 + 0.09 * Math.sin(time * 3) + 0.05 * Math.sin(time * 7.7);

    for (let i = 0; i < count; i++) {
      const phase = i * 7.7 + time * (0.45 + i % 5 * 0.11);
      const { x, y, z } = motes[i];
      const depth = 1 - z / distance;
      const px = x + Math.sin(phase) * 4;
      const py = ((y + time * (1 + i % 4)) % 192) - 96;
      positions.setXYZ(i, px * depth + panX * 0.8, py * depth + panY * 0.8, z);
      const blink = 0.5 + 0.48 * Math.sin(phase * 2);
      const brightness = blink * Math.min(1, (96 - Math.abs(py)) / 16);
      colors.setXYZW(i, night ? 0.64 : 1, 1, night ? 1 : 0.55, brightness);
    }
    positions.needsUpdate = colors.needsUpdate = true;
    renderer.render(scene, camera);
  }

  signal.addEventListener("abort", () => {
    scene.traverse(object => {
      if (object instanceof InstancedMesh) object.dispose();
      if (object instanceof Mesh || object instanceof Points) {
        object.geometry.dispose();
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
    renderer.dispose();
  }, { once: true });
  return render;
}
