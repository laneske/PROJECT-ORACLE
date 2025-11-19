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
            // read new env keys if present (legacy keys supported)
            const id = operatorIdStr || process.env.OPERATOR_ID || "0.0.6649618";
            const key = operatorKeyStr || process.env.OPERATOR_KEY || "";

            this.operatorId = AccountId.fromString(id);
            this.operatorKey = PrivateKey.fromString(key);
        } catch (err) {
            console.error('Failed to parse Hedera credentials:', err.message);
            throw err;
        }

        this.client = Client.forTestnet();
        this.client.setOperator(this.operatorId, this.operatorKey);

        // Log generic operator info (key type may be ECDSA or ED25519)
        console.log("✅ Hedera configured with operator account:", this.operatorId.toString());
        console.log("🔐 Operator key fingerprint: (hidden for security)");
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
