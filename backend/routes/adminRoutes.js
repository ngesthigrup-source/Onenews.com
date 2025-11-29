const express = require('express');
const router = express.Router();
const { adminLogin, verifyAdminToken, adminLogout, updateAdmin } = require('../controllers/adminController');
const { authenticateAdmin } = require('../middleware/adminAuth');

/**
 * Admin authentication routes
 */

// POST /api/admin/login - Login with password
router.post('/login', adminLogin);

// GET /api/admin/verify - Verify token
router.get('/verify', authenticateAdmin, verifyAdminToken);

// POST /api/admin/logout - Logout
router.post('/logout', adminLogout);

// PUT /api/admin - Update admin email/password (protected)
router.put('/', authenticateAdmin, updateAdmin);

module.exports = router;
