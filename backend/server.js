const express = require('express');
const cors = require('cors');
const { TokenService } = require('./services/tokenService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/tokens', require('./routes/tokens'));
app.use('/api/vault', require('./routes/vault'));
app.use('/api/governance', require('./routes/governance'));

const tokenService = new TokenService();

async function initializeApp() {
    try {
        console.log("🚀 Initializing OFD Protocol on Hedera...");
        console.log("📝 Using Account: 0.0.6649618 (ED25519)");
        await tokenService.deployOFDToken();
        await tokenService.deployOFDPSToken();
        console.log("✅ OFD Protocol initialized successfully");
        console.log("🎯 Tokens deployed and ready for use");
    } catch (error) {
        console.error("❌ Initialization failed:", error.message);
    }
}

app.get('/api/health', async (req, res) => {
    try {
        const balances = await tokenService.getTokenBalances("0.0.6649618");
        const tokenInfo = tokenService.getTokenInfo();
        
        res.json({ 
            status: 'OK', 
            network: 'testnet',
            account: '0.0.6649618',
            tokens: tokenInfo,
            balances: balances,
            timestamp: new Date().toISOString(),
            message: 'OFD Protocol API is running'
        });
    } catch (error) {
        res.status(500).json({
            status: 'ERROR',
            error: error.message
        });
    }
});

app.get('/api', (req, res) => {
    res.json({
        name: 'OFD Protocol API',
        version: '1.0.0',
        description: 'Oracle Free Dollar Protocol on Hedera',
        endpoints: {
            health: '/api/health',
            tokens: '/api/tokens',
            vault: '/api/vault',
            governance: '/api/governance'
        }
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 OFD Protocol API Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔗 API Documentation: http://localhost:${PORT}/api\n`);
    initializeApp();
});
