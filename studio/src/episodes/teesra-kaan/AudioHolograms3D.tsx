import React, { useEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { getAudioAmp, getVoAmp, rangeProgress, SCENES } from "./timeline";

// 1. Sleek neon 3D waveform — tucked low near desk & hidden during hero UI / latch / cliffhanger glass shots!
export const AudioWaveform3D: React.FC = () => {
  const frame = useCurrentFrame();
  const amp = getAudioAmp(frame);
  const vo = getVoAmp(frame);

  // Only show during Scene 2–3 anomaly + subtle in Scene 4 & early Scene 8!
  const visible =
    (frame >= 110 && frame < 365) || (frame >= 905 && frame < 968);

  const dangerMix =
    frame < 210
      ? 0.08
      : frame < 330
        ? rangeProgress(frame, 212, 245)
        : 1.0;

  const colorHex = useMemo(() => {
    const c1 = new THREE.Color("#06b6d4");
    const c2 = new THREE.Color("#dc2626");
    return c1.lerp(c2, dangerMix);
  }, [dangerMix]);

  if (!visible) return null;

  const bars = 48;
  const energy = Math.min(1, 0.14 + amp * 2.1 + vo * 1.4);

  return (
    <group position={[0, 1.44, -0.58]}>
      {Array.from({ length: bars }, (_, i) => {
        const u = i / (bars - 1);
        const x = (u - 0.5) * 1.15;
        const edgeFade = Math.sin(u * Math.PI);
        const wave =
          Math.abs(Math.sin(i * 0.62 + frame * 0.30)) * 0.65 +
          Math.abs(Math.cos(i * 1.24 - frame * 0.44)) * 0.35;
        const h = Math.max(0.008, edgeFade * (0.018 + wave * energy * (dangerMix > 0.5 ? 0.28 : 0.15)));
        return (
          <mesh key={i} position={[x, 0, Math.sin(u * Math.PI * 2 + frame * 0.08) * 0.02]}>
            <boxGeometry args={[0.009, h, 0.008]} />
            <meshBasicMaterial
              color={colorHex}
              transparent
              opacity={0.78 + edgeFade * 0.22}
            />
          </mesh>
        );
      })}
    </group>
  );
};

// 2. Scene 5 (F480–F630): Portrait-proportioned 3D translucent spectrogram plates tailored for 9:16!
function makeSpectroTexture(layer: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 560;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 640, 560);

  ctx.fillStyle = layer === 2 ? "rgba(28, 5, 8, 0.90)" : "rgba(4, 16, 28, 0.65)";
  ctx.fillRect(10, 10, 620, 540);
  ctx.strokeStyle = layer === 2 ? "#ef4444" : "#22d3ee";
  ctx.lineWidth = layer === 2 ? 7 : 3;
  ctx.strokeRect(12, 12, 616, 536);

  if (layer === 0) {
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 24px monospace";
    ctx.fillText("CH-01 • SILENCE TEST", 36, 58);
    ctx.fillStyle = "rgba(56, 189, 248, 0.72)";
    for (let x = 36; x < 604; x += 12) {
      const h = 14 + Math.abs(Math.sin(x * 0.05)) * 45;
      ctx.fillRect(x, 260 - h / 2, 6, h);
    }
    ctx.font = "20px monospace";
    ctx.fillText("NOISE FLOOR: -68.4 dB", 36, 504);
  } else if (layer === 1) {
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 24px monospace";
    ctx.fillText("SUB-BAND • 18.4 kHz", 36, 58);
    for (let x = 36; x < 604; x += 10) {
      const bandY = 140 + Math.sin(x * 0.03) * 38;
      ctx.fillStyle = `rgba(245, 158, 11, ${0.25 + 0.6 * Math.abs(Math.cos(x * 0.04))})`;
      ctx.fillRect(x, bandY, 6, 180);
    }
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 22px monospace";
    ctx.fillText("ISOLATING HIDDEN TRACK...", 36, 504);
  } else {
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 26px monospace";
    ctx.fillText("HIDDEN CHANNEL • CH-02", 36, 62);
    // Crisp crimson waveform
    for (let x = 36; x < 604; x += 10) {
      const h = 18 + Math.abs(Math.sin(x * 0.08) * Math.cos(x * 0.025)) * 130;
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(x, 185 - h / 2, 5, h);
    }
    // Giant readable timestamp right in center!
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 30px monospace";
    ctx.textAlign = "center";
    ctx.fillText("TIMESTAMP", 320, 326);
    ctx.fillStyle = "#ff3b3b";
    ctx.font = "bold 70px monospace";
    ctx.fillText("28 DEC", 320, 405);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px monospace";
    ctx.fillText("02:12 AM", 320, 472);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 22px monospace";
    ctx.fillText("[ +24 HOURS IN FUTURE ]", 320, 520);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SpectrogramGlass3D: React.FC = () => {
  const frame = useCurrentFrame();
  const textures = useMemo(() => [0, 1, 2].map((l) => makeSpectroTexture(l)), []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  if (frame < SCENES.s5Spectrogram.start - 5 || frame > SCENES.s5Spectrogram.end + 10) return null;

  const spread = rangeProgress(frame, 488, 560);
  const fadeOut = 1 - rangeProgress(frame, 616, 634);

  return (
    <group position={[0.0, 1.66, -0.02]} rotation={[0.02, -0.06 + spread * 0.06, 0]}>
      {[0, 1, 2].map((layer) => (
        <mesh
          key={layer}
          position={[
            (layer - 1) * spread * 0.03,
            (layer - 1) * spread * 0.02,
            layer * spread * 0.08 - 0.06,
          ]}
        >
          <planeGeometry args={[0.38, 0.33]} />
          <meshBasicMaterial
            map={textures[layer]}
            transparent
            opacity={(layer === 2 ? 0.98 : 0.44 - layer * 0.06) * fadeOut}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};

// 3. Scene 7 (F780–F900): Delicate thin sonar rings & clearly visible 99.8% MATCH badge!
function makeMatchBadgeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(28, 6, 9, 0.92)";
  ctx.fillRect(4, 4, 504, 152);
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.fillStyle = "#fca5a5";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "center";
  ctx.fillText("BIOMETRIC VOICE-ID RESULT", 256, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 50px monospace";
  ctx.fillText("99.8% MATCH", 256, 98);
  ctx.fillStyle = "#ff4444";
  ctx.font = "bold 26px monospace";
  ctx.fillText("SUBJECT: MEERA SHARMA", 256, 138);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const VoiceIdHologram3D: React.FC = () => {
  const frame = useCurrentFrame();
  const badgeTex = useMemo(() => makeMatchBadgeTexture(), []);
  useEffect(() => () => badgeTex.dispose(), [badgeTex]);

  if (frame < SCENES.s7VoiceId.start - 5 || frame > SCENES.s7VoiceId.end + 10) return null;

  const lock = rangeProgress(frame, 785, 855);
  const fadeOut = 1 - rangeProgress(frame, 888, 905);
  const spin = (frame - 780) * 0.022;

  return (
    <group position={[0, 1.66, 0.39]}>
      {/* Delicate outer wireframe scan sphere */}
      <mesh
        rotation={[0, spin, 0]}
        scale={[1.0 + (1 - lock) * 0.45, 1.15 + (1 - lock) * 0.45, 1.0 + (1 - lock) * 0.45]}
      >
        <icosahedronGeometry args={[0.20, 2]} />
        <meshBasicMaterial
          color={lock > 0.7 ? "#ef4444" : "#22d3ee"}
          wireframe
          transparent
          opacity={0.28 * fadeOut}
        />
      </mesh>
      {/* Razor-thin sonar lock rings (never block face!) */}
      {[0, 1].map((i) => {
        const s = 1.0 + (1 - lock) * (0.35 + i * 0.25);
        return (
          <mesh
            key={i}
            rotation={[Math.PI / 2 + i * 0.22, spin * (i % 2 === 0 ? 1 : -1), 0]}
            scale={[s, s, s]}
          >
            <torusGeometry args={[0.25, 0.0018, 8, 64]} />
            <meshBasicMaterial
              color={lock > 0.68 ? "#ff3333" : "#38bdf8"}
              transparent
              opacity={0.68 * fadeOut}
            />
          </mesh>
        );
      })}
      {/* Floating match badge cleanly above Meera's head and below REC HUD */}
      {lock > 0.45 && (
        <mesh position={[0, 0.255, -0.22]} rotation={[0, Math.PI, 0]} scale={[lock, lock, 1]}>
          <planeGeometry args={[0.31, 0.095]} />
          <meshBasicMaterial map={badgeTex} transparent opacity={fadeOut} />
        </mesh>
      )}
    </group>
  );
};
