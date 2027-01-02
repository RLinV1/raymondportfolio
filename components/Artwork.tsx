"use client";

import Image from "next/image";
import { useState } from "react";
import dynamic from "next/dynamic";
import { FiMaximize2 } from "react-icons/fi";
import { Model } from "./Model";

const ProjectDesktop = dynamic(() => import("./ProjectDesktop"), { ssr: false });

const covers: Record<string, string> = {
  HireLoop: "/art/hireloop.webp",
  HireCode: "/art/hirecode.webp",
  Flow: "/art/flow.webp",
  Plutus: "/art/plutus.webp",
  "Discord Messaging Platform": "/art/discord.webp",
  "swiftctl-graph": "/art/graph.webp",
  "Survive the Infected": "/infected.png",
  "World's Hardest Game Clone": "/hardestGame.png",
};

export function Artwork({ project, tabIndex }: { project: string; tabIndex?: number }) {
  const [open, setOpen] = useState(false);
  const src = covers[project];
  if (!src) return null;
  // Keep the original title screen in the image viewer.
  const thumbnail = project === "Survive the Infected" ? "/art/infected-play.png" : src;

  return (
    <div className="project-preview">
      <button type="button" tabIndex={tabIndex} className="block w-full cursor-zoom-in"
        aria-label={`Open ${project} preview`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Model name="laptop">
          <Image src={thumbnail} alt="" fill unoptimized className="object-contain" />
        </Model>
        <FiMaximize2 className="absolute bottom-3 right-3 text-ink-mid" aria-hidden size={15} />
      </button>
      {open && <ProjectDesktop initial={project} covers={covers} onClose={() => setOpen(false)} />}
    </div>
  );
}
