# Data Export & Download Guide

> Panduan lengkap untuk mengunduh data login pembaca dan artikel dari SQLite ke lokal Anda.

---

## Ringkasan Cepat

Data aplikasi Onebe News disimpan di SQLite file: `backend/database/onebe_news.db`

**Tiga cara mengekspor data:**
1. **Download file SQLite langsung** (mudah, tidak perlu setup)
2. **Export via Admin API** (terkompresi, format CSV/SQL, aman dengan token)
3. **Manual export dengan sqlite3 CLI** (ringan, cocok untuk automation)

---

## Opsi 1: Download File SQLite Langsung

### Lokal (dari mesin yang sama)
```bash
# Salin file DB ke folder yang mudah diakses
cp backend/database/onebe_news.db ~/Downloads/

# Optional: Kompres untuk hemat space
gzip -9 ~/Downloads/onebe_news.db
```

### Remote (dari server lain via SSH/SCP)
```bash
# Jalankan perintah ini dari komputer lokal Anda
scp user@server.example.com:/path/to/onebe_news.db ~/Downloads/

# Alternatif: gunakan SFTP via file manager atau WinSCP
```

**Keuntungan:**
- ✅ Cepat, tidak perlu setup
- ✅ Akses offline ke data lengkap
- ✅ Buka dengan SQLite browser (DBeaver, SQLiteStudio)

**Kekurangan:**
- ❌ File bisa besar (terutama dengan artikel lengkap)
- ❌ Tidak terkompresi

---

## Opsi 2: Export via Admin API (Direkomendasikan)

### Setup Token (Satu kali)

1. Buka `/backend/.env` dan ubah:
```env
ADMIN_EXPORT_TOKEN=your_super_secret_export_token_here_change_this
```

Menjadi:
```env
ADMIN_EXPORT_TOKEN=your_unique_secure_token_12345_CHANGE_ME_IN_PRODUCTION
```

**Saran membuat token unik:**
```bash
# Di terminal, buat token random
openssl rand -hex 32
# Contoh output: a7f2e8c1d9b3f6a2e5c8d1b4f7a0e3c6d9b2e5f8a1c4d7e0f3a6b9c2e5f8a1
```

2. Restart server:
```bash
cd backend
npm start
```

### Download Data

**Format CSV (default):**
```bash
TOKEN="your_unique_secure_token_12345_CHANGE_ME_IN_PRODUCTION"

# Download articles
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/api/admin/export/articles?format=csv" \
  -o articles.csv

# Download users (tanpa password)
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/api/admin/export/users?format=csv&include_password=false" \
  -o users_safe.csv

# Download donations
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/api/admin/export/donations?format=csv" \
  -o donations.csv

# Download subscriptions
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/api/admin/export/subscriptions?format=csv" \
  -o subscriptions.csv
```

**Format SQL (untuk backup / migrasi):**
```bash
TOKEN="your_unique_secure_token_12345_CHANGE_ME_IN_PRODUCTION"

# Download articles sebagai SQL
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/api/admin/export/articles?format=sql" \
  -o articles.sql

# Download users dengan password (hati-hati!)
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/api/admin/export/users?format=sql&include_password=true" \
  -o users_with_password.sql
```

**Endpoints tersedia:**
| Endpoint | CSV | SQL | Catatan |
|----------|-----|-----|---------|
| `/api/admin/export/articles` | ✅ | ✅ | Semua artikel |
| `/api/admin/export/users` | ✅ | ✅ | (tambah `?include_password=false` untuk aman) |
| `/api/admin/export/donations` | ✅ | ✅ | Data donasi Stripe |
| `/api/admin/export/subscriptions` | ✅ | ✅ | Data langganan Stripe |

**Query parameters:**
- `format=csv` atau `format=sql` (default: csv)
- `include_password=true` atau `false` (hanya untuk `/users`, default: false)

**Keuntungan:**
- ✅ Aman (token-based authentication)
- ✅ Format pilihan (CSV untuk Excel, SQL untuk import)
- ✅ Tidak perlu akses shell server
- ✅ Mudah di-automate dengan cron/scheduler

**Kekurangan:**
- ❌ Server harus running
- ❌ Perlu setup token

---

## Opsi 3: Manual Export dengan SQLite3 CLI

### Export seluruh DB ke SQL dump
```bash
sqlite3 backend/database/onebe_news.db .dump > onebe_news_full_backup.sql

# Kompres
gzip -9 onebe_news_full_backup.sql
```

### Export tabel tertentu ke CSV
```bash
# Articles ke CSV
sqlite3 -header -csv backend/database/onebe_news.db \
  "SELECT * FROM articles;" > articles_backup.csv

# Users ke CSV (tanpa password untuk keamanan)
sqlite3 -header -csv backend/database/onebe_news.db \
  "SELECT id, username, email, role, created_at FROM users;" > users_safe.csv

# Donations
sqlite3 -header -csv backend/database/onebe_news.db \
  "SELECT * FROM donations;" > donations_backup.csv
```

