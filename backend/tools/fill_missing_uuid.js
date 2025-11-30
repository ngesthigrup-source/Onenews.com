#!/usr/bin/env node
// fill_missing_uuid.js
// Isi UUID pada kolom 'id' jika kosong untuk semua CSV di folder tmp
// Usage:
//   node tools/fill_missing_uuid.js ./tmp

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const DIR = process.argv[2] || path.join(__dirname, '../tmp');
const files = ['articles.csv','categories.csv','users.csv','donations.csv','subscriptions.csv'];

function parseCSV(content) {
  const lines = content.split(/\r?\n/).filter(l => l.length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = splitCSVLine(lines[0]);
  const rows = lines.slice(1).map(line => {
    const values = splitCSVLine(line);
    const obj = {};
    headers.forEach((h, i) => obj[h] = values[i] === undefined ? '' : values[i]);
    return obj;
  });
  return { headers, rows };
}

function splitCSVLine(line) {
  const parts = [];
  let curr = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i+1] === '"') { // escaped quote
        curr += '"';
        i++;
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
  // remove surrounding quotes if present
  return parts.map(p => {
    p = p.trim();
    if (p.startsWith('"') && p.endsWith('"')) p = p.slice(1, -1);
    return p;
  });
}

function toCSV(headers, rows) {
  const out = [];
  out.push(headers.join(','));
  for (const r of rows) {
    const line = headers.map(h => {
      const v = r[h] === null || r[h] === undefined ? '' : String(r[h]);
      // escape quotes
      const escaped = v.replace(/"/g, '""');
      return '"' + escaped + '"';
    }).join(',');
    out.push(line);
  }
  return out.join('\n');
}

(async () => {
  if (!fs.existsSync(DIR)) {
    console.error('Directory not found:', DIR);
    process.exit(1);
  }
  for (const f of files) {
    const p = path.join(DIR, f);
    if (!fs.existsSync(p)) {
      console.log(`Skip ${f}: not found`);
      continue;
    }
    const stat = fs.statSync(p);
    if (stat.size === 0) {
      console.log(`Skip ${f}: empty file`);
      continue;
    }
    console.log(`Processing ${f} ...`);
    const content = fs.readFileSync(p, 'utf8');
    const { headers, rows } = parseCSV(content);
    if (!headers.includes('id')) {
      console.log(`  No 'id' column in ${f}, skipping`);
      continue;
    }
    let changed = 0;
    for (const r of rows) {
      if (!r['id'] || r['id'].trim() === '') {
        r['id'] = randomUUID();
        changed++;
      }
    }
    if (changed > 0) {
      const outCSV = toCSV(headers, rows);
      const outPath = path.join(DIR, f);
      fs.writeFileSync(outPath, outCSV, 'utf8');
      console.log(`  Filled ${changed} missing id(s) in ${f}`);
    } else {
      console.log(`  No missing ids in ${f}`);
    }
  }
  console.log('Done.');
})();
