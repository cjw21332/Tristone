#!/bin/bash
# Tristone Deployment Startup Script for Render
# Runs both the Flask backend and Node.js email server

echo "╔════════════════════════════════════════════════╗"
echo "║   Tristone Construction Services - Starting    ║"
echo "╚════════════════════════════════════════════════╝"
echo ""

# Set environment variables
export NODE_ENV=production
export PYTHONUNBUFFERED=1

echo "[1/3] Starting Node.js Email Server..."
cd "$(dirname "$0")" || exit 1
node src/emailServer.js &
EMAIL_SERVER_PID=$!
EMAIL_SERVER_PORT=${EMAIL_SERVER_PORT:-5000}

echo "[✓] Email server started (PID: $EMAIL_SERVER_PID)"
echo "    Waiting for email server to be ready..."
sleep 3

echo ""
echo "[2/3] Verifying email server health..."
for i in {1..30}; do
    if curl -s http://localhost:$EMAIL_SERVER_PORT/health > /dev/null 2>&1; then
        echo "[✓] Email server is healthy"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "[✗] Email server failed to start. Continuing with Flask startup..."
    else
        echo "    Attempt $i/30... retrying..."
        sleep 1
    fi
done

echo ""
echo "[3/3] Starting Flask Backend..."
cd backend || exit 1
python app.py &
FLASK_SERVER_PID=$!

echo "[✓] Flask server started (PID: $FLASK_SERVER_PID)"
echo ""
echo "╔════════════════════════════════════════════════╗"
echo "║   Services Started Successfully!               ║"
echo "╚════════════════════════════════════════════════╝"
echo ""
echo "  📧 Email Server: http://localhost:$EMAIL_SERVER_PORT/health"
echo "  🔗 API Server: http://localhost:5001/api"
echo ""

# Keep the script running
wait
