import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Interests } from "@/components/Interests";
import "./about.css";

export const metadata: Metadata = {
  title: "About | Raymond Lin",
  description: "What Raymond is building, reading, and playing.",
};

function Skyline() {
  return (
    <div className="courtside" aria-hidden>
      <svg
        className="skyline"
        viewBox="0 0 480 250"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
      >
        <defs>
          <pattern id="windows" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect x="2" y="1" width="2" height="3" fill="#ffda9b" opacity=".65" />
            <rect x="6" y="5" width="1" height="2" fill="#87ceff" opacity=".6" />
          </pattern>
        </defs>
        <g className="night-nodes">
          {Array.from({ length: 46 }, (_, i) => (
            <rect
              key={i}
              x={(i * 97) % 480}
              y={15 + ((i * i * 19) % 119)}
              width="1"
              height="1"
              fill="#ffe8b6"
            />
          ))}
          <path
            d="M180 76L227 55 251 73 287 40 330 51 351 31 401 56 426 21 469 43M251 73L264 102 330 51 375 90 401 56 469 43"
            stroke="currentColor"
            fill="none"
            strokeWidth=".45"
          />
          {[
            [180, 76],
            [227, 55],
            [251, 73],
            [287, 40],
            [330, 51],
            [351, 31],
            [401, 56],
            [426, 21],
            [469, 43],
            [264, 102],
            [375, 90],
          ].map(([x, y]) => (
            <rect key={x} x={x - 1} y={y - 1} width="2.5" height="2.5" fill="currentColor" />
          ))}
        </g>
        {[0, 1].map((layer) => (
          <g key={layer} fill={layer ? "#132a47" : "#385277"} opacity={layer ? 0.85 : 0.64}>
            {Array.from({ length: 28 }, (_, i) => {
              const y = 103 + ((i * 43 + layer * 33) % 48) + layer * 22;
              return (
                <g key={i} transform={`translate(${i * 18 - layer * 8} ${y})`}>
                  <path d="M0 100V0H4V-4H14V0H19V100Z" />
                  {i % 4 === 1 && <path d="M5 -4V-9H9V-22H10V-9H13V-4Z" />}
                  <rect
                    width="16"
                    height="72"
                    x="1"
                    y="4"
                    fill="url(#windows)"
                    opacity={i % 3 === 0 ? 0.47 : 0.29}
                  />
                </g>
              );
            })}
          </g>
        ))}
        <path fill="#142b48" d="M0 182h480v68H0z" />
        <g stroke="#88c0dc" strokeWidth=".6" fill="none" opacity=".55">
          <path d="M0 185H480M0 193H480M0 229H480M240 193V250M120 193L28 250M360 193L452 250" />
          <ellipse cx="240" cy="229" rx="60" ry="17" />
          <path d="M0 207H91L63 238H0M480 207H389L417 238H480" />
        </g>
        <path stroke="#10243c" strokeWidth="2" d="M0 165H480M0 182H480M0 173H480" />
        {Array.from({ length: 25 }, (_, i) => (
          <rect key={i} x={20 * i} y={162} width="2" height="21" fill="#10243c" />
        ))}
      </svg>
    </div>
  );
}

export default function About() {
  return (
    <>
      <Nav />
      <Skyline />
      <main className="about-page mx-auto max-w-page px-6">
        <Interests />
        <Footer />
      </main>
    </>
  );
}
