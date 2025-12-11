import os
import sys
from pathlib import Path

# Add the backend directory to sys.path so imports like 'from db import get_db' work
backend_dir = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_dir))

# Now import the Flask app from backend/app.py
from app import app, init_admin

if __name__ == "__main__":
    try:
        init_admin()
    except Exception as e:
        print(f"Warning: could not initialize admin: {e}")

    port = int(os.environ.get("PORT", 5000))
    host = "0.0.0.0"
    app.run(host=host, port=port)
