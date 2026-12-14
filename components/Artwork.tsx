import Image from "next/image";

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

export function Artwork({ project }: { project: string }) {
  const src = covers[project];
  if (!src) return null;

  return (
    <div className="project-artwork">
      <Image
        src={src}
        alt=""
        fill
        unoptimized
        className="object-contain"
      />
    </div>
  );
}
