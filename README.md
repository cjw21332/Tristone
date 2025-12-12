# Tristone Construction Services - Desktop Application

**Status:** ✅ Production Ready  
**Type:** Electron + React + TypeScript + Flask  
**Date:** December 12, 2025  
**Version:** 1.0.0

## Project Overview

Tristone Construction Services is a professional-grade desktop application built for managing comprehensive construction business operations. The application combines a modern React frontend with a robust Flask backend, using MongoDB for persistent data storage. All components run seamlessly in an Electron container for cross-platform desktop deployment.

The system serves construction companies by providing integrated tools for project management, cost tracking, inventory control, payroll processing, and detailed reporting. The application is built with enterprise-level security, scalability, and user experience in mind.

## System Architecture

### Technology Stack

**Frontend:**
- React 18+ with TypeScript for type-safe development
- Vite as the build tool for fast development and optimized production builds
- Tailwind CSS for responsive, utility-first styling
- Framer Motion for smooth animations and transitions
- Lucide React for professional icon library
- React Router for client-side navigation
- Axios for HTTP client communication

**Backend:**
- Flask 3.0.0 for lightweight, scalable web framework
- MongoDB 4.6.1 for flexible NoSQL data storage
- PyJWT 2.8.0 for token-based authentication
- Bcrypt 4.1.2 for secure password hashing
- Flask-CORS 4.0.0 for cross-origin resource handling
- Python-Dotenv 1.0.0 for environment configuration
- Requests 2.32.3 for HTTP communication

**Desktop:**
- Electron for cross-platform desktop application
- Node.js integration for system access
- Preload scripts for security sandboxing
- Native system dialogs and notifications

**Build & Development:**
- npm/npm-run-all for dependency and task management
- TypeScript for frontend type safety
- ESLint for code quality
- Tailwind CSS JIT for responsive design
- PostCSS for CSS processing

## Project Structure

