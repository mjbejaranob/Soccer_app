import pandas as pd
import re

PHONE_RE = re.compile(r'^\+?\d{7,15}$')

def validate_players_parents(df: pd.DataFrame):
    required = ["club_name","team_name","first_name","last_name","parent_email","parent_phone"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        return False, f"Missing columns: {', '.join(missing)}"
    # phone validation
    for i, row in df.iterrows():
        phone = str(row.get("parent_phone","")).strip()
        if not PHONE_RE.match(phone):
            return False, f"Invalid phone at row {i+1}: {phone}"
    return True, "OK"