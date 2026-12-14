import Image from "next/image";

// Temporary illustrated covers until project screenshots are available.
const covers: Record<string, string> = {
  Flow: "/art/flow.webp",
  Plutus: "/art/plutus.webp",
  "Discord Messaging Platform": "/art/discord.webp",
  "swiftctl-graph": "/art/graph.webp",
};

export function Artwork({ project }: { project: string }) {
  const src = covers[project];
  if (!src) return null;

  return (
    <Image
      src={src}
      alt=""
      width={1120}
      height={560}
      unoptimized
      className="artwork"
    />
  );
}
