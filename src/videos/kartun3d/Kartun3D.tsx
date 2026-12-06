// Kartun3D.tsx — komposisi "Si Penyapu" (The Little Sweeper).
// Lapisan akhir: grade (dingin->hangat mengikuti cerita), vignette,
// grain halus, dan cut flash + punch kecil di setiap cut supaya
// rasa editing cepatnya terasa. TIDAK ada caption/label/title card
// di dalam video (aturan skill cartoon-3d-short).

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { World3D } from "./world";
import { envAt, isCut } from "./story";

const VIGNETTE =
  "radial-gradient(125% 80% at 50% 45%, rgba(0,0,0,0) 40%, rgba(10,12,18,0.42) 76%, rgba(6,8,12,0.74) 100%)";

export const Kartun3D: React.FC = () => {
  const frame = useCurrentFrame();
  const env = envAt(frame);
  const cut = isCut(frame);
  const warm = env.warm;
  const punch = 1 + cut * 0.009;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0d12" }}>
      <AbsoluteFill style={{ transform: "scale(" + punch + ")" }}>
        <World3D frame={frame} />
      </AbsoluteFill>
      {/* grade dingin (kota kelabu) */}
      <AbsoluteFill
        style={{
          backgroundColor: "#24384f",
          opacity: 0.2 * (1 - warm),
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />
      {/* grade hangat (payoff hijau/emas) */}
      <AbsoluteFill
        style={{
          backgroundColor: "#ffab5e",
          opacity: 0.22 * warm,
          mixBlendMode: "soft-light",
          pointerEvents: "none",
        }}
      />
      {/* vignette + kontras tepi */}
      <AbsoluteFill
        style={{ backgroundImage: VIGNETTE, pointerEvents: "none" }}
      />
      {/* grain halus (statis, murah) */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.05) 1px, rgba(0,0,0,0) 1px)",
          backgroundSize: "3px 3px",
          opacity: 0.55,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
      {/* cut flash + pop */}
      <AbsoluteFill
        style={{
          backgroundColor: "#ffffff",
          opacity: cut * 0.05,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
