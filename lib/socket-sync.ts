import { io, Socket } from 'socket.io-client';
import { useEffect, useState, useRef } from 'react';

export interface MemeState {
  canvas: {
    objects: any[];
    backgroundImage?: string;
  };
  participants: Record<string, {
    id: string;
    name: string;
    cursor: { x: number; y: number };
    color: string;
  }>;
  memeMetadata: {
    title: string;
    tags: string[];
    creator: string;
  };
}

export const initialMemeState: MemeState = {
  canvas: {
    objects: [],
  },
  participants: {},
  memeMetadata: {
    title: '',
    tags: [],
    creator: '',
  },
};

export function useRealtimeSync(roomId: string) {
  const [state, setState] = useState<MemeState>(initialMemeState);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Connect to Socket.IO server (we'll create this)
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001', {
      query: { roomId }
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to room:', roomId);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('state-update', (newState: MemeState) => {
      setState(newState);
    });

    socket.on('user-joined', (user: any) => {
      setState(prev => ({
        ...prev,
        participants: {
          ...prev.participants,
          [user.id]: user
        }
      }));
    });

    socket.on('user-left', (userId: string) => {
      setState(prev => ({
        ...prev,
        participants: Object.fromEntries(
          Object.entries(prev.participants).filter(([id]) => id !== userId)
        )
      }));
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  const updateState = (updates: Partial<MemeState>) => {
    const newState = { ...state, ...updates };
    setState(newState);
    socketRef.current?.emit('state-change', newState);
  };

  return { state, updateState, isConnected };
}