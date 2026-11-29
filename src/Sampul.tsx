import { AbsoluteFill } from "remotion";
import { FONT, useFontLokal } from "./fonts";
import type { Naskah } from "./naskah";
import { Tokoh } from "./Tokoh";

// Thumbnail 1080x1920: teks sampul (maks 3 kata) + tokoh dengan ekspresi kaget.
export const Sampul: React.FC<Naskah> = (naskah) => {
  useFontLokal();
  const aksen = naskah.warnaAksen ?? "#F5C518";
  const teks = naskah.sampul ?? naskah.judul.split(/\s+/).slice(0, 3).join(" ");

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1E4A8C, #0B1A3A 70%)" }}>
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 170,
          lineHeight: 0.95,
          color: aksen,
          textTransform: "uppercase",
          WebkitTextStroke: "22px #000",
          paintOrder: "stroke fill",
          transform: "rotate(-3deg)",
        }}
      >
        {teks}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 720,
          display: "flex",
          justifyContent: "center",
          transform: "scale(0.85)",
          transformOrigin: "50% 0%",
        }}
      >
        <Tokoh mulut={0.7} mata miring={-8} naik={0} />
      </div>
    </AbsoluteFill>
  );
};
