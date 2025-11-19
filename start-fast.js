const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting OFD Protocol - Instant Startup...');

// Start backend
console.log('📡 Starting backend server...');
const backend = spawn('node', ['backend/start-instantly.js'], {
    stdio: 'inherit',
    cwd: __dirname
});

backend.on('error', (err) => {
    console.log('❌ Backend failed to start:', err.message);
});

// Handle process exit
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    backend.kill();
    process.exit();
});
