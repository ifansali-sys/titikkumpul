# Titik Kumpul Jatayu — Sistem Manajemen Evakuasi Malang

PWA untuk manajemen titik kumpul evakuasi bencana. Mendukung check-in jamaah, laporan temuan lapangan, demplot pangan, monitoring evakuasi, dan notifikasi push.

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4** + shadcn/ui
- **Prisma 7** + SQLite (`@prisma/adapter-better-sqlite3`)
- **NextAuth v4** — credentials provider, JWT
- **web-push 3.6.7** — Web Push / VAPID
- **Recharts 3** — grafik dashboard
- **Leaflet 1.9 + react-leaflet 5** — peta interaktif

---

## Prasyarat

- Node.js 20+
- npm 10+

---

## Instalasi & Pengembangan Lokal

```bash
# 1. Install dependensi
npm install

# 2. Salin file environment
cp .env.example .env
# Edit .env — isi NEXTAUTH_SECRET dan VAPID keys (lihat bagian Environment Variables)

# 3. Jalankan migrasi database
npx prisma migrate deploy

# 4. Generate Prisma client
npx prisma generate

# 5. Seed data awal (admin + koordinator + titik kumpul contoh)
npx prisma db seed

# 6. Jalankan development server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

**Akun bawaan (seed):**
| Role | Nomor HP | Password |
|------|----------|----------|
| Admin | 08001111111 | admin123 |
| Koordinator TK-01 | 08002222222 | koor123 |
| Koordinator TK-02 | 08003333333 | koor123 |

---

## Environment Variables

Buat file `.env` di root project:

```env
# Database (SQLite)
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="ganti-dengan-string-acak-panjang-minimal-32-karakter"
NEXTAUTH_URL="https://domain-produksi.com"   # http://localhost:3000 untuk lokal

# VAPID — Web Push Notifications
# Generate dengan: node -e "const wp=require('web-push'); const k=wp.generateVAPIDKeys(); console.log(k)"
NEXT_PUBLIC_VAPID_PUBLIC_KEY="BIhu..."
VAPID_PRIVATE_KEY="U0hT..."
VAPID_CONTACT="mailto:admin@domain.com"
```

> **Penting:** Jangan commit `.env` ke git. File `.env.example` tanpa nilai rahasia boleh di-commit.

---

## Perintah Database

```bash
# Buat migrasi baru setelah mengubah schema.prisma
npx prisma migrate dev --name nama_migrasi

# Terapkan migrasi di produksi
npx prisma migrate deploy

# Regenerate Prisma client (setelah ubah schema)
npx prisma generate

# Buka Prisma Studio (GUI database)
npx prisma studio

# Reset database (HAPUS SEMUA DATA — hanya untuk dev)
npx prisma migrate reset
```

---

## Build Produksi

```bash
# Build
npm run build

# Jalankan
npm start
```

---

## Deploy di VPS / Linux

```bash
# Install dependensi sistem
sudo apt install -y nodejs npm

# Clone & setup
git clone https://github.com/your-org/titikkumpul.git
cd titikkumpul
npm ci --production=false

# Setup environment
cp .env.example .env
nano .env   # isi semua nilai

# Migrasi & generate
npx prisma migrate deploy
npx prisma generate

# Seed (hanya pertama kali)
npx prisma db seed

# Build
npm run build

# Jalankan dengan PM2
npm install -g pm2
pm2 start npm --name titikkumpul -- start
pm2 save
pm2 startup
```

### Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name domain-kamu.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Aktifkan HTTPS dengan Certbot: `sudo certbot --nginx -d domain-kamu.com`

---

## Deploy di Vercel

1. Push repo ke GitHub
2. Import di [vercel.com](https://vercel.com)
3. Isi Environment Variables di dashboard Vercel
4. Ganti adapter ke PostgreSQL (lihat bagian *Migrasi ke PostgreSQL* di bawah)

> SQLite tidak didukung di Vercel karena filesystem-nya read-only. Gunakan PostgreSQL (Neon, Supabase, dll).

### Migrasi ke PostgreSQL (Vercel/cloud)

Di `prisma/schema.prisma`, ganti datasource:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Ganti adapter di `lib/prisma.ts` ke `@prisma/adapter-pg` atau gunakan `prisma` langsung tanpa adapter untuk PostgreSQL.

---

## Struktur Direktori

```
app/
  (public)/          # Halaman tanpa autentikasi (peta, check-in, evakuasi)
  (dashboard)/       # Halaman admin/koordinator (dilindungi middleware)
  api/               # API routes
lib/                 # Prisma, auth, utilitas
components/          # React components
  ui/                # shadcn/ui base components
  dashboard/         # Komponen dashboard
  form/              # Form inputs
  evakuasi/          # Panel evakuasi
  pangan/            # Komponen demplot
  peta/              # Komponen Leaflet
prisma/
  schema.prisma      # Model database
  migrations/        # Riwayat migrasi
  seed.ts            # Data awal
public/
  sw.js              # Service Worker (PWA)
  manifest.json      # Web App Manifest
```

---

## Fitur

| Modul | Deskripsi |
|-------|-----------|
| Check-in Jamaah | Scan/form check-in, riwayat per TK |
| Peta Interaktif | Zona, marker, mode publik & editor admin |
| Laporan Temuan | Warga lapor masalah + foto, status tracking |
| Demplot Pangan | Kelola lahan, uji tanah, rekomendasi otomatis |
| Evakuasi Darurat | Aktivasi siaga, hitung jamaah, timeline |
| Dashboard | Grafik 7 hari jamaah, kapasitas, status laporan |
| Notifikasi Push | Admin kirim push ke semua perangkat terdaftar |
| Ekspor CSV | Unduh data jamaah, laporan, demplot ke Excel |
| Audit Log | Riwayat semua aksi penting (admin only) |
# titikkumpul
# titikkumpul
# titikkumpul
# titikkumpul
# titikkumpul
