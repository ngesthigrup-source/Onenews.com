/**
 * Custom Middleware untuk Express Server
 * Siap digunakan untuk menambahkan functionality ke API
 */

/**
 * Logging middleware - Log setiap request
 */
const requestLogger = (req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
};

/**
 * Error handling middleware
 */
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
    
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        timestamp: new Date().toISOString()
    });
};

/**
 * Validation middleware - Validate required fields
 */
const validateArticleInput = (req, res, next) => {
    const { title, content, category } = req.body;
    
    if (!title || !content || !category) {
        return res.status(400).json({
            success: false,
            message: 'Missing required fields: title, content, category'
        });
    }
    
    next();
};

/**
 * Rate limiting middleware (simple version)
 * Production: gunakan express-rate-limit package
 */
const createRateLimiter = (windowMs = 15 * 60 * 1000, maxRequests = 100) => {
    const requests = {};
    
    return (req, res, next) => {
        const key = req.ip;
        const now = Date.now();
        
        if (!requests[key]) {
            requests[key] = [];
        }
        
        // Remove old requests outside window
        requests[key] = requests[key].filter(time => now - time < windowMs);
        
        if (requests[key].length >= maxRequests) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests, please try again later'
            });
        }
        
        requests[key].push(now);
        next();
    };
};

/**
 * Authentication middleware (placeholder)
 * Implementasi sesuai kebutuhan
 */
const authenticate = (req, res, next) => {
    // TODO: Implement JWT verification
    next();
};

/**
 * Authorization middleware
 * Check apakah user adalah admin
 */
const requireAdmin = (req, res, next) => {
    // TODO: Check user role dari JWT
    next();
};

/**
 * CORS middleware options
 */
const corsOptions = {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
    maxAge: 3600
};

module.exports = {
    requestLogger,
    errorHandler,
    validateArticleInput,
    createRateLimiter,
    authenticate,
    requireAdmin,
    corsOptions
};
