import { AbsoluteFill, Series } from "remotion";
import { Scene1Intro } from "./scenes/Scene1Intro";
import { Scene2Problem } from "./scenes/Scene2Problem";
import { Scene3Features } from "./scenes/Scene3Features";
import { Scene4Stats } from "./scenes/Scene4Stats";
import { Scene5CTA } from "./scenes/Scene5CTA";
import { PersistentBackground } from "./components/PersistentBackground";

export const MainVideo = () => {
  return (
    <AbsoluteFill>
      <PersistentBackground />
      <Series>
        <Series.Sequence durationInFrames={120}>
          <Scene1Intro />
        </Series.Sequence>
        <Series.Sequence durationInFrames={110}>
          <Scene2Problem />
        </Series.Sequence>
        <Series.Sequence durationInFrames={130}>
          <Scene3Features />
        </Series.Sequence>
        <Series.Sequence durationInFrames={110}>
          <Scene4Stats />
        </Series.Sequence>
        <Series.Sequence durationInFrames={130}>
          <Scene5CTA />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
