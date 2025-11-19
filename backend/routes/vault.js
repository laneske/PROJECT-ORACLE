const express = require('express');
const router = express.Router();
const { VaultService } = require('../services/vaultService');

const vaultService = new VaultService();

// Create a new vault
router.post('/create', async (req, res) => {
    try {
        const { accountId, collateralAmount } = req.body;
        
        const vault = await vaultService.createVault(accountId, parseInt(collateralAmount));
        
        res.json({
            success: true,
            vault,
            message: `Vault created with ${collateralAmount} HBAR collateral`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Borrow OFD against collateral
router.post('/borrow', async (req, res) => {
    try {
        const { accountId, amount } = req.body;
        
        const result = await vaultService.borrowOFD(accountId, parseInt(amount));
        
        res.json({
            success: true,
            ...result,
            message: `Borrowed ${amount} OFD successfully`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get vault information
router.get('/info/:accountId', async (req, res) => {
    try {
        const { accountId } = req.params;
        
        const vaultInfo = await vaultService.getVaultInfo(accountId);
        
        if (!vaultInfo) {
            return res.status(404).json({
                success: false,
                error: "Vault not found"
            });
        }
        
        res.json({
            success: true,
            vault: vaultInfo
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
