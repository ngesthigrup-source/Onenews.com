README: Migrasi ke Supabase

Langkah singkat untuk memigrasi database SQLite ke Supabase (Postgres) dan menghubungkan backend:

1) Buat project Supabase
   - Buka https://app.supabase.com dan buat project baru
   - Catat SUPABASE_URL dan DATABASE_URL (connection string) serta Service Role Key

2) Buat schema
   - Buka SQL editor di Supabase dan jalankan file `supabase/schema.sql` yang sudah disertakan.

3) Export data dari SQLite ke CSV
   - Cara 1 (jika ada sqlite3 di sistem):
     ```bash
     cd backend
     DB=./database/onebe_news.db
     mkdir -p tmp
     sqlite3 "$DB" -header -csv "SELECT * FROM articles;" > tmp/articles.csv
     sqlite3 "$DB" -header -csv "SELECT * FROM categories;" > tmp/categories.csv
     sqlite3 "$DB" -header -csv "SELECT * FROM users;" > tmp/users.csv
     sqlite3 "$DB" -header -csv "SELECT * FROM donations;" > tmp/donations.csv
     sqlite3 "$DB" -header -csv "SELECT * FROM subscriptions;" > tmp/subscriptions.csv
     ```
   - Cara 2 (tidak punya sqlite3): jalankan script Node yang saya sediakan:
     ```bash
     cd backend
     npm install sqlite3
     node tools/export_sqlite_to_csv.js ./database/onebe_news.db ./tmp
     ```

4) Import CSV ke Supabase
   - Di Supabase Table Editor -> pilih table -> Import CSV -> upload file CSV (cocokkan kolom)

5) Sesuaikan backend
   - Saya menambahkan `backend/lib/db-pg.js` (pg pool wrapper) dan contoh controller `backend/examples/adminController-pg.js`
   - Install dependency di `backend`:
     ```bash
     cd backend
     npm install pg bcryptjs jsonwebtoken
     ```
   - Set env var di server (hosting) yang memuat `DATABASE_URL` (connection string), `ADMIN_SECRET`, dll.

6) Deploy
   - Frontend: Netlify (push frontend repo / gunakan netlify deploy)
   - Backend: Render / Replit / Fly / Railway (set DATABASE_URL ke connection string Supabase)

Catatan:
- Anda dapat memilih tetap menggunakan tabel `users` dan bcrypt, atau menggunakan Supabase Auth (lebih modern).
- Jika ingin, saya bisa bantu membuat skrip migrasi otomatis (insert ke Postgres) menggunakan the Supabase client or pg.
