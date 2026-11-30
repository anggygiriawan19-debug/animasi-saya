# Pabrik Konten Vertikal

Alat otomasi video pendek 1080×1920 (Shorts, Reels, TikTok): link viral atau ide → naskah →
voice over → video dengan tokoh animasi, caption per kata, teks besar, transisi → MP4 + sampul +
teks posting.

## Alur

```
1. Bahan      link viral  ──>  scripts/dari_link.py  ──>  konten/sumber/<id>.md
              video/foto sendiri ──> taruh di public/aset/
2. Naskah     minta Claude: "/yt-script buat naskah dari konten/sumber/<id>.md,
              simpan sebagai konten/<nama>.json"   (atau tulis sendiri, lihat konten/contoh.json)
3. Produksi   npm run produksi -- konten/<nama>.json
4. Hasil      out/<nama>/video.mp4 · sampul.png · posting.txt
5. Upload     manual ke YouTube / Facebook / Instagram / TikTok
```

## Perintah

```bash
npm run dari-link -- "https://www.youtube.com/shorts/XXXX"   # bedah video viral
npm run produksi -- konten/contoh.json                       # satu video
npm run produksi -- konten/*.json                            # semua naskah sekaligus
npm run produksi -- konten/x.json --tanpa-suara              # tanpa voice over
npm run produksi -- konten/x.json --suara=id+f3              # suara espeak lain
npm run dev                                                  # Remotion Studio (preview)
```

## Instalasi di komputer sendiri

Butuh: Git, Node.js 20+, ffmpeg, Python 3 + yt-dlp, dan espeak-ng (voice over gratis).

**Windows** (PowerShell):

```powershell
winget install Git.Git OpenJS.NodeJS.LTS Gyan.FFmpeg Python.Python.3.12
pip install yt-dlp
```

espeak-ng: unduh installer `.msi` dari https://github.com/espeak-ng/espeak-ng/releases lalu pasang
(folder bawaan `C:\Program Files\eSpeak NG` dikenali otomatis). Tutup dan buka lagi PowerShell
setelah instalasi. Di Windows, jalankan skrip link viral dengan `python scripts/dari_link.py LINK`.

**Mac** (pakai [Homebrew](https://brew.sh)):

```bash
brew install git node ffmpeg espeak-ng yt-dlp
```

**Linux (Ubuntu/Debian)**:

```bash
sudo apt install git nodejs npm ffmpeg espeak-ng python3-pip && pip install yt-dlp
```

Lalu ambil proyeknya dan buat video pertama:

```bash
git clone https://github.com/anggygiriawan19-debug/animasi-saya
cd animasi-saya
npm i
npm run produksi -- konten/contoh.json
```

Render pertama mengunduh browser Chromium khusus Remotion (sekali saja, ~100 MB). Hasilnya ada di
folder `out/contoh/` di dalam proyek: `video.mp4`, `sampul.png`, `posting.txt`.

## Format naskah (konten/*.json)

```json
{
  "judul": "Judul video untuk posting",
  "sampul": "MAKS 3 KATA",
  "warnaAksen": "#F5C518",
  "deskripsi": "Deskripsi untuk posting",
  "tagar": ["tagar1", "tagar2"],
  "musik": "musik/latar.mp3",
  "volumeMusik": 0.12,
  "adegan": [
    {
      "teks": "Kalimat yang diucapkan dan jadi caption.",
      "judulLayar": "TEKS BESAR",
      "tokoh": { "ekspresi": "kaget", "miring": 6 },
      "latar": { "warna": "#123A6B", "warna2": "#0B1A3A" },
      "transisi": "geser"
    }
  ]
}
```

| Field per adegan | Pilihan |
| --- | --- |
| `tokoh.ekspresi` | `biasa`, `senang` (melompat), `kaget` (bergetar), `merem` |
| `tokoh` | `null` untuk menyembunyikan tokoh (mis. saat latar video sendiri) |
| `latar` | `{ "warna", "warna2" }` gradien · `{ "gambar": "aset/x.jpg" }` · `{ "video": "aset/x.mp4", "mulai": 3, "suaraAsli": 0.5 }` |
| `transisi` | `potong`, `fade`, `geser`, `zoom` |
| `durasi` | detik; kalau kosong dihitung dari panjang suara |
| `audio` | rekaman suara sendiri di `public/`, mis. `"suara/01.mp3"` (menggantikan suara AI) |

File gambar, video, musik dan rekaman suara ditaruh di folder `public/`, lalu ditulis path-nya
relatif dari `public/`.

## Batasan yang perlu diketahui

- **Suara gratis (espeak-ng) terdengar robotik.** Untuk suara natural, rekam sendiri dan isi
  `audio`, atau nanti sambungkan layanan TTS berbayar (ElevenLabs, Google, OpenAI).
- **Belum ada klip video buatan AI (Veo dll.)** karena butuh API key berbayar. Latar sekarang:
  warna, gambar, atau video sendiri.
- **Belum auto-posting.** Upload manual pakai `posting.txt`. Auto-posting butuh login OAuth ke
  tiap platform.
- **YouTube sering memblokir server cloud**, jadi `dari_link.py` paling andal dijalankan dari
  komputer sendiri.
- **Aturan monetisasi YouTube** (sejak Juli 2025) menolak konten "inauthentic": produksi massal
  yang berulang atau tiruan video orang lain. Pakai link viral untuk belajar struktur, lalu tulis
  naskah sendiri; jangan banjiri channel dengan variasi yang nyaris sama.

## Skill YouTube untuk Claude

Folder `.claude/skills/` berisi 11 skill dari
[youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill) (MIT, lisensi di
`.claude/skills/LICENSE-youtube-agent-skill`). Otomatis aktif saat repo ini dibuka di Claude Code:
`/yt-script`, `/yt-package`, `/yt-shorts`, `/yt-seo`, `/yt-viral`, `/yt-edit`, `/yt-retention`,
`/yt-chapters`, `/yt-comment`, `/yt-plan`, `/yt-audit`.

Isi profil suara sekali: salin `.claude/skills/voice.template.md` ke `~/.claude/youtube/voice.md`
dan lengkapi (atau kirim 3 video Anda ke Claude dan minta dibuatkan).
