import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BLACK_CUT_FRAME, FPS, getActiveCaption, getAudioAmp, getSceneNumber, rangeProgress } from "./timeline";

export const CinematicOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const amp = getAudioAmp(frame);
  const scene = getSceneNumber(frame);
  const caption = getActiveCaption(frame);

  // Hard black slam on third tap (F1189-F1200)
  const isBlackCut = frame >= BLACK_CUT_FRAME;

  // Dramatic flash pulses on horror stings
  const stingFlash =
    (frame >= 0 && frame <= 8 ? 0.55 * (1 - frame / 8) : 0) +
    (frame >= 675 && frame <= 684 ? 0.42 * (1 - (frame - 675) / 9) : 0) +
    (frame >= 900 && frame <= 914 ? 0.65 * (1 - (frame - 900) / 14) : 0) +
    (frame >= 1114 && frame <= 1120 ? 0.25 * (1 - (frame - 1114) / 6) : 0) +
    (frame >= 1137 && frame <= 1143 ? 0.32 * (1 - (frame - 1137) / 6) : 0) +
    (frame >= 1184 && frame <= 1188 ? 0.55 : 0);

  // Timecode flips from 02:00:xx to 02:12:xx on Scene 5+ twist reveal!
  const sec = Math.floor(frame / FPS);
  const fr = frame % FPS;
  const isFutureTime = frame >= 980;
  const timecode = isFutureTime
    ? `28 DEC  02:12:${String(sec).padStart(2, "0")}:${String(fr).padStart(2, "0")}`
    : `27 DEC  02:00:${String(sec).padStart(2, "0")}:${String(fr).padStart(2, "0")}`;

  // Opening compact Hindi episode stamp (top safe zone, does not obscure hook!)
  const titleOpacity =
    frame < 68
      ? interpolate(frame, [0, 8, 52, 68], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const isRedCaption =
    caption?.fx === "whisper" || caption?.fx === "future_distort" || caption?.fx === "talkback";

  const recBlink = Math.sin(frame * 0.26) > -0.2 ? 1 : 0.22;

  // Brief end card appearing cleanly over pure black after third tap
  const endCardOpacity = isBlackCut ? rangeProgress(frame, BLACK_CUT_FRAME, BLACK_CUT_FRAME + 6) : 0;

  // Subtle horizontal glitch tear on high-energy hits
  const glitchOffset =
    frame >= 900 && frame <= 925 && frame % 3 === 0
      ? (frame % 2 === 0 ? 6 : -6)
      : frame >= 1181 && frame < BLACK_CUT_FRAME
        ? (frame % 2 === 0 ? 8 : -8)
        : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "'NotoDeva', monospace, sans-serif" }}>
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 44%, rgba(2,4,9,0.72) 86%, rgba(0,0,0,0.92) 100%)",
        }}
      />

      {/* Subtle crimson danger wash during twist & anomaly (preserves rich black contrast) */}
      {(frame >= 900 || (frame >= 220 && frame < 330)) && !isBlackCut && (
        <AbsoluteFill
          style={{
            background:
              frame >= 900 && frame < 1080
                ? `rgba(185, 28, 28, ${0.04 + amp * 0.08})`
                : `rgba(185, 28, 28, ${0.02 + amp * 0.04})`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Subtle cinema scanlines */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)",
          opacity: 0.45,
        }}
      />

      {/* Horror sting flash */}
      {stingFlash > 0 && !isBlackCut && (
        <AbsoluteFill
          style={{
            backgroundColor: frame >= 900 && frame <= 914 ? "#dc2626" : "#ffffff",
            opacity: Math.min(0.6, stingFlash),
          }}
        />
      )}

      {/* Top Recording HUD (respects YouTube Shorts top safe zone) */}
      {!isBlackCut && (
        <div
          style={{
            position: "absolute",
            top: 86,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#e2e8f0",
            fontFamily: "monospace",
            fontSize: 22,
            letterSpacing: 2,
            textShadow: "0 2px 10px rgba(0,0,0,0.9)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: "#ef4444",
                boxShadow: "0 0 14px #ef4444",
                opacity: recBlink,
              }}
            />
            <span style={{ color: "#f87171", fontWeight: 700 }}>REC</span>
            <span style={{ opacity: 0.6 }}>|</span>
            <span style={{ color: isFutureTime ? "#fca5a5" : "#bae6fd", fontWeight: 700 }}>
              {timecode}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                fontSize: 18,
                padding: "4px 10px",
                border: "1px solid rgba(248,113,113,0.55)",
                borderRadius: 6,
                backgroundColor: "rgba(15,23,42,0.55)",
                color: "#fca5a5",
                fontWeight: 700,
              }}
            >
              KAALI RAAT
            </span>
          </div>
        </div>
      )}

      {/* Compact Episode Title Stamp (F0-F68) */}
      {titleOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            top: 158,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: titleOpacity,
            transform: `translateX(${glitchOffset}px)`,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "8px 28px",
              borderRadius: 999,
              border: "1.5px solid rgba(239,68,68,0.75)",
              backgroundColor: "rgba(9, 13, 22, 0.72)",
              boxShadow: "0 0 24px rgba(239,68,68,0.32)",
            }}
          >
            <span
              style={{
                color: "#f8fafc",
                fontSize: 42,
                fontWeight: 700,
                letterSpacing: 1,
                textShadow: "0 0 18px rgba(239,68,68,0.65)",
              }}
            >
              तीसरा कान
            </span>
            <span
              style={{
                marginLeft: 14,
                fontFamily: "monospace",
                fontSize: 22,
                color: "#f87171",
                fontWeight: 700,
                letterSpacing: 2,
              }}
            >
              EP 01
            </span>
          </div>
        </div>
      )}

      {/* Corner camera framing brackets */}
      {!isBlackCut && (
        <>
          {[
            { top: 68, left: 40, borderTop: "3px solid rgba(226,232,240,0.45)", borderLeft: "3px solid rgba(226,232,240,0.45)" },
            { top: 68, right: 40, borderTop: "3px solid rgba(226,232,240,0.45)", borderRight: "3px solid rgba(226,232,240,0.45)" },
            { bottom: 260, left: 40, borderBottom: "3px solid rgba(226,232,240,0.32)", borderLeft: "3px solid rgba(226,232,240,0.32)" },
            { bottom: 260, right: 40, borderBottom: "3px solid rgba(226,232,240,0.32)", borderRight: "3px solid rgba(226,232,240,0.32)" },
          ].map((st, i) => (
            <div key={i} style={{ position: "absolute", width: 34, height: 34, ...st }} />
          ))}
        </>
      )}

      {/* Micro scene label bottom-left above Shorts caption zone */}
      {!isBlackCut && (
        <div
          style={{
            position: "absolute",
            bottom: 274,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "monospace",
            fontSize: 18,
            color: "rgba(203,213,225,0.68)",
            letterSpacing: 1.5,
          }}
        >
          <span>48kHz / 24-BIT  •  CH-0{scene >= 5 ? "2" : "1"}</span>
          <span>PART 1  •  0{scene}/09</span>
        </div>
      )}

      {/* Crisp Hindi Subtitle Card (above YouTube Shorts bottom UI!) */}
      {caption && !isBlackCut && (
        <div
          style={{
            position: "absolute",
            bottom: 340,
            left: 54,
            right: 54,
            display: "flex",
            justifyContent: "center",
            transform: `translateX(${glitchOffset}px)`,
          }}
        >
          <div
            style={{
              maxWidth: 960,
              padding: "18px 30px",
              borderRadius: 18,
              backgroundColor: isRedCaption ? "rgba(42, 6, 10, 0.86)" : "rgba(6, 10, 18, 0.80)",
              border: isRedCaption
                ? "2px solid rgba(239, 68, 68, 0.88)"
                : "1.5px solid rgba(148, 163, 184, 0.35)",
              boxShadow: isRedCaption
                ? "0 8px 36px rgba(220, 38, 38, 0.42)"
                : "0 10px 30px rgba(0, 0, 0, 0.72)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 44,
                lineHeight: 1.38,
                fontWeight: 700,
                color: isRedCaption ? "#fecaca" : "#f8fafc",
                textShadow: isRedCaption
                  ? "0 0 18px rgba(239,68,68,0.85), 0 3px 10px rgba(0,0,0,0.95)"
                  : "0 3px 12px rgba(0,0,0,0.95)",
              }}
            >
              {caption.caption}
            </div>
          </div>
        </div>
      )}

      {/* Hard slam to black on 3rd tap (F1189–F1200) */}
      {isBlackCut && (
        <AbsoluteFill
          style={{
            backgroundColor: "#000000",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              opacity: endCardOpacity,
              fontSize: 72,
              fontWeight: 700,
              color: "#f8fafc",
              textShadow: "0 0 34px rgba(239,68,68,0.75)",
            }}
          >
            तीसरा कान
          </div>
          <div
            style={{
              opacity: endCardOpacity,
              fontFamily: "monospace",
              fontSize: 30,
              letterSpacing: 6,
              color: "#ef4444",
              fontWeight: 700,
            }}
          >
            PART 2 COMING SOON
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
