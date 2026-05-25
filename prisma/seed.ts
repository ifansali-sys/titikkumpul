import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter } as any)

async function main() {
  console.log('🌱 Memulai seed data Titik Kumpul Jatayu...')

  // ======= TITIK KUMPUL =======
  // Seed 1 lokasi — admin bisa tambah lebih lewat panel
  const tk1 = await prisma.titikKumpul.upsert({
    where: { kode: 'TK-JATAYU-01' },
    update: {},
    create: {
      kode: 'TK-JATAYU-01',
      nama: 'Titik Kumpul Jatayu — Pos Utama',
      alamat: 'Jl. [Isi Alamat], RT [X] RW [Y], [Kelurahan], [Kecamatan]',
      lat: -8.18,
      lng: 112.42,
      kapasitas: 120,
      status: 'aktif',
      deskripsi: 'Titik kumpul utama. Status: Layak Bersyarat berdasarkan kajian agrogeotek & mitigasi.',
    },
  })

  console.log('✅ Titik Kumpul dibuat:', tk1.kode, '—', tk1.nama)

  // ======= USERS =======
  const hashAdmin = await bcrypt.hash('admin123', 10)
  const hashKoor = await bcrypt.hash('koordinator123', 10)

  // Admin global (tidak terikat satu titik kumpul)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@jatayu.id' },
    update: {},
    create: {
      nama: 'Admin Jatayu',
      email: 'admin@jatayu.id',
      passwordHash: hashAdmin,
      role: 'admin',
      hp: '081234560001',
      titikKumpulId: null,
    },
  })

  // Koordinator Jatayu 01
  await prisma.user.upsert({
    where: { email: 'koor.evakuasi@jatayu.id' },
    update: {},
    create: {
      nama: 'Koord. Evakuasi — Jatayu 01',
      email: 'koor.evakuasi@jatayu.id',
      passwordHash: hashKoor,
      role: 'koordinator',
      hp: '081234560002',
      titikKumpulId: tk1.id,
    },
  })

  await prisma.user.upsert({
    where: { email: 'koor.pangan@jatayu.id' },
    update: {},
    create: {
      nama: 'Koord. Pangan — Jatayu 01',
      email: 'koor.pangan@jatayu.id',
      passwordHash: hashKoor,
      role: 'koordinator',
      hp: '081234560003',
      titikKumpulId: tk1.id,
    },
  })

  await prisma.user.upsert({
    where: { email: 'koor.air@jatayu.id' },
    update: {},
    create: {
      nama: 'Koord. Air & Sanitasi — Jatayu 01',
      email: 'koor.air@jatayu.id',
      passwordHash: hashKoor,
      role: 'koordinator',
      hp: '081234560004',
      titikKumpulId: tk1.id,
    },
  })

  console.log('✅ 4 users dibuat (1 admin + 3 koordinator)')

  // ======= ZONA =======
  const LAT = tk1.lat!
  const LNG = tk1.lng!

  await prisma.zona.deleteMany()
  await prisma.zona.createMany({
    data: [
      {
        nama: 'Zona Aman',
        level: 'hijau',
        titikKumpulId: tk1.id,
        updatedBy: admin.id,
        geojson: JSON.stringify({
          type: 'Feature',
          properties: { level: 'hijau' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [LNG - 0.005, LAT + 0.003],
              [LNG + 0.005, LAT + 0.003],
              [LNG + 0.005, LAT - 0.001],
              [LNG - 0.005, LAT - 0.001],
              [LNG - 0.005, LAT + 0.003],
            ]],
          },
        }),
        deskripsi: 'Area datar, jauh dari alur air. Aman untuk berkumpul.',
      },
      {
        nama: 'Zona Siaga',
        level: 'kuning',
        titikKumpulId: tk1.id,
        updatedBy: admin.id,
        geojson: JSON.stringify({
          type: 'Feature',
          properties: { level: 'kuning' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [LNG - 0.008, LAT - 0.001],
              [LNG + 0.008, LAT - 0.001],
              [LNG + 0.008, LAT - 0.004],
              [LNG - 0.008, LAT - 0.004],
              [LNG - 0.008, LAT - 0.001],
            ]],
          },
        }),
        deskripsi: 'Dekat sempadan sungai. Perlu pengawasan saat hujan intensif.',
      },
      {
        nama: 'Zona Larangan',
        level: 'merah',
        titikKumpulId: tk1.id,
        updatedBy: admin.id,
        geojson: JSON.stringify({
          type: 'Feature',
          properties: { level: 'merah' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [LNG - 0.003, LAT - 0.004],
              [LNG + 0.003, LAT - 0.004],
              [LNG + 0.003, LAT - 0.007],
              [LNG - 0.003, LAT - 0.007],
              [LNG - 0.003, LAT - 0.004],
            ]],
          },
        }),
        deskripsi: 'Alur sungai dan area ambles. DILARANG berkumpul.',
      },
    ],
  })
  console.log('✅ 3 zona dibuat')

  // ======= MARKER =======
  await prisma.marker.deleteMany()
  await prisma.marker.createMany({
    data: [
      {
        tipe: 'titikKumpul',
        nama: 'Titik Kumpul Jatayu — Pos Utama',
        lat: LAT,
        lng: LNG,
        titikKumpulId: tk1.id,
        deskripsi: 'Pos utama. Kapasitas 120 orang.',
      },
      {
        tipe: 'titikKumpul',
        nama: 'Titik Evakuasi 1 — Tinggian',
        lat: LAT + 0.02,
        lng: LNG - 0.015,
        titikKumpulId: tk1.id,
        deskripsi: 'Tujuan evakuasi — area tinggian, aman dari banjir bandang.',
      },
      {
        tipe: 'titikKumpul',
        nama: 'Titik Evakuasi 2 — Tinggian Timur',
        lat: LAT + 0.018,
        lng: LNG + 0.012,
        titikKumpulId: tk1.id,
        deskripsi: 'Tujuan evakuasi alternatif.',
      },
      {
        tipe: 'air',
        nama: 'Sumber Air Bersih',
        lat: LAT + 0.002,
        lng: LNG - 0.003,
        titikKumpulId: tk1.id,
        deskripsi: 'Sumur komunal. Kapasitas 500 L/hari.',
      },
      {
        tipe: 'toilet',
        nama: 'Toilet Darurat A',
        lat: LAT + 0.001,
        lng: LNG + 0.002,
        titikKumpulId: tk1.id,
        deskripsi: '4 bilik. Kapasitas 120 orang.',
      },
      {
        tipe: 'demplot',
        nama: 'Demplot Pangan 01',
        lat: LAT - 0.002,
        lng: LNG + 0.001,
        titikKumpulId: tk1.id,
        deskripsi: 'Demplot kangkung, bayam, sawi. Luas 48 m².',
      },
    ],
  })
  console.log('✅ 6 marker dibuat')

  // ======= KOMODITAS =======
  await prisma.komoditas.deleteMany()
  await prisma.komoditas.createMany({
    data: [
      { nama: 'kangkung',      durasiHari: 30,  pHMin: 5.5, pHMax: 7.0, keterangan: 'Sayuran daun cepat panen, tahan lembab' },
      { nama: 'bayam',         durasiHari: 25,  pHMin: 5.5, pHMax: 7.0, keterangan: 'Kaya nutrisi, tahan panas' },
      { nama: 'sawi',          durasiHari: 35,  pHMin: 5.5, pHMax: 6.5, keterangan: 'Sayuran daun populer' },
      { nama: 'pakcoy',        durasiHari: 30,  pHMin: 5.5, pHMax: 7.0, keterangan: 'Mirip sawi, lebih renyah' },
      { nama: 'cabai',         durasiHari: 90,  pHMin: 5.5, pHMax: 7.0, keterangan: 'Produksi tinggi, butuh cahaya penuh' },
      { nama: 'tomat',         durasiHari: 75,  pHMin: 5.5, pHMax: 7.0, keterangan: 'Kaya vitamin C, butuh ajir' },
      { nama: 'kacang panjang',durasiHari: 60,  pHMin: 5.5, pHMax: 6.5, keterangan: 'Legum, fiksasi nitrogen' },
      { nama: 'ketela',        durasiHari: 270, pHMin: 4.5, pHMax: 7.0, keterangan: 'Pangan darurat utama, tahan kering' },
      { nama: 'ubi jalar',     durasiHari: 120, pHMin: 5.0, pHMax: 6.5, keterangan: 'Karbohidrat + vitamin A' },
      { nama: 'talas',         durasiHari: 180, pHMin: 5.5, pHMax: 7.0, keterangan: 'Tahan teduh, hindari lahan liat' },
      { nama: 'kacang tanah',  durasiHari: 100, pHMin: 5.5, pHMax: 6.5, keterangan: 'Sumber protein, drainase harus baik' },
      { nama: 'kacang hijau',  durasiHari: 65,  pHMin: 5.5, pHMax: 6.5, keterangan: 'Legum cepat, sumber protein nabati' },
      { nama: 'pisang',        durasiHari: 365, pHMin: 5.5, pHMax: 7.0, keterangan: 'Pangan pokok darurat' },
      { nama: 'pepaya',        durasiHari: 270, pHMin: 5.5, pHMax: 7.0, keterangan: 'Berbuah sepanjang tahun' },
      { nama: 'kelor',         durasiHari: 180, pHMin: 5.0, pHMax: 7.5, keterangan: 'Superfood, tahan kering ekstrem' },
    ],
  })
  console.log('✅ 15 komoditas dibuat')

  // ======= DEMPLOT =======
  const demplot01 = await prisma.demplot.upsert({
    where: { kode: 'JTY01-DEMO-01' },
    update: {},
    create: {
      kode: 'JTY01-DEMO-01',
      ukuranM2: 48,
      lat: LAT - 0.002,
      lng: LNG + 0.001,
      komoditas: 'kangkung',
      status: 'tanam',
      titikKumpulId: tk1.id,
      tanggalTanam: new Date('2024-01-15'),
      estimasiPanen: new Date('2024-02-14'),
      catatan: 'Demplot percontohan. Media tanam campuran tanah vulkanik + kompos 2:1.',
    },
  })

  await prisma.ujiTanah.create({
    data: {
      demplotId: demplot01.id,
      pH: 6.2,
      cOrganik: 2.1,
      nTotal: 0.22,
      pTersedia: 12,
      kTersedia: 55,
      tekstur: 'lempung',
      kapasitasAir: 35,
      bahanOrganik: 3.6,
      sampelOleh: 'Koordinator Pangan',
      tanggalUji: new Date('2024-01-10'),
      rekomendasi: JSON.stringify({
        level: 'baik',
        peringatan: [],
        pemupukan: ['Tidak diperlukan pemupukan tambahan saat ini'],
        komoditasCocok: ['kangkung', 'bayam', 'sawi', 'pakcoy', 'kelor', 'kacang tanah', 'kacang hijau', 'kacang panjang', 'cabai', 'tomat'],
      }),
    },
  })
  console.log('✅ Demplot + uji tanah awal dibuat')

  // ======= NOTIFIKASI =======
  await prisma.notifikasi.create({
    data: {
      judul: 'Sistem Titik Kumpul Jatayu Aktif',
      isi: 'Selamat datang di Sistem Manajemen Titik Kumpul Jatayu. Pastikan semua koordinator sudah terdaftar dan memahami SOP evakuasi.',
      kategori: 'info',
      titikKumpulId: tk1.id,
    },
  })
  console.log('✅ Notifikasi awal dibuat')

  console.log('\n🎉 Seed selesai!')
  console.log('\n📋 Akun yang tersedia:')
  console.log('   Admin global  : admin@jatayu.id / admin123')
  console.log('   Koor. Evakuasi: koor.evakuasi@jatayu.id / koordinator123  → Jatayu 01')
  console.log('   Koor. Pangan  : koor.pangan@jatayu.id / koordinator123    → Jatayu 01')
  console.log('   Koor. Air     : koor.air@jatayu.id / koordinator123       → Jatayu 01')
  console.log('\n⚠️  Ganti password setelah login pertama!')
  console.log('📍 Tambah lokasi baru lewat: /dashboard/titik-kumpul (login sebagai admin)')
}

main()
  .catch((e) => {
    console.error('❌ Error seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
