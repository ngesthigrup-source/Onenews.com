const { dbAll } = require('../database/db');
const { Parser } = require('json2csv');

/**
 * Middleware untuk autentikasi admin export
 * Mengecek header Authorization: Bearer <ADMIN_EXPORT_TOKEN>
 * Token disimpan di .env sebagai ADMIN_EXPORT_TOKEN
 */
const authenticateExportToken = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const validToken = process.env.ADMIN_EXPORT_TOKEN;

    if (!validToken) {
        return res.status(500).json({
            success: false,
            message: 'Export token not configured on server'
        });
    }

    if (!token || token !== validToken) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: Invalid or missing export token'
        });
    }

    next();
};

/**
 * Export users ke CSV atau SQL
 */
const exportUsers = async (req, res) => {
    try {
        const format = req.query.format || 'csv'; // 'csv' atau 'sql'
        const includePassword = req.query.include_password === 'true';

        let rows = await dbAll('SELECT * FROM users;');

        if (!includePassword) {
            rows = rows.map(row => {
                const { password, ...safe } = row;
                return safe;
            });
        }

        if (format === 'csv') {
            const csv = new Parser().parse(rows);
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="users.csv"');
            return res.send(csv);
        } else if (format === 'sql') {
            let sql = '-- Users Export\n';
            sql += `-- Generated at: ${new Date().toISOString()}\n\n`;
            sql += 'CREATE TABLE IF NOT EXISTS users (\n';
            sql += '    id TEXT PRIMARY KEY,\n';
            sql += '    username TEXT NOT NULL UNIQUE,\n';
            sql += '    email TEXT NOT NULL UNIQUE,\n';
            sql += '    password TEXT NOT NULL,\n';
            sql += '    role TEXT DEFAULT \'user\',\n';
            sql += '    created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n';
            sql += ');\n\n';

            rows.forEach(row => {
                const values = [
                    row.id,
                    row.username,
                    row.email,
                    row.password,
                    row.role,
                    row.created_at
                ].map(v => v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`).join(', ');
                sql += `INSERT INTO users VALUES (${values});\n`;
            });

            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="users.sql"');
            return res.send(sql);
        }

        res.status(400).json({ success: false, message: 'Invalid format. Use csv or sql.' });
    } catch (err) {
        console.error('Error exporting users:', err.message);
        res.status(500).json({ success: false, message: 'Error exporting users', error: err.message });
    }
};

/**
 * Export articles ke CSV atau SQL
 */
const exportArticles = async (req, res) => {
    try {
        const format = req.query.format || 'csv'; // 'csv' atau 'sql'

        const rows = await dbAll('SELECT * FROM articles;');

        if (format === 'csv') {
            const csv = new Parser().parse(rows);
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="articles.csv"');
            return res.send(csv);
        } else if (format === 'sql') {
            let sql = '-- Articles Export\n';
            sql += `-- Generated at: ${new Date().toISOString()}\n\n`;
            sql += 'CREATE TABLE IF NOT EXISTS articles (\n';
            sql += '    id TEXT PRIMARY KEY,\n';
            sql += '    title TEXT NOT NULL,\n';
            sql += '    subtitle TEXT,\n';
            sql += '    content TEXT NOT NULL,\n';
            sql += '    category TEXT NOT NULL,\n';
            sql += '    author TEXT,\n';
            sql += '    image_url TEXT,\n';
            sql += '    published_date DATETIME DEFAULT CURRENT_TIMESTAMP,\n';
            sql += '    updated_date DATETIME DEFAULT CURRENT_TIMESTAMP,\n';
            sql += '    views INTEGER DEFAULT 0,\n';
            sql += '    featured BOOLEAN DEFAULT 0,\n';
            sql += '    status TEXT DEFAULT \'published\'\n';
            sql += ');\n\n';

            rows.forEach(row => {
                const values = [
                    row.id,
                    row.title,
                    row.subtitle,
                    row.content,
                    row.category,
                    row.author,
                    row.image_url,
                    row.published_date,
                    row.updated_date,
                    row.views,
                    row.featured,
                    row.status
                ].map(v => v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`).join(', ');
                sql += `INSERT INTO articles VALUES (${values});\n`;
            });

            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="articles.sql"');
            return res.send(sql);
        }

        res.status(400).json({ success: false, message: 'Invalid format. Use csv or sql.' });
    } catch (err) {
        console.error('Error exporting articles:', err.message);
        res.status(500).json({ success: false, message: 'Error exporting articles', error: err.message });
    }
};

/**
 * Export donations ke CSV atau SQL
 */
