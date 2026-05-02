import "./index.css";
import { Composition } from "remotion";
import { YellowFrogComposition } from "./Composition";
import { loadFont } from "@remotion/google-fonts/Inter";

loadFont();

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="YellowFrog"
        component={YellowFrogComposition}
        durationInFrames={240} // 8 seconds at 30fps
        fps={30}
        width={1080}
        height={700}
      />
    </>
  );
};
