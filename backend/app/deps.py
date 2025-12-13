from fastapi import Depends
from .auth import get_db, get_current_user, require_roles

def get_db_dep():
    return Depends(get_db)

def get_current_user_dep():
    return Depends(get_current_user)

def require_admin():
    return Depends(require_roles("admin"))