const exportDonations = async (req, res) => {
    try {
        const format = req.query.format || 'csv';

        const rows = await dbAll('SELECT * FROM donations;');

        if (format === 'csv') {
            const csv = new Parser().parse(rows);
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="donations.csv"');
            return res.send(csv);
        } else if (format === 'sql') {
            let sql = '-- Donations Export\n';
            sql += `-- Generated at: ${new Date().toISOString()}\n\n`;
            sql += 'CREATE TABLE IF NOT EXISTS donations (\n';
            sql += '    id TEXT PRIMARY KEY,\n';
            sql += '    stripe_payment_intent_id TEXT UNIQUE,\n';
            sql += '    donor_name TEXT,\n';
            sql += '    donor_email TEXT NOT NULL,\n';
            sql += '    amount INTEGER NOT NULL,\n';
            sql += '    currency TEXT DEFAULT \'USD\',\n';
            sql += '    donation_type TEXT DEFAULT \'once\',\n';
            sql += '    is_anonymous BOOLEAN DEFAULT 0,\n';
            sql += '    status TEXT DEFAULT \'pending\',\n';
            sql += '    payment_method TEXT,\n';
            sql += '    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,\n';
            sql += '    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP\n';
            sql += ');\n\n';

            rows.forEach(row => {
                const values = [
                    row.id,
                    row.stripe_payment_intent_id,
                    row.donor_name,
                    row.donor_email,
                    row.amount,
                    row.currency,
                    row.donation_type,
                    row.is_anonymous,
                    row.status,
                    row.payment_method,
                    row.created_at,
                    row.updated_at
                ].map(v => v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`).join(', ');
                sql += `INSERT INTO donations VALUES (${values});\n`;
            });

            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="donations.sql"');
            return res.send(sql);
        }

        res.status(400).json({ success: false, message: 'Invalid format. Use csv or sql.' });
    } catch (err) {
        console.error('Error exporting donations:', err.message);
        res.status(500).json({ success: false, message: 'Error exporting donations', error: err.message });
    }
};

/**
 * Export subscriptions ke CSV atau SQL
 */
const exportSubscriptions = async (req, res) => {
    try {
        const format = req.query.format || 'csv';

        const rows = await dbAll('SELECT * FROM subscriptions;');

        if (format === 'csv') {
            const csv = new Parser().parse(rows);
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="subscriptions.csv"');
            return res.send(csv);
        } else if (format === 'sql') {
            let sql = '-- Subscriptions Export\n';
            sql += `-- Generated at: ${new Date().toISOString()}\n\n`;
            sql += 'CREATE TABLE IF NOT EXISTS subscriptions (\n';
            sql += '    id TEXT PRIMARY KEY,\n';
            sql += '    stripe_subscription_id TEXT UNIQUE,\n';
            sql += '    stripe_customer_id TEXT,\n';
            sql += '    subscriber_email TEXT NOT NULL,\n';
            sql += '    subscriber_name TEXT,\n';
            sql += '    plan TEXT NOT NULL,\n';
            sql += '    price_per_month INTEGER NOT NULL,\n';
            sql += '    currency TEXT DEFAULT \'USD\',\n';
            sql += '    status TEXT DEFAULT \'active\',\n';
            sql += '    current_period_start DATETIME,\n';
            sql += '    current_period_end DATETIME,\n';
            sql += '    cancel_at_period_end BOOLEAN DEFAULT 0,\n';
            sql += '    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,\n';
            sql += '    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP\n';
            sql += ');\n\n';

            rows.forEach(row => {
                const values = [
                    row.id,
                    row.stripe_subscription_id,
                    row.stripe_customer_id,
                    row.subscriber_email,
                    row.subscriber_name,
                    row.plan,
                    row.price_per_month,
                    row.currency,
                    row.status,
                    row.current_period_start,
                    row.current_period_end,
                    row.cancel_at_period_end,
                    row.created_at,
                    row.updated_at
                ].map(v => v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`).join(', ');
                sql += `INSERT INTO subscriptions VALUES (${values});\n`;
            });

            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="subscriptions.sql"');
            return res.send(sql);
        }

        res.status(400).json({ success: false, message: 'Invalid format. Use csv or sql.' });
    } catch (err) {
        console.error('Error exporting subscriptions:', err.message);
        res.status(500).json({ success: false, message: 'Error exporting subscriptions', error: err.message });
    }
};

module.exports = {
    authenticateExportToken,
    exportUsers,
    exportArticles,
    exportDonations,
    exportSubscriptions
};
