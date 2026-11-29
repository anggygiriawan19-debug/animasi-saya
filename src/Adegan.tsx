import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Caption } from "./Caption";
import { FONT } from "./fonts";
import type { Adegan as AdeganT, Latar } from "./naskah";
import { Tokoh } from "./Tokoh";

const LAMA_TRANSISI = 10; // frame

const LatarAdegan: React.FC<{ latar?: Latar; durasi: number }> = ({ latar, durasi }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Ken Burns pelan untuk gambar dan video.
  const zoom = interpolate(frame, [0, durasi], [1, 1.12], { extrapolateRight: "clamp" });

  if (latar && "gambar" in latar) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <Img
          src={staticFile(latar.gambar)}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      </AbsoluteFill>
    );
  }
  if (latar && "video" in latar) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <OffthreadVideo
          src={staticFile(latar.video)}
          trimBefore={Math.round((latar.mulai ?? 0) * fps)}
          volume={latar.suaraAsli ?? 0}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      </AbsoluteFill>
    );
  }
  const w1 = latar?.warna ?? "#13284F";
  const w2 = latar?.warna2 ?? "#0B1A3A";
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${w1}, ${w2} 75%)` }} />;
};

const JudulLayar: React.FC<{ teks: string; aksen: string }> = ({ teks, aksen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const masuk = spring({ frame: frame - 4, fps, config: { damping: 10, stiffness: 160 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 230,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          transform: `scale(${masuk}) rotate(-3deg)`,
          background: aksen,
          color: "#0B1A3A",
          fontFamily: FONT,
          fontWeight: 900,
          // Teks panjang dikecilkan supaya tetap satu baris.
          fontSize: Math.min(110, Math.floor(1150 / Math.max(1, teks.length))),
          whiteSpace: "nowrap",
          padding: "14px 44px",
          borderRadius: 24,
          boxShadow: "0 18px 0 rgba(0,0,0,0.35)",
          textTransform: "uppercase",
          maxWidth: 940,
          textAlign: "center",
          lineHeight: 1.05,
        }}
      >
        {teks}
      </div>
    </div>
  );
};

type Props = {
  adegan: AdeganT;
  urutan: number;
  durasi: number; // frame
  aksen: string;
};

export const Adegan: React.FC<Props> = ({ adegan, urutan, durasi, aksen }) => {
  const frame = useCurrentFrame();

  // Transisi masuk
  const t = interpolate(frame, [0, LAMA_TRANSISI], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const jenis = urutan === 0 ? "potong" : (adegan.transisi ?? "fade");
  const gaya: React.CSSProperties =
    jenis === "fade"
      ? { opacity: t }
      : jenis === "geser"
        ? { transform: `translateX(${(1 - t) * 100}%)` }
        : jenis === "zoom"
          ? { opacity: t, transform: `scale(${1.25 - 0.25 * t})` }
          : {};

  // Mulut: ikut volume suara kalau ada, kalau tidak bergerak selama durasi bicara.
  const frameBicara = adegan.volume ? adegan.volume.length : Math.max(1, durasi - 8);
  let mulut = 0;
  if (adegan.volume) {
    mulut = Math.min(1, (adegan.volume[frame] ?? 0) * 1.6);
  } else if (frame < frameBicara) {
    mulut = 0.15 + 0.6 * Math.abs(Math.sin(frame * 0.45));
  }

  // Ekspresi
  const ekspresi = adegan.tokoh?.ekspresi ?? "biasa";
  const kedip = (frame + urutan * 37) % 95 < 4;
  const mata = ekspresi !== "merem" && !kedip;
  let naik = Math.sin(frame / 14) * 8;
  let geserX = 0;
  let miring = adegan.tokoh?.miring ?? 0;
  if (ekspresi === "senang") {
    naik = Math.abs(Math.sin(frame / 6)) * 26;
    miring += Math.sin(frame / 8) * 4;
  }
  if (ekspresi === "kaget") {
    const guncang = interpolate(frame, [0, 14], [1, 0], { extrapolateRight: "clamp" });
    geserX = Math.sin(frame * 2.2) * 14 * guncang;
    naik += 30 * guncang;
    mulut = Math.max(mulut, 0.5 * guncang);
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", ...gaya }}>
      <LatarAdegan latar={adegan.latar} durasi={durasi} />
      {adegan.tokoh !== null && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 520,
            display: "flex",
            justifyContent: "center",
            transform: `translateX(${geserX}px) scale(0.72)`,
            transformOrigin: "50% 0%",
          }}
        >
          <Tokoh mulut={mulut} mata={mata} miring={miring} naik={naik} />
        </div>
      )}
      {adegan.judulLayar && <JudulLayar teks={adegan.judulLayar} aksen={aksen} />}
      <Caption teks={adegan.teks} frameBicara={frameBicara} aksen={aksen} />
      {adegan.audio && <Audio src={staticFile(adegan.audio)} />}
    </AbsoluteFill>
  );
};
