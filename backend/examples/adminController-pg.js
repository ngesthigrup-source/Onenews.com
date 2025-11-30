// Example adminController using Postgres (pg) instead of SQLite
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { query } = require('../lib/db-pg');

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success:false, message: 'Email and password required' });

    const result = await query('SELECT * FROM users WHERE email = $1 AND role = $2', [email, 'admin']);
    const user = result.rows[0];
    if (!user) return res.status(401).json({ success:false, message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success:false, message: 'Invalid credentials' });

    const token = jwt.sign({ role: 'admin', id: user.id, email: user.email }, process.env.ADMIN_SECRET || 'change-me', { expiresIn: '24h' });
    res.json({ success:true, message: 'Login successful', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success:false, message: 'Server error' });
  }
};

module.exports = { adminLogin };
