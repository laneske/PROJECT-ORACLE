const { TokenService } = require('../backend/services/tokenService');

async function deployTokens() {
    console.log("🚀 Starting OFD Token Deployment on Hedera...");
    console.log("📝 Using ED25519 Account:", process.env.HEDERA_OPERATOR_ID || '0.0.6649618');
    
    const tokenService = new TokenService();
    
    try {
        const ofdTokenId = await tokenService.deployOFDToken();
        const ofdpsTokenId = await tokenService.deployOFDPSToken();
        
        console.log("\n🎉 Token Deployment Complete!");
        console.log("=================================");
        console.log(`OFD Stablecoin: ${ofdTokenId}`);
        console.log(`OFDPS Governance: ${ofdpsTokenId}`);
        console.log("=================================");
        
        const balances = await tokenService.getTokenBalances(process.env.HEDERA_OPERATOR_ID || "0.0.6649618");
        console.log("\n💰 Initial Balances:");
        console.log(`HBAR: ${balances.hbar}`);
        console.log(`OFD: ${balances.ofd}`);
        console.log(`OFDPS: ${balances.ofdps}`);
        
    } catch (error) {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    }
}

deployTokens();
