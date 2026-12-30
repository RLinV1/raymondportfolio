"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function LakeBackdrop() {
  const { resolvedTheme } = useTheme();
  const home = usePathname() === "/";
  const world = useRef<HTMLDivElement>(null);
  const [pets, setPets] = useState(0);

  useEffect(() => {
    if (!world.current || !resolvedTheme) return;
    const host = world.current;
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (network?.saveData) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)");
    let visible = false;
    let controller: AbortController | undefined;
    let frame = 0;
    let previous = 0;
    let x = 0, y = 0;
    let render: Awaited<ReturnType<typeof import("./lakeScene").createLake>>;
    const canvas = document.createElement("canvas");
    canvas.className = "lake-scene";

    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      const elapsed = now - previous;
      if (!render || elapsed < (coarse.matches ? 1000 / 24 : 1000 / 30) - 1) return;
      previous = now;
      render(Math.min(0.08, elapsed / 1000), x, y, Math.min(1, window.scrollY / 700));
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      controller?.abort();
      controller = undefined;
      render = undefined;
      canvas.remove();
    }

    async function sync() {
      const paused = !visible || document.hidden || !!document.querySelector(".project-desktop[open]");
      host.classList.toggle("lake-paused", paused);
      if (reduced.matches) return stop();
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      if (!controller) {
        controller = new AbortController();
        const { signal } = controller;
        try {
          const { createLake } = await import("./lakeScene");
          const scene = await createLake(canvas, resolvedTheme === "dark", signal);
          if (!scene || signal.aborted) return;
          render = scene;
          render(0, 0, 0, 0);
          host.prepend(canvas);
        } catch {
          // The original scene and sprite animations also work without WebGL.
          if (!signal.aborted) stop();
          return;
        }
      }
      if (!host.classList.contains("lake-paused") && render && !frame) frame = requestAnimationFrame(animate);
    }

    function move(event: PointerEvent) {
      if (!visible || event.pointerType !== "mouse") return;
      x = event.clientX / window.innerWidth * 2 - 1;
      y = 1 - event.clientY / window.innerHeight * 2;
    }
    function reset() { x = y = 0; }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(host.parentElement!);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("projectpreview", sync);
    reduced.addEventListener("change", sync);
    canvas.addEventListener("webglcontextlost", stop);
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("projectpreview", sync);
      reduced.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, [resolvedTheme]);

  return (
    <div className="lake-backdrop" aria-hidden={!home}>
      <div className="lake-world" ref={world}>
        <div className="lake-cat">
          {home && (
            <button type="button" aria-label="Pet the cat" onClick={() => setPets(n => n + 1)}>
              {pets > 0 && (
                <svg key={pets} onAnimationEnd={() => setPets(0)} className="cat-heart" viewBox="0 0 9 8" aria-hidden="true">
                  <path fill="#ff96ab" d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
                  <path fill="#ffedf2" d="M1 1h2v1H2v1H1z" />
                </svg>
              )}
            </button>
          )}
        </div>
        <span className="lake-ripple lake-ripple-near" />
        <span className="lake-ripple lake-ripple-middle" />
        <span className="lake-ripple lake-ripple-far" />
      </div>
    </div>
  );
}
