# 📅 Calendar App

Aplikasi Calendar fullstack yang berjalan di **Cloudflare Workers** dengan database **Cloudflare D1** (free tier).

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-Framework-E36002)
![D1](https://img.shields.io/badge/Cloudflare-D1-F38020)

## ✨ Fitur

- 📅 Tampilan kalender bulanan yang responsif
- ➕ Tambah event baru dengan klik pada tanggal
- ✏️ Edit dan hapus event
- 🎨 Pilih warna custom untuk setiap event
- 🔄 Navigasi antar bulan
- 📱 Mobile-friendly (responsive design)
- ⚡ Super cepat — berjalan di edge (200+ lokasi Cloudflare)
- 🆓 100% gratis menggunakan Cloudflare free tier

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Runtime | Cloudflare Workers |
| Framework | Hono |
| Database | Cloudflare D1 (SQLite at edge) |
| Styling | Tailwind CSS (CDN) |
| Language | TypeScript |

## 📁 Struktur Project

```
calendar/
├── migrations/
│   └── 0001_init.sql          # Schema database
├── src/
│   ├── index.ts               # Entry point & routing
│   ├── api.ts                 # REST API endpoints
│   └── views/
│       ├── layout.ts          # HTML template & client-side JS
│       └── calendar.ts        # Render kalender & events
├── .gitignore
├── package.json
├── tsconfig.json
├── wrangler.toml              # Konfigurasi Cloudflare Workers
└── README.md
```

## 🚀 Tutorial Deploy ke Cloudflare

### Prasyarat

- [Node.js](https://nodejs.org/) v18+ terinstall
- Akun [Cloudflare](https://dash.cloudflare.com/sign-up) (gratis)

---

### Step 1: Install Dependencies

```bash
npm install
```

---

### Step 2: Login ke Cloudflare

```bash
npx wrangler login
```

Browser akan terbuka untuk autentikasi. Klik **Allow** untuk memberikan akses Wrangler ke akun Cloudflare kamu.

---

### Step 3: Buat Database D1

```bash
npx wrangler d1 create calendar-db
```

Output akan seperti ini:

```
✅ Successfully created DB 'calendar-db'

[[d1_databases]]
binding = "DB"
database_name = "calendar-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**Copy `database_id`** yang muncul, lalu update file `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "calendar-db"
database_id = "PASTE_DATABASE_ID_DISINI"
```

---

### Step 4: Jalankan Migrasi Database

**Remote (production):**

```bash
npm run db:migrate:remote
```

Ini akan membuat tabel `events` di database D1 kamu.

---

### Step 5: Deploy ke Cloudflare Workers

```bash
npm run deploy
```

Output akan menampilkan URL aplikasi kamu:

```
Published calendar-app (x.xx sec)
  https://calendar-app.YOUR_SUBDOMAIN.workers.dev
```

🎉 **Selesai!** Aplikasi calendar kamu sudah live.

---

## 💻 Development Lokal

### Jalankan server lokal

```bash
npm run dev
```

### Migrasi database lokal

```bash
npm run db:migrate
```

Buka http://localhost:8787 di browser.

> Wrangler akan otomatis membuat database D1 lokal untuk development.

---

## 📡 API Endpoints

Base URL: `https://calendar-app.YOUR_SUBDOMAIN.workers.dev`

| Method | Endpoint | Deskripsi | Body |
|--------|----------|-----------|------|
| `GET` | `/api/events?year=2026&month=5` | Ambil events per bulan | - |
| `GET` | `/api/events/:id` | Ambil detail event | - |
| `POST` | `/api/events` | Buat event baru | JSON |
| `PUT` | `/api/events/:id` | Update event | JSON |
| `DELETE` | `/api/events/:id` | Hapus event | - |

### Contoh Request Body (POST/PUT)

```json
{
  "title": "Meeting dengan tim",
  "description": "Diskusi sprint planning",
  "start_date": "2026-05-21T09:00",
  "end_date": "2026-05-21T10:00",
  "color": "#3b82f6"
}
```

### Contoh Response (GET events)

```json
[
  {
    "id": 1,
    "title": "Meeting dengan tim",
    "description": "Diskusi sprint planning",
    "start_date": "2026-05-21T09:00",
    "end_date": "2026-05-21T10:00",
    "color": "#3b82f6",
    "created_at": "2026-05-21 04:00:00",
    "updated_at": "2026-05-21 04:00:00"
  }
]
```

---

## 💰 Cloudflare Free Tier Limits

| Resource | Limit (Free) |
|----------|-------------|
| Workers Requests | 100,000 / hari |
| D1 Rows Read | 5,000,000 / hari |
| D1 Rows Written | 100,000 / hari |
| D1 Storage | 5 GB |
| Workers CPU Time | 10ms / request |

Untuk aplikasi calendar personal atau tim kecil, free tier ini lebih dari cukup.

---

## 🔧 Custom Domain (Opsional)

Jika ingin menggunakan domain sendiri:

1. Buka [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Pilih **Workers & Pages** → pilih `calendar-app`
3. Tab **Settings** → **Triggers**
4. Klik **Add Custom Domain**
5. Masukkan domain kamu (misal: `calendar.domainmu.com`)

> Domain harus sudah terdaftar di Cloudflare DNS.

---

## 📝 Catatan

- Semua data tersimpan di Cloudflare D1 (edge SQLite), jadi sangat cepat
- Tidak perlu server, tidak perlu bayar hosting
- Auto-scaling — Cloudflare menangani traffic secara otomatis
- Data persist — tidak hilang saat redeploy

---

## 📄 License

MIT
