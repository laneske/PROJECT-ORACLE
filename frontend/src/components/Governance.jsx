import React, { useState, useEffect } from 'react';

const Governance = ({ accountId }) => {
  const [proposals, setProposals] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newProposal, setNewProposal] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(true);

  const fetchProposals = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/governance/proposals');
      const data = await response.json();
      if (data.success) {
        setProposals(data.proposals);
      }
    } catch (error) {
      console.error('Failed to fetch proposals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
    const interval = setInterval(fetchProposals, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleVote = async (proposalId, support) => {
    try {
      const response = await fetch('http://localhost:3000/api/governance/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalId,
          accountId,
          support,
          votingPower: 1000 // Mock voting power
        })
      });

      const data = await response.json();
      if (data.success) {
        alert(`Vote cast ${support ? 'for' : 'against'} proposal successfully!`);
        fetchProposals();
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Failed to vote: ' + error.message);
    }
  };

  const handleCreateProposal = async () => {
    if (!newProposal.title || !newProposal.description) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/governance/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newProposal,
          creator: accountId
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('Proposal created successfully!');
        setNewProposal({ title: '', description: '' });
        setShowCreateForm(false);
        fetchProposals();
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Failed to create proposal: ' + error.message);
    }
  };

  if (loading) {
    return <div className="loading">Loading governance proposals...</div>;
  }

  return (
    <div className="governance-interface">
      <div className="governance-header">
        <h3>OFD Protocol Governance</h3>
        <p>Participate in protocol decisions using OFDPS governance tokens</p>
        <button 
          className="create-proposal-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? 'Cancel' : 'Create Proposal'}
        </button>
      </div>

      {showCreateForm && (
        <div className="create-proposal">
          <h4>Create New Proposal</h4>
          <div className="input-group">
            <label>Proposal Title:</label>
            <input
              type="text"
              value={newProposal.title}
              onChange={(e) => setNewProposal({...newProposal, title: e.target.value})}
              placeholder="Enter proposal title"
            />
          </div>
          <div className="input-group">
            <label>Proposal Description:</label>
            <textarea
              value={newProposal.description}
              onChange={(e) => setNewProposal({...newProposal, description: e.target.value})}
              placeholder="Describe your proposal in detail"
              rows="4"
            />
          </div>
          <button onClick={handleCreateProposal}>
            Submit Proposal
          </button>
        </div>
      )}

      <div className="proposal-list">
        <h4>Active Proposals ({proposals.filter(p => p.status === 'ACTIVE').length})</h4>
        
        {proposals.length === 0 ? (
          <div className="no-proposals">
            <p>No governance proposals yet. Be the first to create one!</p>
          </div>
        ) : (
          proposals.map(proposal => (
            <div key={proposal.id} className="proposal-card">
              <div className="proposal-header">
                <div>
                  <div className="proposal-title">{proposal.title}</div>
                  <div className="proposal-id">Proposal #{proposal.id}</div>
                </div>
                <div className={`proposal-status status-${proposal.status.toLowerCase()}`}>
                  {proposal.status}
                </div>
              </div>
              
              <div className="proposal-description">
                {proposal.description}
              </div>
              
              <div className="proposal-meta">
                <span>By: {proposal.creator}</span>
                <span>
                  {proposal.status === 'ACTIVE' 
                    ? `Ends in: ${Math.ceil(proposal.timeRemaining / (1000 * 60 * 60 * 24))} days`
                    : `Ended: ${new Date(proposal.endTime).toLocaleDateString()}`
                  }
                </span>
              </div>

              <div className="voting-results">
                <div className="vote-bar">
                  <div 
                    className="vote-for-bar" 
                    style={{width: `${(proposal.votesFor / (proposal.votesFor + proposal.votesAgainst)) * 100}%`}}
                  ></div>
                </div>
                <div className="vote-numbers">
                  <span>For: {proposal.votesFor.toLocaleString()} OFDPS</span>
                  <span>Against: {proposal.votesAgainst.toLocaleString()} OFDPS</span>
                  <span>Total: {(proposal.votesFor + proposal.votesAgainst).toLocaleString()} OFDPS</span>
                </div>
              </div>

              {proposal.status === 'ACTIVE' && (
                <div className="voting-section">
                  <p>Cast your vote:</p>
                  <div className="vote-buttons">
                    <button 
                      className="vote-btn vote-for"
                      onClick={() => handleVote(proposal.id, true)}
                    >
                      👍 Vote For
                    </button>
                    <button 
                      className="vote-btn vote-against"
                      onClick={() => handleVote(proposal.id, false)}
                    >
                      👎 Vote Against
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="info-box">
        <h5>🏛️ How OFD Governance Works</h5>
        <ul>
          <li><strong>OFDPS Tokens:</strong> Hold OFDPS tokens to participate in governance</li>
          <li><strong>Voting Power:</strong> Voting power proportional to OFDPS holdings</li>
          <li><strong>Proposal Creation:</strong> Submit proposals for protocol changes</li>
          <li><strong>Voting Period:</strong> 7-day voting period for active proposals</li>
          <li><strong>Execution:</strong> Successful proposals are automatically executed</li>
        </ul>
        <p><strong>Innovation:</strong> Community-driven protocol evolution without centralized control.</p>
      </div>
    </div>
  );
};

export default Governance;
