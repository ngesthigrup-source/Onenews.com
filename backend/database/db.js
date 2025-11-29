const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../database/onebe_news.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

/**
 * Inisialisasi database dan buat tabel jika belum ada
 */
function initializeDatabase() {
    // Aktifkan WAL (Write-Ahead Logging) untuk performa baca/tulis yang lebih baik
    db.run(`PRAGMA journal_mode = WAL;`, (err) => {
        if (err) console.error('Error setting WAL mode:', err.message);
        else console.log('SQLite WAL mode enabled');
    });

    // Tabel untuk artikel
    db.run(`
        CREATE TABLE IF NOT EXISTS articles (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            subtitle TEXT,
            content TEXT NOT NULL,
            category TEXT NOT NULL,
            author TEXT,
            image_url TEXT,
            published_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            views INTEGER DEFAULT 0,
            featured BOOLEAN DEFAULT 0,
            status TEXT DEFAULT 'published'
        )
    `, (err) => {
        if (err) {
            console.error('Error creating articles table:', err.message);
        } else {
            console.log('Articles table ready');
        }
    });

    // Tabel untuk kategori
    db.run(`
        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL UNIQUE,
            slug TEXT NOT NULL UNIQUE,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating categories table:', err.message);
        } else {
            console.log('Categories table ready');
            insertDefaultCategories();
        }
    });

    // Tabel untuk users/admin
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'user',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating users table:', err.message);
        } else {
            console.log('Users table ready');
        }
    });

    // Tabel untuk donations
    db.run(`
        CREATE TABLE IF NOT EXISTS donations (
            id TEXT PRIMARY KEY,
            stripe_payment_intent_id TEXT UNIQUE,
            donor_name TEXT,
            donor_email TEXT NOT NULL,
            amount INTEGER NOT NULL,
            currency TEXT DEFAULT 'USD',
            donation_type TEXT DEFAULT 'once',
            is_anonymous BOOLEAN DEFAULT 0,
            status TEXT DEFAULT 'pending',
            payment_method TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating donations table:', err.message);
        } else {
            console.log('Donations table ready');
        }
    });

    // Tabel untuk subscriptions
    db.run(`
        CREATE TABLE IF NOT EXISTS subscriptions (
            id TEXT PRIMARY KEY,
            stripe_subscription_id TEXT UNIQUE,
            stripe_customer_id TEXT,
            subscriber_email TEXT NOT NULL,
            subscriber_name TEXT,
            plan TEXT NOT NULL,
            price_per_month INTEGER NOT NULL,
            currency TEXT DEFAULT 'USD',
            status TEXT DEFAULT 'active',
            current_period_start DATETIME,
            current_period_end DATETIME,
            cancel_at_period_end BOOLEAN DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating subscriptions table:', err.message);
        } else {
            console.log('Subscriptions table ready');
        }
    });

    // Buat indeks penting untuk mempercepat query baca
    db.run(`CREATE INDEX IF NOT EXISTS idx_articles_published_date ON articles(published_date);`, (err) => {
        if (err) console.error('Error creating index idx_articles_published_date:', err.message);
        else console.log('Index idx_articles_published_date ready');
    });
    db.run(`CREATE INDEX IF NOT EXISTS idx_articles_title ON articles(title);`, (err) => {
        if (err) console.error('Error creating index idx_articles_title:', err.message);
        else console.log('Index idx_articles_title ready');
    });

    // Full-text search (FTS5) virtual table untuk search cepat (title + content)
    // Pastikan SQLite build mendukung FTS5. Jika tidak, perintah ini akan gagal.
    db.run(`CREATE VIRTUAL TABLE IF NOT EXISTS articles_fts USING fts5(title, content, tokenize='unicode61');`, (err) => {
        if (err) {
            console.warn('FTS5 virtual table could not be created (maybe not supported in this SQLite build):', err.message);
        } else {
            console.log('FTS5 virtual table articles_fts ready');
            // Sinkronisasi awal: isi FTS table dari articles jika kosong
            db.run(`INSERT INTO articles_fts(rowid, title, content) SELECT rowid, title, content FROM articles WHERE rowid NOT IN (SELECT rowid FROM articles_fts);`, (insErr) => {
                if (insErr) console.error('Error populating articles_fts:', insErr.message);
            });
        }
    });

    // Triggers untuk sinkronisasi FTS5 dengan tabel articles
    db.run(`CREATE TRIGGER IF NOT EXISTS articles_ai AFTER INSERT ON articles BEGIN INSERT INTO articles_fts(rowid, title, content) VALUES (new.rowid, new.title, new.content); END;`, (err) => {
        if (err) console.error('Error creating trigger articles_ai:', err.message);
    });
    db.run(`CREATE TRIGGER IF NOT EXISTS articles_ad AFTER DELETE ON articles BEGIN DELETE FROM articles_fts WHERE rowid = old.rowid; END;`, (err) => {
        if (err) console.error('Error creating trigger articles_ad:', err.message);
    });
    db.run(`CREATE TRIGGER IF NOT EXISTS articles_au AFTER UPDATE ON articles BEGIN UPDATE articles_fts SET title = new.title, content = new.content WHERE rowid = new.rowid; END;`, (err) => {
        if (err) console.error('Error creating trigger articles_au:', err.message);
    });
}

/**
 * Masukkan kategori default
 */
function insertDefaultCategories() {
    const { v4: uuidv4 } = require('uuid');
    
    const categories = [
        { name: 'World', slug: 'world' },
        { name: 'Economy', slug: 'economy' },
        { name: 'Technology', slug: 'technology' },
        { name: 'Sport', slug: 'sport' },
        { name: 'Entertainment', slug: 'entertainment' },
        { name: 'Culture', slug: 'culture' },
        { name: 'Politics', slug: 'politics' }
    ];

    categories.forEach(cat => {
        db.run(
            'INSERT OR IGNORE INTO categories (id, name, slug) VALUES (?, ?, ?)',
            [uuidv4(), cat.name, cat.slug],
            (err) => {
                if (err) console.error('Error inserting category:', err.message);
            }
        );
    });
}

/**
 * Helper function untuk query database dengan Promise
 */
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) {
                reject(err);
            } else {
                resolve(this);
            }
        });
    });
};

/**
 * Helper function untuk get dengan Promise
 */
const dbGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
};

/**
 * Helper function untuk all dengan Promise
 */
const dbAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
};

module.exports = {
    db,
    dbRun,
    dbGet,
    dbAll
};
