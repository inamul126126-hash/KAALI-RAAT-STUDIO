import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { getAudioAmp, rangeProgress, SCENES } from "./timeline";

// Crisp wristwatch dial CanvasTexture (27 -> 28 DEC jump)
function drawWatchFace(
  ctx: CanvasRenderingContext2D,
  hourAngle: number,
  minAngle: number,
  secAngle: number,
  alertRed: boolean,
) {
  ctx.clearRect(0, 0, 512, 512);
  ctx.fillStyle = "#060b12";
  ctx.beginPath();
  ctx.arc(256, 256, 246, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 244);
  grad.addColorStop(0, alertRed ? "rgba(185,28,28,0.28)" : "rgba(14,165,233,0.16)");
  grad.addColorStop(1, "rgba(0,0,0,0.85)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(256, 256, 242, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = alertRed ? "#ef4444" : "#cbd5e1";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 228, 0, Math.PI * 2);
  ctx.stroke();

  // Hour markers
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = i % 3 === 0 ? "#f8fafc" : "#64748b";
    ctx.lineWidth = i % 3 === 0 ? 10 : 5;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 172, 256 + Math.sin(a) * 172);
    ctx.lineTo(256 + Math.cos(a) * 208, 256 + Math.sin(a) * 208);
    ctx.stroke();
  }

  // Date box: 27 -> 28 DEC
  ctx.fillStyle = alertRed ? "#450a0a" : "#0f172a";
  ctx.strokeStyle = alertRed ? "#ef4444" : "#475569";
  ctx.lineWidth = 4;
  ctx.fillRect(306, 222, 86, 68);
  ctx.strokeRect(306, 222, 86, 68);
  ctx.fillStyle = alertRed ? "#fecaca" : "#f1f5f9";
  ctx.font = "bold 44px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(alertRed ? "28" : "27", 349, 256);

  // Subtle top brand
  ctx.fillStyle = alertRed ? "#fca5a5" : "#94a3b8";
  ctx.font = "bold 22px monospace";
  ctx.fillText("DEC • 02:12", 256, 152);

  // Hour hand
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(hourAngle) * 114, 256 + Math.sin(hourAngle) * 114);
  ctx.stroke();

  // Minute hand
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(minAngle) * 168, 256 + Math.sin(minAngle) * 168);
  ctx.stroke();

  // Crimson second hand
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(secAngle) * 192, 256 + Math.sin(secAngle) * 192);
  ctx.stroke();

  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(256, 256, 14, 0, Math.PI * 2);
  ctx.fill();
}

export const SilverWatch: React.FC<{
  spin24h?: number;
  alertRed?: boolean;
  scale?: number;
  faceFront?: boolean;
}> = ({ spin24h = 0, alertRed = false, scale = 1, faceFront = false }) => {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);

  const ctx = canvas.getContext("2d")!;
  const baseMin = -Math.PI / 2 + (0 / 60) * Math.PI * 2;
  const baseHr = -Math.PI / 2 + (2 / 12) * Math.PI * 2;
  drawWatchFace(
    ctx,
    baseHr + spin24h * Math.PI * 4,
    baseMin + spin24h * Math.PI * 24 + (spin24h > 0.9 ? 0.2 : 0),
    -Math.PI / 2 + spin24h * Math.PI * 48,
    alertRed,
  );
  tex.needsUpdate = true;

  return (
    <group scale={scale} rotation={faceFront ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
      {/* Metallic watch bezel sitting cleanly forward */}
      <mesh position={[0, 0.048, 0]}>
        <cylinderGeometry args={[0.041, 0.039, 0.014, 40]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.96} />
      </mesh>
      {/* Dial cleanly in front of bezel top */}
      <mesh position={[0, 0.0565, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.037, 40]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

// Dramatic isolated macro silver watch for Scene 8 Twist punch-in (F972-F1052)
export const HeroWatchCloseUp: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 970 || frame > 1054) return null;

  const spin = rangeProgress(frame, 976, 1038);
  const fade = Math.min(rangeProgress(frame, 972, 980), 1 - rangeProgress(frame, 1044, 1054));

  return (
    <group position={[0.14, 1.58, 0.34]} scale={[fade, fade, fade]}>
      {/* Wrist skin cleanly behind the watch */}
      <mesh position={[0, 0, 0.14]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.068, 0.072, 0.42, 24]} />
        <meshStandardMaterial color="#b98972" roughness={0.58} />
      </mesh>
      {/* Dark sleeve edge to the left */}
      <mesh position={[-0.24, 0, 0.14]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.082, 0.088, 0.24, 24]} />
        <meshStandardMaterial color="#141923" roughness={0.86} />
      </mesh>
      {/* Brushed steel watch strap band cleanly behind dial */}
      <mesh position={[0, 0, 0.085]}>
        <boxGeometry args={[0.082, 0.32, 0.024]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.22} metalness={0.92} />
      </mesh>
      {/* Crisp enlarged watch dial facing straight toward -Z camera */}
      <group position={[0, 0, 0.02]} rotation={[0, Math.PI, 0]}>
        <SilverWatch spin24h={spin} alertRed={spin > 0.45} scale={2.25} faceFront />
      </group>
    </group>
  );
};

