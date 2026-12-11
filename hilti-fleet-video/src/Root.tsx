import React from "react";
import { Composition } from "remotion";
import { HiltiFleet, TOTAL } from "./HiltiFleet";

export const Root: React.FC = () => <Composition id="HiltiFleet" component={HiltiFleet} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />;
