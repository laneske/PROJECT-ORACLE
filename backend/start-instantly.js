const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3100;

// Minimal middleware
app.use(cors());
app.use(express.json());

// Mock data for instant response
const mockTokens = {
    OFD: "0.0.7285522",
    OFDPS: "0.0.7285523"
};

const mockVaults = new Map();

// Health check - INSTANT
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'READY', 
        message: 'OFD Protocol Running - Instant Mode',
        tokens: mockTokens,
        timestamp: new Date().toISOString()
    });
});

// Mock token balances
app.get('/api/tokens/balances/:accountId', (req, res) => {
    res.json({
        success: true,
        accountId: req.params.accountId,
        balances: {
            hbar: "1000 ℏ",
            ofd: "5000 OFD", 
            ofdps: "10000 OFDPS"
        }
    });
});

// Mock vault creation
app.post('/api/vault/create', (req, res) => {
    const { accountId, collateralAmount } = req.body;
    const vault = {
        accountId,
        collateral: collateralAmount,
        debt: 0,
        maxBorrowable: collateralAmount * 100,
        status: 'ACTIVE',
        createdAt: new Date()
    };
    mockVaults.set(accountId, vault);
    
    res.json({
        success: true,
        vault,
        message: `Vault created with ${collateralAmount} HBAR`
    });
});

// Mock borrow
app.post('/api/vault/borrow', (req, res) => {
    const { accountId, amount } = req.body;
    const vault = mockVaults.get(accountId);
    
    if (vault) {
        vault.debt += parseInt(amount);
        res.json({
            success: true,
            message: `Borrowed ${amount} OFD`,
            newDebt: vault.debt,
            collateralRatio: "250%"
        });
    } else {
        res.status(400).json({
            success: false,
            error: "Vault not found"
        });
    }
});

// Mock vault info
app.get('/api/vault/info/:accountId', (req, res) => {
    const vault = mockVaults.get(req.params.accountId);
    if (vault) {
        res.json({
            success: true,
            vault: {
                ...vault,
                collateralRatio: "250%",
                liquidationPrice: "SAFE",
                availableToBorrow: vault.maxBorrowable - vault.debt
            }
        });
    } else {
        res.json({
            success: false,
            error: "No vault found"
        });
    }
});

// Mock governance
app.get('/api/governance/proposals', (req, res) => {
    res.json({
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
                endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            },
            {
                id: 2,
                title: "Add HBAR as Collateral Type",
                description: "Proposal to enable HBAR as a new collateral type for OFD minting",
                creator: "0.0.6651338",
                votesFor: 89000,
                votesAgainst: 12000,
                status: "PASSED",
                endTime: new Date(Date.now() - 24 * 60 * 60 * 1000)
            }
        ]
    });
});

// Mock create proposal
app.post('/api/governance/proposals', (req, res) => {
    const { title, description, creator } = req.body;
    const newProposal = {
        id: Math.floor(Math.random() * 1000) + 3,
        title,
        description,
        creator,
        votesFor: 0,
        votesAgainst: 0,
        status: "ACTIVE",
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };
    
    res.json({
        success: true,
        proposal: newProposal,
        message: "Proposal created successfully"
    });
});

// Mock vote
app.post('/api/governance/vote', (req, res) => {
    res.json({
        success: true,
        message: "Vote cast successfully"
    });
});

console.log('🟢 Preparing to start Express server...');
// Global error handlers
process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err.stack || err);
    process.exit(1);
});
process.on('unhandledRejection', (reason) => {
    console.error('UNHANDLED REJECTION:', reason && reason.stack ? reason.stack : reason);
    process.exit(1);
});

// Start INSTANTLY
app.listen(PORT, () => {
    console.log(`\n🎉 OFD Protocol SUPER FAST Backend running!`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`✅ Ready in under 100ms\n`);
    console.log(`📋 Available endpoints:`);
    console.log(`   GET  /api/health`);
    console.log(`   GET  /api/tokens/balances/:accountId`);
    console.log(`   POST /api/vault/create`);
    console.log(`   POST /api/vault/borrow`);
    console.log(`   GET  /api/vault/info/:accountId`);
    console.log(`   GET  /api/governance/proposals`);
    console.log(`   POST /api/governance/proposals`);
    console.log(`   POST /api/governance/vote\n`);
});
