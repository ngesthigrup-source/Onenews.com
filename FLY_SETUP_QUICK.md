# 🎯 ONEBE NEWS - Fly.io Setup Checklist

## ✅ Yang Sudah Siap:
- [x] Code di Git (github.com)
- [x] Dockerfile sudah dibuat
- [x] fly.toml sudah dikonfigurasi
- [x] Admin credentials sudah di-set (.env)
- [x] Database sudah di-seed locally
- [x] Deployment guide sudah dibuat

---

## 📝 LANGKAH-LANGKAH DEPLOY KE FLY.IO:

### **1. Sign Up Fly.io** (5 menit)
```
1. Buka https://fly.io/app/sign-up
2. Click "Sign up with GitHub"
3. Authorize
4. Add payment method (won't be charged)
✅ Done!
```

### **2. Push ke GitHub** (1 menit)
```bash
cd /home/zain/Videos/onebe.code
git remote add origin https://github.com/YOUR_USERNAME/onebe-news.git
git branch -M main
git push -u origin main
```

### **3. Deploy ke Fly.io** (5 menit)
```bash
cd /home/zain/Videos/onebe.code
export PATH="/home/zain/.fly/bin:$PATH"
flyctl deploy
```

**Tunggu sampai selesai...**

### **4. Set Environment Variables** (2 menit)
```bash
export PATH="/home/zain/.fly/bin:$PATH"

flyctl secrets set \
  ADMIN_EMAIL=ngestipangestu7@gmail.com \
  ADMIN_PASSWORD=onebecome33 \
  ADMIN_SECRET=je6CiY3M4xBh9MvbvTtkRMeSqrVsy1WVmrm6WS6X93s=
```

### **5. Seed Database** (2 menit)
```bash
export PATH="/home/zain/.fly/bin:$PATH"
flyctl ssh console

# Di dalam console:
cd /app && node backend/seed.js
exit
```

### **6. Test** (1 menit)
```bash
export PATH="/home/zain/.fly/bin:$PATH"
flyctl status

# Cek logs
flyctl logs

# Test API
curl https://onebe-news.fly.dev/api/health
```

---

## 📊 TOTAL WAKTU: ~15 menit 

**Setelah selesai, app live di:** https://onebe-news.fly.dev

---

## 💾 CREDENTIALS YANG SUDAH SIAP:

```
Email: ngestipangestu7@gmail.com
Password: onebecome33
JWT Secret: je6CiY3M4xBh9MvbvTtkRMeSqrVsy1WVmrm6WS6X93s=
```

---

## 🆘 BANTUAN:
- Lihat `FLY_DEPLOYMENT.md` untuk detail lengkap
- Jika ada error: `flyctl logs` untuk melihat log
- Help command: `flyctl help`

---

**Siap mulai?** 🚀
Katakan "deploy" dan saya bantu!
