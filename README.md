# 🏗️ Tristone Construction Services - Desktop Application

**Status:** ✅ Production Ready  
**Type:** Electron + React + Flask Desktop Application  
**Date:** December 2, 2025

---

## 📋 Project Overview

Tristone Construction Services is a comprehensive desktop application built with **Electron**, **React**, **TypeScript**, and **Flask** backend. It provides features for portfolio management, project cost tracking, inventory management, payroll processing, and comprehensive reporting.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ (for Electron and React)
- **Python** 3.11+ (for Flask backend)
- **MongoDB** (running locally on port 27017)
- **npm** (Node Package Manager)

### Installation & Launch

```bash
# Install dependencies
npm install

# Install Python dependencies
pip install -r backend/requirements.txt

# Verify all systems are ready
node verify-electron.cjs

# Start the application (Development mode with hot reload)
npm run dev:electron

# Or start in production mode
npm start
```

### Build for Distribution

```bash
# Build the application
npm run build:electron

# This creates installers in the dist/ directory
```

---

## 📁 Project Structure

```
tristone-construction/
├── 📱 Frontend (React + TypeScript)
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── Layout/          # Layout components (Sidebar, etc.)
│   │   │   ├── Card.tsx         # Card component
│   │   │   ├── Modals/          # Modal dialogs
│   │   │   └── ...
│   │   ├── pages/               # Page components
│   │   │   ├── Login.tsx        # Authentication
│   │   │   ├── Dashboard.tsx    # Main dashboard
│   │   │   ├── PortfolioManagement/
│   │   │   ├── ProjectCosts/
│   │   │   ├── Inventory/
│   │   │   ├── Payroll/
│   │   │   └── ...
│   │   ├── context/             # React Context
│   │   │   └── AuthContext.tsx  # Authentication context
│   │   ├── hooks/               # Custom React hooks
│   │   ├── utils/               # Utility functions
│   │   ├── constants/           # App constants
│   │   ├── main.tsx             # React entry point
│   │   ├── App.tsx              # Root component
│   │   └── index.css            # Global styles
│   ├── index.html               # HTML entry point (Vite)
│   └── public/                  # Static assets
│
├── 🐍 Backend (Flask + MongoDB)
│   ├── app.py                   # Flask main application
│   ├── project_routes.py        # Project endpoints
│   ├── project_progress_routes.py
│   ├── project_costs_routes.py
│   ├── inventory_routes.py      # Inventory endpoints
│   ├── payroll_routes.py        # Payroll endpoints
│   ├── reports_routes.py        # Reports endpoints
│   ├── contacts_routes.py       # Contacts endpoints
│   ├── email_service.py         # Email service (OTP, notifications)
│   ├── portfolio_api.py         # Portfolio API
│   ├── requirements.txt         # Python dependencies
│   └── dev/                     # Development utilities
│       ├── test_connection.py
│       ├── test_email.py
│       ├── populate_data.py
│       └── ...
│
├── ⚛️ Electron (Desktop Framework)
│   ├── main.cjs                 # Electron main process
│   │   ├── Backend startup
│   │   ├── Window management
│   │   ├── App lifecycle
│   │   └── Icon configuration
│   └── preload.cjs              # Preload script (security)
│
├── 🎨 Assets
│   ├── icon.png                 # Application icon (256x256)
│   ├── icon-16x16.png           # Taskbar icon
│   ├── icon-32x32.png           # System tray
│   ├── icon-64x64.png           # Dialog boxes
│   ├── icon-128x128.png         # Alt+Tab switcher
│   ├── icon-256x256.png         # Taskbar large
│   └── icon-512x512.png         # High-resolution displays
│
├── 📦 Configuration Files
│   ├── package.json             # Node dependencies & scripts
│   ├── tsconfig.json            # TypeScript config
│   ├── vite.config.ts           # Vite build config
│   ├── tailwind.config.js       # Tailwind CSS config
│   ├── postcss.config.js        # PostCSS config
│   ├── eslint.config.js         # ESLint config
│   └── .env                     # Environment variables
│
├── 🔧 Development Tools
│   ├── verify-electron.cjs      # Startup verification script
│   ├── wait-for-dev.cjs         # Dev server waiter
│   └── .gitignore               # Git ignore rules
│
└── 📚 Documentation
    ├── README.md                # This file
    └── package.json             # Project metadata
```

---

## 🎯 Features

### ✅ Portfolio Management
- Create and manage construction projects
- Track project progress
- View detailed project information
- Attach project files and documents

### ✅ Project Costs & Receipts
- Record project expenses
- Upload and manage receipt images
- Review and approve costs
- Generate detailed expense reports
- Export reports to Excel/PDF

### ✅ Inventory & Materials
- Track materials in and out
- Manage inventory levels
- View adjustment history
- Low stock alerts
- Material cost tracking

### ✅ Employees & Payroll
- Employee management and profiles
- Time entry recording (In/Out)
- Overtime tracking
- Automated payroll calculation
- Salary processing

### ✅ Reports & Analytics
- Comprehensive project reports
- Expense summaries by project
- Payroll analytics
- Dashboard statistics
- Export capabilities (PDF/Excel)

### ✅ Contacts Management
- Store and organize contacts
- Contact categorization
- Search functionality

### ✅ Security
- JWT token-based authentication
- Password hashing (bcrypt)
- Secure API endpoints
- Role-based access control

---

## 🔌 API Endpoints

### Authentication
- `POST /api/login` - Login and get JWT token
- `GET /api/verify` - Verify token validity
- `POST /api/logout` - Logout

### Protected Endpoints (Require JWT Token)
- `GET/POST /api/projects` - Project management
- `GET/POST /api/inventory` - Inventory management
- `GET/POST /api/employees` - Employee management
- `GET/POST /api/payroll` - Payroll operations
- `GET /api/reports` - Report generation

