import React from "react";
import { Composition } from "remotion";
import { PyramidsMotion, DEMO_TOTAL } from "./demo/PyramidsMotion";

// Register one <Composition> per video. Keep the demo as a reference.
export const Root: React.FC = () => (
  <>
    <Composition id="PyramidsMotion" component={PyramidsMotion} durationInFrames={DEMO_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