```
tristone-construction/
├── src/                                    # React Frontend Source
│   ├── components/                         # Reusable React Components
│   │   ├── Layout/
│   │   │   ├── Sidebar.tsx                # Navigation sidebar
│   │   │   └── Header.tsx                 # Top header component
│   │   ├── Card.tsx                       # Reusable card component
│   │   ├── ErrorModal.tsx                 # Error dialog display
│   │   ├── SuccessModal.tsx               # Success notification modal
│   │   ├── ExportReportModal.tsx          # Report export interface
│   │   ├── ReceiptPreviewModal.tsx        # Receipt visualization
│   │   ├── ReceiptPrintModal.tsx          # Print-ready receipt view
│   │   ├── ProtectedRoute.tsx             # Authentication wrapper
│   │   ├── EmployeesPayroll/              # Payroll-related components
│   │   ├── ExpenseReview/                 # Expense review components
│   │   ├── InventoryMaterials/            # Inventory UI components
│   │   ├── PortfolioManagement/           # Portfolio components
│   │   └── ProjectCosts/                  # Cost tracking components
│   │
│   ├── pages/                             # Page Components
│   │   ├── Login.tsx                      # Authentication page
│   │   ├── VerifyOTP.tsx                  # OTP verification
│   │   ├── ForgotPassword.tsx             # Password recovery
│   │   ├── SecurityQuestion.tsx           # Security Q&A
│   │   ├── CreateNewPassword.tsx          # Password reset
│   │   ├── Dashboard.tsx                  # Main dashboard
│   │   ├── ProgressEntry.tsx              # Progress tracking
│   │   ├── ProjectCostsReceipts.tsx       # Cost & receipt management
│   │   ├── ReviewApproveCosts.tsx         # Cost approval workflow
│   │   ├── ExpenseReviewApproval.tsx      # Expense review process
│   │   ├── ExpenseSummary.tsx             # Expense summaries
│   │   ├── WeeklyExpensesForm.tsx         # Weekly expense entry
│   │   ├── WeeklyExpensesInput.tsx        # Expense input interface
│   │   ├── WeeklyExpensesOutput.tsx       # Expense output display
│   │   ├── Contacts/                      # Contacts management page
│   │   ├── EmployeesPayroll/              # Payroll management page
│   │   ├── InventoryMaterials/            # Inventory management page
│   │   ├── PortfolioManagement/           # Portfolio management page
│   │   └── ReportsAnalytics/              # Reports and analytics page
│   │
│   ├── context/                           # React Context Providers
│   │   └── AuthContext.tsx                # Authentication context
│   │
│   ├── hooks/                             # Custom React Hooks
│   │   ├── useProgressEntries.ts          # Progress entry hooks
│   │   └── useProjectFiles.ts             # Project file hooks
│   │
│   ├── utils/                             # Utility Functions
│   │   ├── apiConfig.ts                   # API configuration
│   │   ├── comprehensiveProjectPDF.ts     # Project report PDF generator
│   │   ├── comprehensiveReportPDF.ts      # Comprehensive report PDF
│   │   ├── emailTemplate.ts               # Email templates
│   │   ├── expenseReportExporter.ts       # Expense export utilities
│   │   ├── expenseSummaryGenerator.ts     # Expense summary creation
│   │   ├── payrollGenerator.ts            # Payroll PDF generator
│   │   ├── projectCostsExcel.ts           # Project costs Excel exporter
│   │   ├── projectCostsReportPDF.ts       # Project costs PDF report
│   │   ├── receiptGenerator.ts            # Receipt PDF generator
│   │   └── reportsAnalyticsGenerator.ts   # Reports analytics PDF
│   │
│   ├── constants/                         # Application Constants
│   │   └── projectCategories.ts           # Project category definitions
│   │
│   ├── routes/                            # Routing Configuration
│   │   └── emailRoutes.js                 # Email routing
│   │
│   ├── services/                          # Service Layer
│   │   └── emailService.js                # Email service handler
│   │
│   ├── App.tsx                            # Root component
│   ├── main.tsx                           # React entry point
│   ├── index.css                          # Global styles
│   └── vite-env.d.ts                      # Vite environment types
│
├── backend/                               # Flask Backend
│   ├── app.py                             # Flask main application
│   │                                      # Handles authentication, admin initialization
│   ├── db.py                              # MongoDB connection utility
│   ├── email_service.py                   # Email handling (OTP, replies)
│   │                                      # Communicates with Node.js email server
│   ├── portfolio_api.py                   # Portfolio data API
│   │
│   ├── project_routes.py                  # Project management endpoints
│   │                                      # GET/POST /api/projects
│   ├── project_progress_routes.py         # Project progress endpoints
│   │                                      # GET/POST /api/project-progress
│   ├── project_costs_routes.py            # Project costs endpoints
│   │                                      # GET/POST /api/project-costs
│   ├── inventory_routes.py                # Inventory management endpoints
│   │                                      # GET/POST /api/inventory
│   ├── payroll_routes.py                  # Payroll endpoints
│   │                                      # GET/POST /api/payroll
│   ├── reports_routes.py                  # Reports endpoints
│   │                                      # GET /api/reports
│   ├── contacts_routes.py                 # Contacts endpoints
│   │                                      # GET/POST /api/contacts
│   ├── project_categories.py              # Category definitions
│   │
│   ├── requirements.txt                   # Python dependencies
│   │
│   └── dev/                               # Development Utilities
│       ├── test_connection.py             # Database connection test
│       ├── test_email.py                  # Email service test
│       ├── test_otp_email.py              # OTP email test
│       ├── test_time_entries.py           # Time entry testing
│       ├── clean_data.py                  # Data cleanup utility
│       ├── diagnose_uploads.py            # Upload diagnostics
│       ├── init_db.py                     # Database initialization
│       ├── populate_data.py               # Sample data population
│       └── verify_data.py                 # Data verification
│
├── electron/                              # Electron Configuration
│   ├── main.cjs                           # Electron main process
│   │                                      # Window creation, backend startup
│   └── preload.cjs                        # Preload script for security
│
├── public/                                # Static Assets
│   ├── for-login-logo.png                 # Login page logo
│   ├── logo.png                           # Application logo
│   └── other-assets/                      # Additional static files
│
├── assets/                                # Application Assets
│   ├── icon.png                           # 256x256 icon
│   ├── icon-16x16.png                     # 16x16 icon
│   ├── icon-32x32.png                     # 32x32 icon
│   ├── icon-64x64.png                     # 64x64 icon
│   ├── icon-128x128.png                   # 128x128 icon
│   ├── icon-256x256.png                   # 256x256 icon
│   └── icon-512x512.png                   # 512x512 icon
│
├── uploads/                               # User Uploaded Files
│   ├── [document_ids]/                    # Organized by document ID
│   └── ...
│
├── dist/                                  # Built Application
│   ├── [electron builds]
│   └── [package files]
│
├── Configuration Files
│   ├── package.json                       # Node.js dependencies and scripts
│   ├── package-lock.json                  # Locked dependency versions
│   ├── tsconfig.json                      # TypeScript configuration
│   ├── tsconfig.app.json                  # TypeScript app config
│   ├── tsconfig.node.json                 # TypeScript Node config
│   ├── vite.config.ts                     # Vite build configuration
│   ├── tailwind.config.js                 # Tailwind CSS config
│   ├── postcss.config.js                  # PostCSS configuration
│   ├── eslint.config.js                   # ESLint configuration
│   ├── .env                               # Environment variables (local)
│   ├── .env.local                         # Local environment overrides
│   ├── .gitignore                         # Git ignore patterns
│   └── Procfile                           # Deployment process file
│
├── Startup Scripts
│   ├── START-TRISTONE.bat                 # Windows batch startup
│   ├── START-TRISTONE.ps1                 # PowerShell startup
│   ├── START-TRISTONE.vbs                 # VBScript startup
│   ├── start.bat                          # Alternative batch
│   └── start.sh                           # Shell startup script
│
├── Development Tools
│   ├── verify-electron.cjs                # System verification script
│   ├── wait-for-dev.cjs                   # Dev server waiter
│   ├── verify_email_service.py            # Email verification
│   ├── verify_logos.py                    # Logo verification
│   └── verify_integration.sh              # Integration verification
│
├── Deployment Configuration
│   ├── render.yaml                        # Render deployment config
│   └── startup_verification.json          # Startup verification data
│
└── Documentation
    └── README.md                          # This file
```

