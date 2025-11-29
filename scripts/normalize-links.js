#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const FRONTEND_DIR = path.resolve(__dirname, '..', 'frontend');
const BACKUP_DIR = path.join(FRONTEND_DIR, 'backups_normalize_links_' + Date.now());

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files = files.concat(walk(full));
    else if (e.isFile() && full.endsWith('.html')) files.push(full);
  }
  return files;
}

function shouldSkip(val) {
  if (!val) return true;
  const s = val.trim();
  return s.startsWith('/') || s.startsWith('http://') || s.startsWith('https://') || s.startsWith('mailto:') || s.startsWith('#') || s.startsWith('tel:') || s.startsWith('javascript:');
}

function tryResolve(fileDir, raw) {
  // Try resolving relative to file
  const candidate1 = path.resolve(fileDir, raw);
  if (fs.existsSync(candidate1)) return candidate1;
  // Try resolving relative to frontend root
  const candidate2 = path.resolve(FRONTEND_DIR, raw.replace(/^\/+/, ''));
  if (fs.existsSync(candidate2)) return candidate2;
  return null;
}

function makeRootRelative(target) {
  const rel = path.relative(FRONTEND_DIR, target).split(path.sep).join('/');
  return '/' + rel;
}

function processFile(filePath) {
  const original = fs.readFileSync(filePath, 'utf8');
  let out = original;
  const fileDir = path.dirname(filePath);

  // regex to match href or src attributes, capture quote and value
  const attrRe = /(href|src)=(['"])([^'"]+)\2/gi;
  let match;
  let changed = 0;
  const replacements = [];

  while ((match = attrRe.exec(original)) !== null) {
    const attr = match[1];
    const quote = match[2];
    const raw = match[3];
    if (shouldSkip(raw)) continue;
    // only operate on .html, .css, .js, image extensions, but allow other files too
    const resolved = tryResolve(fileDir, raw);
    if (!resolved) continue;
    const newVal = makeRootRelative(resolved);
    if (newVal === raw) continue;
    replacements.push({ from: match[0], to: `${attr}=${quote}${newVal}${quote}` });
    changed++;
  }

  if (changed > 0) {
    // apply replacements safely (avoid overlapping by doing a global replace of the specific attribute occurrence)
    for (const r of replacements) {
      // replace only first occurrence of the exact substring
      out = out.replace(r.from, r.to);
    }
    return { changed: true, before: original, after: out, count: changed };
  }
  return { changed: false };
}

function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function main() {
  console.log('Frontend dir:', FRONTEND_DIR);
  const files = walk(FRONTEND_DIR);
  console.log('Found', files.length, '.html files');
  ensureBackupDir();
  const report = [];

  for (const f of files) {
    const rel = path.relative(FRONTEND_DIR, f);
    const backupPath = path.join(BACKUP_DIR, rel + '.prelink');
    const backupDir = path.dirname(backupPath);
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
    fs.copyFileSync(f, backupPath);
    const res = processFile(f);
    if (res.changed) {
      fs.writeFileSync(f, res.after, 'utf8');
      report.push({ file: rel, changed: true, replacements: res.count });
      console.log('Updated', rel, 'replacements:', res.count);
    }
  }

  console.log('Backup of originals saved to', BACKUP_DIR);
  console.log('Summary: files updated =', report.length);
  if (report.length > 0) console.table(report.map(r => ({file: r.file, replacements: r.replacements}))); 
}

main();