// Realistic-stylized pale hand wearing Meera's exact silver watch tapping the glass in Scene 9!
export const WatchHandOutsideGlass: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < SCENES.s9Cliffhanger.start - 5) return null;

  const enter = rangeProgress(frame, 1080, 1108);
  const tap1 =
    frame >= 1111 && frame <= 1122
      ? Math.sin(((frame - 1111) / 11) * Math.PI)
      : 0;
  const tap2 =
    frame >= 1134 && frame <= 1145
      ? Math.sin(((frame - 1134) / 11) * Math.PI)
      : 0;
  const tap3 =
    frame >= 1179 && frame <= 1190
      ? rangeProgress(frame, 1179, 1189) * 1.65
      : 0;
  const tapZ = (tap1 + tap2 + tap3) * 0.22;

  return (
    <group
      position={[0.24 - enter * 0.14, 1.56 - (1 - enter) * 0.22, -1.56 + tapZ]}
      rotation={[0.08, 0.08, 0.06]}
    >
      {/* Dark sleeve forearm */}
      <mesh position={[0, -0.34, -0.04]}>
        <cylinderGeometry args={[0.062, 0.075, 0.56, 20]} />
        <meshStandardMaterial color="#141821" roughness={0.85} />
      </mesh>
      {/* Pale skin wrist */}
      <mesh position={[0, -0.04, -0.01]}>
        <cylinderGeometry args={[0.052, 0.056, 0.16, 20]} />
        <meshStandardMaterial color="#cfa896" roughness={0.58} />
      </mesh>
      {/* Meera's EXACT silver watch facing straight toward booth camera (+Z)! */}
      <group position={[0, -0.035, 0.012]}>
        <SilverWatch spin24h={1} alertRed scale={1.38} faceFront />
      </group>
      {/* Sculpted palm */}
      <mesh position={[0, 0.105, 0.008]} scale={[1.05, 1.12, 0.42]}>
        <sphereGeometry args={[0.068, 20, 20]} />
        <meshStandardMaterial color="#cfa896" roughness={0.58} />
      </mesh>
      {/* 4 slightly spread articulated fingers tapping glass */}
      {[
        { x: -0.044, len: 0.095, rotZ: 0.08 },
        { x: -0.015, len: 0.115, rotZ: 0.02 },
        { x: 0.016, len: 0.11, rotZ: -0.02 },
        { x: 0.045, len: 0.086, rotZ: -0.09 },
      ].map((f, i) => (
        <group
          key={i}
          position={[f.x, 0.165, 0.014]}
          rotation={[0.25 + (tap1 + tap2) * 0.25, 0, f.rotZ]}
        >
          <mesh position={[0, f.len / 2, 0]}>
            <capsuleGeometry args={[0.012, f.len, 8, 12]} />
            <meshStandardMaterial color="#cfa896" roughness={0.55} />
          </mesh>
        </group>
      ))}
      {/* Thumb */}
      <mesh position={[-0.072, 0.10, 0.022]} rotation={[0.18, 0, 0.58]}>
        <capsuleGeometry args={[0.014, 0.065, 8, 12]} />
        <meshStandardMaterial color="#cfa896" roughness={0.55} />
      </mesh>
    </group>
  );
};

// Seamless sculpted Lathe profile for cinematic realistic-stylized head/jaw/chin!
function createHeadGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.148),
    new THREE.Vector2(0.045, -0.144),
    new THREE.Vector2(0.082, -0.122),
    new THREE.Vector2(0.112, -0.082),
    new THREE.Vector2(0.128, -0.032),
    new THREE.Vector2(0.135, 0.024),
    new THREE.Vector2(0.138, 0.082),
    new THREE.Vector2(0.126, 0.132),
    new THREE.Vector2(0.092, 0.166),
    new THREE.Vector2(0.042, 0.180),
    new THREE.Vector2(0.001, 0.182),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

