#!/usr/bin/env bash
# Simple SQLite backup script for onebe_news.db
# Usage: ./backup_sqlite.sh /absolute/path/to/backend/database/onebe_news.db /absolute/path/to/backup/dir

set -euo pipefail

DB_PATH=${1:-"$(pwd)/backend/database/onebe_news.db"}
BACKUP_DIR=${2:-"$(pwd)/backups_sqlite"}
# Keep this many backups (daily rotation)
KEEP=7

mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
DB_BASENAME=$(basename "$DB_PATH")
BACKUP_FILE="$BACKUP_DIR/${DB_BASENAME%.db}-$TIMESTAMP.db"

if [ ! -f "$DB_PATH" ]; then
  echo "Database file not found: $DB_PATH"
  exit 1
fi

# Use sqlite3 .backup to create a consistent backup
sqlite3 "$DB_PATH" ".backup '$BACKUP_FILE'"
if [ $? -ne 0 ]; then
  echo "Backup failed"
  exit 2
fi

# Compress backup to save space (optional)
gzip -9 "$BACKUP_FILE"

# Rotate old backups
ls -1t "$BACKUP_DIR" | tail -n +$((KEEP+1)) | xargs -r -I{} rm -- "$BACKUP_DIR/{}"

echo "Backup created: $BACKUP_FILE.gz"

# Exit success
exit 0
