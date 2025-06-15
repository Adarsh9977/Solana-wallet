'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useConnection } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { useCallback, useState } from 'react';

import { fetchMint } from "@solana-program/token-2022";
import { getMint, TOKEN_2022_PROGRAM_ID } from '@solana/spl-token';
import { MintToken } from './mint-token';

export default function HomePage() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [airdropStatus, setAirdropStatus] = useState('');
  const [mintAddress, setMintAddress] = useState<PublicKey>();
  const [mintInfo, setMintInfo] = useState<any>(null);

  const handleAirdrop = useCallback(async () => {
    if (!publicKey) return;
    setAirdropStatus('Requesting airdrop...');
    try {
      const sig = await connection.requestAirdrop(publicKey, LAMPORTS_PER_SOL);
      setAirdropStatus('Airdrop successful!');
    } catch (err) {
      console.error(err);
      setAirdropStatus('Airdrop failed.'+ err);
    }
  }, [connection, publicKey]);

  const handleFetchMint = useCallback(async () => {
    if (!mintAddress) return;
    try {
      const mint = await getMint(
        connection,
        mintAddress,
        undefined,
        TOKEN_2022_PROGRAM_ID
      );
      console.log('Mint info:', mint)
      setMintInfo(mint);
    } catch (err) {
      console.error('Error fetching mint info:', err);
    }
  }, [connection, mintAddress]);

  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Solana Devnet Wallet</h1>
      <WalletMultiButton />

      {publicKey && (
        <div className="mt-6">
          <p className="mb-2">Connected wallet: {publicKey.toBase58()}</p>
          <button
            onClick={handleAirdrop}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Airdrop 1 SOL
          </button>
          <p className="mt-2 text-sm text-gray-600">{airdropStatus}</p>
          <MintToken />
          <input type="text" name="" id="" onChange={(e)=>{
            try {
              setMintAddress(new PublicKey(e.target.value));
            } catch {
              setMintAddress(undefined);
            }
          }} placeholder="Enter mint address" className="border p-2 rounded w-full mt-4" />
          <button
            onClick={()=>{
              handleFetchMint();
            }}
          >
            Fetch mint
          </button>
          {mintInfo && (
            <div className="mt-4 p-4 border rounded bg-gray-50">
              <h2 className="text-lg font-semibold mb-2">Mint Info</h2>
              <pre className="text-sm text-gray-700">{JSON.stringify(mintInfo, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
