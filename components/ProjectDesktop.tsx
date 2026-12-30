"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  FiArrowUpRight, FiChevronLeft, FiChevronRight, FiFileText, FiGithub,
  FiImage, FiMaximize2, FiMinus, FiMonitor, FiPlay, FiPlus, FiSmartphone, FiX,
} from "react-icons/fi";
import { building, earlierProjects } from "@/data";
import { Demo, hasDemo } from "./ProjectDemo";
import "./desktop.css";

const projects = [...building, ...earlierProjects];
type Panel = "image" | "demo" | "info";

function Screenshot({ src, title }: { src: string; title: string }) {
  const [zoom, setZoom] = useState(1);
  const view = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number }>();
  function resize(next: number) {
    const el = view.current!;
    const x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    const y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom(next);
    requestAnimationFrame(() => el.scrollTo(el.scrollWidth * x - el.clientWidth / 2, el.scrollHeight * y - el.clientHeight / 2));
  }
  return (
    <div className="shot">
      <div ref={view} className="shot-scroll" data-zoom={zoom > 1}
        onDoubleClick={() => resize(zoom === 1 ? 2 : 1)}
        onPointerDown={e => {
          if (zoom === 1 || e.pointerType === "touch") return;
          drag.current = { x: e.clientX + e.currentTarget.scrollLeft, y: e.clientY + e.currentTarget.scrollTop };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onLostPointerCapture={() => { drag.current = undefined; }}
        onPointerMove={e => {
          if (drag.current) e.currentTarget.scrollTo(drag.current.x - e.clientX, drag.current.y - e.clientY);
        }}>
        <div style={{ width: zoom * 100 + "%", height: zoom * 100 + "%", position: "relative" }}>
          <Image src={src} alt={title + " project artwork"} fill unoptimized draggable={false} className="object-contain" />
        </div>
      </div>
      <div className="shot-controls">
        <button disabled={zoom <= 1} aria-label="Zoom out" onClick={() => resize(zoom - 0.5)}><FiMinus /></button>
        <button title="Reset zoom" onClick={() => resize(1)}>{zoom === 1 ? "Fit" : zoom * 100 + "%"}</button>
        <button disabled={zoom >= 4} aria-label="Zoom in" onClick={() => resize(zoom + 0.5)}><FiPlus /></button>
      </div>
    </div>
  );
}

export default function ProjectDesktop({ initial, covers, onClose }: {
  initial: string; covers: Record<string, string>; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number }>();
  const [index, setIndex] = useState(() => projects.findIndex(p => p.title === initial));
  const [phone, setPhone] = useState(() => matchMedia("(max-width: 640px)").matches);
  const [tab, setTab] = useState<Panel>(phone ? hasDemo(initial) ? "demo" : "info" : "image");
  const [max, setMax] = useState(false);
  const [min, setMin] = useState(false);
  const [clock, setClock] = useState("");
  const project = projects[index];
  const src = covers[project.title];
  const link = project.links[0];
  const github = link?.href.includes("github.com");
  const demo = hasDemo(project.title);

  function center() { frame.current?.style.removeProperty("transform"); }
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    document.dispatchEvent(new Event("projectpreview"));
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    tick();
    const timer = setInterval(tick, 15000);
    window.addEventListener("resize", center);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", center);
      document.dispatchEvent(new Event("projectpreview"));
    };
  }, []);

  function show(panel: Panel) {
    setMin(false);
    setTab(panel);
  }
  function device(mobile: boolean) {
    center();
    setMax(false);
    setPhone(mobile);
    show(mobile ? demo ? "demo" : "info" : "image");
  }
  function cycle(step: number) {
    const next = (index + step + projects.length) % projects.length;
    setIndex(next);
    show(tab === "demo" && !hasDemo(projects[next].title) ? "info" : tab);
  }
  function maximize() { center(); setMax(value => !value); }
  function begin(e: PointerEvent<HTMLElement>) {
    if (phone || max || (e.target as Element).closest("button") || e.button !== 0) return;
    const rect = frame.current!.getBoundingClientRect();
    drag.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, left: frame.current!.offsetLeft, top: frame.current!.offsetTop };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || !frame.current) return;
    const parent = frame.current.parentElement!.getBoundingClientRect();
    const left = Math.min(parent.width - frame.current.offsetWidth, Math.max(0, e.clientX - start.x - parent.left));
    const top = Math.min(parent.height - frame.current.offsetHeight, Math.max(0, e.clientY - start.y - parent.top));
    frame.current.style.transform = `translate(${left - start.left}px, ${top - start.top}px)`;
  }

  return (
    <dialog className="project-desktop" ref={dialog} onClose={onClose} aria-label="Project desktop">
      <div className="desk-menu">
        <div className="desk-files">
          <button onClick={() => cycle(-1)} aria-label="Previous preview"><FiChevronLeft /></button>
          <strong>{project.title}</strong>
          <button onClick={() => cycle(1)} aria-label="Next preview"><FiChevronRight /></button>
        </div>
        <div className="device-switch">
          <button aria-pressed={!phone} onClick={() => device(false)}><FiMonitor />Desktop</button>
          <button aria-pressed={phone} onClick={() => device(true)}><FiSmartphone />Mobile</button>
        </div>
        <div className="desk-exit">
          <time>{clock}</time>
          <button onClick={() => dialog.current?.close()} aria-label="Close preview"><FiX size={20} /></button>
        </div>
      </div>
      <div className="desk-space">
        <div className="desk-window" data-phone={phone} data-max={max} hidden={min} ref={frame}>
          <header className="window-bar" onPointerDown={begin} onPointerMove={move}
            onLostPointerCapture={() => { drag.current = undefined; }}
            onDoubleClick={e => { if (!phone && !(e.target as Element).closest("button")) maximize(); }}>
            <span>{project.title}</span>
            {!phone && <>
              <button onClick={() => setMin(true)} title="Minimize to dock" aria-label="Minimize"><FiMinus /></button>
              <button onClick={maximize} aria-label={max ? "Restore size" : "Maximize"}><FiMaximize2 /></button>
            </>}
          </header>
          <div className="desk-content" key={project.title + tab}>
            {tab === "image" && <Screenshot title={project.title} src={src} />}
            {tab === "demo" && <Demo title={project.title} />}
            {tab === "info" && (
              <article className="desk-info">
                <button onClick={() => show("image")} aria-label="View original image">
                  <Image src={src} width={1120} height={700} alt="" unoptimized />
                </button>
                <h2 className="display">{project.title}</h2>
                <p>{project.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">{project.tech?.map(t =>
                  <span key={t} className="tech-chip px-3 py-1 font-mono text-xs">{t}</span>)}</div>
                {project.links.map(item => <a key={item.href} href={item.href} target="_blank" rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 underline">{item.label} <FiArrowUpRight /></a>)}
              </article>
            )}
          </div>
        </div>
        {min && <button className="restore-preview" onClick={() => setMin(false)}><FiMonitor size={32} />Restore {project.title}</button>}
      </div>
      <nav aria-label="Project apps" className="desk-dock">
        <button aria-pressed={!min && tab === "image"} onClick={() => show("image")}><FiImage />Image</button>
        {demo && <button aria-pressed={!min && tab === "demo"} onClick={() => show("demo")}><FiPlay />Try demo</button>}
        <button aria-pressed={!min && tab === "info"} onClick={() => show("info")}><FiFileText />Details</button>
        {link && <a href={link.href} target="_blank" rel="noreferrer">
          {github ? <FiGithub /> : <FiArrowUpRight />}{github ? "GitHub" : "Live site"}
        </a>}
      </nav>
    </dialog>
  );
}
