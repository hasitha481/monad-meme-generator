'use client';

import { useState, useEffect } from 'react';
import { useContractRead, useContractWrite, useAccount } from 'wagmi';
import { Heart, Trophy, Clock } from 'lucide-react';

const MEME_VOTING_ABI = [
  // Add your contract ABI here
];

const MEME_VOTING_ADDRESS = '0x...'; // Your deployed contract address

export default function MemeGallery() {
  const [memes, setMemes] = useState<any[]>([]);
  const { address } = useAccount();

  const { data: topMemes } = useContractRead({
    address: MEME_VOTING_ADDRESS,
    abi: MEME_VOTING_ABI,
    functionName: 'getTopMemes',
    args: [10],
  });

  const { write: vote } = useContractWrite({
    address: MEME_VOTING_ADDRESS,
    abi: MEME_VOTING_ABI,
    functionName: 'vote',
  });

  const handleVote = (memeId: number) => {
    if (!address) {
      alert('Please connect your wallet to vote');
      return;
    }
    vote({ args: [memeId] });
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="w-6 h-6 text-yellow-600" />
        <h2 className="text-2xl font-bold">Meme Gallery</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {topMemes?.map((meme: any, index: number) => (
          <div key={meme.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="aspect-square bg-gray-100 flex items-center justify-center">
              {/* Display meme image from IPFS */}
              <img
                src={`https://ipfs.io/ipfs/${meme.ipfsHash}`}
                alt={`Meme ${meme.id}`}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">
                  By {meme.creator.slice(0, 6)}...{meme.creator.slice(-4)}
                </span>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  {new Date(meme.timestamp * 1000).toLocaleDateString()}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-red-500" />
                  <span className="font-semibold">{meme.votes.toString()}</span>
                </div>
                
                <button
                  onClick={() => handleVote(meme.id)}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  Vote
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}