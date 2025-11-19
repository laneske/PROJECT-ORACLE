import React, { useState, useEffect } from 'react';

const MintingInterface = ({ accountId }) => {
  const [collateralAmount, setCollateralAmount] = useState('');
  const [borrowAmount, setBorrowAmount] = useState('');
  const [vaultInfo, setVaultInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchVaultInfo = async () => {
        try {
            const response = await fetch(`http://localhost:3000/api/vault/info/${accountId}`);
            const data = await response.json();
            if (data.success) {
                setVaultInfo(data.vault);
            }
        } catch (error) {
            console.error('Failed to fetch vault info:', error);
        }
    };

    useEffect(() => {
        fetchVaultInfo();
    }, [accountId]);

    const createVault = async () => {
        if (!collateralAmount) return;
        
        setLoading(true);
        try {
            const response = await fetch('http://localhost:3000/api/vault/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accountId,
                    collateralAmount: parseInt(collateralAmount)
                })
            });
            
            const data = await response.json();
            if (data.success) {
                alert('Vault created successfully!');
                setCollateralAmount('');
                fetchVaultInfo();
            } else {
                alert('Error: ' + data.error);
            }
        } catch (error) {
            alert('Failed to create vault: ' + error.message);
        }
        setLoading(false);
    };

    const borrowOFD = async () => {
        if (!borrowAmount) return;
        
        setLoading(true);
        try {
            const response = await fetch('http://localhost:3000/api/vault/borrow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accountId,
                    amount: parseInt(borrowAmount)
                })
            });
            
            const data = await response.json();
            if (data.success) {
                alert(`Borrowed ${borrowAmount} OFD successfully!`);
                setBorrowAmount('');
                fetchVaultInfo();
            } else {
                alert('Error: ' + data.error);
            }
        } catch (error) {
            alert('Failed to borrow: ' + error.message);
        }
        setLoading(false);
    };

    return (
        <div className="minting-interface">
            <h3>Oracle-Free Minting & Borrowing</h3>
            
            {!vaultInfo ? (
                <div className="create-vault">
                    <h4>Create Your Vault</h4>
                    <p>Deposit HBAR as collateral to mint OFD stablecoin</p>
                    
                    <div className="input-group">
                        <label>Collateral Amount (HBAR):</label>
                        <input
                            type="number"
                            value={collateralAmount}
                            onChange={(e) => setCollateralAmount(e.target.value)}
                            placeholder="Enter HBAR amount"
                        />
                    </div>
                    
                    <button 
                        onClick={createVault}
                        disabled={loading || !collateralAmount}
                    >
                        {loading ? 'Creating...' : 'Create Vault'}
                    </button>
                </div>
            ) : (
                <div className="vault-management">
                    <h4>Your Vault</h4>
                    <div className="vault-info">
                        <p><strong>Collateral:</strong> {vaultInfo.collateral} HBAR</p>
                        <p><strong>Debt:</strong> {vaultInfo.debt} OFD</p>
                        <p><strong>Collateral Ratio:</strong> {vaultInfo.collateralRatio}%</p>
                        <p><strong>Status:</strong> {vaultInfo.liquidationPrice}</p>
                    </div>
                    
                    <div className="borrow-section">
                        <h5>Borrow More OFD</h5>
                        <div className="input-group">
                            <label>OFD Amount to Borrow:</label>
                            <input
                                type="number"
                                value={borrowAmount}
                                onChange={(e) => setBorrowAmount(e.target.value)}
                                placeholder="Enter OFD amount"
                            />
                        </div>
                        <button 
                            onClick={borrowOFD}
                            disabled={loading || !borrowAmount}
                        >
                            {loading ? 'Borrowing...' : 'Borrow OFD'}
                        </button>
                    </div>
                </div>
            )}
            
            <div className="info-box">
                <h5>📊 How It Works (Oracle-Free)</h5>
                <ul>
                    <li>No external price feeds - uses internal price mechanisms</li>
                    <li>Minimum collateral ratio: 150%</li>
                    <li>Automatic liquidations if ratio falls below 110%</li>
                    <li>Borrow OFD stablecoin against your HBAR</li>
                </ul>
            </div>
        </div>
    );
};

export default MintingInterface;
