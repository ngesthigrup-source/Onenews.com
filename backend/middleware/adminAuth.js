const jwt = require('jsonwebtoken');

/**
 * Middleware untuk verify admin token
 * Token disimpan di localStorage di frontend
 * Dikirim via Authorization header: Bearer <token>
 */
const authenticateAdmin = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: No token provided'
        });
    }

    try {
        const secret = process.env.ADMIN_SECRET || 'your-secret-key-change-this';
        const decoded = jwt.verify(token, secret);
        req.admin = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: Invalid or expired token'
        });
    }
};

module.exports = { authenticateAdmin };
