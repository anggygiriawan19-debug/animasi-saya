#!/usr/bin/env node
// Produksi otomatis: naskah JSON -> voice over -> video MP4 + sampul PNG + teks posting.
//
//   node scripts/produksi.mjs konten/contoh.json            # satu naskah
//   node scripts/produksi.mjs konten/*.json                 # banyak sekaligus
//   node scripts/produksi.mjs konten/x.json --tanpa-suara   # tanpa voice over
//   node scripts/produksi.mjs konten/x.json --suara=id+f3   # pilih suara espeak-ng
//
// Hasil ada di out/<nama-naskah>/: video.mp4, sampul.png, posting.txt, props.json

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const FPS = 30;
const AKAR = resolve(import.meta.dirname, "..");
const CHROMIUM = "/opt/pw-browsers/chromium";

const argv = process.argv.slice(2);
const tanpaSuara = argv.includes("--tanpa-suara");
const suara = (argv.find((a) => a.startsWith("--suara=")) ?? "--suara=id+m3").split("=")[1];
const files = argv.filter((a) => !a.startsWith("--"));

if (files.length === 0) {
  console.log("Pakai: node scripts/produksi.mjs konten/nama.json [--tanpa-suara] [--suara=id+f3]");
  process.exit(1);
}

const WINDOWS = process.platform === "win32";
const jalan = (cmd) => spawnSync(cmd, ["--version"], { stdio: "ignore" }).status === 0;
// Di Windows, installer espeak-ng tidak selalu menambahkannya ke PATH.
const ESPEAK = ["espeak-ng", "C:\\Program Files\\eSpeak NG\\espeak-ng.exe", "C:\\Program Files (x86)\\eSpeak NG\\espeak-ng.exe"].find(jalan);
const punyaEspeak = Boolean(ESPEAK);
if (!tanpaSuara && !punyaEspeak) {
  console.log("! espeak-ng tidak ditemukan, video dibuat tanpa voice over. Lihat PANDUAN.md bagian instalasi.");
}

const durasiAudio = (file) =>
  parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file])
      .toString()
      .trim(),
  );

// Volume per frame (0..1) dari file suara, untuk menggerakkan mulut tokoh.
const volumePerFrame = (file) => {
  const RATE = 8000;
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(RATE), "-f", "s16le", "-"], {
    maxBuffer: 1 << 28,
  });
  const sampel = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  const perFrame = RATE / FPS;
  const hasil = [];
  for (let i = 0; i < sampel.length; i += perFrame) {
    let jumlah = 0;
    const akhir = Math.min(sampel.length, i + perFrame);
    for (let j = i; j < akhir; j++) jumlah += (sampel[j] / 32768) ** 2;
    hasil.push(Math.sqrt(jumlah / Math.max(1, akhir - i)));
  }
  const puncak = Math.max(0.0001, ...hasil);
  return hasil.map((v) => Math.round((v / puncak) * 100) / 100);
};

const remotion = (args) => {
  const extra = existsSync(CHROMIUM) ? [`--browser-executable=${CHROMIUM}`] : [];
  const r = spawnSync("npx", ["remotion", ...args, ...extra, "--log=error"].map((a) => (WINDOWS ? `"${a}"` : a)), {
    cwd: AKAR,
    stdio: "inherit",
    shell: WINDOWS, // npx di Windows adalah npx.cmd
  });
  if (r.status !== 0) throw new Error(`remotion ${args[0]} gagal`);
};

const teksPosting = (n) => {
  const tagar = (n.tagar ?? []).map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ");
  return [
    `JUDUL:\n${n.judul}`,
    `\nDESKRIPSI:\n${n.deskripsi ?? n.adegan.map((a) => a.teks).join(" ")}`,
    tagar ? `\nTAGAR:\n${tagar}` : "",
  ].join("\n");
};

for (const file of files) {
  const nama = basename(file).replace(/\.json$/i, "");
  console.log(`\n== ${nama}`);
  const naskah = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(naskah.adegan) || naskah.adegan.length === 0) {
    console.log("  lewati: naskah tidak punya adegan");
    continue;
  }

  const keluar = join(AKAR, "out", nama);
  mkdirSync(keluar, { recursive: true });

  // 1. Voice over per adegan (disimpan di public/ supaya bisa dibaca Remotion)
  const folderSuara = join(AKAR, "public", "generated", nama);
  rmSync(folderSuara, { recursive: true, force: true });
  if (!tanpaSuara && punyaEspeak) {
    mkdirSync(folderSuara, { recursive: true });
    naskah.adegan.forEach((a, i) => {
      if (a.audio) return; // sudah ada rekaman sendiri
      const wav = join(folderSuara, `${String(i + 1).padStart(2, "0")}.wav`);
      execFileSync(ESPEAK, ["-v", suara, "-s", "165", "-p", "45", "-w", wav, a.teks]);
      a.audio = `generated/${nama}/${basename(wav)}`;
    });
  }

  // 2. Durasi + data mulut dari tiap file suara
  naskah.adegan.forEach((a) => {
    if (!a.audio) return;
    const path = join(AKAR, "public", a.audio);
    a.volume = volumePerFrame(path);
    if (!a.durasi) a.durasi = Math.round((durasiAudio(path) + 0.35) * 100) / 100;
  });

  const props = join(keluar, "props.json");
  writeFileSync(props, JSON.stringify(naskah));

  // 3. Render
  remotion(["render", "src/index.ts", "Video", join(keluar, "video.mp4"), `--props=${props}`]);
  remotion(["still", "src/index.ts", "Sampul", join(keluar, "sampul.png"), `--props=${props}`]);
  writeFileSync(join(keluar, "posting.txt"), teksPosting(naskah));

  const detik = naskah.adegan.reduce((s, a) => s + (a.durasi ?? 0), 0);
  console.log(`  selesai: out/${nama}/video.mp4${detik ? ` (~${detik.toFixed(1)} detik)` : ""}`);
}
