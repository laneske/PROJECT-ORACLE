const { TokenService } = require('../backend/services/tokenService');
const { AccountBalanceQuery } = require('@hashgraph/sdk');
const hederaConfig = require('../backend/config/hedera');

// Set timeout for all Hedera operations
const TIMEOUT_MS = 30000; // 30 seconds

async function withTimeout(promise, timeoutMs, operation) {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error(`Operation timed out after ${timeoutMs}ms: ${operation}`));
        }, timeoutMs);

        promise.then(
            (result) => {
                clearTimeout(timeout);
                resolve(result);
            },
            (error) => {
                clearTimeout(timeout);
                reject(error);
            }
        );
    });
}

async function checkBalance() {
    try {
        console.log('🔍 Checking account balance...');
        const balance = await withTimeout(
            new AccountBalanceQuery()
                .setAccountId(process.env.OPERATOR_ID || process.env.HEDERA_OPERATOR_ID || '0.0.6651338')
                .execute(hederaConfig.getClient()),
            TIMEOUT_MS,
            'Balance check'
        );

        console.log('💰 Account Balance:', balance.hbars.toString());
        return balance.hbars.toTinybars().toNumber();
    } catch (error) {
        console.error('❌ Balance check failed:', error.message || error.toString());
        return 0;
    }
}

async function deployTokens() {
    console.log('--- deploy-tokens.js starting (debug) ---');
    console.log('cwd:', process.cwd());
    console.log('Using env OPERATOR_ID:', process.env.OPERATOR_ID ? '<hidden>' : undefined, 'HEDERA_OPERATOR_ID:', process.env.HEDERA_OPERATOR_ID ? '<hidden>' : undefined);

    console.log('🚀 Starting OFD Token Deployment on Hedera Testnet...');
    console.log('📝 Using ECDSA Account:', process.env.OPERATOR_ID || process.env.HEDERA_OPERATOR_ID || '0.0.6651338');
    console.log('⏰ Timeout set to', TIMEOUT_MS, 'ms per operation');

    const balance = await checkBalance();
    if (balance < 100000000) { // Less than 1 HBAR
        console.error('❌ Insufficient HBAR balance. Please fund your account:');
        console.error('   Account:', process.env.OPERATOR_ID || process.env.HEDERA_OPERATOR_ID || '0.0.6651338');
        console.error('   Get testnet HBAR: https://portal.hedera.com/faucet');
        process.exit(1);
    }

    console.log('✅ Sufficient HBAR balance confirmed');

    const tokenService = new TokenService();

    try {
        console.log('\n⏳ Deploying OFD Stablecoin (this may take 15-30 seconds)...');
        const ofdTokenId = await withTimeout(
            tokenService.deployOFDToken(),
            TIMEOUT_MS,
            'OFD Token deployment'
        );

        console.log('⏳ Deploying OFDPS Governance Token...');
        const ofdpsTokenId = await withTimeout(
            tokenService.deployOFDPSToken(),
            TIMEOUT_MS,
            'OFDPS Token deployment'
        );

        console.log('\n🎉 Token Deployment Complete!');
        console.log('==========================================');
        console.log(`OFD Stablecoin:     ${ofdTokenId}`);
        console.log(`OFDPS Governance:   ${ofdpsTokenId}`);
        console.log('==========================================');

        console.log('\n✅ Deployment successful! You can now start the application.');

    } catch (error) {
        console.error('\n❌ Deployment failed:', error.message || error.toString());
        console.log('\n💡 Troubleshooting tips:');
        console.log('1. Check your internet connection');
        console.log('2. Hedera Testnet might be experiencing issues');
        console.log('3. Try again in a few minutes');
        console.log('4. Verify account has HBAR: https://hashscan.io/testnet/account/' + (process.env.OPERATOR_ID || process.env.HEDERA_OPERATOR_ID || '0.0.6651338'));
        process.exit(1);
    }
}

// Run deployment
deployTokens();
