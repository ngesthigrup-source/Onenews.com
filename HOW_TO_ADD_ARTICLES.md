# Panduan Menambahkan Berita di ONEBE News (Setelah Hosting)

Setelah website Anda di-hosting, ada 3 cara untuk menambahkan/mengelola berita:

## 🌐 **Cara 1: Admin Panel (Paling Mudah)**

### Akses Admin Panel
1. Buka browser dan masuk ke: **`https://yourdomain.com/admin.html`**
2. Halaman admin panel akan terbuka (tanpa login diperlukan untuk sekarang)

### Menambahkan Berita Baru
1. Klik **"Create Article"** di sidebar kiri
2. Isi form dengan data berita:
   - **Article Title** * (wajib) - Judul berita
   - **Subtitle** - Subjudul/ringkasan singkat
   - **Category** * (wajib) - Pilih dari: World, Economy, Technology, Sport, Entertainment, Culture, Politics
   - **Author** - Nama penulis
   - **Image URL** - Link gambar (contoh: `https://example.com/image.jpg`)
   - **Content** * (wajib) - Isi berita lengkap
3. Klik **"Publish Article"** untuk mempublikasikan
4. Berita akan langsung tampil di homepage

### Mengelola Berita Existing
1. Klik **"Manage Articles"** di sidebar
2. Lihat daftar semua berita yang sudah dipublikasikan
3. Untuk edit: Klik **"Edit"** pada berita yang ingin diubah
4. Untuk hapus: Klik **"Delete"** untuk menghapus berita

### Melihat Dashboard
- Klik **"Dashboard"** untuk melihat statistik:
  - Total artikel
  - Total kategori
  - Artikel yang di-featured
  - Status API

---

## 💻 **Cara 2: REST API (Untuk Developer/Integrasi)**

Jika Anda ingin menambahkan berita melalui program atau aplikasi lain, gunakan endpoint API:

### Endpoint: `POST /api/articles`

**URL:**
```
https://yourdomain.com/api/articles
```

**Method:** POST

**Request Body (JSON):**
```json
{
  "title": "Breaking News: New Technology Launch",
  "subtitle": "Revolutionary device announced today",
  "content": "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
  "category": "Technology",
  "author": "John Doe",
  "image_url": "https://example.com/image.jpg"
}
```

**Response (Sukses):**
```json
{
  "success": true,
  "message": "Article created successfully",
  "data": {
    "id": "uuid-12345",
    "title": "Breaking News: New Technology Launch",
    "subtitle": "Revolutionary device announced today",
    "content": "Lorem ipsum dolor sit amet...",
    "category": "Technology",
    "author": "John Doe",
    "image_url": "https://example.com/image.jpg",
    "published_date": "2025-11-29T10:30:00Z",
    "views": 0,
    "featured": false,
    "status": "published"
  }
}
```

**Contoh dengan cURL:**
```bash
curl -X POST https://yourdomain.com/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Breaking News",
    "subtitle": "New development",
    "content": "Full content here...",
    "category": "Technology",
    "author": "Reporter Name",
    "image_url": "https://example.com/image.jpg"
  }'
```

**Contoh dengan JavaScript/Node.js:**
```javascript
const response = await fetch('https://yourdomain.com/api/articles', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Breaking News',
    subtitle: 'New development',
    content: 'Full content here...',
    category: 'Technology',
    author: 'Reporter Name',
    image_url: 'https://example.com/image.jpg'
  })
});

const data = await response.json();
console.log(data);
```

**Contoh dengan Python:**
```python
import requests

url = 'https://yourdomain.com/api/articles'
article = {
    'title': 'Breaking News',
    'subtitle': 'New development',
    'content': 'Full content here...',
    'category': 'Technology',
    'author': 'Reporter Name',
    'image_url': 'https://example.com/image.jpg'
}

response = requests.post(url, json=article)
print(response.json())
```

### Endpoint: `GET /api/articles`
Dapatkan daftar semua artikel:
```
https://yourdomain.com/api/articles?limit=10&offset=0
```

### Endpoint: `GET /api/articles/:id`
Dapatkan artikel spesifik:
```
https://yourdomain.com/api/articles/article-uuid-123
```

### Endpoint: `PUT /api/articles/:id`
Update artikel:
```
PUT https://yourdomain.com/api/articles/article-uuid-123
```

Request body sama seperti POST, cukup field yang ingin diubah.

### Endpoint: `DELETE /api/articles/:id`
Hapus artikel:
```
DELETE https://yourdomain.com/api/articles/article-uuid-123
```

