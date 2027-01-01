import { Composition, Folder } from "remotion";
import { TeesraKaanPart1 } from "./episodes/teesra-kaan/TeesraKaanPart1";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="KAALI-RAAT">
        <Composition
          id="TeesraKaanPart1"
          component={TeesraKaanPart1}
          durationInFrames={1200}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};
