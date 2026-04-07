import "./index.css";
import { Composition, Folder } from "remotion";
import { SmartViewPromo } from "./Composition";
import { CinematicShowcase } from "./CinematicShowcase";

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="SmartView">
      <Composition
        id="SmartViewPromo"
        component={SmartViewPromo}
        durationInFrames={465}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CinematicShowcase"
        component={CinematicShowcase}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
    </Folder>
  );
};