### Export dengan custom query
```bash
# Hanya artikel yang published
sqlite3 -header -csv backend/database/onebe_news.db \
  "SELECT id, title, category, author, published_date FROM articles WHERE status='published' ORDER BY published_date DESC;" \
  > articles_published.csv

# Users dengan role tertentu
sqlite3 -header -csv backend/database/onebe_news.db \
  "SELECT id, username, email, role FROM users WHERE role='admin';" \
  > admin_users.csv
```

**Keuntungan:**
- ✅ Sederhana, tidak perlu API
- ✅ Query fleksibel
- ✅ Cocok untuk automation/cronjob

**Kekurangan:**
- ❌ Perlu akses shell server
- ❌ Perlu install sqlite3

---

## Automation: Backup Harian ke CSV

### Script bash untuk backup rutin

Buat file `/backend/scripts/export_data_daily.sh`:
```bash
#!/usr/bin/env bash

set -euo pipefail

EXPORT_DIR="${1:-.}/exports"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
TOKEN="${ADMIN_EXPORT_TOKEN:-your_super_secret_export_token_here_change_this}"
API_URL="http://localhost:5000/api/admin/export"

mkdir -p "$EXPORT_DIR"

echo "Starting daily export at $TIMESTAMP..."

# Download all tables
for table in articles users donations subscriptions; do
    FILE="$EXPORT_DIR/${table}_${TIMESTAMP}.csv"
    echo "Exporting $table..."
    curl -s -H "Authorization: Bearer $TOKEN" \
        "$API_URL/$table?format=csv" \
        -o "$FILE"
    
    # Kompres
    gzip -9 "$FILE"
    echo "✓ $FILE.gz"
done

# Keep only last 7 days
echo "Cleaning old backups..."
find "$EXPORT_DIR" -name "*.csv.gz" -mtime +7 -delete

echo "✓ Export complete!"
```

### Setup cron untuk backup harian

```bash
# Edit crontab
crontab -e

# Tambahkan baris ini (backup setiap hari pukul 02:00 pagi)
0 2 * * * cd /home/zain/Videos/onebe.code/backend && ADMIN_EXPORT_TOKEN="your_unique_secure_token_12345_CHANGE_ME_IN_PRODUCTION" bash scripts/export_data_daily.sh /home/zain/Videos/onebe.code/exports >> /tmp/export_backup.log 2>&1
```

---

## Keamanan & Best Practices

### ⚠️ PENTING: Keamanan Password

**Jangan pernah:**
- ❌ Export users dengan password ke tempat tidak aman
- ❌ Bagikan file backup ke orang yang tidak dipercaya
- ❌ Letakkan file backup di folder public/web-accessible

**Lakukan:**
- ✅ Selalu gunakan `include_password=false` saat export users
- ✅ Enkripsi file backup
- ✅ Simpan backup di lokasi aman dengan permission terbatas
- ✅ Gunakan token yang kuat dan unik untuk setiap environment (dev/staging/prod)

### Enkripsi File Backup

```bash
# Encrypt file dengan GPG
gpg --symmetric --cipher-algo AES256 articles.csv
# Minta password, file backup menjadi articles.csv.gpg

# Decrypt
gpg articles.csv.gpg
```

### Permission File

```bash
# Jangan buat file export readable oleh publik
chmod 600 articles.csv
chmod 600 users_safe.csv

# Jika di server, pastikan folder exports tidak di-web-accessible
chmod 700 /path/to/exports
```

---

## Troubleshooting

### Error: "Unauthorized: Invalid or missing export token"
- ✅ Pastikan token di `.env` sudah diubah dari placeholder
- ✅ Pastikan server sudah restart setelah ubah `.env`
- ✅ Pastikan header `Authorization: Bearer TOKEN` benar

### Error: "address already in use"
```bash
# Hentikan process yang pakai port 5000
lsof -ti:5000 | xargs kill -9
```

### File terlalu besar?
- Gunakan `gzip` untuk kompresi
- Export hanya kolom yang diperlukan dengan custom query SQL
- Split export berdasarkan date range

### Import ke Excel/Google Sheets?
- Download sebagai CSV
- Buka di Excel → File → Open → pilih file CSV
- Atau drag-drop ke Google Sheets

---

## FAQ

**Q: Berapa sering harus backup?**
A: Minimal setiap hari, atau setelah ada aktivitas penting (konten baru, pembayaran). Gunakan cron untuk automation.

**Q: Bisakah export dilakukan otomatis ke cloud (Google Drive, Dropbox)?**
A: Ya, bisa ditambahkan ke script backup dengan rclone atau pydrive. Contoh:
```bash
# Install rclone, setup Google Drive, lalu:
rclone copy $EXPORT_DIR gdrive:backups/onebe-news/
```

**Q: Bagaimana jika server down dan ingin restore dari backup?**
A: Gunakan SQL export, buat DB baru, jalankan SQL restore:
```bash
sqlite3 onebe_news_restored.db < backup.sql
```

**Q: Bisakah export menggunakan Basic Auth atau API Key lain?**
A: Ya, edit `backend/controllers/exportController.js` untuk menggunakan metode lain (Basic Auth, JWT, OAuth).

---

**Terakhir diupdate:** 29 November 2025
**Status:** ✅ Production Ready
