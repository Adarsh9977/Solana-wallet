'use client';


import {
  ConnectionProvider,
  WalletProvider
} from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base"
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import '@solana/wallet-adapter-react-ui/styles.css';
import { createContext, useContext, useMemo, useState } from 'react';
import { clusterApiUrl } from '@solana/web3.js';

interface SolanaContextProps {
  network: WalletAdapterNetwork
  setNetwork: (net: WalletAdapterNetwork) => void
}

const SolanaContext = createContext<SolanaContextProps | null>(null)

export const useSolanaNetwork = () => {
  const ctx = useContext(SolanaContext)
  if (!ctx) throw new Error("useSolanaNetwork must be used within SolanaNetworkProvider")
  return ctx
}

export function SolanaProvider({ children }: { children: React.ReactNode }) {
  const [network, setNetwork] = useState<WalletAdapterNetwork>(WalletAdapterNetwork.Devnet)
  const endpoint = useMemo(() => clusterApiUrl(network), [network])

  return (
    <SolanaContext.Provider value={{ network, setNetwork }}>
      <ConnectionProvider endpoint={endpoint}>
        <WalletProvider wallets={[]} autoConnect>
          <WalletModalProvider>
            {children}
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </SolanaContext.Provider>
  );
}
