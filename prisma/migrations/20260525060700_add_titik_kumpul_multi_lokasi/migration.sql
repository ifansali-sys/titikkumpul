-- CreateTable
CREATE TABLE "TitikKumpul" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "alamat" TEXT,
    "lat" REAL,
    "lng" REAL,
    "kapasitas" INTEGER NOT NULL DEFAULT 120,
    "status" TEXT NOT NULL DEFAULT 'aktif',
    "deskripsi" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Demplot" (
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
    "titikKumpulId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Demplot_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Demplot" ("catatan", "createdAt", "estimasiPanen", "foto", "id", "kode", "komoditas", "lat", "lng", "status", "tanggalTanam", "ukuranM2", "updatedAt") SELECT "catatan", "createdAt", "estimasiPanen", "foto", "id", "kode", "komoditas", "lat", "lng", "status", "tanggalTanam", "ukuranM2", "updatedAt" FROM "Demplot";
DROP TABLE "Demplot";
ALTER TABLE "new_Demplot" RENAME TO "Demplot";
CREATE UNIQUE INDEX "Demplot_kode_key" ON "Demplot"("kode");
CREATE TABLE "new_EvakuasiLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "aktivasiOleh" TEXT NOT NULL,
    "titikKumpulId" TEXT,
    "waktuMulai" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktuSelesai" DATETIME,
    "jumlahJamaah" INTEGER NOT NULL DEFAULT 0,
    "catatan" TEXT,
    CONSTRAINT "EvakuasiLog_aktivasiOleh_fkey" FOREIGN KEY ("aktivasiOleh") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EvakuasiLog_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_EvakuasiLog" ("aktivasiOleh", "catatan", "id", "jumlahJamaah", "waktuMulai", "waktuSelesai") SELECT "aktivasiOleh", "catatan", "id", "jumlahJamaah", "waktuMulai", "waktuSelesai" FROM "EvakuasiLog";
DROP TABLE "EvakuasiLog";
ALTER TABLE "new_EvakuasiLog" RENAME TO "EvakuasiLog";
CREATE TABLE "new_Jamaah" (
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "titikKumpulId" TEXT,
    CONSTRAINT "Jamaah_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Jamaah" ("asalRT", "asalRW", "createdAt", "hp", "id", "jumlahKeluarga", "kondisiKhusus", "lat", "lng", "nama", "nik", "qrCode", "waktuCheckin") SELECT "asalRT", "asalRW", "createdAt", "hp", "id", "jumlahKeluarga", "kondisiKhusus", "lat", "lng", "nama", "nik", "qrCode", "waktuCheckin" FROM "Jamaah";
DROP TABLE "Jamaah";
ALTER TABLE "new_Jamaah" RENAME TO "Jamaah";
CREATE UNIQUE INDEX "Jamaah_qrCode_key" ON "Jamaah"("qrCode");
CREATE TABLE "new_Laporan" (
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
    "titikKumpulId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Laporan_pelaporId_fkey" FOREIGN KEY ("pelaporId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Laporan_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Laporan" ("createdAt", "dalam", "deskripsi", "foto", "id", "jenis", "koordinatorId", "lat", "lebar", "lng", "lokasi", "panjang", "pelaporId", "status", "updatedAt", "urgensi") SELECT "createdAt", "dalam", "deskripsi", "foto", "id", "jenis", "koordinatorId", "lat", "lebar", "lng", "lokasi", "panjang", "pelaporId", "status", "updatedAt", "urgensi" FROM "Laporan";
DROP TABLE "Laporan";
ALTER TABLE "new_Laporan" RENAME TO "Laporan";
CREATE TABLE "new_Marker" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tipe" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "lat" REAL NOT NULL,
    "lng" REAL NOT NULL,
    "deskripsi" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "titikKumpulId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Marker_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Marker" ("aktif", "createdAt", "deskripsi", "id", "lat", "lng", "nama", "tipe") SELECT "aktif", "createdAt", "deskripsi", "id", "lat", "lng", "nama", "tipe" FROM "Marker";
DROP TABLE "Marker";
ALTER TABLE "new_Marker" RENAME TO "Marker";
CREATE TABLE "new_Notifikasi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "targetRole" TEXT,
    "titikKumpulId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notifikasi_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Notifikasi" ("createdAt", "id", "isi", "judul", "kategori", "targetRole") SELECT "createdAt", "id", "isi", "judul", "kategori", "targetRole" FROM "Notifikasi";
DROP TABLE "Notifikasi";
ALTER TABLE "new_Notifikasi" RENAME TO "Notifikasi";
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'koordinator',
    "hp" TEXT,
    "titikKumpulId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "User_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_User" ("createdAt", "email", "hp", "id", "nama", "passwordHash", "role", "updatedAt") SELECT "createdAt", "email", "hp", "id", "nama", "passwordHash", "role", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE TABLE "new_Zona" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "geojson" TEXT NOT NULL,
    "deskripsi" TEXT,
    "updatedBy" TEXT,
    "titikKumpulId" TEXT,
    "updatedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Zona_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Zona_titikKumpulId_fkey" FOREIGN KEY ("titikKumpulId") REFERENCES "TitikKumpul" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Zona" ("createdAt", "deskripsi", "geojson", "id", "level", "nama", "updatedAt", "updatedBy") SELECT "createdAt", "deskripsi", "geojson", "id", "level", "nama", "updatedAt", "updatedBy" FROM "Zona";
DROP TABLE "Zona";
ALTER TABLE "new_Zona" RENAME TO "Zona";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "TitikKumpul_kode_key" ON "TitikKumpul"("kode");
