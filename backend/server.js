const express = require('express');
const cors = require('cors');
const { tokenService } = require('./services/tokenService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Import routes immediately
app.use('/api/tokens', require('./routes/tokens'));
app.use('/api/vault', require('./routes/vault'));
app.use('/api/governance', require('./routes/governance'));

// Health check - immediate response
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        network: 'testnet',
        account: '0.0.6651338',
        message: 'OFD Protocol API is running (tokens deploying in background)',
        timestamp: new Date().toISOString()
    });
});

app.get('/api', (req, res) => {
    res.json({
        name: 'OFD Protocol API',
        version: '1.0.0',
        status: 'ready',
        endpoints: {
            health: '/api/health',
            tokens: '/api/tokens',
            vault: '/api/vault',
            governance: '/api/governance'
        }
    });
});

// Start server IMMEDIATELY
app.listen(PORT, () => {
    console.log(`\n🚀 OFD Protocol API Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`⏰ Server started in under 2 seconds\n`);
    
    // Deploy tokens in background (non-blocking)
    setTimeout(() => {
        console.log('🔄 Starting token deployment in background...');
        tokenService.deployTokensInBackground();
    }, 1000);
});
