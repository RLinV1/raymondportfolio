import {
  AmbientLight, DirectionalLight, InstancedMesh, Mesh, OrthographicCamera, Scene, WebGLRenderer,
} from "three";
import { makeModel, type ModelName } from "./models";

// Share a single small drawing buffer across the entire gallery. Each visible
// model keeps its last frame in a local canvas while the renderer sleeps.
let shared: WebGLRenderer | undefined;
let users = 0;
function getRenderer() {
  if (shared) return shared;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return;
  shared = new WebGLRenderer({ canvas, context, alpha: true });
  shared.setSize(864, 540, false);
  shared.setScissorTest(true);
  return shared;
}

export function mountModel(host: HTMLElement, name: ModelName, image?: HTMLImageElement) {
  const renderer = getRenderer();
  if (!renderer) return;
  const laptop = name === "laptop";
  const { model, hinge } = makeModel(name, image);
  const scene = new Scene();
  const light = new DirectionalLight(0xfff6e6, 1.85);
  light.position.set(-4, 7, 5);
  const fill = new DirectionalLight(0xb4eaff, 0.8);
  fill.position.set(5, 3, -4);
  scene.add(model, new AmbientLight(0xe2edff, 1.65), light, fill);
  const canvas = document.createElement("canvas");
  const width = canvas.width = laptop ? (host.clientWidth > 440 ? 864 : 640) : 192;
  const height = canvas.height = laptop ? width * 5 / 8 : width;
  const ctx = canvas.getContext("2d")!;
  const half = laptop ? 12.4 : 10.8;
  const angle = image?.src.includes("hireloop") ? 0.15 : image?.src.includes("hirecode") ? 0 : -0.15;
  const h = half * height / width;
  const camera = new OrthographicCamera(-half, half, h, -h, 0.1, 100);
  camera.position.z = 40;
  const target = host.closest<HTMLElement>(".stack-card, .experience-group, .back-top") ?? host;
  let visible = false, frame = 0, previous = 0, progress = 0;
  let x = 0, y = 0, aimX = 0, aimY = 0;
  users++;

  function schedule() {
    if (!visible || document.hidden || frame) return;
    frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const elapsed = now - previous;
    if (elapsed < 32) return schedule();
    previous = now;
    const dt = Math.min(elapsed, 50) / 1000;
    progress = Math.min(1, progress + dt / 0.85);
    const enter = (1 - progress) ** 3;
    const ease = 1 - Math.exp(-dt * 10);
    x += (aimX - x) * ease;
    y += (aimY - y) * ease;
    if (laptop) {
      hinge.rotation.x = -0.09 + enter * 1.27;
      // Leave room above the lid and below the keyboard at full tilt.
      model.rotation.set(0.25 + y * 0.07, angle + x * 0.19, 0);
      model.position.y = -1.42;
    } else {
      const rest = name === "Programs" ? -0.18 : -0.46;
      model.rotation.set(0.32 + y * 0.22, rest + x * 0.7 + enter * 0.8, 0);
      model.position.y = -2 * enter;
    }
    renderer!.setViewport(0, 0, width, height);
    renderer!.setScissor(0, 0, width, height);
    renderer!.render(scene, camera);
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(renderer!.domElement, 0, 540 - height, width, height, 0, 0, width, height);
    if (progress < 1 || Math.abs(aimX - x) + Math.abs(aimY - y) > 0.003) schedule();
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const rect = target.getBoundingClientRect();
    aimX = 2 * (event.clientX - rect.left) / rect.width - 1;
    aimY = 2 * (event.clientY - rect.top) / rect.height - 1;
    schedule();
  }
  function reset() { aimX = aimY = 0; schedule(); }
  function lost() { canvas.remove(); }
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerleave", reset);
  document.addEventListener("visibilitychange", schedule);
  renderer.domElement.addEventListener("webglcontextlost", lost);
  host.append(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else aimX = aimY = 0;
  });
  observer.observe(host);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerleave", reset);
    document.removeEventListener("visibilitychange", schedule);
    renderer.domElement.removeEventListener("webglcontextlost", lost);
    canvas.remove();
    model.traverse(mesh => {
      if (mesh instanceof InstancedMesh) mesh.dispose();
      if (mesh instanceof Mesh) {
        mesh.geometry.dispose();
        mesh.material.map?.dispose();
        mesh.material.dispose();
      }
    });
    if (--users === 0) {
      renderer.dispose();
      shared = undefined;
    }
  };
}
