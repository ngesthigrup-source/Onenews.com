# 🗞️ ONEBE News - Fullstack News Platform

Platform berita modern yang dibangun dengan Node.js + Express backend dan vanilla HTML/CSS/JS frontend. Dilengkapi dengan admin panel, search functionality, dan Stripe payment integration untuk donations & subscriptions.

---

## 📂 **Project Structure**

```
onebe.code/
├── backend/                    # Express API server
│   ├── server.js              # Main entry point
│   ├── package.json           # Dependencies
│   ├── .env                   # Environment variables
│   ├── database/
│   │   └── db.js              # SQLite configuration
│   ├── models/
│   │   ├── Article.js
│   │   ├── Category.js
│   │   ├── Donation.js        # Stripe donations
│   │   └── Subscription.js    # Stripe subscriptions
│   ├── controllers/
│   │   ├── articleController.js
│   │   ├── categoryController.js
│   │   └── paymentController.js  # Stripe payment logic
│   ├── routes/
│   │   ├── articleRoutes.js
│   │   ├── categoryRoutes.js
│   │   └── paymentRoutes.js    # Stripe endpoints
│   └── middleware/
│       └── index.js
│
├── frontend/                   # Static files served by Express
│   ├── admin.html             # Admin panel
│   ├── index.html             # Homepage
│   ├── search.html            # Search results page
│   ├── css/                   # Stylesheets
│   ├── js/                    # Client-side JavaScript
│   │   ├── api-client.js
│   │   ├── donation-stripe.js  # Stripe donation form
│   │   └── subscribe-stripe.js # Stripe subscription form
│   ├── image/                 # Static images
│   ├── category/              # Category pages
│   ├── article/               # Article detail pages
│   ├── hamburger/             # Navigation pages
│   │   ├── about.html
│   │   ├── donate.html
│   │   ├── subscribe.html
│   │   ├── login.html
│   │   └── ...
│   └── detailpo/              # Article detail pages
│
├── scripts/                   # Utility scripts
│   └── normalize-links.js     # Fix relative paths
│
├── docs/                      # Documentation
│
├── STRIPE_SETUP.md            # Stripe integration guide
├── HOW_TO_ADD_ARTICLES.md     # Article management guide
└── README.md                  # This file
```

---

## ⚙️ **Tech Stack**

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + Express.js |
| **Database** | SQLite3 |
| **Frontend** | HTML5 + CSS3 + Vanilla JavaScript |
| **Payments** | Stripe (Credit Cards) |
| **API** | RESTful JSON |
| **Deployment** | Node.js server |

---

## 🚀 **Quick Start**

### Prerequisites
- Node.js v14+ 
- npm v6+
- Modern web browser

### Installation

1. **Clone/Extract project:**
```bash
cd onebe.code
```

2. **Install backend dependencies:**
```bash
cd backend
npm install
```

3. **Start the server:**
```bash
npm start
```

Server akan running di `http://localhost:5000`

4. **Open in browser:**
```
http://localhost:5000
```

---

## 📋 **Features**

### ✅ Core Features
- 📰 **News Articles** - Create, read, update, delete articles
- 🔍 **Search** - Full-text search across articles
- 📂 **Categories** - Organize news by: World, Economy, Tech, Sports, Entertainment, Culture, Politics
- 👨‍💼 **Admin Panel** - Manage articles, categories, and content
- 📱 **Responsive Design** - Works on desktop, tablet, mobile

### 💳 Payment Integration (Stripe)
- 💰 **Donations** - One-time donations with Stripe
- 📅 **Subscriptions** - Monthly subscriptions for premium content
- 🔒 **PCI Compliant** - Secure payment processing via Stripe Elements
- 📊 **Payment Dashboard** - Track donations and subscriptions

### 🔐 Security Features
- ✅ Input validation
- ✅ XSS protection
- ✅ CORS enabled
- ✅ Environment variable management

---

## 📚 **API Endpoints**

### Articles
```
GET    /api/articles                 # List all articles
GET    /api/articles/:id             # Get single article
POST   /api/articles                 # Create new article
PUT    /api/articles/:id             # Update article
DELETE /api/articles/:id             # Delete article
GET    /api/articles/search?q=term   # Search articles
```

### Categories
```
GET    /api/categories               # List all categories
GET    /api/categories/:id           # Get category
POST   /api/categories               # Create category
PUT    /api/categories/:id           # Update category
DELETE /api/categories/:id           # Delete category
```

### Payments
```
POST   /api/payments/donation/create-intent         # Create donation intent
POST   /api/payments/subscription/create-intent     # Create subscription intent
GET    /api/payments/donations                      # Get all donations
GET    /api/payments/donations/stats                # Donation statistics
GET    /api/payments/subscriptions                  # Get all subscriptions
GET    /api/payments/subscriptions/stats            # Subscription statistics
POST   /api/payments/webhook                        # Stripe webhook
```

