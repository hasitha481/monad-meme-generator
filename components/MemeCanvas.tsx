'use client';

import { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import { useRealtimeSync } from '@/lib/socket-sync';

interface MemeCanvasProps {
  roomId: string;
  onCanvasReady?: (canvas: fabric.Canvas) => void;
}

export default function MemeCanvas({ roomId, onCanvasReady }: MemeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const [isCanvasReady, setIsCanvasReady] = useState(false);

  const { state, updateState, isConnected } = useRealtimeSync(roomId);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize Fabric.js canvas
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: 'white',
    });

    fabricCanvasRef.current = canvas;

    // Handle canvas events for real-time sync
    canvas.on('object:added', () => {
      if (isCanvasReady) {
        syncCanvasState(canvas);
      }
    });

    canvas.on('object:modified', () => {
      if (isCanvasReady) {
        syncCanvasState(canvas);
      }
    });

    canvas.on('object:removed', () => {
      if (isCanvasReady) {
        syncCanvasState(canvas);
      }
    });

    // Mouse tracking for cursors
    canvas.on('mouse:move', (opt) => {
      const pointer = canvas.getPointer(opt.e);
      updateState({
        participants: {
          ...state.participants,
          [getUserId()]: {
            ...state.participants[getUserId()],
            cursor: pointer,
          },
        },
      });
    });

    setIsCanvasReady(true);
    onCanvasReady?.(canvas);

    return () => {
      canvas.dispose();
    };
  }, []);

  // Sync canvas state
  const syncCanvasState = (canvas: fabric.Canvas) => {
    const canvasData = canvas.toJSON(['id', 'selectable']);
    updateState({
      canvas: {
        objects: canvasData.objects,
        backgroundImage: canvasData.backgroundImage,
      },
    });
  };

  // Apply remote changes to canvas
  useEffect(() => {
    if (!fabricCanvasRef.current || !isCanvasReady) return;

    const canvas = fabricCanvasRef.current;
    
    // Clear and reload canvas with synced state
    canvas.loadFromJSON({
      ...state.canvas,
      version: '4.6.0',
    }, () => {
      canvas.renderAll();
    });
  }, [state.canvas, isCanvasReady]);

  const getUserId = () => {
    if (!window.localStorage) return 'anonymous';
    let userId = localStorage.getItem('userId');
    if (!userId) {
      userId = `user-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('userId', userId);
    }
    return userId;
  };

  return (
    <div className="relative border border-gray-300 rounded-lg overflow-hidden">
      <canvas ref={canvasRef} />
      
      {/* Render other participants' cursors */}
      {Object.entries(state.participants).map(([userId, participant]) => (
        <div
          key={userId}
          className="absolute pointer-events-none z-10"
          style={{
            left: participant.cursor.x,
            top: participant.cursor.y,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: participant.color }}
          />
          <div className="text-xs bg-black text-white px-1 rounded mt-1">
            {participant.name}
          </div>
        </div>
      ))}

      {/* Connection status */}
      <div className="absolute top-2 right-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}
          title={isConnected ? 'Connected' : 'Disconnected'}
        />
      </div>
    </div>
  );
}