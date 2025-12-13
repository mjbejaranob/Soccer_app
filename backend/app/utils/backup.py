# backend/app/utils/backup.py
"""
Backup helper utilities for postgres dumps and retention management.

This module provides:
- create_backup(): run a pg_dump (custom format) and compress to a timestamped file
- rotate_backups(): remove backups older than retention_days
- list_backups(): list backup files in backup_dir
- parse_database_url(): helper to extract connection parts from DATABASE_URL

Intended usage:
- Imported by other code to trigger on-demand backups
- Executable as a small CLI for cron/docker container entrypoint:
    python -m app.utils.backup --backup-dir /backups --retention 14

Notes:
- Uses pg_dump from the system. Ensure `postgresql-client` (or pg_dump) is installed.
- Uses PGPASSWORD environment variable to pass the DB password to pg_dump.
- Produces files named: backup_YYYY-MM-DD_HHMMSS.sql.gz
"""

from __future__ import annotations
import os
import sys
import shlex
import shutil
import subprocess
import gzip
import logging
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional, List, Tuple
from urllib.parse import urlparse, unquote

logger = logging.getLogger("soccer.backup")
logger.setLevel(logging.INFO)
handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
logger.addHandler(handler)


def parse_database_url(database_url: str) -> Tuple[str, int, str, str, str]:
    """
    Parse a SQLAlchemy-style DATABASE_URL and return (host, port, user, password, dbname).

    Example DATABASE_URL:
      postgresql://user:pass@host:5432/dbname

    Returns:
      (host, port, user, password, dbname)
    """
    if not database_url:
        raise ValueError("DATABASE_URL is empty")

    parsed = urlparse(database_url)
    if parsed.scheme not in ("postgresql", "postgres", "postgresql+psycopg2"):
        # still attempt to parse but warn
        logger.warning("Unusual DB scheme: %s", parsed.scheme)

    user = unquote(parsed.username) if parsed.username else ""
    password = unquote(parsed.password) if parsed.password else ""
    host = parsed.hostname or "localhost"
    port = parsed.port or 5432
    # path may start with '/'
    dbname = parsed.path.lstrip("/") if parsed.path else ""
    return host, port, user, password, dbname


def ensure_dir(path: str) -> Path:
    p = Path(path)
    p.mkdir(parents=True, exist_ok=True)
    return p


def get_backup_filename(prefix: str = "backup") -> str:
    ts = datetime.utcnow().strftime("%Y-%m-%d_%H%M%S")
    return f"{prefix}_{ts}.sql.gz"


def create_backup(
    database_url: str,
    backup_dir: str = "/backups",
    prefix: str = "backup",
    compress: bool = True,
    timeout: Optional[int] = 60 * 60,
) -> str:
    """
    Create a PostgreSQL dump and write it to backup_dir.

    Returns the path to the created backup file.

    Parameters:
      - database_url: full DB URL (postgresql://user:pass@host:port/db)
      - backup_dir: directory to store backups
      - prefix: filename prefix
      - compress: if True, output will be gzipped (.sql.gz)
      - timeout: seconds to wait for pg_dump to complete (None = no timeout)
    """
    host, port, user, password, dbname = parse_database_url(database_url)
    backup_path = ensure_dir(backup_dir)
    filename = get_backup_filename(prefix)
    out_path = backup_path / filename

    # Build pg_dump command (plain SQL format)
    # Use --no-owner and --no-privileges for portability
    cmd = [
        "pg_dump",
        "-h",
        host,
        "-p",
        str(port),
        "-U",
        user,
        "-F",
        "p",  # plain SQL
        "--no-owner",
        "--no-privileges",
        dbname,
    ]

    env = os.environ.copy()
    if password:
        env["PGPASSWORD"] = password

    logger.info("Starting pg_dump for database %s@%s:%s/%s", user, host, port, dbname)
    # Run pg_dump and capture stdout, then gzip it (to avoid large temp files)
    try:
        with subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env) as proc:
            if proc.stdout is None:
                raise RuntimeError("pg_dump did not provide stdout")
            if compress:
                # stream stdout into gzip file
                with gzip.open(out_path, "wb") as gz:
                    # read in chunks
                    for chunk in iter(lambda: proc.stdout.read(8192), b""):
                        if not chunk:
                            break
                        gz.write(chunk)
            else:
                # write raw SQL
                with open(out_path, "wb") as f:
                    for chunk in iter(lambda: proc.stdout.read(8192), b""):
                        if not chunk:
                            break
                        f.write(chunk)

            # wait for process to finish
            proc_stdout, proc_stderr = proc.communicate(timeout=timeout)
            if proc.returncode != 0:
                stderr_text = proc_stderr.decode("utf-8", errors="ignore") if proc_stderr else ""
                # remove incomplete file
                try:
                    out_path.unlink(missing_ok=True)
                except Exception:
                    pass
                raise RuntimeError(f"pg_dump failed (code {proc.returncode}): {stderr_text}")

    except subprocess.TimeoutExpired:
        proc.kill()
        raise RuntimeError("pg_dump timed out and was killed")

    logger.info("Backup created: %s", str(out_path))
    return str(out_path)


