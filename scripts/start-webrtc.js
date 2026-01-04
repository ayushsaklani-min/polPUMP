#!/usr/bin/env node

/**
 * WebRTC Services Startup Script
 * Starts all necessary services for WebRTC livestreaming
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting WebRTC Livestream Services...\n');

// Service configurations
const services = [
  {
    name: 'Next.js Frontend',
    command: 'npm',
    args: ['run', 'dev'],
    color: '\x1b[36m', // Cyan
    port: 3000
  },
  {
    name: 'Express API',
    command: 'npm',
    args: ['run', 'dev:api'],
    color: '\x1b[33m', // Yellow
    port: 4000
  },
  {
    name: 'WebRTC Signaling',
    command: 'npm',
    args: ['run', 'dev:webrtc'],
    color: '\x1b[35m', // Magenta
    port: 5000
  },
  {
    name: 'Blockchain Indexer',
    command: 'npm',
    args: ['run', 'dev:indexer'],
    color: '\x1b[32m', // Green
    port: null
  }
];

// Start each service
services.forEach((service, index) => {
  setTimeout(() => {
    console.log(`${service.color}[${service.name}]${'\x1b[0m'} Starting...`);
    
    const process = spawn(service.command, service.args, {
      stdio: 'pipe',
      shell: true,
      cwd: path.resolve(__dirname, '..')
    });

    // Handle stdout
    process.stdout.on('data', (data) => {
      const lines = data.toString().split('\n').filter(line => line.trim());
      lines.forEach(line => {
        console.log(`${service.color}[${service.name}]${'\x1b[0m'} ${line}`);
      });
    });

    // Handle stderr
    process.stderr.on('data', (data) => {
      const lines = data.toString().split('\n').filter(line => line.trim());
      lines.forEach(line => {
        console.log(`${service.color}[${service.name}]${'\x1b[31m'} ERROR:${'\x1b[0m'} ${line}`);
      });
    });

    // Handle process exit
    process.on('close', (code) => {
      if (code !== 0) {
        console.log(`${service.color}[${service.name}]${'\x1b[31m'} Process exited with code ${code}${'\x1b[0m'}`);
      } else {
        console.log(`${service.color}[${service.name}]${'\x1b[32m'} Process completed successfully${'\x1b[0m'}`);
      }
    });

    // Handle process error
    process.on('error', (error) => {
      console.log(`${service.color}[${service.name}]${'\x1b[31m'} Failed to start: ${error.message}${'\x1b[0m'}`);
    });

    // Store process reference for cleanup
    service.process = process;

  }, index * 2000); // Stagger startup by 2 seconds
});

// Display startup information
setTimeout(() => {
  console.log('\n' + '='.repeat(60));
  console.log('🎥 WebRTC Livestream Platform - Services Started');
  console.log('='.repeat(60));
  console.log('📱 Frontend:        http://localhost:3000');
  console.log('🔌 API Server:      http://localhost:4000');
  console.log('📡 WebRTC Signaling: ws://localhost:5000');
  console.log('⛓️  Blockchain Indexer: Running in background');
  console.log('='.repeat(60));
  console.log('🚀 Ready for WebRTC livestreaming!');
  console.log('📖 Visit http://localhost:3000/live to get started');
  console.log('='.repeat(60) + '\n');
}, 8000);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down WebRTC services...');
  
  services.forEach(service => {
    if (service.process) {
      console.log(`${service.color}[${service.name}]${'\x1b[0m'} Stopping...`);
      service.process.kill('SIGTERM');
    }
  });
  
  setTimeout(() => {
    console.log('✅ All services stopped. Goodbye!');
    process.exit(0);
  }, 2000);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});