📖 **Full API documentation**: See `STRIPE_SETUP.md` for payment endpoints

---

## 📖 **Documentation**

| Document | Purpose |
|----------|---------|
| **`HOW_TO_ADD_ARTICLES.md`** | How to add/manage articles after hosting |
| **`STRIPE_SETUP.md`** | Complete Stripe integration guide |
| **`STRIPE_SETUP.md`** | Environment setup, API keys, webhook config |

---

## 🎯 **How to Use**

### Adding Articles
**3 Methods:**
1. **Admin Panel** - Visual form at `/admin.html`
2. **REST API** - POST to `/api/articles`
3. **Database** - Direct SQL insert

👉 **See `HOW_TO_ADD_ARTICLES.md` for detailed guide**

### Setting Up Stripe
1. Create account at https://dashboard.stripe.com
2. Get test API keys from Developers → API Keys
3. Add keys to `.env` file
4. Enable webhook in Stripe Dashboard

👉 **See `STRIPE_SETUP.md` for step-by-step instructions**

### Searching Articles
- Click search bar on homepage
- Or visit `/search.html?q=keyword`
- Results fetch from `/api/articles/search`

### Creating Donation/Subscription Links
- **Donations** - Link: `/hamburger/donate.html`
- **Subscriptions** - Link: `/hamburger/subscribe.html`
- Both powered by Stripe payment intents

---

## 🌍 **Deployment**

### Local Development
```bash
cd backend
npm start
```
Runs on `http://localhost:5000`

### Production Deployment

#### Option 1: Heroku
```bash
# Install Heroku CLI, then:
heroku create onebe-news
heroku config:set STRIPE_SECRET_KEY=sk_...
git push heroku main
```

#### Option 2: Vercel/Netlify (Backend)
- Deploy `backend/` as serverless function
- Update API URLs in frontend

#### Option 3: VPS/Cloud Server (AWS, DigitalOcean, etc.)
```bash
# On server:
git clone <repo>
cd onebe.code/backend
npm install
npm start
```

**Important for Production:**
- Set `NODE_ENV=production`
- Configure HTTPS/SSL certificate
- Update `.env` with production Stripe keys
- Enable authentication for admin panel
- Set up database backups
- Configure CORS for your domain

---

## 🔧 **Configuration**

### Environment Variables (`.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_PATH=./news.db

# Stripe Keys (get from https://dashboard.stripe.com)
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## 📊 **Database Schema**

### Articles Table
```sql
CREATE TABLE articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  content TEXT NOT NULL,
  category TEXT,
  author TEXT,
  image_url TEXT,
  published_date TIMESTAMP,
  views INTEGER DEFAULT 0,
  featured BOOLEAN DEFAULT 0,
  status TEXT DEFAULT 'published'
)
```

### Donations Table
```sql
CREATE TABLE donations (
  id TEXT PRIMARY KEY,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'USD',
  donor_name TEXT,
  donor_email TEXT,
  payment_intent_id TEXT UNIQUE,
  status TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP
)
```

### Subscriptions Table
```sql
CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  email TEXT,
  plan TEXT,
  amount INTEGER,
  currency TEXT DEFAULT 'USD',
  status TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP
)
```

---

## 🐛 **Troubleshooting**

### Server won't start
```bash
# Check if port 5000 is in use:
lsof -i :5000

# Or use different port:
PORT=3000 npm start
```

### Database errors
```bash
# Reset database:
rm backend/news.db
npm start  # Will recreate database
```

### API calls returning 404
- Make sure server is running
- Check if API endpoint is correct
- Verify CORS is enabled

### Stripe payments not working
- Check API keys in `.env`
- Verify webhook is configured
- Check Stripe Dashboard for failed events
- See `STRIPE_SETUP.md` troubleshooting section

---

## 📝 **Sample Data**

Database comes pre-seeded with 7 sample articles in different categories. To reset/reseed:

```bash
cd backend
node seed.js
```

---

## 🤝 **Contributing**

To add new features:
1. Create feature branch: `git checkout -b feature/name`
2. Make changes
3. Test thoroughly
4. Submit pull request

---

## 📞 **Support & Help**

- 📖 Check documentation files first
- 🐛 Check error messages in terminal
- 💻 Check browser console for errors
- 📊 Check Stripe Dashboard for payment issues

---

## 📜 **License**

© 2025 ONEBE News. All rights reserved.

---

## 🎯 **Next Steps**

- [ ] Add user authentication/login system
- [ ] Implement draft articles & scheduling
- [ ] Add comments section
- [ ] Create mobile app
- [ ] Add email notifications
- [ ] Set up analytics
- [ ] Implement content recommendations
- [ ] Add multi-language support

---

**Last Updated**: November 29, 2025  
**Status**: Production Ready ✅  
**Version**: 1.0.0

