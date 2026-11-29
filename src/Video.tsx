import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Adegan } from "./Adegan";
import { useFontLokal } from "./fonts";
import { frameAdegan, type Naskah } from "./naskah";

const BilahProgres: React.FC<{ aksen: string }> = ({ aksen }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, background: "rgba(255,255,255,0.15)" }}>
      <div style={{ width: `${(frame / durationInFrames) * 100}%`, height: "100%", background: aksen }} />
    </div>
  );
};

export const Video: React.FC<Naskah> = (naskah) => {
  useFontLokal();
  const aksen = naskah.warnaAksen ?? "#F5C518";

  let mulai = 0;
  const urutan = naskah.adegan.map((a, i) => {
    const durasi = frameAdegan(a);
    const el = (
      <Sequence key={i} from={mulai} durationInFrames={durasi} name={`Adegan ${i + 1}`}>
        <Adegan adegan={a} urutan={i} durasi={durasi} aksen={aksen} />
      </Sequence>
    );
    mulai += durasi;
    return el;
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1A3A" }}>
      {urutan}
      <BilahProgres aksen={aksen} />
      {naskah.musik && <Audio src={staticFile(naskah.musik)} volume={naskah.volumeMusik ?? 0.12} loop />}
    </AbsoluteFill>
  );
};
