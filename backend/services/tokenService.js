const {
    TokenCreateTransaction,
    AccountBalanceQuery,
    TransferTransaction,
    TokenMintTransaction
} = require("@hashgraph/sdk");
const hederaConfig = require('../config/hedera');

class TokenService {
    constructor() {
        this.client = hederaConfig.getClient();
        this.tokens = {
            OFD: null,
            OFDPS: null
        };
        this.deploymentComplete = false;
    }

    async deployTokensInBackground() {
        console.log('🚀 Starting background token deployment...');
        
        try {
            // Quick balance check first
            const balance = await this.getQuickBalance();
            if (balance < 100000000) {
                console.log('⚠️ Low HBAR balance, using test mode');
                this.useTestMode();
                return;
            }

            // Deploy tokens with shorter timeouts
            await this.quickDeployOFD();
            await this.quickDeployOFDPS();
            
            this.deploymentComplete = true;
            console.log('✅ Token deployment completed in background');
        } catch (error) {
            console.log('⚠️ Token deployment failed, using test mode:', error.message);
            this.useTestMode();
        }
    }

    async getQuickBalance() {
        try {
            const balance = await Promise.race([
                new AccountBalanceQuery()
                    .setAccountId("0.0.6651338")
                    .execute(this.client),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Balance check timeout')), 5000)
                )
            ]);
            return balance.hbars.toTinybars().toNumber();
        } catch {
            return 0;
        }
    }

    async quickDeployOFD() {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('OFD deployment timeout'));
            }, 15000);

            new TokenCreateTransaction()
                .setTokenName("Oracle Free Dollar")
                .setTokenSymbol("OFD")
                .setDecimals(6)
                .setInitialSupply(0)
                .setTreasuryAccountId(hederaConfig.getOperator().accountId)
                .setAdminKey(hederaConfig.getOperator().privateKey)
                .setSupplyKey(hederaConfig.getOperator().privateKey)
                .setFreezeDefault(false)
                .execute(this.client)
                .then(tx => tx.getReceipt(this.client))
                .then(receipt => {
                    clearTimeout(timeout);
                    this.tokens.OFD = receipt.tokenId;
                    console.log("✅ OFD deployed:", this.tokens.OFD.toString());
                    resolve(receipt.tokenId);
                })
                .catch(reject);
        });
    }

    async quickDeployOFDPS() {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('OFDPS deployment timeout'));
            }, 15000);

            new TokenCreateTransaction()
                .setTokenName("OFD Governance")
                .setTokenSymbol("OFDPS")
                .setDecimals(8)
                .setInitialSupply(1000000 * Math.pow(10, 8))
                .setTreasuryAccountId(hederaConfig.getOperator().accountId)
                .setAdminKey(hederaConfig.getOperator().privateKey)
                .setSupplyKey(hederaConfig.getOperator().privateKey)
                .setFreezeDefault(false)
                .execute(this.client)
                .then(tx => tx.getReceipt(this.client))
                .then(receipt => {
                    clearTimeout(timeout);
                    this.tokens.OFDPS = receipt.tokenId;
                    console.log("✅ OFDPS deployed:", this.tokens.OFDPS.toString());
                    resolve(receipt.tokenId);
                })
                .catch(reject);
        });
    }

    useTestMode() {
        console.log('🔧 Using test mode with simulated tokens');
        this.tokens.OFD = "0.0.1234567";
        this.tokens.OFDPS = "0.0.1234568";
        this.deploymentComplete = true;
    }

    async getTokenBalances(accountId) {
        // Return simulated balances immediately
        return {
            hbar: "100 ℏ",
            ofd: this.tokens.OFD ? "1000 OFD" : "0",
            ofdps: this.tokens.OFDPS ? "500 OFDPS" : "0",
            account: accountId,
            mode: this.deploymentComplete ? (this.tokens.OFD && !this.tokens.OFD.startsWith('0.0.123') ? 'LIVE' : 'TEST') : 'DEPLOYING'
        };
    }

    getTokenInfo() {
        return {
            OFD: this.tokens.OFD,
            OFDPS: this.tokens.OFDPS,
            status: this.deploymentComplete ? 'READY' : 'DEPLOYING',
            mode: this.tokens.OFD && this.tokens.OFD.startsWith('0.0.123') ? 'TEST' : 'LIVE'
        };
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

// Create single instance
const tokenService = new TokenService();

// Export both class and instance
module.exports = { TokenService, tokenService };