## Key Features

### Portfolio Management
- Create and manage construction projects with detailed information
- Track project timeline from start date to completion
- Assign clients and project locations
- Categorize projects (Residential, Commercial, Infrastructure, etc.)
- View project progress and status
- Attach and manage project files
- Generate comprehensive project reports

### Project Progress Tracking
- Record daily progress entries with descriptions
- Attach progress photos and documentation
- Track project status changes
- View progress timeline
- Export progress reports

### Project Costs & Receipts Management
- Log and categorize project expenses
- Track material costs, labor, equipment, and subcontractor expenses
- Upload receipt images for documentation
- Manage cost items with quantity and unit pricing
- Review and approve pending expenses
- Track cost status (pending, approved, rejected)
- Export cost summaries to PDF and Excel
- Generate detailed cost breakdown reports

### Inventory & Materials Management
- Maintain inventory database with item codes and descriptions
- Track material quantities and costs
- Record material adjustments (additions, removals)
- Categorize materials by type
- View inventory history and adjustments
- Alert on low stock items
- Generate inventory reports

### Employees & Payroll Processing
- Manage employee profiles and information
- Record daily time entries (In/Out times)
- Track work hours per project
- Overtime calculation and tracking
- Automated payroll calculations
- Generate payroll reports and statements
- Export payroll data to Excel/PDF
- Manage salary information

### Reports & Analytics
- Dashboard with key metrics and statistics
- Project analytics and status overview
- Expense analysis and summaries
- Payroll analytics and summaries
- Inventory valuation reports
- Custom report generation
- Export reports in PDF and Excel formats
- Filter and analyze data by date ranges

### Contacts Management
- Store contact information for clients and vendors
- Categorize contacts by service type
- Search and filter contacts
- Send email responses to inquiries
- View contact history
- Delete and manage contact records

### Security & Authentication
- Secure login with JWT authentication
- Password reset with OTP verification
- Bcrypt password hashing
- 24-hour token expiration
- Session management
- Protected API endpoints
- CORS protection

## Installation & Setup

