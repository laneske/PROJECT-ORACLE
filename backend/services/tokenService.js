const {
    TokenCreateTransaction,
    AccountBalanceQuery,
    TransferTransaction
} = require("@hashgraph/sdk");
const hederaConfig = require('../config/hedera');

class TokenService {
    constructor() {
        this.client = hederaConfig.getClient();
        this.tokens = {};
    }

    async deployOFDToken() {
        console.log("🚀 Deploying OFD Stablecoin...");
        
        try {
            const transaction = await new TokenCreateTransaction()
                .setTokenName("Oracle Free Dollar")
                .setTokenSymbol("OFD")
                .setDecimals(6)
                .setInitialSupply(0)
                .setTreasuryAccountId(hederaConfig.getOperator().accountId)
                .setAdminKey(hederaConfig.getOperator().privateKey)
                .setSupplyKey(hederaConfig.getOperator().privateKey)
                .setFreezeDefault(false)
                .execute(this.client);
            
            const receipt = await transaction.getReceipt(this.client);
            this.tokens.OFD = receipt.tokenId;
            console.log("✅ OFD Token deployed:", this.tokens.OFD.toString());
            return this.tokens.OFD;
        } catch (error) {
            console.error("❌ OFD deployment failed:", error);
            throw error;
        }
    }

    async deployOFDPSToken() {
        console.log("🚀 Deploying OFDPS Governance Token...");
        
        try {
            const transaction = await new TokenCreateTransaction()
                .setTokenName("OFD Governance")
                .setTokenSymbol("OFDPS")
                .setDecimals(8)
                .setInitialSupply(1000000 * Math.pow(10, 8))
                .setTreasuryAccountId(hederaConfig.getOperator().accountId)
                .setAdminKey(hederaConfig.getOperator().privateKey)
                .setSupplyKey(hederaConfig.getOperator().privateKey)
                .setFreezeDefault(false)
                .execute(this.client);
            
            const receipt = await transaction.getReceipt(this.client);
            this.tokens.OFDPS = receipt.tokenId;
            console.log("✅ OFDPS Token deployed:", this.tokens.OFDPS.toString());
            return this.tokens.OFDPS;
        } catch (error) {
            console.error("❌ OFDPS deployment failed:", error);
            throw error;
        }
    }

    async getTokenBalances(accountId) {
        try {
            const balanceQuery = new AccountBalanceQuery()
                .setAccountId(accountId);
            
            const balance = await balanceQuery.execute(this.client);
            
            const balances = {
                hbar: balance.hbars.toString(),
                account: accountId
            };
            
            if (this.tokens.OFD) {
                balances.ofd = balance.tokens.get(this.tokens.OFD)?.toString() || '0';
            }
            if (this.tokens.OFDPS) {
                balances.ofdps = balance.tokens.get(this.tokens.OFDPS)?.toString() || '0';
            }
            
            return balances;
        } catch (error) {
            throw new Error(`Failed to get balances: ${error.message}`);
        }
    }

    async mintOFD(toAccount, amount) {
        if (!this.tokens.OFD) {
            throw new Error("OFD token not deployed");
        }
        
        try {
            const transaction = await new TransferTransaction()
                .addTokenTransfer(this.tokens.OFD, hederaConfig.getOperator().accountId, -amount)
                .addTokenTransfer(this.tokens.OFD, toAccount, amount)
                .execute(this.client);
            
            const receipt = await transaction.getReceipt(this.client);
            return {
                transactionId: transaction.transactionId.toString(),
                status: receipt.status.toString(),
                amount: amount
            };
        } catch (error) {
            throw new Error(`Minting failed: ${error.message}`);
        }
    }
}

module.exports = { TokenService };
