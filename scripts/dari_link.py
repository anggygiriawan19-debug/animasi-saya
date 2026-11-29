#!/usr/bin/env python3
"""dari_link.py - bedah video viral dari link, jadi bahan naskah baru.

    python3 scripts/dari_link.py "https://www.youtube.com/shorts/XXXX"
    python3 scripts/dari_link.py LINK1 LINK2 ...

Yang diambil: judul, channel, views, durasi, tagar, deskripsi, dan transkrip (subtitle otomatis)
lengkap dengan detiknya. VIDEONYA TIDAK DIUNDUH: tujuannya mempelajari struktur (hook, urutan poin,
penutup), lalu menulis naskah BARU. Mengunggah ulang atau menyalin naskah orang lain berisiko kena
klaim hak cipta dan ditolak monetisasi YouTube.

Hasil: konten/sumber/<id>.md. Lalu minta Claude: "/yt-script buat naskah baru dari
konten/sumber/<id>.md, simpan sebagai konten/<nama>.json".
"""
import json
import os
import sys
import urllib.request

try:
    import yt_dlp
except ImportError:
    sys.exit("yt-dlp belum terpasang: pip install yt-dlp")

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOLDER = os.path.join(AKAR, "konten", "sumber")
BAHASA = ["id", "en", "en-orig", "id-orig"]


def ambil_transkrip(info):
    """Subtitle buatan uploader dulu, lalu subtitle otomatis. Format json3 -> [(detik, teks)]."""
    for kumpulan in (info.get("subtitles") or {}, info.get("automatic_captions") or {}):
        urutan = [b for b in BAHASA if b in kumpulan] + [info.get("language") or ""]
        for bahasa in urutan:
            for f in kumpulan.get(bahasa, []):
                if f.get("ext") != "json3":
                    continue
                with urllib.request.urlopen(f["url"], timeout=30) as r:
                    data = json.load(r)
                baris = []
                for ev in data.get("events", []):
                    teks = "".join(s.get("utf8", "") for s in ev.get("segs") or []).strip()
                    if teks:
                        baris.append((ev.get("tStartMs", 0) / 1000, teks.replace("\n", " ")))
                return bahasa, baris
    return None, []


def mmss(d):
    d = int(d or 0)
    return f"{d // 60}:{d % 60:02d}"


def bedah(link):
    opsi = {"quiet": True, "no_warnings": True, "skip_download": True}
    with yt_dlp.YoutubeDL(opsi) as ydl:
        info = ydl.extract_info(link, download=False)
    bahasa, baris = ambil_transkrip(info)
    hook = " ".join(t for d, t in baris if d < 15)

    md = [
        f"# Bedah: {info.get('title')}",
        "",
        f"- Link: {info.get('webpage_url', link)}",
        f"- Channel: {info.get('channel') or info.get('uploader')} "
        f"({info.get('channel_follower_count') or '?'} subscriber)",
        f"- Views: {info.get('view_count') or '?'} · Likes: {info.get('like_count') or '?'} "
        f"· Komentar: {info.get('comment_count') or '?'}",
        f"- Durasi: {mmss(info.get('duration'))} · Upload: {info.get('upload_date') or '?'}",
        f"- Tag: {', '.join((info.get('tags') or [])[:15]) or '-'}",
        "",
        "## Deskripsi",
        "",
        (info.get("description") or "-").strip()[:1500],
        "",
        "## Hook (15 detik pertama)",
        "",
        hook or "(tidak ada transkrip)",
        "",
        f"## Transkrip ({bahasa or 'tidak tersedia'})",
        "",
    ]
    md += [f"- [{mmss(d)}] {t}" for d, t in baris] or ["(video ini tidak punya subtitle)"]
    md += [
        "",
        "## Tugas berikutnya",
        "",
        "Tulis naskah BARU dengan struktur yang sama (jenis hook, urutan poin, panjang, penutup),",
        "tapi kata-kata, contoh dan sudut pandang sendiri. Jangan salin kalimatnya.",
    ]

    os.makedirs(FOLDER, exist_ok=True)
    keluar = os.path.join(FOLDER, f"{info['id']}.md")
    with open(keluar, "w", encoding="utf-8") as fh:
        fh.write("\n".join(md) + "\n")
    print(f"  {info.get('title')}\n  -> {os.path.relpath(keluar, AKAR)}  ({len(baris)} baris transkrip)")


def main():
    links = [a for a in sys.argv[1:] if not a.startswith("-")]
    if not links:
        print(__doc__)
        sys.exit(1)
    for link in links:
        try:
            bedah(link)
        except Exception as e:  # satu link gagal jangan hentikan yang lain
            print(f"  gagal: {link}\n  {e}")


if __name__ == "__main__":
    main()