### Prerequisites
- Node.js v18 or later
- Python 3.11 or later
- MongoDB (local or cloud connection)
- npm (comes with Node.js)
- Administrator access for Electron desktop app

### Step 1: Clone and Install Dependencies

```bash
git clone <repository-url>
cd tristone-construction

npm install

pip install -r backend/requirements.txt
```

### Step 2: Configure Environment Variables

Create a `.env` file in the root directory:

```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=tristone_construction
SECRET_KEY=your-secure-secret-key-here
JWT_EXPIRATION_HOURS=24
EMAIL_SERVER_URL=http://localhost:5000
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
COMPANY_PHONE=+63-XXXXXXXXXX
COMPANY_WEBSITE=www.tristoneconstructionservices.com
```

### Step 3: Start the Application

**Development Mode with Hot Reload:**
```bash
npm run dev:electron
```

**Production Mode:**
```bash
npm start
```

**Build for Distribution:**
```bash
npm run build:electron
```

## Running the Application

### Development Workflow
1. Run `npm run dev:electron` to start all services
2. This automatically starts:
   - Vite development server (port 5173)
   - Flask backend (port 5001)
   - Node.js email server (port 5000)
   - Electron application
3. Changes in React code auto-reload
4. Changes in Python backend require restart

### Available npm Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start Vite frontend dev server |
| `npm run dev:electron` | Start Electron with all services |
| `npm run dev:electron:render` | Start Electron renderer process |
| `npm run build` | Build frontend for production |
| `npm run build:electron` | Build complete Electron application |
| `npm start` | Launch Electron application |
| `npm run lint` | Run ESLint code quality checks |
| `npm run typecheck` | Check TypeScript types |
| `npm run preview` | Preview production build |

## Database Configuration

### MongoDB Setup

The application uses MongoDB for persistent data storage. Configure your MongoDB connection in the `.env` file:

**Local MongoDB:**
```
MONGO_URI=mongodb://localhost:27017
DB_NAME=tristone_construction
```

