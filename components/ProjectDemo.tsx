import dynamic from "next/dynamic";
import { FiBriefcase } from "react-icons/fi";

const options = {
  ssr: false,
  loading: () => (
    <p role="status" className="p-4">
      Opening demo…
    </p>
  ),
};
const HireLoop = dynamic(() => import("./HireLoop").then((m) => m.HireLoop), { ...options });
const Plutus = dynamic(() => import("./TerminalDemos").then((m) => m.Plutus), { ...options });
const HireCode = dynamic(() => import("./TerminalDemos").then((m) => m.HireCode), { ...options });
const Messages = dynamic(() => import("./WorkspaceDemos").then((m) => m.Messages), { ...options });
const Flow = dynamic(() => import("./WorkspaceDemos").then((m) => m.Flow), { ...options });
const ServiceGraph = dynamic(() => import("./WorkspaceDemos").then((m) => m.ServiceGraph), { ...options });
const ArcadeDemo = dynamic(() => import("./ArcadeDemo"), { ...options });

export function Demo({ title }: { title: string }) {
  switch (title) {
    case "HireLoop":
      return (
        <div className="sample-app">
          <section>
            <header>
              <FiBriefcase />
              HireLoop<small>Demo</small>
            </header>
            <HireLoop />
          </section>
        </div>
      );
    case "Plutus":
      return <Plutus />;
    case "HireCode":
      return <HireCode />;
    case "Discord Messaging Platform":
      return <Messages />;
    case "Flow":
      return <Flow />;
    case "swiftctl-graph":
      return <ServiceGraph />;
    case "Survive the Infected":
      return <ArcadeDemo survive />;
    case "World's Hardest Game Clone":
      return <ArcadeDemo survive={false} />;
    default:
      return <p>Open Image to see this project.</p>;
  }
}
