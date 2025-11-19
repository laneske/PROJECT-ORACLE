import React, { useState, useEffect } from 'react';
import MintingInterface from './MintingInterface';
import Governance from './Governance';

const Dashboard = ({ accountId, onDisconnect }) => {
  const [balances, setBalances] = useState({});
  const [activeTab, setActiveTab] = useState('minting');
  const [loading, setLoading] = useState(true);

  const fetchBalances = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/tokens/balances/${accountId}`);
      const data = await response.json();
      if (data.success) {
        setBalances(data.balances);
      }
    } catch (error) {
      console.error('Failed to fetch balances:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalances();
    const interval = setInterval(fetchBalances, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, [accountId]);

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h2>OFD Protocol Dashboard</h2>
          <p>Manage your vault, borrow OFD, and participate in governance</p>
        </div>
        <div className="account-info">
          <span>{accountId}</span>
          <button onClick={onDisconnect}>Disconnect</button>
        </div>
      </header>

      <div className="balance-cards">
        <div className="balance-card">
          <h3>HBAR Balance</h3>
          <p className="balance">{balances.hbar || '0'} ℏ</p>
          <small>Network: Testnet</small>
        </div>
        <div className="balance-card">
          <h3>OFD Balance</h3>
          <p className="balance">{balances.ofd || '0'} OFD</p>
          <small>Oracle-Free Stablecoin</small>
        </div>
        <div className="balance-card">
          <h3>OFDPS Balance</h3>
          <p className="balance">{balances.ofdps || '0'} OFDPS</p>
          <small>Governance Token</small>
        </div>
      </div>

      <nav className="tab-navigation">
        <button 
          className={activeTab === 'minting' ? 'active' : ''}
          onClick={() => setActiveTab('minting')}
        >
          💰 Mint & Borrow
        </button>
        <button 
          className={activeTab === 'governance' ? 'active' : ''}
          onClick={() => setActiveTab('governance')}
        >
          🗳️ Governance
        </button>
        <button 
          className={activeTab === 'payments' ? 'active' : ''}
          onClick={() => setActiveTab('payments')}
        >
          💸 Payments
        </button>
      </nav>

      <div className="tab-content">
        {activeTab === 'minting' && <MintingInterface accountId={accountId} />}
        {activeTab === 'governance' && <Governance accountId={accountId} />}
        {activeTab === 'payments' && (
          <div className="payments-tab">
            <h3>Payment Gateway</h3>
            <div className="info-box">
              <h5>Coming Soon: Real-World Payment Integration</h5>
              <p>The OFD Protocol enables trustless payments without oracle dependencies:</p>
              <ul>
                <li>E-commerce integrations</li>
                <li>Cross-border payments</li>
                <li>Recurring subscriptions</li>
                <li>Point-of-sale systems</li>
              </ul>
              <p><strong>Innovation:</strong> Oracle-free design eliminates price feed manipulation risks in payment systems.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
