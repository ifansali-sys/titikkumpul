export interface HasilUjiTanah {
  pH?: number | null
  cOrganik?: number | null
  nTotal?: number | null
  pTersedia?: number | null
  kTersedia?: number | null
  tekstur?: string | null
  kapasitasAir?: number | null
  bahanOrganik?: number | null
}

export interface HasilRekomendasi {
  level: 'baik' | 'perlu_intervensi' | 'tidak_layak'
  peringatan: string[]
  pemupukan: string[]
  komoditasCocok: string[]
}

const SEMUA_KOMODITAS = [
  'kangkung', 'bayam', 'sawi', 'pakcoy', 'cabai', 'tomat',
  'kacang panjang', 'ketela', 'ubi jalar', 'talas', 'kacang tanah',
  'kacang hijau', 'pisang', 'pepaya', 'kelor',
]

export function rekomendasiTanah(uji: HasilUjiTanah): HasilRekomendasi {
  const peringatan: string[] = []
  const pemupukan: string[] = []
  const komoditasCocok: Set<string> = new Set()

  const { pH, cOrganik, nTotal, pTersedia, kTersedia, tekstur } = uji

  // pH checks
  if (pH !== null && pH !== undefined) {
    if (pH < 4.5) {
      peringatan.push(`pH sangat masam (${pH}) — lahan tidak layak tanpa remediasi intensif`)
      pemupukan.push('Kapur dolomit dosis tinggi (>4 ton/ha), uji ulang setelah 3 bulan')
    } else if (pH < 5.0) {
      peringatan.push(`pH masam (${pH}) — perlu pengapuran sebelum tanam`)
      pemupukan.push('Kapur dolomit 2–3 ton/ha atau kapur pertanian')
    } else if (pH < 5.5) {
      peringatan.push(`pH agak masam (${pH}) — pengapuran ringan dianjurkan`)
      pemupukan.push('Kapur dolomit 1–2 ton/ha')
    } else if (pH > 7.5) {
      peringatan.push(`pH basa (${pH}) — perlu sulfur atau bahan organik untuk menurunkan pH`)
      pemupukan.push('Sulfur pertanian atau pupuk organik asam')
    }
  }

  // C-organik
  if (cOrganik !== null && cOrganik !== undefined) {
    if (cOrganik < 1.0) {
      peringatan.push(`C-organik sangat rendah (${cOrganik}%) — drainase dan struktur tanah buruk`)
      pemupukan.push('Kompos 10–15 ton/ha + biochar')
    } else if (cOrganik < 2.0) {
      peringatan.push(`C-organik rendah (${cOrganik}%) — perlu penambahan bahan organik`)
      pemupukan.push('Kompos 5–10 ton/ha')
    }
  }

  // N total
  if (nTotal !== null && nTotal !== undefined) {
    if (nTotal < 0.1) {
      peringatan.push(`N total sangat rendah (${nTotal}%) — defisiensi nitrogen berat`)
      pemupukan.push('Urea 200 kg/ha + kompos atau pupuk kandang')
    } else if (nTotal < 0.2) {
      peringatan.push(`N total rendah (${nTotal}%) — perlu pupuk nitrogen`)
      pemupukan.push('Urea 100–150 kg/ha atau pupuk kandang 5 ton/ha')
    }
  }

  // P tersedia
  if (pTersedia !== null && pTersedia !== undefined) {
    if (pTersedia < 5) {
      peringatan.push(`P tersedia sangat rendah (${pTersedia} ppm) — perlu pemupukan fosfor intensif`)
      pemupukan.push('SP-36 200 kg/ha + TSP')
    } else if (pTersedia < 10) {
      peringatan.push(`P tersedia rendah (${pTersedia} ppm) — perlu pupuk fosfor`)
      pemupukan.push('SP-36 100–150 kg/ha')
    }
  }

  // K tersedia
  if (kTersedia !== null && kTersedia !== undefined) {
    if (kTersedia < 30) {
      peringatan.push(`K tersedia sangat rendah (${kTersedia} ppm) — defisiensi kalium`)
      pemupukan.push('KCl 200 kg/ha + abu sekam')
    } else if (kTersedia < 50) {
      peringatan.push(`K tersedia rendah (${kTersedia} ppm) — perlu pupuk kalium`)
      pemupukan.push('KCl 100–150 kg/ha')
    }
  }

  // Komoditas berdasarkan kombinasi parameter
  const pHOk = pH !== null && pH !== undefined && pH >= 5.5 && pH <= 7.0
  const pHLuas = pH !== null && pH !== undefined && pH >= 5.0 && pH <= 7.5
  const organikOk = cOrganik !== null && cOrganik !== undefined && cOrganik >= 2.0
  const nOk = nTotal !== null && nTotal !== undefined && nTotal >= 0.2
  const drainaseBaik = tekstur !== 'liat'
  const adaLiat = tekstur === 'liat' || tekstur === 'liatBerlempung'

  if (pHOk && organikOk && nOk) {
    komoditasCocok.add('kangkung')
    komoditasCocok.add('bayam')
    komoditasCocok.add('sawi')
    komoditasCocok.add('pakcoy')
    komoditasCocok.add('kelor')
  }

  if (pHLuas && drainaseBaik) {
    komoditasCocok.add('ketela')
    komoditasCocok.add('ubi jalar')
    komoditasCocok.add('pisang')
    komoditasCocok.add('pepaya')
  }

  if (pHLuas && !adaLiat) {
    komoditasCocok.add('talas')
  }

  if (pHOk && drainaseBaik) {
    komoditasCocok.add('kacang tanah')
    komoditasCocok.add('kacang hijau')
    komoditasCocok.add('kacang panjang')
  }

  if (pHLuas) {
    komoditasCocok.add('cabai')
    komoditasCocok.add('tomat')
  }

  if (adaLiat) {
    peringatan.push('Tekstur tanah liat — drainase perlu diperbaiki, gunakan bedengan raised bed')
    komoditasCocok.delete('talas')
  }

  // Jika tidak ada komoditas cocok sama sekali, sarankan minimal
  if (komoditasCocok.size === 0 && pHLuas) {
    komoditasCocok.add('kangkung')
    komoditasCocok.add('bayam')
  }

  // Tentukan level
  let level: HasilRekomendasi['level']
  if ((pH !== null && pH !== undefined && pH < 4.5) || komoditasCocok.size === 0) {
    level = 'tidak_layak'
  } else if (peringatan.length === 0) {
    level = 'baik'
  } else {
    level = 'perlu_intervensi'
  }

  return {
    level,
    peringatan,
    pemupukan: pemupukan.length > 0 ? pemupukan : ['Tidak diperlukan pemupukan tambahan saat ini'],
    komoditasCocok: Array.from(komoditasCocok),
  }
}
