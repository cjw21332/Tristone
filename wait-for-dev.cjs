#!/usr/bin/env node

// Simple script to wait for the dev server to be ready, then start electron
const { spawn } = require('child_process');
const http = require('http');

const MAX_RETRIES = 60; // 30 seconds with 500ms intervals
let retries = 0;

function checkServer() {
  const options = {
    hostname: 'localhost',
    port: 5173,
    path: '/',
    method: 'HEAD',
    timeout: 2000
  };

  const req = http.request(options, (res) => {
    console.log('Dev server is ready, starting electron...');
    startElectron();
  });

  req.on('error', () => {
    retries++;
    if (retries < MAX_RETRIES) {
      setTimeout(checkServer, 500);
    } else {
      console.log('Dev server not responding, starting electron anyway...');
      startElectron();
    }
  });

  req.setTimeout(2000, () => {
    req.destroy();
  });

  req.end();
}

function startElectron() {
  // Suppress the DEP0190 warning for spawning with shell on Windows
  process.noDeprecation = true;
  
  const electron = spawn('npm', ['run', 'electron'], {
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
    env: { ...process.env, NODE_NO_WARNINGS: '1' }
  });

  // Filter stderr to remove Chrome DevTools Autofill protocol errors and cache errors
  electron.stderr?.on('data', (data) => {
    const message = data.toString();
    // Filter out unwanted error messages
    if (
      !message.includes('Autofill') &&
      !message.includes('wasn\'t found') &&
      !message.includes('disk_cache') &&
      !message.includes('Unable to move the cache') &&
      !message.includes('Unable to create cache') &&
      !message.includes('Gpu Cache Creation failed') &&
      !message.includes('gpu_disk_cache')
    ) {
      process.stderr.write(data);
    }
  });

  // Pipe stdout directly
  electron.stdout?.on('data', (data) => {
    process.stdout.write(data);
  });

  electron.on('exit', (code) => {
    process.exit(code);
  });
}

// Start checking for the dev server
checkServer();
