# soccer-assess

Multi-club youth soccer assessment app scaffold (FastAPI + Next.js + PostgreSQL + Docker + Cloudflare Tunnel).

## Features
- FastAPI backend with JWT auth and RBAC
- Next.js frontend (mobile-first) with Tailwind CSS and Chart.js
- Docker Compose for backend, frontend, db, nginx, cloudflared, backup
- CSV import for initial data and credentials CSV generation
- Manual password reset workflow (no email)
- Daily PostgreSQL backups to `./backups` with retention

## Quick start (development)
1. Copy `.env.example` to `backend/.env` and `docker-compose.env` and set secrets.
2. `docker compose up --build -d`
3. Create DB tables:
   - Exec into backend container: `docker compose exec backend bash`
   - Run: `python -c "from app.db import Base, engine; Base.metadata.create_all(bind=engine); print('OK')"`
4. Create an admin user (script included).
5. Visit `http://localhost:8080`.

## Notes
- Cloudflare Tunnel: set `CLOUDFLARED_TUNNEL_TOKEN` in `docker-compose.env`.
- Change `SECRET_KEY` before production.