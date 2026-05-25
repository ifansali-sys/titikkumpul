-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'jamaah',
    "hp" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Jamaah" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "nik" TEXT,
    "asalRT" TEXT,
    "asalRW" TEXT,
    "jumlahKeluarga" INTEGER NOT NULL DEFAULT 1,
    "kondisiKhusus" TEXT,
    "hp" TEXT,
    "qrCode" TEXT NOT NULL,
    "lat" REAL,
    "lng" REAL,
    "waktuCheckin" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Zona" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "geojson" TEXT NOT NULL,
    "deskripsi" TEXT,
    "updatedBy" TEXT,
    "updatedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Zona_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Marker" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tipe" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "lat" REAL NOT NULL,
    "lng" REAL NOT NULL,
    "deskripsi" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Laporan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jenis" TEXT NOT NULL,
    "lat" REAL,
    "lng" REAL,
    "lokasi" TEXT,
    "urgensi" TEXT NOT NULL DEFAULT 'sedang',
    "status" TEXT NOT NULL DEFAULT 'baru',
    "deskripsi" TEXT,
    "foto" TEXT,
    "panjang" REAL,
    "lebar" REAL,
    "dalam" REAL,
    "pelaporId" TEXT,
    "koordinatorId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Laporan_pelaporId_fkey" FOREIGN KEY ("pelaporId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Demplot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kode" TEXT NOT NULL,
    "ukuranM2" REAL NOT NULL,
    "lat" REAL NOT NULL,
    "lng" REAL NOT NULL,
    "komoditas" TEXT NOT NULL,
    "tanggalTanam" DATETIME,
    "estimasiPanen" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'persiapan',
    "foto" TEXT,
    "catatan" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "UjiTanah" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "demplotId" TEXT NOT NULL,
    "pH" REAL,
    "cOrganik" REAL,
    "nTotal" REAL,
    "pTersedia" REAL,
    "kTersedia" REAL,
    "tekstur" TEXT,
    "kapasitasAir" REAL,
    "bahanOrganik" REAL,
    "tanggalUji" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sampelOleh" TEXT,
    "rekomendasi" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UjiTanah_demplotId_fkey" FOREIGN KEY ("demplotId") REFERENCES "Demplot" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EvakuasiLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "aktivasiOleh" TEXT NOT NULL,
    "waktuMulai" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktuSelesai" DATETIME,
    "jumlahJamaah" INTEGER NOT NULL DEFAULT 0,
    "catatan" TEXT,
    CONSTRAINT "EvakuasiLog_aktivasiOleh_fkey" FOREIGN KEY ("aktivasiOleh") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Notifikasi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "targetRole" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "NotifikasiDibaca" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "notifikasiId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dibacaAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NotifikasiDibaca_notifikasiId_fkey" FOREIGN KEY ("notifikasiId") REFERENCES "Notifikasi" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "NotifikasiDibaca_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Komoditas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "durasiHari" INTEGER NOT NULL,
    "pHMin" REAL NOT NULL,
    "pHMax" REAL NOT NULL,
    "keterangan" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Jamaah_qrCode_key" ON "Jamaah"("qrCode");

-- CreateIndex
CREATE UNIQUE INDEX "Demplot_kode_key" ON "Demplot"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "NotifikasiDibaca_notifikasiId_userId_key" ON "NotifikasiDibaca"("notifikasiId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Komoditas_nama_key" ON "Komoditas"("nama");
