import React, { useState, useEffect } from 'react';
import WalletConnect from './components/WalletConnect';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [accountId, setAccountId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Check if we have a stored account
    const storedAccount = localStorage.getItem('ofd_account');
    if (storedAccount) {
      setAccountId(storedAccount);
      setIsConnected(true);
    }
  }, []);

  const handleConnect = (account) => {
    setAccountId(account);
    setIsConnected(true);
    localStorage.setItem('ofd_account', account);
  };

  const handleDisconnect = () => {
    setAccountId(null);
    setIsConnected(false);
    localStorage.removeItem('ofd_account');
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1>🚀 OFD Protocol</h1>
          <p>Oracle Free Dollar on Hedera - Trustless Stablecoin</p>
        </div>
        {isConnected && (
          <div className="account-badge">
            <span>Connected: {accountId}</span>
          </div>
        )}
      </header>
      
      <main className="app-main">
        {!isConnected ? (
          <WalletConnect onConnect={handleConnect} />
        ) : (
          <Dashboard 
            accountId={accountId}
            onDisconnect={handleDisconnect}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>OFD Protocol - Built on Hedera | Testnet Demo</p>
      </footer>
    </div>
  );
}

export default App;
