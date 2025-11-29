require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const articleRoutes = require('./routes/articleRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const exportRoutes = require('./routes/exportRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Import database
require('./database/db');

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== MIDDLEWARE ====================

// CORS configuration
app.use(cors({
    origin: '*', // Atau spesifik: 'http://localhost:3000'
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: false
}));

// Webhook middleware (untuk Stripe, perlu raw body)
app.post('/api/payments/webhook', express.raw({type: 'application/json'}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files - Serve frontend from new folder
app.use(express.static(path.join(__dirname, '../frontend')));

// ==================== ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// API routes
app.use('/api/articles', articleRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/export', exportRoutes);

// Serve frontend - SPA fallback (untuk navigasi ke halaman lain)
// NOTE: do not catch API routes here so API can return proper JSON errors.
app.get('*', (req, res, next) => {
    if (req.path && req.path.startsWith('/api')) return next();
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// 404 handling for API routes (must be after API routes)
app.use((req, res, next) => {
    if (req.path && req.path.startsWith('/api')) {
        return res.status(404).json({
            success: false,
            message: 'API endpoint not found'
        });
    }
    next();
});

// ==================== ERROR HANDLING ====================

app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ 
        success: false, 
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`
    ╔════════════════════════════════════════╗
    ║   ONEBE NEWS API SERVER                ║
    ║   Running on port ${PORT}                    ║
    ║   Mode: ${process.env.NODE_ENV || 'development'}         ║
    ║   API: http://localhost:${PORT}/api        ║
    ╚════════════════════════════════════════╝
    `);
});

module.exports = app;
