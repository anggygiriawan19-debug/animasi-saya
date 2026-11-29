import { Composition, Still } from "remotion";
import { naskahContoh } from "./contoh";
import { FPS, totalFrame, type Naskah } from "./naskah";
import { Sampul } from "./Sampul";
import { Video } from "./Video";

const LEBAR = 1080;
const TINGGI = 1920;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Video"
        component={Video}
        durationInFrames={totalFrame(naskahContoh)}
        fps={FPS}
        width={LEBAR}
        height={TINGGI}
        defaultProps={naskahContoh}
        calculateMetadata={({ props }: { props: Naskah }) => ({
          durationInFrames: totalFrame(props),
        })}
      />
      <Still id="Sampul" component={Sampul} width={LEBAR} height={TINGGI} defaultProps={naskahContoh} />
    </>
  );
};
