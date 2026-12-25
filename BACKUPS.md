# Backups and recovery

Run commands from the repo root. `db` is the compose service.

**Before touching anything on a bad day:** do not run `docker compose down -v`.
It deletes the database volume **and** the WAL archive.

## Logical backup (`pg_dump`)

Take one:

```fish
bash scripts/backup.sh
```

Restore it into a scratch database (replace `YOUR_FILE`):

```fish
docker compose exec -T db sh -c 'createdb -U "$POSTGRES_USER" artemis_restore'
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d artemis_restore --exit-on-error' < backups/YOUR_FILE
docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d artemis_restore -c "select count(*) from strokes"'
```

Drop it afterwards:

```fish
docker compose exec -T db sh -c 'dropdb -U "$POSTGRES_USER" artemis_restore'
```

Dumps contain emails, password hashes and session IDs. Keep them out of git.

## WAL archiving

Set in `docker-compose.yaml` under `db.command`:

- `archive_mode=on`
- `archive_command=test ! -f /wal_archive/%f && cp %p /wal_archive/%f` (fails rather than overwrites)
- `archive_timeout=60`

The archive is the `wal-archive` volume. A **fresh volume needs this once**:

```fish
docker compose exec -u root db chown postgres:postgres /wal_archive
```

Check health in `psql`. `failed_count` should not be rising.

```sql
SELECT archived_count, failed_count, last_archived_wal, last_failed_wal FROM pg_stat_archiver;
```

## Base backup

`pg_basebackup` will not write into a non-empty folder, so each one gets a new name:

```fish
docker compose exec -u postgres db sh -c 'pg_basebackup -U "$POSTGRES_USER" -D /wal_archive/base_$(date +%Y%m%d_%H%M%S) -c fast -P'
```

## Point-in-time recovery

This restores into a **separate container**. The live database is not changed.

Pick a `BASE_DIR` that finished **before** your target time:

```fish
docker compose exec db ls /wal_archive
```

Copy it into a new volume (replace `BASE_DIR`):

```fish
docker volume create pitr-data
docker run --rm -v artemis_wal-archive:/wal_archive:ro -v pitr-data:/var/lib/postgresql postgres:19 bash -c '
  set -e
  d=/var/lib/postgresql/19/docker
  mkdir -p $d
  cp -a /wal_archive/BASE_DIR/. $d/
  touch $d/recovery.signal
  chown -R postgres:postgres /var/lib/postgresql
  chmod 700 $d'
```

Start it (replace `TARGET_TIME`, including the timezone, e.g. `2026-12-25 11:25:53+00`):

```fish
docker run -d --name pitr -v artemis_wal-archive:/wal_archive:ro -v pitr-data:/var/lib/postgresql postgres:19 postgres \
  -c 'restore_command=cp /wal_archive/%f %p' \
  -c 'recovery_target_time=TARGET_TIME' \
  -c recovery_target_action=promote \
  -c archive_mode=off
```

Check the result. "cannot stat" lines for missing files at the end of the archive are expected.

```fish
docker logs pitr
docker exec -it pitr psql -U artemis -d artemis
```

Clean up:

```fish
docker rm -f pitr
docker volume rm pitr-data
```

## Limits

- Possible loss is about 60 seconds, only while archiving succeeds and a base backup exists.
- All backups are on the same machine as the database.
- Nothing is scheduled. Dumps and base backups are manual.
- Old WAL and base backups are never pruned. With `archive_timeout=60`, an active database can add 16 MB a minute.
- Replacing a broken **live** database with a recovered one has not been tested.
