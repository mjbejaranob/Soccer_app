#!/usr/bin/env bash
docker compose up --build -d
echo "Waiting for containers..."
sleep 5
echo "Create DB tables inside backend container:"
docker compose exec backend python -c "from app.db import Base, engine; Base.metadata.create_all(bind=engine); print('DB ready')"
echo "Create admin: docker compose exec backend python -c \"from app.create_admin import create_admin; create_admin('admin@example.com','admin','password')\""