**MongoDB Atlas (Cloud):**
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=tristone_construction
```

### Collections Structure

The application automatically creates these MongoDB collections:

- **admins** - Administrator user accounts and credentials
- **projects** - Project information and details
- **project_progress** - Project progress entries and updates
- **project_costs** - Cost tracking and expense records
- **inventory** - Material inventory items
- **inventory_adjustments** - Inventory change history
- **employees** - Employee information and profiles
- **time_entries** - Time tracking records
- **payroll** - Payroll records and calculations
- **contacts** - Contact information from inquiries
- **otp_tokens** - One-time password tokens
- **sent_emails** - Email history and logs

## API Documentation

### Authentication Endpoints

**Login**
```
POST /api/login
Body: { "username": "admin", "password": "tristone123" }
Response: { "token": "jwt_token_here" }
```

**Verify Token**
```
GET /api/verify
Headers: { "Authorization": "Bearer jwt_token_here" }
Response: { "valid": true, "username": "admin" }
```

**Logout**
```
POST /api/logout
Headers: { "Authorization": "Bearer jwt_token_here" }
Response: { "message": "Logout successful" }
```

### OTP & Password Reset

**Request OTP**
```
POST /api/request-otp
Body: { "email": "user@example.com" }
Response: { "message": "OTP sent to email" }
```

**Verify OTP**
```
POST /api/verify-otp
Body: { "email": "user@example.com", "otp": "123456" }
Response: { "valid": true }
```

**Reset Password**
```
POST /api/reset-password
Body: { "email": "user@example.com", "otp": "123456", "new_password": "newpass" }
Response: { "message": "Password reset successful" }
```

### Projects Endpoints

**Get All Projects**
```
GET /api/projects
Headers: { "Authorization": "Bearer token" }
Response: [ { "_id": "...", "projectName": "...", ... } ]
```

**Create Project**
```
POST /api/projects/add
Headers: { "Authorization": "Bearer token" }
Body: { "projectName": "...", "location": "...", "client": "...", ... }
Response: { "success": true, "_id": "..." }
```

**Update Project**
```
PUT /api/projects/<project_id>
Headers: { "Authorization": "Bearer token" }
Body: { "projectName": "...", ... }
Response: { "success": true }
```

**Delete Project**
```
DELETE /api/projects/<project_id>
Headers: { "Authorization": "Bearer token" }
Response: { "success": true }
```

### Inventory Endpoints

**Get Inventory**
```
GET /api/inventory
Headers: { "Authorization": "Bearer token" }
Response: [ { "_id": "...", "item_code": "...", ... } ]
```

**Add Inventory Item**
```
POST /api/inventory
Headers: { "Authorization": "Bearer token" }
Body: { "item_code": "...", "item_description": "...", "category": "...", ... }
Response: { "success": true }
```

**Record Adjustment**
```
POST /api/inventory/<item_id>/adjust
Headers: { "Authorization": "Bearer token" }
Body: { "quantity_change": 10, "reason": "Material received", "notes": "..." }
Response: { "success": true }
```

### Payroll Endpoints

**Get All Employees**
```
GET /api/employees
Headers: { "Authorization": "Bearer token" }
Response: [ { "_id": "...", "name": "...", "position": "...", ... } ]
```

**Add Employee**
```
POST /api/employees
Headers: { "Authorization": "Bearer token" }
Body: { "name": "...", "position": "...", "rate": 500, ... }
Response: { "success": true }
```

**Record Time Entry**
```
POST /api/time-entries
Headers: { "Authorization": "Bearer token" }
Body: { "employee_id": "...", "date": "2025-12-12", "time_in": "08:00", "time_out": "17:00" }
Response: { "success": true }
```

### Reports Endpoints

**Generate Project Report**
```
GET /api/reports/project/<project_id>
Headers: { "Authorization": "Bearer token" }
Response: { PDF or JSON data }
```

**Generate Expense Report**
```
GET /api/reports/expenses
Headers: { "Authorization": "Bearer token" }
Query: ?startDate=2025-01-01&endDate=2025-12-31
Response: { Expense summary data }
```

### Contacts Endpoints

**Get All Contacts**
```
GET /api/contacts
Response: [ { "_id": "...", "fullName": "...", "email": "...", ... } ]
```

**Send Reply Email**
```
POST /api/contacts/<contact_id>/send-reply
Body: { "message": "Thank you for your inquiry..." }
Response: { "success": true }
```

**Delete Contact**
```
DELETE /api/contacts/<contact_id>
Response: { "success": true }
```

## Default Credentials

**Initial Admin Account:**
```
Username: admin
Password: tristone123
```

⚠️ **CRITICAL SECURITY NOTE:** Change default credentials immediately after first login. Use a strong password with uppercase, lowercase, numbers, and special characters.

## Email Configuration

The application uses a Node.js email server with Nodemailer for sending emails:

**Email Service Endpoints:**
- Send OTP: `POST /api/email/send-otp`
- Send Reply: `POST /api/email/send-reply`
- Health Check: `GET /health`

**Email Server Configuration:**
- Runs on port 5000
- Uses Gmail SMTP by default
- Configurable via environment variables

## Verification & Testing

### System Verification
```bash
node verify-electron.cjs
```

This checks:
- All required files exist
- Directory structure is correct
- Backend files are properly organized
- Frontend components are in place
- Icon assets are generated
- Configuration files are valid

### Test Database Connection
```bash
cd backend/dev
python test_connection.py
```

### Test Email Service
```bash
python test_email.py
python test_otp_email.py
```

### Populate Sample Data
```bash
python populate_data.py
```

This creates sample projects, employees, and inventory items for testing.

### Verify Data Integrity
```bash
python verify_data.py
```

## Deployment

### Building for Windows

```bash
npm run build:electron
```

This creates:
- NSIS installer (.exe)
- Portable executable
- Update installer

Generated files are in the `dist/` directory.

### Deploying to End Users

1. Build the application: `npm run build:electron`
2. Distribute the `.exe` installer from `dist/`
3. Users run the installer to install the application
4. Application auto-updates when new versions are released

### System Requirements for End Users
- Windows 7 or later (Windows 10+ recommended)
- 2GB RAM minimum (4GB+ recommended)
- 500MB free disk space
- Internet connection for MongoDB Atlas (if using cloud)

## Troubleshooting

### Backend Connection Issues

**Problem:** Backend not starting
```bash
python --version
cd backend
python app.py
```

**Problem:** MongoDB connection error
- Verify MONGO_URI in .env file
- Ensure MongoDB is running (local or cloud)
- Check network connectivity for cloud MongoDB

### Frontend Issues

**Problem:** Electron window won't open
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev:electron
```

