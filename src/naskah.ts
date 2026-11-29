// Format naskah: satu file JSON di folder konten/ = satu video.
// Pipeline (scripts/produksi.mjs) melengkapi field "audio", "durasi" dan "volume"
// sebelum dirender, jadi saat menulis naskah cukup isi teks dan tampilannya.

export type Transisi = "potong" | "fade" | "geser" | "zoom";

export type Ekspresi = "biasa" | "senang" | "kaget" | "merem";

export type Latar =
  | { warna: string; warna2?: string }
  | { gambar: string } // path di dalam public/, mis. "aset/foto.jpg"
  | { video: string; mulai?: number; suaraAsli?: number }; // detik mulai, volume 0..1

export type Adegan = {
  /** Kalimat yang diucapkan voice over dan ditampilkan sebagai caption. */
  teks: string;
  /** Teks besar di layar (opsional), beda dari yang diucapkan. */
  judulLayar?: string;
  latar?: Latar;
  /** null = tokoh tidak tampil di adegan ini. */
  tokoh?: { ekspresi?: Ekspresi; miring?: number } | null;
  transisi?: Transisi;
  /** Detik. Kalau kosong, dihitung dari panjang suara atau jumlah kata. */
  durasi?: number;
  /** Diisi pipeline: file suara di public/ dan volume per frame (0..1). */
  audio?: string;
  volume?: number[];
};

export type Naskah = {
  judul: string;
  /** Teks pendek untuk sampul/thumbnail, maksimal 3 kata. */
  sampul?: string;
  warnaAksen?: string;
  deskripsi?: string;
  tagar?: string[];
  /** File musik di public/, mis. "musik/latar.mp3". */
  musik?: string;
  volumeMusik?: number;
  adegan: Adegan[];
};

export const FPS = 30;

/** Kecepatan bicara untuk menaksir durasi kalau tidak ada file suara. */
const KATA_PER_DETIK = 2.6;

export const durasiAdegan = (a: Adegan): number => {
  if (a.durasi && a.durasi > 0) return a.durasi;
  const kata = a.teks.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1.5, kata / KATA_PER_DETIK + 0.4);
};

export const frameAdegan = (a: Adegan) => Math.round(durasiAdegan(a) * FPS);

export const totalFrame = (n: Naskah) =>
  Math.max(1, n.adegan.reduce((s, a) => s + frameAdegan(a), 0));
