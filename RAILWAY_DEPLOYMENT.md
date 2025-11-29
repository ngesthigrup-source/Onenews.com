## 🚀 RAILWAY DEPLOYMENT GUIDE

### Step 1: Push ke GitHub
```bash
# Jika belum punya GitHub repo:
# 1. Buat repo baru di https://github.com/new
# 2. Beri nama: onebe-news
# 3. Jangan initialize dengan README

# Lalu jalankan:
git remote add origin https://github.com/YOUR_USERNAME/onebe-news.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy ke Railway
1. Buka https://railway.app
2. Klik **"Start a New Project"**
3. Pilih **"Deploy from GitHub repo"**
4. Login dengan GitHub
5. Authorize Railway
6. Pilih repo **onebe-news**
7. Klik **"Deploy"** → Railway akan auto-deploy 🎉

### Step 3: Setup Environment Variables
Di Railway Dashboard:
1. Buka project
2. Klik tab **"Variables"**
3. Tambahkan:
```
PORT=5000
NODE_ENV=production
DATABASE_PATH=./database/onebe_news.db
ADMIN_PASSWORD=xSOFYFquwHPbuaIGbUrN3+bUFur+D/nxJSrtR/ntNNE=
ADMIN_SECRET=je6CiY3M4xBh9MvbvTtkRMeSqrVsy1WVmrm6WS6X93s=
ADMIN_EMAIL=admin@onebynews.com
STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY_HERE
STRIPE_SECRET_KEY=sk_test_YOUR_KEY_HERE
```

### Step 4: Setup Database (Seeding)
Railway akan auto-run `npm start` setelah deploy.
Tapi database perlu di-seed sebelumnya!

**Option A: Seed di Railway Console**
```bash
cd /app && node backend/seed.js
```

**Option B: Seed locally sebelum push**
```bash
cd backend && node seed.js
# Commit db.sqlite ke git
git add backend/database/onebe_news.db
git commit -m "Add seeded database"
git push origin main
```

### ⚠️ PENTING:
- Jangan commit `.env` ke GitHub
- Pastikan `.gitignore` sudah exclude `node_modules/` dan `backend/database/*.db`
- Set variables di Railway, bukan di `.env`

### ✅ Testing setelah deploy:
- Frontend: https://your-railway-domain.up.railway.app
- API Health: https://your-railway-domain.up.railway.app/api/health
- Login: POST https://your-railway-domain.up.railway.app/api/admin/login

Siap? Push ke GitHub dan hubungkan ke Railway! 🚀
