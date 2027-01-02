"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ModelName } from "./models";

export function Model({ name, children }: { name: ModelName; children?: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let pending = false;
    let disposed = false;
    let release: (() => void) | undefined;
    async function sync() {
      if (reduced.matches) {
        release?.();
        release = undefined;
        return;
      }
      if (!host || !visible || pending || release) return;
      pending = true;
      try {
        const img = host.querySelector("img");
        // The carousel can bring a lazy image into view before its request starts.
        if (img && !img.complete) img.loading = "eager";
        const [{ mountModel }] = await Promise.all([import("./modelRenderer"), img?.decode()]);
        if (!disposed && !reduced.matches && visible) release = mountModel(host, name, img ?? undefined);
      } catch {
        // Keep the original project cover or diamond if the device cannot draw the model.
      } finally {
        pending = false;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(host);
    reduced.addEventListener("change", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      release?.();
    };
  }, [name]);

  return (
    <span ref={ref} aria-hidden="true" className={name === "laptop" ? "project-artwork" : "pixel-model"}>
      {children ?? <span className="sigil" />}
    </span>
  );
}
