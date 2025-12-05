#!/usr/bin/env node

/**
 * Tristone Construction Services - Electron App Verification Script
 * Checks that all necessary files and configurations are in place
 */

const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
let allGood = true;

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${description}`);
    return true;
  } else {
    console.log(`❌ MISSING: ${description} at ${filePath}`);
    allGood = false;
    return false;
  }
}

function checkDirectory(dirPath, description) {
  if (fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory()) {
    console.log(`✅ ${description}`);
    return true;
  } else {
    console.log(`❌ MISSING DIRECTORY: ${description} at ${dirPath}`);
    allGood = false;
    return false;
  }
}

console.log('\n╔════════════════════════════════════════════════════════════════╗');
console.log('║     TRISTONE ELECTRON APP - STARTUP VERIFICATION             ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

console.log('📦 Checking Essential Files...\n');

checkFile(path.join(projectRoot, 'package.json'), 'package.json');
checkFile(path.join(projectRoot, 'index.html'), 'index.html (Vite entry)');
checkFile(path.join(projectRoot, '.env'), '.env (Environment config)');
checkFile(path.join(projectRoot, 'electron', 'main.cjs'), 'electron/main.cjs');
checkFile(path.join(projectRoot, 'electron', 'preload.cjs'), 'electron/preload.cjs');
checkFile(path.join(projectRoot, 'wait-for-dev.cjs'), 'wait-for-dev.cjs');

console.log('\n📁 Checking Essential Directories...\n');

checkDirectory(path.join(projectRoot, 'src'), 'src/ (Frontend source)');
checkDirectory(path.join(projectRoot, 'backend'), 'backend/ (Flask server)');
checkDirectory(path.join(projectRoot, 'electron'), 'electron/ (Electron config)');
checkDirectory(path.join(projectRoot, 'public'), 'public/ (Static assets)');
checkDirectory(path.join(projectRoot, 'assets'), 'assets/ (App icons)');

console.log('\n🐍 Checking Backend Files...\n');

const backendFiles = [
  'app.py',
  'project_routes.py',
  'project_progress_routes.py',
  'project_costs_routes.py',
  'inventory_routes.py',
  'payroll_routes.py',
  'reports_routes.py',
  'contacts_routes.py',
  'email_service.py'
];

backendFiles.forEach(file => {
  checkFile(path.join(projectRoot, 'backend', file), `backend/${file}`);
});

console.log('\n⚛️  Checking Frontend Files...\n');

const frontendFiles = [
  'src/main.tsx',
  'src/App.tsx',
  'src/index.css',
  'src/components/Layout/Sidebar.tsx'
];

frontendFiles.forEach(file => {
  checkFile(path.join(projectRoot, file), file);
});

console.log('\n🎨 Checking Icon Assets...\n');

const iconFiles = ['icon.png', 'icon-16x16.png', 'icon-32x32.png', 'icon-64x64.png', 'icon-128x128.png', 'icon-256x256.png', 'icon-512x512.png'];

iconFiles.forEach(file => {
  checkFile(path.join(projectRoot, 'assets', file), `assets/${file}`);
});

console.log('\n📝 Checking Public Assets (Sample)...\n');

const publicAssets = ['logo.png', 'bg.jpg'];

publicAssets.forEach(file => {
  checkFile(path.join(projectRoot, 'public', file), `public/${file}`);
});

console.log('\n\n');

if (allGood) {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║   ✅ ALL CHECKS PASSED - ELECTRON APP IS READY TO LAUNCH      ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  console.log('📌 To start the application:\n');
  console.log('   npm run dev:electron    (Development mode with live reload)');
  console.log('   npm run build:electron  (Build for distribution)');
  console.log('   npm start               (Run electron)\n');
  process.exit(0);
} else {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║   ❌ SOME CHECKS FAILED - PLEASE FIX MISSING FILES            ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  process.exit(1);
}