---

## 📝 **Cara 3: Database Direct (Untuk Advanced Users)**

Jika Anda memiliki akses langsung ke server dan database:

### SQL Insert Query
```sql
INSERT INTO articles (
    id, 
    title, 
    subtitle, 
    content, 
    category, 
    author, 
    image_url, 
    published_date, 
    status
) VALUES (
    'uuid-generated',
    'Judul Berita',
    'Subjudul',
    'Isi berita lengkap...',
    'Technology',
    'Nama Penulis',
    'https://example.com/image.jpg',
    CURRENT_TIMESTAMP,
    'published'
);
```

---

## 🎯 **Category Options**

Berita harus masuk ke salah satu kategori berikut:
- ✅ **World** - Berita internasional
- ✅ **Economy** - Berita ekonomi & bisnis
- ✅ **Technology** - Berita teknologi
- ✅ **Sport** - Berita olahraga
- ✅ **Entertainment** - Berita hiburan
- ✅ **Culture** - Berita budaya
- ✅ **Politics** - Berita politik

---

## 🖼️ **Tips Menambahkan Gambar**

### Opsi 1: Upload ke External Storage
- Upload gambar ke **Google Drive**, **Imgur**, **Cloudinary**, dll
- Copy link public gambar
- Paste URL di field **"Image URL"**

**Contoh URL:**
```
https://imgur.com/abc123.jpg
https://lh3.googleusercontent.com/...
https://res.cloudinary.com/...
```

### Opsi 2: Host Gambar di Server Sendiri
1. Upload gambar ke folder `/frontend/image/`
2. Gunakan URL: `https://yourdomain.com/image/filename.jpg`

**Folder lokasi (local):**
```
/home/zain/Videos/onebe.code/frontend/image/
```

---

## ✅ **Checklist Sebelum Publish**

- [ ] **Judul** sudah disiapkan (minimal 5 karakter, maksimal 200)
- [ ] **Kategori** sudah dipilih dengan benar
- [ ] **Isi berita** sudah lengkap dan terverifikasi
- [ ] **Gambar URL** valid dan bisa diakses
- [ ] **Penulis** nama dicantumkan (untuk kredibilitas)
- [ ] **Subjudul** menarik (untuk preview di homepage)

---

## 🔐 **Security Notes**

⚠️ **Penting untuk Production:**
1. **Tambahkan Authentication** - Login requirement untuk admin panel
2. **Role Management** - Batasi siapa saja bisa publish
3. **Content Validation** - Validasi input untuk mencegah XSS/injection
4. **Rate Limiting** - Batasi jumlah artikel yang bisa dibuat per jam
5. **Audit Log** - Catat siapa yang publish/edit/delete artikel

---

## 📊 **Monitoring**

### Melihat Artikel yang Sudah Dipublikasikan
1. Buka admin panel → **Manage Articles**
2. Cari dengan fitur search
3. Lihat statistik: views, publish date, author

### Via API
```bash
curl https://yourdomain.com/api/articles
```

---

## 🆘 **Troubleshooting**

### Gambar tidak tampil
- Pastikan URL image valid dan bisa diakses
- Check URL di browser terlebih dahulu
- Gunakan HTTPS URL, bukan HTTP

### Error "Article not created"
- Pastikan semua field required sudah diisi (title, content, category)
- Check console browser untuk error details
- Pastikan server API sedang running

### Berita tidak tampil di homepage
- Refresh halaman (Ctrl+F5 untuk hard refresh)
- Check filter kategori di homepage
- Pastikan berita status = 'published'

---

## 📱 **Mobile Admin**

Admin panel bisa diakses dari mobile:
1. Buka: `https://yourdomain.com/admin.html` di mobile browser
2. Interface sudah responsive
3. Tulis berita dari smartphone

---

## 🚀 **Next Steps**

Untuk fitur lanjutan, bisa ditambahkan:
1. **Authentication/Login** - Hanya penulis terdaftar bisa publish
2. **Draft Articles** - Simpan berita draft sebelum publish
3. **Scheduling** - Set publish date di masa depan
4. **Comments** - Biarkan pembaca berkomentar
5. **Email Notifications** - Notifikasi saat berita baru publish
6. **Analytics** - Track artikel populer, view trends

---

## 📞 **Support**

Jika ada pertanyaan atau masalah:
- Cek dokumentasi API: `/README.md`
- Cek logs server untuk error details
- Contact: support@onebe.news

---

**Dibuat**: November 2025  
**Last Updated**: November 29, 2025  
**Status**: Production Ready