def list_backups(backup_dir: str = "/backups", pattern: str = "backup_*.sql.gz") -> List[Path]:
    p = Path(backup_dir)
    if not p.exists():
        return []
    files = sorted(p.glob(pattern))
    return files


def rotate_backups(backup_dir: str = "/backups", retention_days: int = 14, pattern: str = "backup_*.sql.gz") -> List[Path]:
    """
    Delete backup files older than retention_days. Returns list of deleted files.
    """
    deleted = []
    cutoff = datetime.utcnow() - timedelta(days=retention_days)
    for f in list_backups(backup_dir, pattern):
        try:
            mtime = datetime.utcfromtimestamp(f.stat().st_mtime)
            if mtime < cutoff:
                logger.info("Deleting old backup: %s (mtime %s)", f.name, mtime.isoformat())
                f.unlink()
                deleted.append(f)
        except Exception as e:
            logger.warning("Failed to evaluate/delete backup %s: %s", f, e)
    return deleted


def restore_backup(backup_file: str, database_url: str) -> None:
    """
    Restore a plain SQL (possibly gzipped) backup into the target database using psql.

    WARNING: This will execute SQL against the target DB. Use with caution.
    """
    host, port, user, password, dbname = parse_database_url(database_url)
    env = os.environ.copy()
    if password:
        env["PGPASSWORD"] = password

    # Determine if gzipped
    is_gz = str(backup_file).endswith(".gz")
    if is_gz:
        # zcat | psql ...
        # Use gzip -dc to stream
        cmd = f"gzip -dc {shlex.quote(backup_file)} | psql -h {shlex.quote(host)} -p {port} -U {shlex.quote(user)} -d {shlex.quote(dbname)}"
        logger.info("Restoring gzipped backup with command: %s", cmd)
        proc = subprocess.run(cmd, shell=True, env=env)
        if proc.returncode != 0:
            raise RuntimeError(f"Restore failed with exit code {proc.returncode}")
    else:
        cmd = [
            "psql",
            "-h",
            host,
            "-p",
            str(port),
            "-U",
            user,
            "-d",
            dbname,
            "-f",
            backup_file,
        ]
        logger.info("Restoring backup with psql: %s", " ".join(cmd))
        proc = subprocess.run(cmd, env=env)
        if proc.returncode != 0:
            raise RuntimeError(f"Restore failed with exit code {proc.returncode}")


def cli_main(argv: Optional[List[str]] = None) -> int:
    """
    Simple CLI to create a backup and rotate old ones.

    Usage:
      python -m app.utils.backup --backup-dir /backups --retention 14

    Environment:
      DATABASE_URL or pass via --database-url
    """
    import argparse

    parser = argparse.ArgumentParser(description="Postgres backup helper")
    parser.add_argument("--database-url", help="Database URL (overrides env DATABASE_URL)")
    parser.add_argument("--backup-dir", default=os.environ.get("BACKUP_DIR", "/backups"))
    parser.add_argument("--retention", type=int, default=int(os.environ.get("BACKUP_RETENTION_DAYS", "14")))
    parser.add_argument("--prefix", default="backup")
    parser.add_argument("--no-rotate", action="store_true", help="Do not rotate/delete old backups")
    parser.add_argument("--list", action="store_true", help="List backups and exit")
    args = parser.parse_args(argv)

    database_url = args.database_url or os.environ.get("DATABASE_URL")
    if not database_url:
        logger.error("DATABASE_URL not provided via --database-url or env")
        return 2

    if args.list:
        files = list_backups(args.backup_dir)
        for f in files:
            print(f)
        return 0

    try:
        created = create_backup(database_url=database_url, backup_dir=args.backup_dir, prefix=args.prefix)
        logger.info("Created backup: %s", created)
    except Exception as e:
        logger.exception("Backup failed: %s", e)
        return 1

    if not args.no_rotate:
        try:
            deleted = rotate_backups(backup_dir=args.backup_dir, retention_days=args.retention)
            logger.info("Rotation complete, deleted %d files", len(deleted))
        except Exception as e:
            logger.exception("Rotation failed: %s", e)
            return 1

    return 0


if __name__ == "__main__":
    sys.exit(cli_main())