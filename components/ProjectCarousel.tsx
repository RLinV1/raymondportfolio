"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import type { PortfolioProject } from "@/data";
import { ProjectCardContent } from "./ProjectCard";

const slideDuration = 2_000;

function visibleSlideIndex(track: HTMLDivElement, lastIndex: number) {
  return Math.min(lastIndex, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
}

type ProjectCarouselProps = {
  label: string;
  projects: PortfolioProject[];
  autoPlay?: boolean;
  showControls?: boolean;
};

export function ProjectCarousel({ label, projects, autoPlay = false, showControls = true }: ProjectCarouselProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>();
  const requestedIndex = useRef<number>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [inView, setInView] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const lastIndex = projects.length - 1;
  const rotating = autoPlay && !reduceMotion && inView && documentVisible && !hovered && !focused && !touching && lastIndex > 0;

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  useEffect(() => {
    const track = viewport.current;
    if (!track) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduceMotion(motionPreference.matches);
    const updateVisibility = () => setDocumentVisible(document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.25), {
      threshold: 0.25,
    });

    updateMotion();
    updateVisibility();
    motionPreference.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    observer.observe(track);
    return () => {
      observer.disconnect();
      motionPreference.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const goTo = useCallback((index: number) => {
    const track = viewport.current;
    if (!track?.clientWidth) return;

    const target = Math.min(lastIndex, Math.max(0, index));
    if (target === (requestedIndex.current ?? visibleSlideIndex(track, lastIndex))) return;

    requestedIndex.current = reduceMotion ? undefined : target;
    track.scrollTo({ left: track.clientWidth * target, behavior: reduceMotion ? "auto" : "smooth" });
    if (reduceMotion) setActiveIndex(target);
  }, [lastIndex, reduceMotion]);

  useEffect(() => {
    if (!rotating) return;

    const timer = setInterval(() => {
      const track = viewport.current;
      if (!track?.clientWidth) return;

      const current = requestedIndex.current ?? visibleSlideIndex(track, lastIndex);
      goTo(current === lastIndex ? 0 : current + 1);
    }, slideDuration);
    return () => clearInterval(timer);
  }, [goTo, lastIndex, rotating]);

  function settleOnVisibleSlide() {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const track = viewport.current;
      if (!track?.clientWidth) return;

      requestedIndex.current = undefined;
      setActiveIndex(visibleSlideIndex(track, lastIndex));
    }, 120);
  }

  function step(direction: number) {
    goTo((requestedIndex.current ?? activeIndex) + direction);
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;

    switch (event.key) {
      case "ArrowLeft": step(-1); break;
      case "ArrowRight": step(1); break;
      case "Home": goTo(0); break;
      case "End": goTo(lastIndex); break;
      default: return;
    }
    event.preventDefault();
  }

  if (!projects.length) return null;

  return (
    <div
      className={showControls ? "project-carousel" : undefined}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={event => { if (autoPlay && event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={event => { if (autoPlay && event.pointerType === "mouse") setHovered(false); }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      {showControls && (
        <>
          <button
            type="button"
            className="project-arrow-button project-arrow-previous"
            aria-label="Previous project"
            aria-disabled={activeIndex === 0}
            onClick={() => step(-1)}
          >
            <FiArrowLeft aria-hidden />
          </button>
          <button
            type="button"
            className="project-arrow-button project-arrow-next"
            aria-label="Next project"
            aria-disabled={activeIndex === lastIndex}
            onClick={() => step(1)}
          >
            <FiArrowRight aria-hidden />
          </button>
        </>
      )}
      <div
        ref={viewport}
        className="project-carousel-track"
        role="group"
        aria-label="Project slides. Use the left and right arrow keys to move between projects."
        tabIndex={0}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
        onScroll={settleOnVisibleSlide}
        onKeyDown={handleKeys}
      >
        {projects.map((project, index) => (
          <article
            key={project.title}
            className="project-card project-slide"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${projects.length}: ${project.title}`}
            aria-hidden={index !== activeIndex}
          >
            <ProjectCardContent project={project} linkTabIndex={index === activeIndex ? undefined : -1} />
          </article>
        ))}
      </div>
      <p
        className={showControls ? "project-carousel-position sr-only font-mono text-xs text-ink-mid sm:not-sr-only" : "sr-only"}
        aria-live={rotating ? "off" : "polite"}
        aria-atomic="true"
      >
        {activeIndex + 1} / {projects.length}
        <span className="sr-only">. {projects[activeIndex].title}</span>
      </p>
    </div>
  );
}
