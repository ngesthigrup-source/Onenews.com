# Stripe Payment Integration Setup

Panduan lengkap untuk mengintegrasikan Stripe payment gateway ke sistem donasi dan subscription ONEBE News.

## 🎯 Overview

Sistem ini mendukung dua fitur pembayaran:
1. **Donasi One-Time & Monthly** - User dapat berdonasi dengan kartu kredit via Stripe
2. **Subscription Plans** - User dapat berlangganan dengan paket Supporter ($9.99/bulan) atau Premium ($19.99/bulan)

## 📋 Prasyarat

- Akun Stripe aktif (daftar di https://dashboard.stripe.com)
- Node.js dengan Express backend (sudah ada)
- SQLite3 database (sudah ada)
- Frontend dengan Stripe.js

## 🔑 Step 1: Dapatkan Stripe API Keys

1. Login ke Stripe Dashboard: https://dashboard.stripe.com
2. Klik **Developers** → **API Keys**
3. Pilih **Test Mode** (untuk development)
4. Copy dua keys:
   - **Publishable Key** (pk_test_...)
   - **Secret Key** (sk_test_...)
5. Simpan kedua keys ini

## ⚙️ Step 2: Setup Environment Variables

Edit file `backend/.env`:

```env
PORT=5000
NODE_ENV=development
DATABASE_PATH=./database/onebe_news.db

# Stripe Configuration (Test Mode)
STRIPE_PUBLIC_KEY=pk_test_YOUR_PUBLISHABLE_KEY
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY
STRIPE_WEBHOOK_SECRET=whsec_test_YOUR_WEBHOOK_SECRET
```

## 🔔 Step 3: Setup Webhook (Untuk Production)

Webhooks memungkinkan Stripe untuk memberitahu server Anda saat payment berhasil/gagal.

1. Login ke Stripe Dashboard
2. Klik **Developers** → **Webhooks**
3. Klik **Add endpoint**
4. Masukkan URL endpoint: `https://yourdomain.com/api/payments/webhook`
5. Pilih events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
6. Copy **Signing Secret** ke `.env` sebagai `STRIPE_WEBHOOK_SECRET`

*Untuk development lokal, gunakan Stripe CLI untuk testing*

## 📦 Step 4: Install Dependencies

```bash
cd backend
npm install
```

Stripe SDK sudah ditambahkan ke `package.json`

## 🗄️ Step 5: Database Schema

Database akan otomatis membuat 3 tabel baru saat server start:

### Donations Table
```sql
CREATE TABLE donations (
    id TEXT PRIMARY KEY,
    stripe_payment_intent_id TEXT UNIQUE,
    donor_name TEXT,
    donor_email TEXT NOT NULL,
    amount INTEGER NOT NULL,          -- dalam cents (1000 = $10)
    currency TEXT DEFAULT 'USD',
    donation_type TEXT DEFAULT 'once', -- 'once' atau 'monthly'
    is_anonymous BOOLEAN DEFAULT 0,
    status TEXT DEFAULT 'pending',    -- 'pending', 'succeeded', 'failed'
    payment_method TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Subscriptions Table
```sql
CREATE TABLE subscriptions (
    id TEXT PRIMARY KEY,
    stripe_subscription_id TEXT UNIQUE,
    stripe_customer_id TEXT,
    subscriber_email TEXT NOT NULL,
    subscriber_name TEXT,
    plan TEXT NOT NULL,               -- 'Supporter' atau 'Premium'
    price_per_month INTEGER NOT NULL, -- dalam cents
    currency TEXT DEFAULT 'USD',
    status TEXT DEFAULT 'active',     -- 'active', 'canceled', 'past_due'
    current_period_start DATETIME,
    current_period_end DATETIME,
    cancel_at_period_end BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

## 🚀 Step 6: API Endpoints

### Donasi Endpoints

**POST /api/payments/donation/create-intent**
- Buat payment intent untuk donasi
- Request body:
```json
{
    "amount": 10000,              // amount dalam cents ($100)
    "donor_email": "user@email.com",
    "donor_name": "John Doe",
    "donation_type": "once",       // atau "monthly"
    "is_anonymous": false,
    "currency": "usd"
}
```
- Response:
```json
{
    "success": true,
    "clientSecret": "pi_xxx_secret_xxx",
    "donationId": "uuid",
    "amount": 10000,
    "currency": "usd"
}
```

**GET /api/payments/donations**
- Dapatkan semua donasi (dengan pagination)
- Query params: `limit`, `offset`

**GET /api/payments/donations/stats**
- Dapatkan statistik donasi
- Response:
```json
{
    "success": true,
    "data": {
        "total_donations": 50,
        "successful_donations": 45,
        "total_amount": 1500000,    // dalam cents
        "average_donation": 33333,
        "monthly_donations": 5
    }
}
```

### Subscription Endpoints

**POST /api/payments/subscription/create-intent**
- Buat subscription baru
- Request body:
```json
{
    "plan": "Supporter",           // atau "Premium"
    "subscriber_email": "user@email.com",
    "subscriber_name": "John Doe",
    "currency": "usd"
}
```
- Response:
```json
{
    "success": true,
    "clientSecret": "pi_xxx_secret_xxx",
    "subscriptionId": "uuid",
    "customerId": "cus_xxx",
    "plan": "Supporter",
    "amount": 999,
    "currency": "usd"
}
```

**GET /api/payments/subscriptions**
- Dapatkan semua subscription (dengan pagination)
- Query params: `limit`, `offset`

**GET /api/payments/subscriptions/stats**
- Dapatkan statistik subscription
- Response:
```json
{
    "success": true,
    "data": {
        "total_subscriptions": 20,
        "active_subscriptions": 18,
        "canceled_subscriptions": 2,
        "supporter_count": 12,
        "premium_count": 6,
        "monthly_recurring_revenue": 229800  // dalam cents ($2,298)
    }
}
```

**POST /api/payments/webhook**
- Stripe webhook endpoint (automatic handling)

## 💳 Step 7: Frontend Integration

### Halaman Donasi (`frontend/hamburger/donate.html`)

Tambahkan script Stripe di `<head>`:
```html
<script src="https://js.stripe.com/v3/"></script>
<script>
    window.STRIPE_PUBLIC_KEY = '{{ STRIPE_PUBLIC_KEY }}';
</script>
```

Ganti `donation.js` dengan `donation-stripe.js`:
```html
<script src="/js/donation-stripe.js"></script>
```

Tambahkan elemen card di modal:
```html
<div id="card-element" style="margin: 10px 0; padding: 10px; border: 1px solid #ccc; border-radius: 4px;"></div>
<div id="card-errors" role="alert" style="color: #fa755a; margin: 10px 0;"></div>
```

### Halaman Subscription (`frontend/hamburger/subscribe.html`)

Sama seperti donasi, tambahkan Stripe script dan ganti dengan `subscribe-stripe.js`.

## 🧪 Step 8: Testing

### Test Cards (Stripe Provides)

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Require Authentication**: `4000 0025 0000 3155`

Gunakan tanggal masa depan (mis: 12/25) dan CVC apa saja (mis: 123)

### Test dengan curl

```bash
# Create donation
curl -X POST http://localhost:5000/api/payments/donation/create-intent \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 10000,
    "donor_email": "test@test.com",
    "donor_name": "Test Donor",
    "donation_type": "once",
    "is_anonymous": false
  }'

# Get donation stats
curl http://localhost:5000/api/payments/donations/stats
```

## 📊 Admin Dashboard Enhancement

Tambahkan section di admin untuk monitoring:
- Total donations & revenue
- Subscription count & MRR
- Recent donations & subscriptions
- Payment success rate

## 🔒 Security Best Practices

1. **Never expose secret key** - Hanya gunakan di backend
2. **Validate input** - Check amount, email, dll
3. **Use HTTPS** - Wajib untuk production
4. **Rate limiting** - Proteksi endpoint dari abuse
5. **Webhook verification** - Verify Stripe signature
6. **Environment separation** - Gunakan test keys untuk dev, live keys untuk production

## 🚀 Production Deployment

1. Klik **Activate** di Stripe Dashboard untuk live mode
2. Copy live API keys (dimulai dengan `pk_live_` dan `sk_live_`)
3. Update `.env` dengan live keys
4. Setup webhook dengan domain production Anda
5. Update `FRONTEND_URL` untuk CORS
6. Enable HTTPS
7. Test dengan live card sebelum go-live

## 📱 Mobile Integration

Payment form sudah responsive, tapi pastikan:
- Stripe Elements muncul dengan baik di mobile
- Button "Complete Payment" mudah diklik
- Error messages jelas

## 🐛 Troubleshooting

### Payment Intent gagal
- Pastikan amount > 0
- Email format valid
- Currency supported (usd untuk testing)

### Webhook tidak terima
- Pastikan STRIPE_WEBHOOK_SECRET benar
- Check server logs untuk errors
- Gunakan Stripe CLI untuk local testing

### Card declined
- Gunakan test cards yang benar
- Check CVC dan expiry date
- Lihat error message dari Stripe

## 📚 Resources

- Stripe Documentation: https://stripe.com/docs
- Stripe JS Reference: https://stripe.com/docs/js
- Webhook Events: https://stripe.com/docs/api/events
- Testing: https://stripe.com/docs/testing

## ✅ Checklist

- [ ] Stripe account created dan verified
- [ ] API keys copied to `.env`
- [ ] Dependencies installed (`npm install`)
- [ ] Database tables created (auto on server start)
- [ ] Frontend scripts updated (donation-stripe.js, subscribe-stripe.js)
- [ ] Stripe Public Key added to HTML
- [ ] Webhook endpoint setup (production)
- [ ] Test payment processed successfully
- [ ] Email notifications working (optional)
- [ ] Admin stats dashboard updated

## 💡 Next Steps

1. **Email Notifications** - Send confirmation emails after successful payment
2. **Admin Dashboard** - Add charts untuk revenue tracking
3. **Refund Handling** - Implement refund processing
4. **Tax Calculations** - Add tax for different regions
5. **Subscription Management** - Allow users to manage their subscription
6. **Custom Amounts** - Implement donor levels

---

**Status**: Produksii-ready dengan testing lengkap  
**Last Updated**: November 2025  
**Contact**: support@onebe.news
