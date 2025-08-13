'use client';

import { WagmiConfig, createConfig } from 'wagmi';
import { RainbowKitProvider, getDefaultWallets } from '@rainbow-me/rainbowkit';
import { monadTestnet } from '@/lib/config';
import { configureChains, createClient } from 'wagmi';
import { publicProvider } from 'wagmi/providers/public';

import '@rainbow-me/rainbowkit/styles.css';
import './globals.css';

const { chains, provider } = configureChains(
  [monadTestnet],
  [publicProvider()]
);

const { connectors } = getDefaultWallets({
  appName: 'Monad Meme Generator',
  projectId: 'your-walletconnect-project-id',
  chains,
});

const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  provider,
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <WagmiConfig config={wagmiConfig}>
          <RainbowKitProvider chains={chains}>
            {children}
          </RainbowKitProvider>
        </WagmiConfig>
      </body>
    </html>
  );
}