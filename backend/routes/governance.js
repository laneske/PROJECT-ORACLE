const express = require('express');
const router = express.Router();

// Mock governance data - in real implementation, this would use smart contracts
let proposals = [
    {
        id: 1,
        title: "Adjust Stability Fee to 2%",
        description: "Proposal to adjust the stability fee from 1.5% to 2% to improve protocol sustainability",
        creator: "0.0.6649618",
        votesFor: 150000,
        votesAgainst: 45000,
        status: "ACTIVE",
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    },
    {
        id: 2,
        title: "Add HBAR as Collateral Type",
        description: "Proposal to enable HBAR as a new collateral type for OFD minting",
        creator: "0.0.6651338",
        votesFor: 89000,
        votesAgainst: 12000,
        status: "PASSED",
        endTime: new Date(Date.now() - 24 * 60 * 60 * 1000) // Ended 1 day ago
    }
];

router.get('/proposals', async (req, res) => {
    try {
        res.json({
            success: true,
            proposals: proposals.map(p => ({
                ...p,
                totalVotes: p.votesFor + p.votesAgainst,
                timeRemaining: p.status === 'ACTIVE' ? Math.max(0, p.endTime - Date.now()) : 0
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.post('/proposals', async (req, res) => {
    try {
        const { title, description, creator } = req.body;
        
        if (!title || !description || !creator) {
            return res.status(400).json({
                success: false,
                error: "Title, description, and creator are required"
            });
        }

        const newProposal = {
            id: proposals.length + 1,
            title,
            description,
            creator,
            votesFor: 0,
            votesAgainst: 0,
            status: "ACTIVE",
            endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            createdAt: new Date()
        };

        proposals.push(newProposal);
        
        res.json({
            success: true,
            proposal: newProposal,
            message: "Proposal created successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.post('/vote', async (req, res) => {
    try {
        const { proposalId, accountId, support, votingPower } = req.body;
        
        const proposal = proposals.find(p => p.id === parseInt(proposalId));
        if (!proposal) {
            return res.status(404).json({
                success: false,
                error: "Proposal not found"
            });
        }

        if (proposal.status !== 'ACTIVE') {
            return res.status(400).json({
                success: false,
                error: "Voting period has ended"
            });
        }

        if (support) {
            proposal.votesFor += parseInt(votingPower) || 1;
        } else {
            proposal.votesAgainst += parseInt(votingPower) || 1;
        }

        res.json({
            success: true,
            proposal,
            message: `Vote cast ${support ? 'for' : 'against'} proposal`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
