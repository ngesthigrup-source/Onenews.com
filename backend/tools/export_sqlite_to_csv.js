// Node script to export tables from SQLite to CSV
// Usage: node export_sqlite_to_csv.js /path/to/onebe_news.db ../tmp

const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = process.argv[2] || path.join(__dirname, '../database/onebe_news.db');
const outDir = process.argv[3] || path.join(__dirname, 'tmp');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const tables = ['articles','categories','users','donations','subscriptions'];

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error('Cannot open DB:', err.message);
    process.exit(1);
  }
});

function exportTable(table) {
  return new Promise((resolve, reject) => {
    const outFile = path.join(outDir, `${table}.csv`);
    const stmt = `SELECT * FROM ${table};`;
    db.all(stmt, [], (err, rows) => {
      if (err) {
        console.error(`Error exporting ${table}:`, err.message);
        // write empty file to keep parity
        fs.writeFileSync(outFile, '');
        return resolve();
      }
      if (!rows || rows.length === 0) {
        fs.writeFileSync(outFile, '');
        return resolve();
      }
      const headers = Object.keys(rows[0]);
      const csv = [headers.join(',')].concat(rows.map(r => headers.map(h => {
        const v = r[h];
        if (v === null || v === undefined) return '';
        // escape quotes
        return '"' + String(v).replace(/"/g, '""') + '"';
      }).join(','))).join('\n');
      fs.writeFileSync(outFile, csv);
      console.log(`Exported ${table} -> ${outFile}`);
      resolve();
    });
  });
}

(async () => {
  for (const t of tables) {
    await exportTable(t);
  }
  db.close();
  console.log('All exports complete.');
})();
