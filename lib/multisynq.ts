import { MultisynqClient } from '@multisynq/core';

export const multisynqClient = new MultisynqClient({
  apiKey: process.env.NEXT_PUBLIC_MULTISYNQ_API_KEY!,
  appId: 'monad-meme-generator',
});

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