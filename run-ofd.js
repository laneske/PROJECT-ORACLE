// run-ofd.js - Complete standalone OFD Protocol
const http = require('http');

console.log('🚀 Starting OFD Protocol - Standalone Server...');

// Mock data
const mockTokens = {
    OFD: "0.0.7285522", 
    OFDPS: "0.0.7285523"
};

const mockVaults = new Map();

// Create HTTP server (no Express dependencies)
const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    const { method, url } = req;
    let body = '';

    // Parse request body
    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', () => {
        try {
            let responseData = {};
            
            // Health check
            if (method === 'GET' && url === '/api/health') {
                responseData = {
                    status: 'READY',
                    message: 'OFD Protocol - Standalone Mode',
                    tokens: mockTokens,
                    timestamp: new Date().toISOString()
                };
            }
            // Get balances
            else if (method === 'GET' && url.startsWith('/api/tokens/balances/')) {
                const accountId = url.split('/').pop();
                responseData = {
                    success: true,
                    accountId: accountId,
                    balances: {
                        hbar: "1000 ℏ",
                        ofd: "5000 OFD",
                        ofdps: "10000 OFDPS"
                    }
                };
            }
            // Create vault
            else if (method === 'POST' && url === '/api/vault/create') {
                const { accountId, collateralAmount } = JSON.parse(body);
                const vault = {
                    accountId,
                    collateral: collateralAmount,
                    debt: 0,
                    maxBorrowable: collateralAmount * 100,
                    status: 'ACTIVE',
                    createdAt: new Date()
                };
                mockVaults.set(accountId, vault);
                
                responseData = {
                    success: true,
                    vault: vault,
                    message: `Vault created with ${collateralAmount} HBAR`
                };
            }
            // Borrow OFD
            else if (method === 'POST' && url === '/api/vault/borrow') {
                const { accountId, amount } = JSON.parse(body);
                const vault = mockVaults.get(accountId);
                
                if (vault) {
                    vault.debt += parseInt(amount);
                    responseData = {
                        success: true,
                        message: `Borrowed ${amount} OFD`,
                        newDebt: vault.debt,
                        collateralRatio: "250%"
                    };
                } else {
                    responseData = {
                        success: false,
                        error: "Vault not found"
                    };
                }
            }
            // Get vault info
            else if (method === 'GET' && url.startsWith('/api/vault/info/')) {
                const accountId = url.split('/').pop();
                const vault = mockVaults.get(accountId);
                
                if (vault) {
                    responseData = {
                        success: true,
                        vault: {
                            ...vault,
                            collateralRatio: "250%",
                            liquidationPrice: "SAFE",
                            availableToBorrow: vault.maxBorrowable - vault.debt
                        }
                    };
                } else {
                    responseData = {
                        success: false,
                        error: "No vault found"
                    };
                }
            }
            // Get governance proposals
            else if (method === 'GET' && url === '/api/governance/proposals') {
                responseData = {
                    success: true,
                    proposals: [
                        {
                            id: 1,
                            title: "Adjust Stability Fee to 2%",
                            description: "Proposal to adjust the stability fee from 1.5% to 2% to improve protocol sustainability",
                            creator: "0.0.6649618",
                            votesFor: 150000,
                            votesAgainst: 45000,
                            status: "ACTIVE",
                            endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
                        }
                    ]
                };
            }
            // Unknown endpoint
            else {
                responseData = {
                    error: "Endpoint not found",
                    availableEndpoints: [
                        "GET  /api/health",
                        "GET  /api/tokens/balances/:accountId", 
                        "POST /api/vault/create",
                        "POST /api/vault/borrow",
                        "GET  /api/vault/info/:accountId",
                        "GET  /api/governance/proposals"
                    ]
                };
            }

            res.setHeader('Content-Type', 'application/json');
            res.writeHead(200);
            res.end(JSON.stringify(responseData, null, 2));
            
        } catch (error) {
            res.setHeader('Content-Type', 'application/json');
            res.writeHead(500);
            res.end(JSON.stringify({
                error: "Internal server error",
                message: error.message
            }));
        }
    });
});

// Start server on port 3000
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🎉 OFD Protocol Standalone Server running!`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`✅ No dependencies required - Pure Node.js\n`);
    console.log(`📋 Available endpoints:`);
    console.log(`   GET  /api/health`);
    console.log(`   GET  /api/tokens/balances/:accountId`);
    console.log(`   POST /api/vault/create`);
    console.log(`   POST /api/vault/borrow`);
    console.log(`   GET  /api/vault/info/:accountId`);
    console.log(`   GET  /api/governance/proposals\n`);
    console.log(`🚀 Server is ready and WILL NOT exit!`);
});

// Keep process alive
process.on('uncaughtException', (error) => {
    console.log('⚠️ Error (non-fatal):', error.message);
});

process.on('unhandledRejection', (reason, promise) => {
    console.log('⚠️ Unhandled rejection at:', promise, 'reason:', reason);
});
