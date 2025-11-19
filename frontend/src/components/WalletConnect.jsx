import React, { useState } from 'react';

const WalletConnect = ({ onConnect }) => {
  const connectHashPack = async () => {
    // For demo purposes, we'll use a mock account
    // In production, this would integrate with HashPack
    const mockAccountId = "0.0.6649618"; // Using your ED25519 account for demo
    onConnect(mockAccountId);
  };

  const connectBlade = async () => {
    // Mock Blade wallet connection
    const mockAccountId = "0.0.6651338"; // Using your ECDSA account for demo
    onConnect(mockAccountId);
  };

  return (
    <div className="wallet-connect">
      <h2>Connect Your Hedera Wallet</h2>
      <p>Connect your wallet to start using the OFD Protocol and mint oracle-free stablecoins</p>
      
      <div className="wallet-options">
        <button className="wallet-btn hashpack" onClick={connectHashPack}>
          <span>🔗</span>
          Connect HashPack
        </button>
        
        <button className="wallet-btn metamask" onClick={connectBlade}>
          <span>🪃</span>
          Connect Blade Wallet
        </button>
      </div>
      
      <div className="demo-note">
        <p><strong>Demo Mode:</strong> Using testnet accounts for demonstration purposes.</p>
        <p>ED25519 Account: 0.0.6649618 | ECDSA Account: 0.0.6651338</p>
      </div>

      <div className="protocol-info">
        <h3>About OFD Protocol</h3>
        <ul>
          <li>✅ Oracle-free stablecoin design</li>
          <li>✅ Borrow OFD against HBAR collateral</li>
          <li>✅ Governance with OFDPS tokens</li>
          <li>✅ Built on Hedera for enterprise-grade performance</li>
        </ul>
      </div>
    </div>
  );
};

export default WalletConnect;
