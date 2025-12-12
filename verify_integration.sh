#!/bin/bash
# Tristone Integration Verification Script
# Checks that all components are properly configured to work together

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  Tristone Construction Services - Integration Verification  ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counter for checks
CHECKS_PASSED=0
CHECKS_FAILED=0

# Function to check file exists
check_file() {
  if [ -f "$1" ]; then
    echo -e "${GREEN}✓${NC} $1 exists"
    ((CHECKS_PASSED++))
  else
    echo -e "${RED}✗${NC} $1 missing"
    ((CHECKS_FAILED++))
  fi
}

# Function to check npm script
check_npm_script() {
  if grep -q "\"$1\":" package.json; then
    echo -e "${GREEN}✓${NC} npm script '$1' configured"
    ((CHECKS_PASSED++))
  else
    echo -e "${RED}✗${NC} npm script '$1' not found"
    ((CHECKS_FAILED++))
  fi
}

echo "Checking configuration files..."
check_file ".env"
check_file "package.json"
check_file "render.yaml"
check_file "Procfile"
check_file "start.sh"
check_file "backend/app.py"
check_file "backend/requirements.txt"
check_file "src/emailServer.js"
check_file "src/utils/apiConfig.ts"
check_file "electron/main.cjs"
check_file "vite.config.ts"

echo ""
echo "Checking npm scripts..."
check_npm_script "dev"
check_npm_script "dev:electron"
check_npm_script "dev:electron:render"
check_npm_script "email-server"
check_npm_script "build"

echo ""
echo "Checking dependencies..."

# Check if node_modules exists
if [ -d "node_modules" ]; then
  echo -e "${GREEN}✓${NC} Node.js dependencies installed"
  ((CHECKS_PASSED++))
else
  echo -e "${YELLOW}⚠${NC} Node.js dependencies not installed (run 'npm install')"
  ((CHECKS_FAILED++))
fi

# Check for Python venv
if [ -d ".venv" ] || [ -d "venv" ]; then
  echo -e "${GREEN}✓${NC} Python virtual environment exists"
  ((CHECKS_PASSED++))
else
  echo -e "${YELLOW}⚠${NC} Python virtual environment not found"
  ((CHECKS_FAILED++))
fi

echo ""
echo "Environment Variables Check..."

# Check for required .env variables
if grep -q "MONGO_URI" .env; then
  echo -e "${GREEN}✓${NC} MONGO_URI configured"
  ((CHECKS_PASSED++))
else
  echo -e "${YELLOW}⚠${NC} MONGO_URI not configured in .env"
  ((CHECKS_FAILED++))
fi

if grep -q "SENDGRID_API_KEY" .env; then
  echo -e "${GREEN}✓${NC} Email service configured"
  ((CHECKS_PASSED++))
else
  echo -e "${YELLOW}⚠${NC} Email service not configured in .env"
  ((CHECKS_FAILED++))
fi

echo ""
echo "Architecture Check..."

# Check Flask CORS configuration
if grep -q "CORS(app)" backend/app.py; then
  echo -e "${GREEN}✓${NC} Backend CORS enabled"
  ((CHECKS_PASSED++))
else
  echo -e "${RED}✗${NC} Backend CORS not configured"
  ((CHECKS_FAILED++))
fi

# Check Email server has CORS
if grep -q "cors()" src/emailServer.js; then
  echo -e "${GREEN}✓${NC} Email server CORS enabled"
  ((CHECKS_PASSED++))
else
  echo -e "${YELLOW}⚠${NC} Email server CORS configuration not found"
  ((CHECKS_FAILED++))
fi

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                      RESULTS SUMMARY                        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo -e "Checks Passed: ${GREEN}$CHECKS_PASSED${NC}"
echo -e "Checks Failed: ${RED}$CHECKS_FAILED${NC}"
echo ""

if [ $CHECKS_FAILED -eq 0 ]; then
  echo -e "${GREEN}All checks passed! Ready to run: npm run dev:electron:render${NC}"
  exit 0
else
  echo -e "${YELLOW}Some checks failed or warnings present. Please review above.${NC}"
  exit 1
fi
