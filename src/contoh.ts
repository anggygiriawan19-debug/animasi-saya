import type { Naskah } from "./naskah";

// Naskah bawaan untuk Remotion Studio. Video sungguhan dibuat dari konten/*.json.
export const naskahContoh: Naskah = {
  judul: "3 Kebiasaan Kecil yang Bikin Hemat",
  sampul: "HEMAT 1 JUTA",
  warnaAksen: "#F5C518",
  adegan: [
    {
      teks: "Kamu boros bukan karena gaji kecil.",
      judulLayar: "BUKAN GAJI",
      tokoh: { ekspresi: "kaget" },
      transisi: "potong",
    },
    {
      teks: "Tapi karena tiga kebiasaan kecil ini.",
      tokoh: { ekspresi: "biasa", miring: -6 },
      transisi: "zoom",
    },
    {
      teks: "Satu, catat semua jajan selama seminggu.",
      judulLayar: "1. CATAT",
      latar: { warna: "#123A6B", warna2: "#0B1A3A" },
      tokoh: { ekspresi: "senang", miring: 6 },
      transisi: "geser",
    },
  ],
};
