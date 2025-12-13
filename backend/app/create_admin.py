import os
from .db import SessionLocal, Base, engine
from .models import User
from .auth import get_password_hash

def create_admin(email, username, password):
    db = SessionLocal()
    try:
        Base.metadata.create_all(bind=engine)
        existing = db.query(User).filter((User.email==email)|(User.username==username)).first()
        if existing:
            print("Admin exists")
            return
        admin = User(email=email, username=username, password_hash=get_password_hash(password), role="admin")
        db.add(admin)
        db.commit()
        print("Admin created")
    finally:
        db.close()

if __name__ == "__main__":
    import sys
    if len(sys.argv) < 4:
        print("Usage: python create_admin.py email username password")
    else:
        create_admin(sys.argv[1], sys.argv[2], sys.argv[3])