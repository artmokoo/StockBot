import React from "react";
import { Composition } from "remotion";
import { PyramidHistory, TOTAL } from "./PyramidHistory";

export const Root: React.FC = () => (
  <Composition id="PyramidHistory" component={PyramidHistory} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);
