# Tristone Construction Management - Desktop Application

This is a desktop application built with Electron and React that provides comprehensive construction project management.

## System Requirements

- **Node.js** 14.0 or higher
- **Python** 3.8 or higher (for backend services)
- **MongoDB** running locally or accessible via network

## Installation

1. Install dependencies:
```bash
npm install
```

2. Ensure Python dependencies are installed for the backend:
```bash
cd backend
pip install -r requirements.txt
cd ..
```

## Development

Run the application in development mode:

```bash
npm run electron-dev
```

This will:
- Start the Vite development server on `http://localhost:5173`
- Automatically start the Flask backend
- Open the Electron application window with hot-reload support

## Building for Production

### Build the application:

```bash
npm run electron-build
```

This creates:
- Windows installer (`.exe`)
- Portable Windows executable
- App directory for distribution

### Run the production build:

```bash
npm run electron-preview
```

## Project Structure

```
tristone/
├── src/                      # React application source code
│   ├── components/          # Reusable components
│   ├── pages/              # Page components
│   ├── context/            # React context
│   ├── hooks/              # Custom React hooks
│   └── main.tsx            # Application entry point
├── electron/                # Electron configuration
│   ├── main.cjs            # Main process
│   └── preload.cjs         # Preload script
├── backend/                 # Flask backend
│   ├── app.py              # Main application
│   ├── requirements.txt     # Python dependencies
│   └── ...                 # Other backend files
├── dist/                   # Built React application (generated)
├── index.html              # HTML entry point
└── package.json            # Project configuration
```

## Key Features

✅ **Desktop Application** - Runs as a standalone app without browser dependency
✅ **Automatic Backend** - Flask backend starts automatically with the app
✅ **Hot Reload** - Changes in development are instantly reflected
✅ **Installers** - Windows installer and portable executables
✅ **Full Functionality** - All web features work in desktop environment
✅ **Security** - Context isolation and content security policy enabled

## Troubleshooting

### Backend not starting
- Ensure Python is installed and accessible from command line
- Check that MongoDB is running
- Verify the backend/requirements.txt dependencies are installed

### Application window won't open
- Check that port 5173 is not in use
- Try clearing the cache: `rm -rf .vite-dev-server` (or `rmdir .vite-dev-server` on Windows)
- Check the console for error messages

### Build fails
- Clean and reinstall dependencies: `rm -rf node_modules && npm install`
- Ensure you have write permissions in the project directory
- Check that Python is in your system PATH

## Development Tips

- Use `F12` or `Ctrl+Shift+I` to open DevTools for debugging
- Backend logs appear in the console
- The app will automatically reload when you save files in development mode
- Use the menu to reload or access DevTools

## Packaging for Distribution

The built installer will be in the `dist_electron` folder after running `npm run electron-build`. 

Share the installer with users - they can run it without needing Node.js or Python installed on their system.

## Support

For issues or questions, please contact the development team or file an issue in the repository.
