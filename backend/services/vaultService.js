const { TokenService } = require('./tokenService');

class VaultService {
    constructor() {
        this.tokenService = new TokenService();
        this.minCollateralRatio = 1.5; // 150% collateralization
        this.vaults = new Map(); // In production, use database
    }

    async createVault(accountId, collateralAmountHbar) {
        const collateralValue = await this.calculateCollateralValue(collateralAmountHbar);
        const maxBorrowable = Math.floor(collateralValue / this.minCollateralRatio);
        
        const vault = {
            accountId,
            collateral: collateralAmountHbar,
            debt: 0,
            maxBorrowable,
            createdAt: new Date()
        };
        
        this.vaults.set(accountId, vault);
        
        console.log(`✅ Vault created for ${accountId}: ${collateralAmountHbar} HBAR collateral`);
        return vault;
    }

    async calculateCollateralValue(hbarAmount) {
        const internalHbarPrice = 0.06;
        return hbarAmount * internalHbarPrice;
    }

    async borrowOFD(accountId, ofdAmount) {
        const vault = this.vaults.get(accountId);
        if (!vault) {
            throw new Error("No vault found for account");
        }

        if (vault.debt + ofdAmount > vault.maxBorrowable) {
            throw new Error("Exceeds maximum borrowable amount");
        }

        const mintResult = await this.tokenService.mintOFD(accountId, ofdAmount);
        
        vault.debt += ofdAmount;
        this.vaults.set(accountId, vault);

        return {
            ...mintResult,
            newDebt: vault.debt,
            collateralRatio: await this.getCollateralRatio(accountId)
        };
    }

    async getCollateralRatio(accountId) {
        const vault = this.vaults.get(accountId);
        if (!vault || vault.debt === 0) return Infinity;
        
        const collateralValue = await this.calculateCollateralValue(vault.collateral);
        return (collateralValue / vault.debt) * 100;
    }

    async getVaultInfo(accountId) {
        const vault = this.vaults.get(accountId);
        if (!vault) return null;

        const collateralRatio = await this.getCollateralRatio(accountId);
        return {
            ...vault,
            collateralRatio,
            liquidationPrice: collateralRatio <= 110 ? 'AT RISK' : 'SAFE'
        };
    }
}

module.exports = { VaultService };