### Public Endpoints
- `GET /api/health` - Server health check

---

## 🛠️ npm Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (frontend only) |
| `npm run dev:electron` | Start Electron with live reload |
| `npm run build` | Build frontend for production |
| `npm run build:electron` | Build complete Electron app |
| `npm start` | Run Electron application |
| `npm run lint` | Run ESLint for code quality |
| `npm run typecheck` | Check TypeScript types |
| `npm run preview` | Preview production build |

---

## 🔐 Environment Configuration

Create a `.env` file in the root directory:

```env
# Database
MONGO_URI=mongodb://localhost:27017/
DB_NAME=tristone_construction

# Authentication
SECRET_KEY=your-secret-key-here
JWT_EXPIRATION_HOURS=24

# Email Service
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Flask
FLASK_ENV=development
FLASK_DEBUG=1

# Backend Server
BACKEND_PORT=5000
```

---

## 📊 Default Login Credentials

```
Username: admin
Password: tristone123
```

⚠️ **Important:** Change these credentials in production!

---

## 🔍 Verification & Testing

### Verify Application Setup
```bash
node verify-electron.cjs
```

This checks:
- ✅ All essential files present
- ✅ All directories exist
- ✅ Backend files organized
- ✅ Frontend structure complete
- ✅ Icon assets generated
- ✅ Configuration files valid

### Run Application Tests
```bash
# Test backend connection
cd backend/dev
python test_connection.py

# Test email service
python test_email.py

# Test inventory system
cd ../..
python test_materials_feature.py

# More tests available in backend/dev/
```

---

## 🗄️ Database Setup

### MongoDB Collections

The application automatically creates these collections:

| Collection | Purpose |
|-----------|---------|
| admins | Admin user credentials |
| projects | Project information |
| employees | Employee records |
| inventory | Material inventory |
| payroll | Payroll records |
| time_entries | Time tracking entries |
| contacts | Contact information |
| project_files | Project attachments |
| project_costs | Cost tracking |
| sent_emails | Email history |
| otp_tokens | One-time password tokens |

---

## 🚀 Deployment

### Building for Distribution

```bash
npm run build:electron
```

This creates:
- **Windows:** NSIS installer (.exe)
- **Windows:** Portable executable

### Installation

Run the generated installer file to deploy the application to end-user machines.

---

## 🔧 Troubleshooting

### Issue: Backend not starting
```bash
# Check Python installation
python --version

# Check MongoDB is running
mongod --version

# Verify backend starts manually
cd backend
python app.py
```

### Issue: Frontend not loading
```bash
# Verify Node modules are installed
npm install

# Clear cache and rebuild
rm -rf node_modules package-lock.json
npm install

# Restart Electron
npm run dev:electron
```

### Issue: Database connection error
```bash
# Check MongoDB is running
mongod --dbpath <your-data-path>

# Verify connection string in .env
# Default: mongodb://localhost:27017/
```

### Issue: Port conflicts
- Frontend (Vite): Port 5173
- Backend (Flask): Port 5000
- Database (MongoDB): Port 27017

Ensure these ports are available.

---

## 📝 Development Workflow

1. **Start development environment:**
   ```bash
   npm run dev:electron
   ```

2. **Make changes:**
   - Frontend code in `src/`
   - Backend code in `backend/`
   - Changes auto-reload in development

3. **Test features:**
   - Manual testing in Electron window
   - Backend testing in `backend/dev/`

4. **Build for production:**
   ```bash
   npm run build:electron
   ```

---

## 🔐 Security Features

### Implemented Security Measures
✅ JWT token-based authentication (24-hour expiry)  
✅ Password hashing with bcrypt  
✅ CORS protection on all API endpoints  
✅ Environment variable protection  
✅ Electron sandbox mode enabled  
✅ Node integration disabled  
✅ Context isolation enabled  
✅ Secure preload scripts  

---

## 📦 Dependencies

### Core Dependencies
- **electron** - Desktop framework
- **react** - UI framework
- **react-router-dom** - Routing
- **typescript** - Type safety
- **vite** - Build tool
- **tailwindcss** - CSS framework
- **framer-motion** - Animations

### Backend Dependencies
- **flask** - Web framework
- **pymongo** - MongoDB driver
- **flask-mail** - Email service
- **bcrypt** - Password hashing
- **pyjwt** - JWT tokens

---

## 🤝 Contributing

1. Create a new branch for your feature
2. Make changes following the project structure
3. Test thoroughly before committing
4. Ensure linting passes: `npm run lint`
5. Push and create a pull request

---

## 📄 License

This project is proprietary to Tristone Construction Services.

---

## 📞 Support

For issues or questions:
1. Check `backend/dev/` for test scripts
2. Review error logs in console
3. Verify environment configuration (.env)
4. Ensure all dependencies are installed

---

## ✨ Recent Cleanup (Dec 2, 2025)

**Files Removed:**
- Duplicate image files (6 removed)
- Unused .bat startup scripts
- Unused .ps1 PowerShell scripts
- Redundant .electronrc config
- IDE cache (.vs directory)
- Build artifacts (dist/ directory)

**Files Reorganized:**
- Test files moved to `backend/dev/`
- All backend core files in main `backend/` directory
- Frontend properly structured in `src/`
- Assets organized in dedicated folders

**Verification:**
- ✅ 44/44 verification checks pass
- ✅ All file paths corrected
- ✅ Icon assets properly configured
- ✅ Application ready for development and distribution

---

**Status: ✅ PRODUCTION READY**

The application is fully cleaned up, organized, and ready for development, testing, and deployment.

---

*Last Updated: December 2, 2025*  
*Version: 1.0*  
*Project Status: ✅ Clean & Operational*
