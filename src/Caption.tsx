import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "./fonts";

const KATA_PER_POTONG = 3;

type Props = {
  teks: string;
  /** Berapa frame kalimat ini diucapkan. */
  frameBicara: number;
  aksen: string;
};

// Caption gaya Shorts: 3 kata sekali tampil, kata yang sedang diucapkan diberi warna aksen.
export const Caption: React.FC<Props> = ({ teks, frameBicara, aksen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const kata = teks.trim().split(/\s+/).filter(Boolean);
  if (kata.length === 0) return null;

  const perKata = Math.max(1, frameBicara / kata.length);
  const aktif = Math.min(kata.length - 1, Math.floor(frame / perKata));
  const potong = Math.floor(aktif / KATA_PER_POTONG);
  const awal = potong * KATA_PER_POTONG;
  const tampil = kata.slice(awal, awal + KATA_PER_POTONG);

  const mulaiPotong = awal * perKata;
  const pop = spring({ frame: frame - mulaiPotong, fps, config: { damping: 12, stiffness: 180 } });
  const skala = interpolate(pop, [0, 1], [0.8, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1430,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 22px",
        transform: `scale(${skala})`,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 92,
        lineHeight: 1.15,
        textTransform: "uppercase",
        textAlign: "center",
      }}
    >
      {tampil.map((k, i) => (
        <span
          key={awal + i}
          style={{
            color: awal + i === aktif ? aksen : "#FFFFFF",
            WebkitTextStroke: "14px #000000",
            paintOrder: "stroke fill",
          }}
        >
          {k}
        </span>
      ))}
    </div>
  );
};
