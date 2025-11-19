const express = require('express');
const router = express.Router();
const { TokenService } = require('../services/tokenService');

const tokenService = new TokenService();

// Get balances for an account
router.get('/balances/:accountId', async (req, res) => {
    try {
        const { accountId } = req.params;
        const balances = await tokenService.getTokenBalances(accountId);
        res.json({ success: true, balances });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Mint OFD (admin endpoint)
router.post('/mint', async (req, res) => {
    try {
        const { toAccount, amount } = req.body;
        const result = await tokenService.mintOFD(toAccount, parseInt(amount));
        res.json({ success: true, result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
