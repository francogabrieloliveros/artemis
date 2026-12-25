set -euo pipefail
umask 077

cd "$(dirname "$0")/.."
mkdir -p backups
file="backups/artemis_$(date +%Y%m%d_%H%M%S).dump"

docker compose exec -T db sh -c \
  'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$file.tmp"

mv "$file.tmp" "$file"
echo "Backup written to $file"
