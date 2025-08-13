// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MemeVoting {
    struct Meme {
        uint256 id;
        string ipfsHash;
        address creator;
        uint256 votes;
        uint256 timestamp;
        bool rewardClaimed;
    }

    mapping(uint256 => Meme) public memes;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(address => uint256) public rewards;
    
    uint256 public memeCounter;
    uint256 public constant REWARD_AMOUNT = 10 * 10**18; // 10 MON
    uint256 public constant VOTING_PERIOD = 24 hours;
    
    event MemeSubmitted(uint256 indexed memeId, address indexed creator, string ipfsHash);
    event VoteCast(uint256 indexed memeId, address indexed voter);
    event RewardClaimed(address indexed creator, uint256 amount);

    function submitMeme(string memory _ipfsHash) external {
        memeCounter++;
        memes[memeCounter] = Meme({
            id: memeCounter,
            ipfsHash: _ipfsHash,
            creator: msg.sender,
            votes: 0,
            timestamp: block.timestamp,
            rewardClaimed: false
        });
        
        emit MemeSubmitted(memeCounter, msg.sender, _ipfsHash);
    }

    function vote(uint256 _memeId) external {
        require(_memeId <= memeCounter && _memeId > 0, "Invalid meme ID");
        require(!hasVoted[_memeId][msg.sender], "Already voted");
        require(block.timestamp <= memes[_memeId].timestamp + VOTING_PERIOD, "Voting period ended");

        hasVoted[_memeId][msg.sender] = true;
        memes[_memeId].votes++;
        
        emit VoteCast(_memeId, msg.sender);
    }

    function claimReward(uint256 _memeId) external {
        Meme storage meme = memes[_memeId];
        require(meme.creator == msg.sender, "Not the creator");
        require(!meme.rewardClaimed, "Reward already claimed");
        require(block.timestamp > meme.timestamp + VOTING_PERIOD, "Voting still active");
        require(meme.votes >= 5, "Minimum votes not reached"); // Require at least 5 votes

        meme.rewardClaimed = true;
        rewards[msg.sender] += REWARD_AMOUNT;
        
        // In a real implementation, you'd transfer tokens here
        // For testnet, we'll track rewards and implement token distribution separately
        
        emit RewardClaimed(msg.sender, REWARD_AMOUNT);
    }

    function getMeme(uint256 _memeId) external view returns (Meme memory) {
        return memes[_memeId];
    }

    function getTopMemes(uint256 _limit) external view returns (Meme[] memory) {
        uint256 limit = _limit > memeCounter ? memeCounter : _limit;
        Meme[] memory topMemes = new Meme[](limit);
        
        // Simple implementation - in production, use a more efficient sorting method
        uint256[] memory sortedIds = new uint256[](memeCounter);
        for (uint256 i = 0; i < memeCounter; i++) {
            sortedIds[i] = i + 1;
        }
        
        // Bubble sort by votes (inefficient but simple for demo)
        for (uint256 i = 0; i < memeCounter - 1; i++) {
            for (uint256 j = 0; j < memeCounter - i - 1; j++) {
                if (memes[sortedIds[j]].votes < memes[sortedIds[j + 1]].votes) {
                    uint256 temp = sortedIds[j];
                    sortedIds[j] = sortedIds[j + 1];
                    sortedIds[j + 1] = temp;
                }
            }
        }
        
        for (uint256 i = 0; i < limit; i++) {
            topMemes[i] = memes[sortedIds[i]];
        }
        
        return topMemes;
    }
}