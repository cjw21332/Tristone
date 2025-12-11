import os
import importlib.util
from pathlib import Path

# Load the backend Flask app module from backend/app.py without requiring a package import
base_dir = Path(__file__).parent
backend_path = base_dir / "backend" / "app.py"

spec = importlib.util.spec_from_file_location("backend_app", str(backend_path))
backend_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(backend_module)

# Get the Flask `app` object from the backend module
app = getattr(backend_module, "app")

if __name__ == "__main__":
    # Call init_admin if present to ensure admin user is created
    init_admin = getattr(backend_module, "init_admin", None)
    if callable(init_admin):
        try:
            init_admin()
        except Exception:
            pass

    port = int(os.environ.get("PORT", 5000))
    host = "0.0.0.0"
    app.run(host=host, port=port)
