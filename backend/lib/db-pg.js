const { Pool } = require('pg');

// Expect DATABASE_URL in env (Supabase provides it)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const query = (text, params) => pool.query(text, params);

module.exports = { query, pool };
