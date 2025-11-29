# 🚀 Fly.io Deployment Guide untuk ONEBE NEWS

## ⚙️ **Prasyarat:**
1. GitHub Account (untuk push code)
2. Fly.io Account (gratis - sign up di https://fly.io)
3. Payment Method di Fly.io (gratis tier membutuhkan ini, tapi tidak akan dicharge jika di bawah limit)

---

## 📋 **Step 1: Sign Up ke Fly.io**

1. Buka https://fly.io/app/sign-up
2. Pilih "Sign up with GitHub"
3. Authorize Fly.io
4. Lengkapi payment method (diperlukan tapi tidak akan dicharge untuk free tier)

---

## 📌 **Step 2: Push Code ke GitHub**

```bash
# Dari folder /home/zain/Videos/onebe.code

# Setup remote (jika belum ada)
git remote add origin https://github.com/YOUR_USERNAME/onebe-news.git
git branch -M main
git push -u origin main
```

---

## 🎯 **Step 3: Deploy dengan Fly CLI**

Jalankan di terminal (sudah installed):

```bash
# Pastikan di folder root project
cd /home/zain/Videos/onebe.code

# Set PATH untuk flyctl
export PATH="/home/zain/.fly/bin:$PATH"

# Deploy!
flyctl deploy
```

**Proses deploy akan:**
1. Build Docker image
2. Upload ke Fly.io
3. Auto-assign domain (misal: onebe-news.fly.dev)
4. Deploy instance

**Tunggu 2-3 menit sampai selesai**

---

## 🔐 **Step 4: Set Environment Variables**

Setelah deploy, set variables di Fly dashboard:

```bash
flyctl secrets set \
  ADMIN_EMAIL=ngestipangestu7@gmail.com \
  ADMIN_PASSWORD=onebecome33 \
  ADMIN_SECRET=je6CiY3M4xBh9MvbvTtkRMeSqrVsy1WVmrm6WS6X93s= \
  STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY \
  STRIPE_SECRET_KEY=sk_test_YOUR_KEY
```

---

## 🗄️ **Step 5: Seed Database**

Connect ke console Fly dan jalankan seed:

```bash
# SSH ke Fly machine
flyctl ssh console

# Di dalam console:
cd /app && node backend/seed.js

# Exit
exit
```

---

## ✅ **Step 6: Test Production**

```bash
# Check app status
flyctl status

# View logs
flyctl logs

# Test API
curl https://onebe-news.fly.dev/api/health

# Test login
curl -X POST https://onebe-news.fly.dev/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ngestipangestu7@gmail.com","password":"onebecome33"}'
```

---

## 📊 **Useful Commands**

```bash
# List all apps
flyctl apps list

# View app info
flyctl info

# View logs
flyctl logs

# SSH into machine
flyctl ssh console

# Restart app
flyctl restart

# Scale (change region/machine type)
flyctl scale vm shared-cpu-1x

# Deploy again (after code changes)
flyctl deploy

# Delete app
flyctl apps destroy onebe-news
```

---

## 💰 **Pricing (Free Tier)**

- **3 shared-cpu-1x machines** gratis
- **3GB storage** gratis (untuk SQLite)
- **Unlimited bandwidth** for outbound
- Tidak dicharge jika dalam limit

---

## ⚠️ **Tips & Tricks**

1. **Database Backup:**
   ```bash
   flyctl ssh console
   tar -czf backup.tar.gz /app/backend/database/
   exit
   ```

2. **Manual Scale Down:**
   ```bash
   flyctl scale count 0  # Pause
   flyctl scale count 1  # Resume
   ```

3. **Domain Custom:**
   ```bash
   # Add custom domain
   flyctl certs create yourdomain.com
   # Lalu point DNS A record ke Fly IP
   ```

4. **Monitor Resources:**
   ```bash
   flyctl status --all
   ```

---

## 🆘 **Troubleshooting**

**Problem:** Deployment gagal
```bash
flyctl logs  # Check logs untuk error
```

**Problem:** Database tidak ter-seed
```bash
flyctl ssh console
node /app/backend/seed.js  # Manual seed
```

**Problem:** App crash setelah deploy
```bash
flyctl restart  # Restart app
flyctl logs --follow  # Monitor logs
```

---

## 🎉 **Selesai!**

App sudah live di: **https://onebe-news.fly.dev**

Kunjungi:
- Homepage: https://onebe-news.fly.dev
- Login: https://onebe-news.fly.dev/#/login
- API: https://onebe-news.fly.dev/api

---

**Butuh bantuan deploy? Chat saya!** 🚀
