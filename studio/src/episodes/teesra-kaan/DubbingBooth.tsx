import React, { useEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { getAudioAmp, pseudoRand, rangeProgress, SCENES } from "./timeline";

// Helper to draw crisp studio monitor / VU texture once
function makeDeskMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#061019";
  ctx.fillRect(0, 0, 512, 256);

  // Subtle grid
  ctx.strokeStyle = "rgba(34, 211, 238, 0.14)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Track bars
  ctx.fillStyle = "#22d3ee";
  ctx.font = "bold 20px monospace";
  ctx.fillText("STUDIO BOOTH B  •  CH-01 LIVE", 22, 34);
  ctx.fillStyle = "#ef4444";
  ctx.fillText("CH-02 [UNASSIGNED]", 22, 146);

  for (let i = 0; i < 64; i++) {
    const h1 = 8 + Math.abs(Math.sin(i * 0.45)) * 22;
    ctx.fillStyle = "rgba(34, 211, 238, 0.85)";
    ctx.fillRect(22 + i * 7.2, 82 - h1 / 2, 4, h1);

    const h2 = 12 + Math.abs(Math.sin(i * 0.28 + 1.1) * Math.cos(i * 0.7)) * 68;
    ctx.fillStyle = "rgba(239, 68, 68, 0.9)";
    ctx.fillRect(22 + i * 7.2, 198 - h2 / 2, 4, h2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const AcousticFoamWall: React.FC<{
  position: [number, number, number];
  rotation: [number, number, number];
  cols: number;
  rows: number;
  spacing?: number;
}> = ({ position, rotation, cols, rows, spacing = 0.24 }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = cols * rows;

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set(
          (c - (cols - 1) / 2) * spacing,
          (r - (rows - 1) / 2) * spacing,
          0.04,
        );
        dummy.rotation.set(Math.PI / 2, Math.PI / 4, 0);
        const s = 0.94 + pseudoRand(idx * 1.37) * 0.08;
        dummy.scale.set(s, 0.88 + pseudoRand(idx * 2.13) * 0.24, s);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [cols, rows, spacing]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[cols * spacing + 0.15, rows * spacing + 0.15]} />
        <meshStandardMaterial color="#0b0e14" roughness={0.96} metalness={0.05} />
      </mesh>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow={false}>
        <coneGeometry args={[spacing * 0.66, 0.14, 4]} />
        <meshStandardMaterial color="#171b24" roughness={0.92} metalness={0.08} />
      </instancedMesh>
    </group>
  );
};

export const DubbingBooth: React.FC = () => {
  const frame = useCurrentFrame();
  const amp = getAudioAmp(frame);

  const monitorTex = useMemo(() => makeDeskMonitorTexture(), []);
  useEffect(() => () => monitorTex.dispose(), [monitorTex]);

  // Delicate airborne dust motes near pop-filter that burst outward in Scene 3
  const dustParticles = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => ({
      x: (pseudoRand(i * 3.1) - 0.5) * 1.6,
      y: 0.9 + pseudoRand(i * 5.7) * 1.2,
      z: -0.75 + pseudoRand(i * 7.3) * 0.9,
      s: 0.0028 + pseudoRand(i * 11.2) * 0.0032,
      nearMic: i < 18,
      vx: (pseudoRand(i * 13.7) - 0.5) * 0.24,
      vy: (pseudoRand(i * 17.9) - 0.25) * 0.18,
      vz: 0.08 + pseudoRand(i * 19.1) * 0.28,
    }));
  }, []);

  // Door latch slam animation in Scene 6 (F672-F690)
  const latchProgress = rangeProgress(frame, 668, 686);
  // Talkback slams bright crimson in Scene 9 (F1081+)
  const talkbackActive = frame >= SCENES.s9Cliffhanger.start + 1;
  const talkbackPress = talkbackActive ? rangeProgress(frame, 1081, 1087) : 0;

  // Control room fluorescent flicker (empty hallway behind glass)
  const flFlicker =
    frame >= 724 && frame <= 740
      ? frame % 3 === 0
        ? 0.05
        : 0.9
      : frame > 740 && frame < 1080
        ? 0.14
        : frame >= 1080
          ? 0.32 + Math.sin(frame * 0.9) * 0.08
          : 0.55;

  // Dust burst right during Scene 3 anomaly
  const burst = rangeProgress(frame, 215, 310);

  // REC indicator blink
  const recPulse = 0.65 + 0.35 * Math.sin(frame * 0.22);
  const redEmergency =
    frame >= SCENES.s8Twist.start
      ? 0.85 + 0.25 * Math.sin(frame * 0.35)
      : frame >= SCENES.s3Anomaly.start && frame < SCENES.s5Spectrogram.start
        ? 0.65 + amp * 1.4
        : 0.4;

  // VU meter heights
  const vuBars = 6;

  return (
    <group>
      {/* Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.5, 5.5]} />
        <meshStandardMaterial color="#0b0e13" roughness={0.85} metalness={0.18} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 2.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.5, 5.5]} />
        <meshStandardMaterial color="#0a0d12" roughness={0.94} />
      </mesh>

      {/* Subtle recessed ceiling soffit LED */}
      <mesh position={[0, 2.92, -0.25]}>
        <boxGeometry args={[1.6, 0.03, 0.08]} />
        <meshStandardMaterial
          color={frame >= 900 ? "#fca5a5" : "#bae6fd"}
          emissive={frame >= 900 ? "#dc2626" : "#0ea5e9"}
          emissiveIntensity={frame >= 900 ? 0.55 : 0.65}
        />
      </mesh>

      {/* Acoustic Foam Side & Back Walls */}
      <AcousticFoamWall position={[-1.45, 1.45, 0.1]} rotation={[0, Math.PI / 2, 0]} cols={13} rows={12} />
      <AcousticFoamWall position={[1.45, 1.45, 0.1]} rotation={[0, -Math.PI / 2, 0]} cols={13} rows={12} />
      <AcousticFoamWall position={[0, 1.45, 1.55]} rotation={[0, Math.PI, 0]} cols={12} rows={12} />

      {/* Front Wall framing the heavy soundproof glass window (z = -1.25) */}
      <group position={[0, 0, -1.25]}>
        {/* Lower wall under glass */}
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[3.1, 1.16, 0.16]} />
          <meshStandardMaterial color="#12161f" roughness={0.85} metalness={0.18} />
        </mesh>
        {/* Upper header above glass */}
        <mesh position={[0, 2.66, 0]}>
          <boxGeometry args={[3.1, 0.68, 0.16]} />
          <meshStandardMaterial color="#11151d" roughness={0.85} metalness={0.18} />
        </mesh>
        {/* Left & Right wall pillars */}
        <mesh position={[-1.24, 1.75, 0]}>
          <boxGeometry args={[0.62, 1.45, 0.16]} />
          <meshStandardMaterial color="#11151d" roughness={0.85} metalness={0.18} />
        </mesh>
        <mesh position={[1.24, 1.75, 0]}>
          <boxGeometry args={[0.62, 1.45, 0.16]} />
          <meshStandardMaterial color="#11151d" roughness={0.85} metalness={0.18} />
        </mesh>

        {/* Brushed steel window frame */}
        {[
          { p: [0, 1.17, 0] as [number, number, number], s: [1.96, 0.08, 0.2] as [number, number, number] },
          { p: [0, 2.33, 0] as [number, number, number], s: [1.96, 0.08, 0.2] as [number, number, number] },
          { p: [-0.94, 1.75, 0] as [number, number, number], s: [0.08, 1.24, 0.2] as [number, number, number] },
          { p: [0.94, 1.75, 0] as [number, number, number], s: [0.08, 1.24, 0.2] as [number, number, number] },
          // Center mullion
          { p: [0.32, 1.75, 0] as [number, number, number], s: [0.045, 1.18, 0.18] as [number, number, number] },
        ].map((b, i) => (
          <mesh key={i} position={b.p}>
            <boxGeometry args={b.s} />
            <meshStandardMaterial color="#27303f" roughness={0.38} metalness={0.78} />
          </mesh>
        ))}

        {/* Soundproof double-pane glass */}
        <mesh position={[0, 1.75, 0]}>
          <planeGeometry args={[1.82, 1.12]} />
          <meshPhysicalMaterial
            color={frame >= 900 ? "#12060a" : "#071019"}
            transparent
            opacity={0.14}
            roughness={0.08}
            metalness={0.22}
            reflectivity={0.95}
          />
        </mesh>

        {/* Heavy sliding steel latch handle on right side of glass door (Scene 6!) */}
        <group position={[0.78, 1.48, 0.12]}>
          <mesh>
            <boxGeometry args={[0.14, 0.26, 0.05]} />
            <meshStandardMaterial color="#334155" roughness={0.32} metalness={0.85} />
          </mesh>
          {/* Moving lock bolt */}
          <mesh position={[-0.08 - latchProgress * 0.08, 0.03, 0.035]}>
            <boxGeometry args={[0.16, 0.035, 0.03]} />
            <meshStandardMaterial
              color={latchProgress > 0.5 ? "#f87171" : "#94a3b8"}
              emissive={latchProgress > 0.5 ? "#dc2626" : "#000000"}
              emissiveIntensity={latchProgress > 0.5 ? 0.8 : 0}
              roughness={0.25}
              metalness={0.9}
            />
          </mesh>
          {/* Rotating lever */}
          <mesh
            position={[0, -0.02, 0.04]}
            rotation={[0, 0, -latchProgress * (Math.PI / 2)]}
          >
            <boxGeometry args={[0.04, 0.18, 0.035]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.92} />
          </mesh>
        </group>

        {/* Overhead ON AIR / REC Booth Lamp */}
        <group position={[0, 2.52, 0.11]}>
          <mesh>
            <boxGeometry args={[0.48, 0.15, 0.09]} />
            <meshStandardMaterial color="#181c24" roughness={0.45} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[0.4, 0.095]} />
            <meshStandardMaterial
              color="#ff2e2e"
              emissive="#ff1a1a"
              emissiveIntensity={redEmergency * 1.9 * recPulse}
            />
          </mesh>
        </group>
      </group>

      {/* Outer Control Room behind the glass (z = -2.4 to -4.2) */}
      <group position={[0, 0, -2.55]}>
        {/* Dark back wall */}
        <mesh position={[0, 1.5, -1.35]}>
          <planeGeometry args={[4.4, 3.2]} />
          <meshStandardMaterial color="#060910" roughness={0.95} />
        </mesh>
        {/* Outer flickering fluorescent tube */}
        <mesh position={[0, 2.68, -0.25]}>
          <boxGeometry args={[1.65, 0.055, 0.07]} />
          <meshStandardMaterial
            color="#d8f0ff"
            emissive="#93c5fd"
            emissiveIntensity={flFlicker * 1.9}
          />
        </mesh>
        {/* Empty control room chair silhouettes */}
        {[-0.48, 0.42].map((cx, i) => (
          <group key={i} position={[cx, 0.72, -0.58]} rotation={[0, i === 0 ? 0.28 : -0.18, 0]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.44, 0.56, 0.08]} />
              <meshStandardMaterial color="#0e131b" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.14, 0.18]}>
              <boxGeometry args={[0.46, 0.08, 0.42]} />
              <meshStandardMaterial color="#0e131b" roughness={0.85} />
            </mesh>
          </group>
        ))}
        {/* Control console silhouette */}
        <mesh position={[0, 0.85, 0.35]}>
          <boxGeometry args={[2.2, 0.22, 0.75]} />
          <meshStandardMaterial color="#10151f" roughness={0.6} metalness={0.35} />
        </mesh>
      </group>

      {/* Studio Desk inside booth (z = -0.62) */}
      <group position={[0, 0.84, -0.62]}>
        {/* Dark walnut tabletop */}
        <mesh>
          <boxGeometry args={[2.35, 0.06, 0.78]} />
          <meshStandardMaterial color="#1c1816" roughness={0.58} metalness={0.12} />
        </mesh>
        {/* Console wedge */}
        <mesh position={[0.45, 0.08, -0.05]} rotation={[0.28, 0, 0]}>
          <boxGeometry args={[0.78, 0.12, 0.42]} />
          <meshStandardMaterial color="#151921" roughness={0.42} metalness={0.55} />
        </mesh>
        {/* Glowing amber VU meters */}
        {Array.from({ length: vuBars }, (_, i) => {
          const level = 0.02 + Math.min(0.11, (amp * 0.22 + pseudoRand(i * 5 + Math.floor(frame / 2)) * 0.03));
          return (
            <mesh
              key={i}
              position={[0.18 + i * 0.06, 0.145 + level / 2, -0.14]}
              rotation={[0.28, 0, 0]}
            >
              <boxGeometry args={[0.032, level, 0.015]} />
              <meshStandardMaterial
                color={i >= 4 ? "#ef4444" : "#f59e0b"}
                emissive={i >= 4 ? "#ef4444" : "#f59e0b"}
                emissiveIntensity={1.6}
              />
            </mesh>
          );
        })}

        {/* Physical TALKBACK Button (slams bright red in Scene 9!) */}
        <group position={[0.66, 0.155 - talkbackPress * 0.02, 0.02]} rotation={[0.28, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.17, 0.055, 0.13]} />
            <meshStandardMaterial
              color={talkbackActive ? "#ff2222" : "#3a1b1e"}
              emissive={talkbackActive ? "#ff1111" : "#7f1d1d"}
              emissiveIntensity={talkbackActive ? 3.2 : 0.35}
              roughness={0.25}
            />
          </mesh>
        </group>

        {/* Left glowing monitor screen */}
        <group position={[-0.64, 0.34, -0.16]} rotation={[0, 0.34, 0]}>
          <mesh>
            <boxGeometry args={[0.64, 0.36, 0.035]} />
            <meshStandardMaterial color="#0f141d" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.59, 0.31]} />
            <meshBasicMaterial map={monitorTex} />
          </mesh>
        </group>

        {/* Suspended Condenser Mic + Boom Arm + Pop Filter */}
        <group position={[-0.12, 0.12, 0.08]}>
          {/* Base stand */}
          <mesh position={[-0.36, 0.25, -0.12]} rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[0.015, 0.018, 0.65, 12]} />
            <meshStandardMaterial color="#1f2530" roughness={0.35} metalness={0.82} />
          </mesh>
          <mesh position={[-0.14, 0.56, 0.08]} rotation={[0.45, 0.2, 1.05]}>
            <cylinderGeometry args={[0.013, 0.013, 0.52, 12]} />
            <meshStandardMaterial color="#1f2530" roughness={0.35} metalness={0.82} />
          </mesh>
          {/* Shock mount ring */}
          <mesh position={[0.06, 0.52, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.068, 0.008, 12, 24]} />
            <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.88} />
          </mesh>
          {/* Condenser capsule body */}
          <mesh position={[0.06, 0.50, 0.22]} rotation={[0.08, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.034, 0.19, 20]} />
            <meshStandardMaterial color="#1c222e" roughness={0.32} metalness={0.84} />
          </mesh>
          {/* Brushed mesh grille */}
          <mesh position={[0.06, 0.60, 0.228]}>
            <cylinderGeometry args={[0.035, 0.035, 0.07, 18]} />
            <meshStandardMaterial color="#64748b" roughness={0.48} metalness={0.78} />
          </mesh>
          {/* Subtle red mic live LED */}
          <mesh position={[0.06, 0.48, 0.258]}>
            <sphereGeometry args={[0.007, 10, 10]} />
            <meshStandardMaterial
              color="#ff3333"
              emissive="#ff1111"
              emissiveIntensity={2.5 * recPulse}
            />
          </mesh>
          {/* Round mesh Pop-filter between mic and Meera */}
          <mesh position={[0.06, 0.56, 0.34]} rotation={[0.08, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.008, 28]} />
            <meshStandardMaterial
              color="#0e1218"
              roughness={0.82}
              transparent
              opacity={0.78}
            />
          </mesh>
          <mesh position={[0.06, 0.56, 0.34]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.086, 0.006, 10, 28]} />
            <meshStandardMaterial color="#2a3240" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Atmospheric floating dust motes (pop-filter burst in Scene 3!) */}
      {dustParticles.map((p, i) => {
        const bx = p.nearMic ? p.vx * burst : 0;
        const by = p.nearMic ? p.vy * burst : 0;
        const bz = p.nearMic ? p.vz * burst : 0;
        return (
          <mesh
            key={i}
            position={[
              p.x + bx + Math.sin(frame * 0.018 + i) * 0.03,
              p.y + by + Math.cos(frame * 0.014 + i * 1.7) * 0.025,
              p.z + bz,
            ]}
          >
            <sphereGeometry args={[p.s, 6, 6]} />
            <meshBasicMaterial
              color={p.nearMic && burst > 0.05 ? "#fca5a5" : "#94a3b8"}
              transparent
              opacity={p.nearMic && burst > 0.05 ? 0.72 * (1 - burst * 0.35) : 0.28}
            />
          </mesh>
        );
      })}
    </group>
  );
};
