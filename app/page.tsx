'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import WalletConnection from '@/components/WalletConnection';
import { Palette, Users, Zap } from 'lucide-react';

export default function HomePage() {
  const [roomId, setRoomId] = useState('');
  const router = useRouter();

  const createRoom = () => {
    const newRoomId = `meme-${Date.now()}`;
    router.push(`/room/${newRoomId}`);
  };

  const joinRoom = () => {
    if (roomId.trim()) {
      router.push(`/room/${roomId}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500">
      <WalletConnection />
      
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-4">
            🚀 Monad Meme Generator
          </h1>
          <p className="text-xl text-white/80 mb-8">
            Collaborative meme creation on Monad Testnet with real-time sync and AI assistance
          </p>
          
          <div className="flex justify-center gap-8 mb-12">
            <div className="flex items-center gap-2 text-white">
              <Users className="w-6 h-6" />
              <span>Real-time Collaboration</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <Zap className="w-6 h-6" />
              <span>AI-Powered Suggestions</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <Palette className="w-6 h-6" />
              <span>On-chain Voting</span>
            </div>
          </div>
        </div>

        <div className="max-w-md mx-auto bg-white rounded-lg shadow-xl p-8">
          <h2 className="text-2xl font-bold mb-6 text-center">Get Started</h2>
          
          <button
            onClick={createRoom}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold mb-4 hover:from-purple-700 hover:to-pink-700 transition-all"
          >
            Create New Meme Room
          </button>
          
          <div className="text-center text-gray-500 mb-4">or</div>
          
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter room ID"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={joinRoom}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Join
            </button>
          </div>
        </div>

        <div className="mt-16 text-center">
          <a
            href="/gallery"
            className="inline-block bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            View Meme Gallery & Vote
          </a>
        </div>
      </div>
    </div>
  );
}