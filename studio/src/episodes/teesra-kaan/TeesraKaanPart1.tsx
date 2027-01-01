import React, { useEffect, useState } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { loadFont } from "@remotion/fonts";
import { DubbingBooth } from "./DubbingBooth";
import { Meera3D, HeroWatchCloseUp, WatchHandOutsideGlass } from "./Meera3D";
import { AudioWaveform3D, SpectrogramGlass3D, VoiceIdHologram3D } from "./AudioHolograms3D";
import { CameraDirector } from "./CameraDirector";
import { CinematicOverlay } from "./CinematicOverlay";
import { BLACK_CUT_FRAME, getAudioAmp, SCENES } from "./timeline";

export const TeesraKaanPart1: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const amp = getAudioAmp(frame);

  // Load bundled Devanagari fonts deterministically so Hindi subtitles never miss glyphs
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [fontHandle] = useState(() => delayRender("Loading Noto Sans Devanagari"));

  useEffect(() => {
    Promise.all([
      loadFont({
        family: "NotoDeva",
        url: staticFile("fonts/NotoSansDevanagari-Regular.ttf"),
        weight: "400",
        display: "block",
      }),
      loadFont({
        family: "NotoDeva",
        url: staticFile("fonts/NotoSansDevanagari-Bold.ttf"),
        weight: "700",
        display: "block",
      }),
    ])
      .then(() => continueRender(fontHandle))
      .catch((err) => cancelRender(err));
  }, [fontHandle, continueRender, cancelRender]);

  // Balanced moody cinema lighting keyed per scene (no blown-out peach hotspots!)
  const isTwist = frame >= SCENES.s8Twist.start;
  const isAnomaly = frame >= SCENES.s3Anomaly.start && frame < SCENES.s5Spectrogram.start;
  const isCliffhanger = frame >= SCENES.s9Cliffhanger.start;

  const redLightIntensity = isTwist
    ? 1.55 + amp * 1.15
    : isAnomaly
      ? 1.15 + amp * 0.95
      : frame < 90
        ? 1.35 + Math.sin(frame * 0.35) * 0.25
        : 0.65;

  const cyanKeyIntensity = isTwist ? 0.55 : isCliffhanger ? 0.72 : 1.05;

  return (
    <AbsoluteFill style={{ backgroundColor: "#04070d" }}>
      {/* Master 48kHz Stereo Audio (Hindi VO + Whisper + Future Distort + BGM + SFX) */}
      <Audio src={staticFile("audio/teesra-kaan-part1.mp3")} volume={1} />

      {/* Full 3D Scene (skipped visually during final pure-black cut frames for crispness) */}
      {frame < BLACK_CUT_FRAME && (
        <ThreeCanvas
          width={width}
          height={height}
          gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
          camera={{ fov: 44, near: 0.04, far: 25, position: [0, 1.6, -0.5] }}
        >
          <color attach="background" args={[isTwist ? "#0a0306" : "#050912"]} />
          <fog attach="fog" args={[isTwist ? "#0c0407" : "#050912", 2.8, 7.6]} />

          {/* Controlled base studio ambient + foam readability */}
          <ambientLight intensity={isTwist ? 0.22 : 0.28} color="#334155" />
          <hemisphereLight args={["#38bdf8", "#0b0f17", 0.36]} />

          {/* Cool cyan monitor key light carving face side cleanly */}
          <pointLight
            position={[-0.95, 1.48, -0.62]}
            color="#22d3ee"
            intensity={cyanKeyIntensity}
            distance={4.8}
          />

          {/* Subtle cool back-wall fill so acoustic pyramid foam reads with depth */}
          <pointLight
            position={[0.55, 2.05, 1.15]}
            color="#475569"
            intensity={1.15}
            distance={4.5}
          />

          {/* Warm amber desk VU bounce */}
          <pointLight
            position={[0.62, 1.12, -0.52]}
            color="#f59e0b"
            intensity={0.78}
            distance={3.6}
          />

          {/* Controlled crimson side/rim light */}
          <pointLight
            position={[-0.78, 1.76, 0.16]}
            color="#ef4444"
            intensity={redLightIntensity}
            distance={4.0}
          />

          {/* Overhead booth rim spotlight carving headphones & shoulders */}
          <spotLight
            position={[0.25, 2.75, 0.72]}
            angle={0.58}
            penumbra={0.8}
            intensity={isCliffhanger ? 1.4 : 1.7}
            color={isTwist ? "#fca5a5" : "#bae6fd"}
          />

          {/* Focused outer control-room rim light illuminating tapping watch-hand behind glass */}
          <pointLight
            position={[0.22, 1.72, -1.38]}
            color={isCliffhanger ? "#f87171" : "#93c5fd"}
            intensity={isCliffhanger ? 1.65 : 0.95}
            distance={2.8}
          />

          {/* 3D Sets, Character, Holograms & Deterministic Camera */}
          <DubbingBooth />
          <Meera3D />
          <HeroWatchCloseUp />
          <WatchHandOutsideGlass />
          <AudioWaveform3D />
          <SpectrogramGlass3D />
          <VoiceIdHologram3D />
          <CameraDirector />
        </ThreeCanvas>
      )}

      {/* Broadcast HUD, Hindi Subtitles, Flash Stings & End Card */}
      <CinematicOverlay />
    </AbsoluteFill>
  );
};
