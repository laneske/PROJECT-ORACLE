# OFD Protocol on Hedera - Oracle-Free Stablecoin

A complete implementation of the Oracle Free Dollar (OFD) protocol on Hedera, featuring trustless stablecoin minting, borrowing, and governance without external oracles.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Hedera Testnet account with HBAR

### Installation & Deployment

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd ofd-hedera-protocol
   npm install
   cd frontend && npm install && cd ..
   ```

2. **Deploy tokens to Hedera testnet:**
   ```bash
   npm run deploy-tokens
   ```

3. **Start backend server (Terminal 1):**
   ```bash
   npm run dev
   ```

4. **Start frontend dev server (Terminal 2):**
   ```bash
   npm run frontend
   ```

5. **Access the application:**
   - Frontend: http://localhost:5173
   - API Health: http://localhost:3000/api/health
   - API Docs: http://localhost:3000/api

## 📋 Project Structure

```
ofd-hedera-protocol/
├── backend/
│   ├── config/hedera.js              # Hedera SDK configuration
│   ├── services/
│   │   ├── tokenService.js           # Token management (OFD, OFDPS)
│   │   └── vaultService.js           # Vault & collateral logic
│   ├── routes/
│   │   ├── tokens.js                 # Token endpoints
│   │   ├── vault.js                  # Vault endpoints
│   │   └── governance.js             # Governance endpoints
│   └── server.js                     # Express server
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx         # Main dashboard
│   │   │   ├── WalletConnect.jsx     # Wallet connection
│   │   │   ├── MintingInterface.jsx  # Minting & borrowing UI
│   │   │   └── Governance.jsx        # Governance UI
│   │   ├── App.jsx                   # Main App component
│   │   ├── App.css                   # Styling
│   │   └── main.jsx                  # Entry point
│   ├── index.html
│   └── package.json
├── scripts/
│   └── deploy-tokens.js              # Token deployment script
├── .env                              # Environment variables
├── package.json
└── README.md
```

## 🔑 Features

### Oracle-Free Design
- **No External Price Feeds:** Uses internal DEX prices instead of external oracles
- **Internal Price Mechanism:** Time-weighted average prices from protocol liquidity
- **Collateral Valuation:** Based on protocol health metrics, not oracle data

### Token Management
- **OFD (Oracle Free Dollar):** Stablecoin token (6 decimals)
- **OFDPS (Governance):** Governance token for protocol decisions (8 decimals, 1M supply)

### Vault & Collateral System
- **Deposit HBAR:** Lock HBAR as collateral
- **Borrow OFD:** Mint stablecoins against collateral
- **Collateral Ratio:** Minimum 150% | Liquidation at 110%
- **Available to Borrow:** Dynamic calculation based on collateral value

### Governance System
- **Create Proposals:** Submit governance proposals
- **Vote:** Cast votes with OFDPS tokens
- **7-Day Voting:** Standard voting period for proposals
- **Community Driven:** Decentralized protocol evolution

## 🔗 API Endpoints

### Health & Info
- `GET /api/health` - Health check with token info
- `GET /api` - API documentation

### Tokens
- `GET /api/tokens/balances/:accountId` - Get account balances
- `GET /api/tokens/info` - Get deployed token info

### Vault
- `POST /api/vault/create` - Create new vault
- `POST /api/vault/borrow` - Borrow OFD against collateral
- `GET /api/vault/info/:accountId` - Get vault information
- `GET /api/vault/all` - Get all vaults

### Governance
- `GET /api/governance/proposals` - List all proposals
- `POST /api/governance/proposals` - Create new proposal
- `POST /api/governance/vote` - Vote on proposal

## 🧪 Testing

Mock accounts for testnet demo:
- **ED25519 Account:** 0.0.6649618
- **ECDSA Account:** 0.0.6651338

## 📚 Technical Details

### Backend Stack
- Express.js - REST API
- Hedera SDK - Blockchain interaction
- Node.js - Runtime

### Frontend Stack
- React 18 - UI framework
- Vite - Build tool
- CSS3 - Styling

### Smart Contract Integration
- Hedera Testnet
- Token operations via SDK
- In-memory vault storage (demo)

## 🔐 Security Notes

- **Private Keys:** Stored in .env file (gitignored)
- **Demo Purpose:** This is a testnet demo
- **Production Ready:** Requires additional security measures

### Environment Variables
```env
HEDERA_OPERATOR_ID=0.0.6649618
HEDERA_OPERATOR_KEY=<your-private-key>
PORT=3000
NODE_ENV=development
```

## 📖 How It Works

### Minting OFD
1. User deposits HBAR as collateral
2. System calculates max borrowable amount
3. User can borrow OFD up to collateral ratio limit
4. Interest accrues on outstanding debt

### Governance
1. Users hold OFDPS governance tokens
2. Create or vote on proposals
3. Voting power proportional to OFDPS holdings
4. Successful proposals execute changes

## 🚀 Deployment

### Hedera Testnet
Currently configured for Hedera Testnet. To switch networks:
1. Update `Client.forTestnet()` to desired network
2. Ensure account has sufficient HBAR
3. Update `.env` with correct credentials

## 📝 License

MIT License - See LICENSE file

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📞 Support

For issues and questions:
- GitHub Issues: https://github.com/laneske/PROJECT-ORACLE/issues
- Documentation: https://github.com/oraclefreedollar/ofd

## 🔗 Resources

- [Hedera Official Docs](https://docs.hedera.com)
- [Hedera SDK](https://github.com/hashgraph/hedera-sdk-js)
- [OFD Protocol](https://github.com/oraclefreedollar/ofd)
- [Oracle-Free Design](https://en.wikipedia.org/wiki/Decentralized_finance)

---

Built with ❤️ for trustless finance on Hedera