**Problem:** Vite dev server not starting
- Check if port 5173 is available
- Clear .vite cache: `rm -rf node_modules/.vite`
- Reinstall dependencies

### Email Service Issues

**Problem:** Emails not sending
- Verify EMAIL_USER and EMAIL_PASSWORD in .env
- Check Gmail app password (not regular password)
- Enable "Less secure app access" if using regular Gmail account
- Verify email server is running on port 5000

### Port Conflicts

Ensure these ports are available:
- **5173** - Vite frontend dev server
- **5001** - Flask backend
- **5000** - Node.js email server
- **27017** - MongoDB (if local)

Kill existing processes:
```bash
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5173
kill -9 <PID>
```

## Security Considerations

### Implemented Security Features
- JWT token-based authentication with 24-hour expiration
- Bcrypt password hashing with salt rounds
- CORS protection on all API endpoints
- Environment variable protection for sensitive data
- Electron sandbox mode enabled
- Node integration disabled for security
- Context isolation enabled
- Secure preload scripts

### Best Practices
- Always use HTTPS in production
- Keep dependencies updated regularly
- Use strong, unique passwords
- Implement role-based access control
- Regular security audits
- Monitor and log authentication attempts
- Use MongoDB connection string authentication
- Implement rate limiting on API endpoints

## Performance Optimization

### Frontend Optimization
- Code splitting with Vite
- Lazy loading of pages
- Image optimization
- CSS minification
- JavaScript bundling

### Backend Optimization
- Database indexing on frequently queried fields
- Connection pooling for MongoDB
- Caching strategies for reports
- Pagination for large datasets
- Query optimization

## Code Quality

### Running Linter
```bash
npm run lint
```

### Type Checking
```bash
npm run typecheck
```

### Code Standards
- Follow React best practices
- Use TypeScript for type safety
- Document complex functions
- Write meaningful commit messages
- Keep components modular and reusable

## Development Best Practices

1. **Version Control**
   - Commit frequently with meaningful messages
   - Use feature branches for new features
   - Create pull requests for code review

2. **Code Organization**
   - Keep components focused and single-purpose
   - Use custom hooks for reusable logic
   - Organize utilities by function
   - Group related files in directories

3. **Testing**
   - Test new features before committing
   - Use sample data from populate_data.py
   - Verify API endpoints work correctly
   - Test email functionality

4. **Documentation**
   - Comment complex logic
   - Update README for new features
   - Document API changes
   - Keep environment variables documented

## Recent Updates (December 12, 2025)

**Improvements Made:**
- Removed unused utility files (reportGenerator.ts, comprehensiveReportGenerator.ts, projectPDFGenerator.ts)
- Removed portfolio_api.py (redundant with main routes)
- Fixed phone field display in Contacts modal (removed unused phone details)
- Cleaned up deprecated utility exports
- Verified all active imports and dependencies

**Quality Assurance:**
- All TypeScript files compile without errors
- All Python files pass syntax validation
- All dependencies properly installed
- No unused imports or variables
- All routes properly registered

## Project Status

✅ **Production Ready**
- All core features implemented and tested
- Security measures in place
- Database properly configured
- API endpoints fully functional
- Electron app builds successfully
- No compilation or runtime errors

## Support & Contact

For issues or questions:
1. Check the troubleshooting section above
2. Review backend test files in `backend/dev/`
3. Check application logs and error messages
4. Verify environment configuration in .env
5. Ensure all dependencies are properly installed

## License

This project is proprietary to Tristone Construction Services. All rights reserved.

---

**Application Information:**
- Version: 1.0.0
- Last Updated: December 12, 2025
- Status: ✅ Production Ready
- Repository: [Local Development]
- Built with: Electron, React, TypeScript, Flask, MongoDB
