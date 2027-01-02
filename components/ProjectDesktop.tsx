"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import {
  FiArrowUpRight,
  FiChevronLeft,
  FiChevronRight,
  FiFileText,
  FiGithub,
  FiImage,
  FiMaximize2,
  FiWifi,
  FiMinus,
  FiMonitor,
  FiPlay,
  FiPlus,
  FiSmartphone,
  FiX,
} from "react-icons/fi";
import { building, earlierProjects } from "@/data";
import { Demo } from "./ProjectDemo";
import "./desktop.css";

const projects = [...building, ...earlierProjects];
type Panel = "image" | "demo" | "info";

function Monitor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let disposed = false;
    let release: (() => void) | undefined;
    import("./monitor")
      .then(({ drawMonitor }) => {
        if (!disposed && canvas.current) release = drawMonitor(canvas.current);
      })
      .catch(() => {
        /* The CSS chassis is available without WebGL. */
      });
    return () => {
      disposed = true;
      release?.();
    };
  }, []);
  return <canvas ref={canvas} className="device-chassis" aria-hidden />;
}

function Screenshot({ src, title }: { src: string; title: string }) {
  const [zoom, setZoom] = useState(1);
  const view = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number }>();
  function resize(next: number) {
    const el = view.current!;
    const x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    const y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom(next);
    requestAnimationFrame(() =>
      el.scrollTo(el.scrollWidth * x - el.clientWidth / 2, el.scrollHeight * y - el.clientHeight / 2),
    );
  }
  return (
    <div className="shot">
      <div
        ref={view}
        className="shot-scroll"
        data-zoom={zoom > 1}
        onDoubleClick={() => resize(zoom === 1 ? 2 : 1)}
        onPointerDown={(e) => {
          if (zoom === 1 || e.pointerType === "touch") return;
          drag.current = {
            x: e.clientX + e.currentTarget.scrollLeft,
            y: e.clientY + e.currentTarget.scrollTop,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onLostPointerCapture={() => {
          drag.current = undefined;
        }}
        onPointerMove={(e) => {
          if (drag.current) e.currentTarget.scrollTo(drag.current.x - e.clientX, drag.current.y - e.clientY);
        }}
      >
        <div style={{ width: zoom * 100 + "%", height: zoom * 100 + "%", position: "relative" }}>
          <Image
            src={src}
            alt={title + " project artwork"}
            fill
            unoptimized
            draggable={false}
            className="object-contain"
          />
        </div>
      </div>
      <div className="shot-controls">
        <button disabled={zoom <= 1} aria-label="Zoom out" onClick={() => resize(zoom - 0.5)}>
          <FiMinus />
        </button>
        <button title="Reset zoom" onClick={() => resize(1)}>
          {zoom === 1 ? "Fit" : zoom * 100 + "%"}
        </button>
        <button disabled={zoom >= 4} aria-label="Zoom in" onClick={() => resize(zoom + 0.5)}>
          <FiPlus />
        </button>
      </div>
    </div>
  );
}

export default function ProjectDesktop({
  initial,
  covers,
  onClose,
}: {
  initial: string;
  covers: Record<string, string>;
  onClose: () => void;
}) {
  const display = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(() => projects.findIndex((p) => p.title === initial));
  const [phone, setPhone] = useState(() => matchMedia("(max-width: 640px)").matches);
  const [tab, setTab] = useState<Panel>("demo");
  const [max, setMax] = useState(false);
  const [clock, setClock] = useState("");
  const project = projects[index];
  const src = covers[project.title];
  const link = project.links[0];
  const github = link?.href.includes("github.com");

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    document.dispatchEvent(new Event("projectpreview"));
    const tick = () =>
      setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }));
    tick();
    const timer = setInterval(tick, 15000);
    return () => {
      clearInterval(timer);
      document.dispatchEvent(new Event("projectpreview"));
    };
  }, []);

  function show(panel: Panel) {
    display.current?.scrollTo(0, 0);
    setTab(panel);
  }
  function device(mobile: boolean) {
    setMax(false);
    setPhone(mobile);
  }
  function cycle(step: number) {
    const next = (index + step + projects.length) % projects.length;
    setIndex(next);
    show("demo");
  }
  return (
    <dialog className="project-desktop" ref={dialog} onClose={onClose} aria-label="Project desktop">
      <div className="desk-menu">
        <div className="desk-files">
          <button onClick={() => cycle(-1)} aria-label="Previous preview">
            <FiChevronLeft />
          </button>
          <strong>{project.title}</strong>
          <button onClick={() => cycle(1)} aria-label="Next preview">
            <FiChevronRight />
          </button>
        </div>
        <div className="device-switch">
          <button aria-pressed={!phone} onClick={() => device(false)}>
            <FiMonitor />
            Desktop
          </button>
          <button aria-pressed={phone} onClick={() => device(true)}>
            <FiSmartphone />
            Mobile
          </button>
        </div>
        <div className="desk-exit">
          <button
            aria-label={max ? "Show device" : "Expand display"}
            title={max ? "Show device" : "Expand display"}
            onClick={() => setMax((v) => !v)}
          >
            <FiMaximize2 />
          </button>
          <button onClick={() => dialog.current?.close()} aria-label="Close preview">
            <FiX size={20} />
          </button>
        </div>
      </div>
      <div className="desk-space">
        <div
          className="hardware"
          data-phone={phone}
          data-max={max}
          data-dark={resolvedTheme === "dark"}
        >
          {!phone && !max && <Monitor />}
          {phone && !max && (
            <div className="phone-shell" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </div>
          )}
          <div className="monitor-screen">
            {phone && !max && (
              <div className="phone-status">
                <time>{clock}</time>
                <i />
                <span>
                  <svg viewBox="0 0 20 14" width="18" fill="currentColor" aria-hidden>
                    <path d="M1 13V9h3v4zm5 0V6h3v7zm5 0V3h3v10zm5 0V1h3v12z" />
                  </svg>
                  <FiWifi />
                  <b />
                </span>
              </div>
            )}
            <div className="desk-content" key={project.title} ref={display}>
              <div hidden={tab !== "demo"} className="demo-container">
                <Demo title={project.title} />
              </div>
              {tab === "image" && <Screenshot title={project.title} src={src} />}

              {tab === "info" && (
                <article className="desk-info">
                  <button onClick={() => show("image")} aria-label="View original image">
                    <Image src={src} width={1120} height={700} alt="" unoptimized />
                  </button>
                  <h2 className="display">{project.title}</h2>
                  <p>{project.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tech?.map((t) => (
                      <span key={t} className="tech-chip px-3 py-1 font-mono text-xs">
                        {t}
                      </span>
                    ))}
                  </div>
                  {project.links.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 mr-5 inline-flex items-center gap-2 underline"
                    >
                      {item.label} <FiArrowUpRight />
                    </a>
                  ))}
                </article>
              )}
            </div>
          </div>
          {phone && !max && <div className="phone-home" aria-hidden />}
        </div>
      </div>
      <nav aria-label="Project apps" className="desk-dock">
        <button aria-pressed={tab === "image"} onClick={() => show("image")}>
          <FiImage />
          Image
        </button>
        <button aria-pressed={tab === "demo"} onClick={() => show("demo")}>
          <FiPlay />
          Demo
        </button>
        <button aria-pressed={tab === "info"} onClick={() => show("info")}>
          <FiFileText />
          Details
        </button>
        {link && (
          <a href={link.href} target="_blank" rel="noreferrer">
            {github ? <FiGithub /> : <FiArrowUpRight />}
            {github ? "GitHub" : "Live site"}
          </a>
        )}
      </nav>
    </dialog>
  );
}
