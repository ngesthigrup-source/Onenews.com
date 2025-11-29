const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { dbGet, dbRun } = require('../database/db');

/**
 * Admin Login Controller
 * Simple password-based authentication
 */

const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password required' });
        }

        // Find admin user in database
        const user = await dbGet('SELECT * FROM users WHERE email = ? AND role = ?', [email, 'admin']);
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Compare password
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const secret = process.env.ADMIN_SECRET || 'your-secret-key-change-this';
        const token = jwt.sign({ role: 'admin', id: user.id, email: user.email }, secret, { expiresIn: '24h' });

        res.json({ success: true, message: 'Login successful', token });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login failed', error: error.message });
    }
};

/**
 * Verify Admin Token
 */
const verifyAdminToken = async (req, res) => {
    try {
        // If middleware passes, token is valid
        res.json({
            success: true,
            message: 'Token valid',
            admin: req.admin
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Token invalid'
        });
    }
};

/**
 * Admin Logout (optional - mainly for frontend)
 */
const adminLogout = async (req, res) => {
    res.json({
        success: true,
        message: 'Logout successful'
    });
};

/**
 * Update admin email/password (protected)
 */
const updateAdmin = async (req, res) => {
    try {
        const adminId = req.admin?.id;
        if (!adminId) return res.status(401).json({ success: false, message: 'Unauthorized' });

        const { email, password } = req.body;
        if (!email && !password) return res.status(400).json({ success: false, message: 'Email or password required to update' });

        // Build update statements
        if (email) {
            await dbRun('UPDATE users SET email = ? WHERE id = ?', [email, adminId]);
        }
        if (password) {
            const hash = await bcrypt.hash(password, 10);
            await dbRun('UPDATE users SET password = ? WHERE id = ?', [hash, adminId]);
        }

        res.json({ success: true, message: 'Admin updated' });
    } catch (error) {
        console.error('Update admin error:', error);
        res.status(500).json({ success: false, message: 'Update failed', error: error.message });
    }
};

module.exports = {
    adminLogin,
    verifyAdminToken,
    adminLogout,
    updateAdmin
};
