// import_csv_to_postgres.js
// Usage:
//   export DATABASE_URL="postgres://user:pass@host:5432/dbname"
//   node import_csv_to_postgres.js ./tmp

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const DIR = process.argv[2] || path.join(__dirname, '../tmp');
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('ERROR: DATABASE_URL environment variable is required (Supabase/PG connection string)');
  process.exit(1);
}

const pool = new Pool({ connectionString: DATABASE_URL });

function parseCSV(content) {
  // Very simple CSV parser compatible with our export (fields are quoted with ")
  const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map(line => {
    // split on comma not inside quotes
    const parts = [];
    let curr = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        // lookahead for escaped quote
        if (line[i+1] === '"') {
          curr += '"';
          i++; // skip next
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        parts.push(curr);
        curr = '';
      } else {
        curr += ch;
      }
    }
    parts.push(curr);
    // Trim quotes and spaces
    const clean = parts.map(p => {
      p = p.trim();
      if (p.startsWith('"') && p.endsWith('"')) {
        p = p.slice(1, -1);
      }
      return p === '' ? null : p;
    });
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = clean[idx]; });
    return obj;
  });
  return { headers, rows };
}

async function insertRows(table, rows) {
  if (!rows || rows.length === 0) return 0;
  const cols = Object.keys(rows[0]);
  const colList = cols.map(c => `\"${c}\"`).join(', ');

  let inserted = 0;
  for (const r of rows) {
    const vals = cols.map(c => r[c]);
    const placeholders = vals.map((_, i) => `$${i+1}`).join(', ');
    const sql = `INSERT INTO ${table} (${colList}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`;
    try {
      await pool.query(sql, vals);
      inserted++;
    } catch (err) {
      console.error(`Error inserting into ${table}:`, err.message);
    }
  }
  return inserted;
}

async function importDir(dir) {
  const files = ['articles.csv','categories.csv','users.csv','donations.csv','subscriptions.csv'];
  for (const f of files) {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) {
      console.log(`Skipping ${f}: file not found`);
      continue;
    }
    const stat = fs.statSync(p);
    if (stat.size === 0) {
      console.log(`Skipping ${f}: empty file`);
      continue;
    }
    console.log(`Importing ${f} ...`);
    const content = fs.readFileSync(p, 'utf8');
    const { headers, rows } = parseCSV(content);
    if (rows.length === 0) {
      console.log(`  No rows in ${f}`);
      continue;
    }
    const table = path.basename(f, '.csv');
    const inserted = await insertRows(table, rows);
    console.log(`  Inserted ${inserted} rows into ${table}`);
  }
}

(async () => {
  try {
    await importDir(DIR);
    console.log('Import finished.');
  } catch (err) {
    console.error('Import failed:', err);
  } finally {
    await pool.end();
  }
})();
