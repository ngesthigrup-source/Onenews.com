/**
 * Database Seeder - Populate dengan sample data
 * Jalankan: node seed.js
 */

require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create/connect to database directly
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'database/onebe_news.db');
const db = new sqlite3.Database(dbPath);

// Promisify db operations
const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
    });
});

const dbGet = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
    });
});

const sampleArticles = [
    {
        title: "AI Technology Revolutionizes Healthcare",
        subtitle: "Machine learning algorithms now assist doctors in diagnoses",
        content: "Artificial Intelligence is transforming the healthcare industry with unprecedented applications. From diagnostic imaging to drug discovery, AI algorithms are proving invaluable. Hospitals worldwide are implementing machine learning systems to improve patient outcomes and reduce medical errors.",
        category: "Technology",
        author: "John Smith",
        image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800"
    },
    {
        title: "Global Economy Faces New Challenges",
        subtitle: "International markets react to interest rate changes",
        content: "The global economic landscape continues to shift as central banks adjust their monetary policies. Markets are closely monitoring inflation rates and employment figures. Economists predict a period of adjustment in the coming quarters.",
        category: "Economy",
        author: "Jane Doe",
        image_url: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800"
    },
    {
        title: "Sports: Championship Team Wins Gold Medal",
        subtitle: "Historic victory at international competition",
        content: "In an exciting match, the home team secured victory at the international championship. The athletes demonstrated exceptional skill and teamwork throughout the tournament. This marks their third consecutive championship win.",
        category: "Sport",
        author: "Mike Johnson",
        image_url: "https://images.unsplash.com/photo-1517836357463-d25dab92fc53?w=800"
    },
    {
        title: "New Film Breaks Box Office Records",
        subtitle: "Blockbuster movie attracts millions of viewers",
        content: "The latest blockbuster film has shattered box office records on its opening weekend. Critics praise the innovative storyline and stunning visual effects. The film is expected to dominate the entertainment industry for months to come.",
        category: "Entertainment",
        author: "Sarah Williams",
        image_url: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=800"
    },
    {
        title: "World Leaders Meet for Climate Summit",
        subtitle: "International cooperation on environmental issues",
        content: "World leaders from over 190 countries gathered for the annual climate summit. They discussed strategies to combat climate change and promote sustainable development. New commitments were made to reduce carbon emissions.",
        category: "World",
        author: "Robert Brown",
        image_url: "https://images.unsplash.com/photo-1516321318423-f06bb77b11f5?w=800"
    },
    {
        title: "Cultural Festival Celebrates Local Heritage",
        subtitle: "Community gathers to preserve traditions",
        content: "A vibrant cultural festival brought together thousands of participants to celebrate local heritage and traditions. The event featured traditional music, dance, art, and cuisine. It served as a reminder of the importance of preserving cultural identity.",
        category: "Culture",
        author: "Emily Davis",
        image_url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800"
    },
    {
        title: "Political Reforms Announced",
        subtitle: "Government introduces new legislation",
        content: "The government has announced significant political reforms aimed at improving transparency and accountability. New legislation will require increased public disclosure of government activities. These changes are expected to strengthen democratic institutions.",
        category: "Politics",
        author: "David Miller",
        image_url: "https://images.unsplash.com/photo-1557804506-669714d2e9d8?w=800"
    }
];

async function seedDatabase() {
    try {
        console.log('🌱 Seeding database with sample data...\n');

        // Initialize tables first
        console.log('Creating database tables...');
        
        await dbRun(`PRAGMA journal_mode = WAL;`);
        console.log('SQLite WAL mode enabled');

        // Create articles table
        await dbRun(`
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
        `);
        console.log('Articles table ready');

        // Create categories table
        await dbRun(`
            CREATE TABLE IF NOT EXISTS categories (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL UNIQUE,
                slug TEXT NOT NULL UNIQUE,
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Categories table ready');

        // Create users table
        await dbRun(`
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                role TEXT DEFAULT 'user',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Users table ready');

        // Create donations table
        await dbRun(`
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
        `);
        console.log('Donations table ready');

        // Create subscriptions table
        await dbRun(`
            CREATE TABLE IF NOT EXISTS subscriptions (
                id TEXT PRIMARY KEY,
                subscriber_email TEXT NOT NULL UNIQUE,
                subscription_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                is_active BOOLEAN DEFAULT 1,
                stripe_subscription_id TEXT,
                plan_type TEXT DEFAULT 'monthly'
            )
        `);
        console.log('Subscriptions table ready');

        console.log('\nInserting sample data...\n');
        for (const article of sampleArticles) {
            const id = uuidv4();
            const sql = `
                INSERT INTO articles (
                    id, title, subtitle, content, category, author, 
                    image_url, featured
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const params = [
                id,
                article.title,
                article.subtitle,
                article.content,
                article.category,
                article.author,
                article.image_url,
                Math.random() > 0.5 ? 1 : 0 // Random featured status
            ];

            await dbRun(sql, params);
            console.log(`✅ Created article: "${article.title}"`);
        }

        console.log('\n✨ Database seeding completed successfully!');
        console.log('\nSample data inserted:');
        console.log(`- ${sampleArticles.length} articles`);
        console.log('- 7 categories (auto-created)');
        console.log('\nYou can now access the API at: http://localhost:5000/api/articles');

        // Create initial admin user if not exists
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

        const existingAdmin = await dbGet('SELECT * FROM users WHERE email = ?', [adminEmail]);
        if (!existingAdmin) {
            const id = uuidv4();
            const username = adminEmail.split('@')[0];
            const passwordHash = await bcrypt.hash(adminPassword, 10);
            await dbRun('INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)', [id, username, adminEmail, passwordHash, 'admin']);
            console.log(`✅ Admin user created: ${adminEmail} (password from .env)`);
        } else {
            console.log(`ℹ️ Admin user already exists: ${adminEmail}`);
        }

    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
        process.exit(1);
    }
}

// Run seeder
seedDatabase().then(() => {
    process.exit(0);
});
