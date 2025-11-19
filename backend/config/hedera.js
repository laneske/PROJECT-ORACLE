const { Client, PrivateKey, AccountId } = require("@hashgraph/sdk");
require('dotenv').config();

class HederaConfig {
    constructor() {
        const operatorIdStr = process.env.HEDERA_OPERATOR_ID;
        const operatorKeyStr = process.env.HEDERA_OPERATOR_KEY;

        if (!operatorIdStr || !operatorKeyStr) {
            console.warn('⚠️ HEDERA_OPERATOR_ID or HEDERA_OPERATOR_KEY not set in .env.');
        }

        try {
            this.operatorId = AccountId.fromString(operatorIdStr || "0.0.6649618");
            this.operatorKey = PrivateKey.fromString(operatorKeyStr || "");
        } catch (err) {
            console.error('Failed to parse Hedera credentials:', err.message);
            throw err;
        }

        this.client = Client.forTestnet();
        this.client.setOperator(this.operatorId, this.operatorKey);

        console.log("✅ Hedera configured with ED25519 account:", this.operatorId.toString());
    }

    getClient() {
        return this.client;
    }

    getOperator() {
        return {
            accountId: this.operatorId,
            privateKey: this.operatorKey
        };
    }
}

module.exports = new HederaConfig();
