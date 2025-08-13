'use client';

import { useParams } from 'next/navigation';
import MemeEditor from '@/components/MemeEditor';
import WalletConnection from '@/components/WalletConnection';

export default function RoomPage() {
  const { roomId } = useParams();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Meme Room: {roomId}</h1>
          <WalletConnection />
        </div>
      </div>
      
      <MemeEditor roomId={roomId as string} />
    </div>
  );
}