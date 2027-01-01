import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { rangeProgress } from "./timeline";

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export const CameraDirector: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  let pos: [number, number, number] = [0, 1.65, -0.5];
  let target: [number, number, number] = [0, 1.62, 0.38];
  let fov = 46;
  let shakeAmt = 0.003;

  if (frame < 90) {
    // S1 HOOK (00:00–00:03): Crisp cinematic three-quarter close-up on headphone earcup, ear & neck
    const t = rangeProgress(frame, 0, 90, Easing.out(Easing.cubic));
    pos = lerpVec3([-0.72, 1.63, -0.02], [-0.58, 1.60, 0.04], t);
    target = [-0.02, 1.60, 0.38];
    fov = interpolate(t, [0, 1], [42, 37]);
    shakeAmt = 0.003;
  } else if (frame < 210) {
    // S2 SETUP (00:03–00:07): Vertical crane-down showing full acoustic booth, desk, mic & Meera
    const t = rangeProgress(frame, 90, 210);
    pos = lerpVec3([0.36, 2.28, -0.98], [0.22, 1.72, -0.82], t);
    target = [0, 1.54, 0.36];
    fov = 52;
    shakeAmt = 0.0025;
  } else if (frame < 330) {
    // S3 ANOMALY (00:07–00:11): Smooth swing framing sleek crimson waveform over condenser mic & pop-filter
    const t = rangeProgress(frame, 210, 275, Easing.out(Easing.cubic));
    pos = lerpVec3([0.14, 1.62, -0.10], [-0.28, 1.56, 0.14], t);
    target = lerpVec3([0, 1.58, 0.36], [0.0, 1.46, -0.58], t);
    fov = 44;
    shakeAmt = 0.004;
  } else if (frame < 480) {
    // S4 ESCALATION (00:11–00:16): Paranoid orbit framing right earcup pulling off & taut cable
    const t = rangeProgress(frame, 330, 480);
    const angle = interpolate(t, [0, 1], [-0.72, 0.42]);
    pos = [Math.sin(angle) * 0.98, 1.72 + Math.sin(t * Math.PI) * 0.05, 0.38 - Math.cos(angle) * 0.98];
    target = [-0.04, 1.58, 0.38];
    fov = 46;
    shakeAmt = 0.008;
  } else if (frame < 630) {
    // S5 SPECTROGRAM (00:16–00:21): Clean straight-on push framing entire 28 DEC • 02:12 AM plate above subtitles!
    const t = rangeProgress(frame, 480, 615, Easing.out(Easing.cubic));
    pos = lerpVec3([0.18, 1.66, 0.56], [0.0, 1.62, 0.48], t);
    target = [0.0, 1.56, -0.58];
    fov = interpolate(t, [0, 1], [54, 48]);
    shakeAmt = 0.003;
  } else if (frame < 780) {
    // S6 PANIC (00:21–00:26): Clear dramatic framing of steel glass latch handle slamming shut
    const t = rangeProgress(frame, 630, 780);
    const slam = frame >= 675 && frame <= 696 ? 0.022 * Math.exp(-(frame - 675) * 0.25) : 0;
    pos = lerpVec3([0.22, 1.38, -0.25], [0.58, 1.44, -0.35], t);
    target = lerpVec3([0.36, 1.52, -1.10], [0.76, 1.48, -1.14], rangeProgress(frame, 630, 688));
    fov = 46;
    shakeAmt = 0.007 + slam;
  } else if (frame < 900) {
    // S7 VOICE-ID (00:26–00:30): Smooth orbit framing face + thin sonar rings + floating 99.8% MATCH badge above head
    const t = rangeProgress(frame, 780, 900);
    const ang = interpolate(t, [0, 1], [-0.32, 0.32]);
    pos = [Math.sin(ang) * 1.05, 1.72, 0.38 - Math.cos(ang) * 1.05];
    target = [0, 1.68, 0.39];
    fov = 46;
    shakeAmt = 0.003;
  } else if (frame < 1080) {
    // S8 TWIST (00:30–00:36): Terrified face zoom → clean perpendicular macro onto HeroWatchCloseUp!
    if (frame < 972) {
      const t = rangeProgress(frame, 900, 972, Easing.out(Easing.cubic));
      pos = lerpVec3([0.0, 1.65, -0.58], [0.0, 1.64, -0.28], t);
      target = [0, 1.63, 0.39];
      fov = interpolate(t, [0, 1], [50, 38]);
      shakeAmt = 0.010;
    } else if (frame < 1052) {
      // Perfectly framed straight-on shot of silver watch spinning 24h forward (27 -> 28)!
      const t = rangeProgress(frame, 972, 1052);
      pos = lerpVec3([0.14, 1.56, -0.28], [0.14, 1.56, -0.14], t);
      target = [0.14, 1.56, 0.34];
      fov = 40;
      shakeAmt = 0.006;
    } else {
      const t = rangeProgress(frame, 1052, 1080);
      pos = lerpVec3([0.0, 1.64, -0.34], [0.0, 1.65, -0.44], t);
      target = [0, 1.63, 0.39];
      fov = 40;
      shakeAmt = 0.012;
    }
  } else {
    // S9 CLIFFHANGER (00:36–00:40): Chilling unobstructed shot past Meera's shoulder straight at tapping watch-hand!
    const t = rangeProgress(frame, 1080, 1189, Easing.in(Easing.cubic));
    const tapJolt =
      (frame >= 1114 && frame <= 1122 ? 0.020 * Math.exp(-(frame - 1114) * 0.4) : 0) +
      (frame >= 1137 && frame <= 1145 ? 0.026 * Math.exp(-(frame - 1137) * 0.4) : 0) +
      (frame >= 1182 ? 0.036 : 0);
    pos = lerpVec3([0.36, 1.72, 0.96], [0.28, 1.68, 0.62], t);
    target = [0.10, 1.58, -1.52];
    fov = 44;
    shakeAmt = 0.003 + tapJolt;
  }

  const sx = Math.sin(frame * 1.73) * shakeAmt;
  const sy = Math.cos(frame * 2.11) * shakeAmt;

  useEffect(() => {
    camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
  camera.lookAt(target[0], target[1], target[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  return null;
};
