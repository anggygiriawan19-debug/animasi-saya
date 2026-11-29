export type TokohProps = {
  /** Bukaan mulut, 0 (tertutup) sampai 1 (terbuka lebar). */
  mulut: number;
  /** true = mata terbuka, false = merem. */
  mata: boolean;
  /** Kemiringan kepala dalam derajat (positif = searah jarum jam). */
  miring: number;
  /** Geser seluruh tokoh dalam piksel (positif = naik, negatif = turun). */
  naik: number;
};

// Ukuran gambar dalam satuan viewBox, lalu diperbesar SKALA kali di layar.
const LEBAR = 400;
const TINGGI = 720;
const SKALA = 1.6;

// Titik putar kepala: pangkal leher.
const PUTAR_X = 200;
const PUTAR_Y = 262;

const WARNA = {
  kepala: "#F5C518",
  mata: "#111111",
  mulut: "#7A1010",
  badan: "#2D6CDF",
  tangan: "#2457B8",
  kaki: "#1B3F86",
};

export const Tokoh: React.FC<TokohProps> = ({ mulut, mata, miring, naik }) => {
  const bukaan = Math.min(1, Math.max(0, mulut));
  const tinggiMulut = 8 + bukaan * 52;
  const tengahMulutY = 205;

  const tinggiMata = mata ? 44 : 8;
  const tengahMataY = 132;

  return (
    <svg
      viewBox={`0 0 ${LEBAR} ${TINGGI}`}
      width={LEBAR * SKALA}
      height={TINGGI * SKALA}
      overflow="visible"
      style={{ transform: `translateY(${-naik}px)` }}
    >
      {/* Kaki */}
      <rect x={130} y={490} width={60} height={190} rx={14} fill={WARNA.kaki} />
      <rect x={210} y={490} width={60} height={190} rx={14} fill={WARNA.kaki} />

      {/* Tangan */}
      <rect x={60} y={285} width={44} height={190} rx={14} fill={WARNA.tangan} />
      <rect x={296} y={285} width={44} height={190} rx={14} fill={WARNA.tangan} />

      {/* Badan */}
      <rect x={110} y={270} width={180} height={235} rx={16} fill={WARNA.badan} />

      {/* Kepala: hanya bagian ini yang ikut miring */}
      <g transform={`rotate(${miring} ${PUTAR_X} ${PUTAR_Y})`}>
        <rect x={80} y={40} width={240} height={222} rx={40} fill={WARNA.kepala} />
        <rect
          x={140}
          y={tengahMataY - tinggiMata / 2}
          width={36}
          height={tinggiMata}
          rx={4}
          fill={WARNA.mata}
        />
        <rect
          x={224}
          y={tengahMataY - tinggiMata / 2}
          width={36}
          height={tinggiMata}
          rx={4}
          fill={WARNA.mata}
        />
        <rect
          x={150}
          y={tengahMulutY - tinggiMulut / 2}
          width={100}
          height={tinggiMulut}
          rx={6}
          fill={WARNA.mulut}
        />
      </g>
    </svg>
  );
};