export const Meera3D: React.FC = () => {
  const frame = useCurrentFrame();
  const amp = getAudioAmp(frame);

  // Hide bust during Scene 5 spectrogram hero & Scene 8 hero watch macro
  const hideForMacro = (frame >= 480 && frame <= 628) || (frame >= 972 && frame <= 1052);
  const headGeo = useMemo(() => createHeadGeometry(), []);

  const breathe = Math.sin(frame * 0.065) * 0.006;
  const panicShake =
    frame >= 630 && frame < 780
      ? Math.sin(frame * 0.72) * 0.014
      : frame >= 900 && frame < 1189
        ? Math.sin(frame * 0.55) * 0.009
        : 0;

  let headYaw = 0;
  let headPitch = 0;
  if (frame < 90) {
    // S1 Macro: dramatic three-quarter side profile showing headphone, ear & neck pulse
    headYaw = -0.35;
    headPitch = -0.04;
  } else if (frame < 210) {
    headYaw = Math.sin(frame * 0.025) * 0.07;
    headPitch = 0.03;
  } else if (frame < 330) {
    headYaw = -0.15;
    headPitch = -0.02;
  } else if (frame < 480) {
    headYaw = -0.18 + rangeProgress(frame, 345, 440) * 0.34;
    headPitch = 0.01;
  } else if (frame < 630) {
    headYaw = 0.22;
    headPitch = -0.06;
  } else if (frame < 780) {
    headYaw = -0.28;
    headPitch = -0.04;
  } else if (frame < 900) {
    headYaw = 0;
    headPitch = -0.02;
  } else if (frame < 1080) {
    headYaw = 0;
    headPitch = -0.04;
  } else {
    headYaw = -0.08;
    headPitch = -0.06;
  }

  const earcupOff =
    frame >= 330 && frame < 630
      ? rangeProgress(frame, 338, 378) * (1 - rangeProgress(frame, 580, 625))
      : 0;

  // Organic subtle pulsing throat ridge flush with skin contour
  const throatPulse =
    frame < 90
      ? 0.004 + Math.max(0, Math.sin(frame * 0.34)) * 0.009
      : frame >= 680 && frame < 780
        ? 0.003 + Math.max(0, Math.sin(frame * 0.42)) * 0.007
        : frame >= 900
          ? 0.002 + amp * 0.007
          : 0;

  const isFear = frame >= 240;
  const blink =
    (frame > 132 && frame < 138) || (frame > 422 && frame < 427) || (frame > 550 && frame < 555)
      ? 0.12
      : 1;
  const eyeScaleY = (isFear ? 1.05 : 0.78) * blink;
  const browTilt = frame >= 900 ? 0.24 : frame >= 630 ? 0.16 : frame >= 240 ? 0.09 : -0.04;
  const mouthPart =
    frame >= 910 && frame < 1080 ? 0.007 + 0.004 * Math.sin(frame * 0.25) : 0.001;

  const cableGeo = useMemo(() => {
    const slack = 1 - earcupOff * 0.92;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.165 - earcupOff * 0.11, 1.59, 0.39),
      new THREE.Vector3(-0.24 - earcupOff * 0.05, 1.40 - slack * 0.14, 0.30),
      new THREE.Vector3(-0.29, 1.12 - slack * 0.10, 0.06),
      new THREE.Vector3(-0.22, 0.90, -0.34),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.007, 8, false);
  }, [earcupOff]);

  if (hideForMacro) return null;

  return (
    <group position={[0, breathe, 0.38]} rotation={[0, panicShake, 0]}>
      {/* Shoulders & Fitted Dark Turtleneck Hoodie */}
      <mesh position={[0, 1.08, 0.01]} scale={[1.42, 0.98, 0.68]}>
        <capsuleGeometry args={[0.19, 0.28, 16, 32]} />
        <meshStandardMaterial color="#141923" roughness={0.86} metalness={0.08} />
      </mesh>
      {/* Seamless raised turtleneck collar */}
      <mesh position={[0, 1.38, 0.005]}>
        <cylinderGeometry args={[0.086, 0.118, 0.12, 32]} />
        <meshStandardMaterial color="#19202e" roughness={0.84} />
      </mesh>
      {/* Subtle zipper line */}
      <mesh position={[0, 1.16, -0.122]}>
        <boxGeometry args={[0.01, 0.34, 0.012]} />
        <meshStandardMaterial color="#64748b" roughness={0.32} metalness={0.85} />
      </mesh>

      {/* Smooth sculpted neck */}
      <mesh position={[0, 1.49, 0.006]}>
        <cylinderGeometry args={[0.064, 0.078, 0.20, 32]} />
        <meshStandardMaterial color="#b9866d" roughness={0.58} metalness={0.03} />
      </mesh>
      {/* Subtle organic pulsing throat ridge flush with neck */}
      {throatPulse > 0.002 && (
        <mesh
          position={[0.0, 1.49 - Math.sin(frame * 0.22) * 0.012, -0.056 - throatPulse * 0.65]}
          scale={[1.0 + throatPulse * 26, 0.85 + throatPulse * 22, 0.45 + throatPulse * 22]}
        >
          <sphereGeometry args={[0.028, 24, 24]} />
          <meshStandardMaterial
            color="#b47f66"
            emissive="#4a0f12"
            emissiveIntensity={throatPulse * 8}
            roughness={0.56}
          />
        </mesh>
      )}

      {/* HEAD GROUP */}
      <group position={[0, 1.66, 0.01]} rotation={[headPitch, headYaw, panicShake * 0.5]}>
        {/* Seamless sculpted cranium + jaw + chin */}
        <mesh geometry={headGeo} scale={[0.92, 1.0, 1.02]}>
          <meshStandardMaterial color="#bc8a71" roughness={0.56} metalness={0.04} />
        </mesh>

        {/* Soft sculpted unified nose bridge + rounded tip */}
        <group position={[0, 0.002, -0.126]}>
          <mesh position={[0, 0.008, 0.004]} rotation={[-0.24, 0, 0]} scale={[0.72, 1.08, 0.85]}>
            <capsuleGeometry args={[0.013, 0.052, 10, 18]} />
            <meshStandardMaterial color="#b6836a" roughness={0.56} />
          </mesh>
          <mesh position={[0, -0.015, -0.004]} scale={[1.18, 0.78, 0.90]}>
            <sphereGeometry args={[0.015, 16, 16]} />
            <meshStandardMaterial color="#b27e65" roughness={0.56} />
          </mesh>
        </group>

        {/* Sculpted Ears */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.122, 0.002, 0.012]} rotation={[0, side * 0.16, 0]}>
            <mesh scale={[0.38, 0.92, 0.65]}>
              <sphereGeometry args={[0.042, 20, 20]} />
              <meshStandardMaterial color="#b07d64" roughness={0.58} />
            </mesh>
            <mesh position={[side * 0.011, 0, -0.004]} scale={[0.35, 0.68, 0.45]}>
              <sphereGeometry args={[0.020, 14, 14]} />
              <meshStandardMaterial color="#42221a" roughness={0.95} />
            </mesh>
          </group>
        ))}

        {/* Refined Expressive Eyes + Connected Soft Brows */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.047, 0.032, -0.114]}>
            <mesh position={[0, 0.003, 0.012]} scale={[1.38, 0.92, 0.35]}>
              <sphereGeometry args={[0.024, 16, 16]} />
              <meshStandardMaterial color="#57392e" roughness={0.92} />
            </mesh>
            <mesh scale={[1.12, 0.62 * eyeScaleY, 0.55]}>
              <sphereGeometry args={[0.020, 20, 20]} />
              <meshStandardMaterial color="#d8dee9" roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, -0.009]} scale={[0.92, Math.min(0.85, eyeScaleY), 0.35]}>
              <sphereGeometry args={[isFear ? 0.0108 : 0.0098, 18, 18]} />
              <meshStandardMaterial color="#0f0a0a" roughness={0.08} metalness={0.18} />
            </mesh>
            <mesh position={[0.003, 0.003, -0.013]}>
              <sphereGeometry args={[0.0022, 8, 8]} />
              <meshBasicMaterial color={frame >= 900 ? "#fecaca" : "#e0f2fe"} />
            </mesh>
            {/* Upper lash line */}
            <mesh position={[0, 0.011 * eyeScaleY, -0.007]} rotation={[0, 0, side * 0.08]}>
              <boxGeometry args={[0.042, 0.004, 0.012]} />
              <meshStandardMaterial color="#0e0c0f" roughness={0.85} />
            </mesh>
            {/* Expressive brow tucked naturally right above socket */}
            <mesh
              position={[0, 0.022 + (isFear ? 0.004 : 0), -0.006]}
              rotation={[0, 0, side * browTilt]}
            >
              <boxGeometry args={[0.044, 0.0065, 0.012]} />
              <meshStandardMaterial color="#121014" roughness={0.88} />
            </mesh>
          </group>
        ))}

        {/* Subtle cohesive natural lips */}
        <group position={[0, -0.068, -0.114]}>
          <mesh position={[0, 0.003, 0]} scale={[1.28, 0.24, 0.48]}>
            <sphereGeometry args={[0.021, 18, 18]} />
            <meshStandardMaterial color="#804743" roughness={0.58} />
          </mesh>
          <mesh position={[0, -0.004 - mouthPart, 0.001]} scale={[1.18, 0.26, 0.48]}>
            <sphereGeometry args={[0.020, 18, 18]} />
            <meshStandardMaterial color="#76403d" roughness={0.55} />
          </mesh>
          {mouthPart > 0.002 && (
            <mesh position={[0, -0.001, -0.004]} scale={[0.98, mouthPart * 28, 0.35]}>
              <sphereGeometry args={[0.018, 14, 14]} />
              <meshBasicMaterial color="#12080a" />
            </mesh>
          )}
        </group>

        {/* Full seamless dark wavy hair covering crown and forehead evenly */}
        <mesh position={[0, 0.072, 0.020]} scale={[1.07, 1.02, 1.12]}>
          <sphereGeometry args={[0.140, 36, 36]} />
          <meshStandardMaterial color="#0d0f15" roughness={0.80} metalness={0.14} />
        </mesh>
        <mesh position={[0, 0.098, -0.048]} rotation={[0.18, 0, 0]} scale={[1.18, 0.62, 0.85]}>
          <sphereGeometry args={[0.116, 28, 28]} />
          <meshStandardMaterial color="#0d0f15" roughness={0.80} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.114, -0.032, 0.04]}
            rotation={[0.06, 0, side * 0.14]}
            scale={[0.48, 1.55, 0.95]}
          >
            <capsuleGeometry args={[0.068, 0.15, 10, 20]} />
            <meshStandardMaterial color="#0f1117" roughness={0.8} />
          </mesh>
        ))}

        {/* Matte-Black Over-Ear Studio Headphones */}
        <group>
          <mesh position={[0, 0.035, 0.012]}>
            <torusGeometry args={[0.158, 0.016, 14, 40, Math.PI]} />
            <meshStandardMaterial color="#161a22" roughness={0.44} metalness={0.38} />
          </mesh>
          {[-1, 1].map((side) => {
            const pull = side === -1 ? earcupOff * 0.12 : 0;
            const rotZ = side === -1 ? -earcupOff * 0.52 : 0;
            return (
              <group
                key={side}
                position={[side * 0.150 - pull, -0.002, 0.012]}
                rotation={[0, 0, Math.PI / 2 + rotZ]}
              >
                <mesh position={[0.052, 0, 0]}>
                  <boxGeometry args={[0.075, 0.011, 0.016]} />
                  <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.9} />
                </mesh>
                <mesh position={[0, -0.018 * side, 0]}>
                  <cylinderGeometry args={[0.064, 0.068, 0.032, 30]} />
                  <meshStandardMaterial color="#0c0f14" roughness={0.88} />
                </mesh>
                <mesh position={[0, 0.012 * side, 0]}>
                  <cylinderGeometry args={[0.058, 0.062, 0.042, 30]} />
                  <meshStandardMaterial color="#1c222c" roughness={0.34} metalness={0.62} />
                </mesh>
                {/* Glowing crimson LIVE ring */}
                <mesh position={[0, 0.034 * side, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.038, 0.0042, 12, 32]} />
                  <meshStandardMaterial
                    color="#ff2b2b"
                    emissive="#ff1111"
                    emissiveIntensity={
                      frame < 90 || frame >= 330 ? 2.6 + Math.sin(frame * 0.35) * 0.7 : 0.75
                    }
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* Headphone Coiled Cable */}
      <mesh geometry={cableGeo}>
        <meshStandardMaterial color="#161a22" roughness={0.55} metalness={0.3} />
      </mesh>
    </group>
  );
};
