import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

export const FONT = "InterLokal";

const FILES: Array<[string, string]> = [
  ["700", "fonts/Inter-Bold.otf"],
  ["900", "fonts/Inter-Black.otf"],
];

let dimuat: Promise<void> | null = null;

const muat = () => {
  if (!dimuat) {
    dimuat = Promise.all(
      FILES.map(([weight, file]) =>
        new FontFace(FONT, `url(${staticFile(file)})`, { weight }).load(),
      ),
    ).then((faces) => {
      faces.forEach((f) => document.fonts.add(f));
    });
  }
  return dimuat;
};

/** Tahan render sampai font lokal selesai dimuat, supaya frame pertama tidak pakai font cadangan. */
export const useFontLokal = () => {
  const [handle] = useState(() => delayRender("Memuat font"));
  useEffect(() => {
    muat()
      .then(() => continueRender(handle))
      .catch((e) => cancelRender(e));
  }, [handle]);
};
