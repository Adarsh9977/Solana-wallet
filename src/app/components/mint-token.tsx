import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction, SystemProgram, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, createMint, getOrCreateAssociatedTokenAccount, mintTo } from '@solana/spl-token';
import { useState } from 'react';

export function MintToken() {
    const { connection } = useConnection();
    const { publicKey, sendTransaction } = useWallet();
    const [status, setStatus] = useState('');

    const handleMint = async () => {
        if (!publicKey) {
            setStatus('Please connect your wallet first');
            return;
        }

        try {
            setStatus('Creating mint authority...');
            
            // Create mint authority
            const mintAuthority = Keypair.generate();
            
            // Fund mint authority with some SOL for rent exemption
            const fundingTx = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: publicKey,
                    toPubkey: mintAuthority.publicKey,
                    lamports: LAMPORTS_PER_SOL / 100 // 0.01 SOL
                })
            );
            
            setStatus('Funding mint authority...');
            const fundingSig = await sendTransaction(fundingTx, connection);
            await connection.confirmTransaction(fundingSig, 'confirmed');
            
            setStatus('Creating token mint...');
            // Create new token mint
            const mint = await createMint(
                connection,
                mintAuthority,
                mintAuthority.publicKey, // mint authority
                mintAuthority.publicKey, // freeze authority
                9 // 9 decimals
            );

            setStatus('Creating token account...');
            // Create token account
            const tokenAccount = await getOrCreateAssociatedTokenAccount(
                connection,
                mintAuthority,
                mint,
                publicKey
            );

            setStatus('Minting tokens...');
            // Mint 100 tokens
            await mintTo(
                connection,
                mintAuthority,
                mint,
                tokenAccount.address,
                mintAuthority, // Using the keypair instead of publicKey
                100000000000 // 100 tokens with 9 decimals
            );

            setStatus(`Successfully minted 100 tokens! Mint address: ${mint.toBase58()}`);
        } catch (error) {
            console.error('Error minting token:', error);
            setStatus(`Minting failed: ${error}`);
        }
    };

    return (
        <div className="mt-6">
            <h2 className="text-xl font-semibold mb-4">Mint New Token</h2>
            <button
                onClick={handleMint}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
                Mint Token
            </button>
            <p className="mt-2 text-sm text-gray-600">{status}</p>
        </div>
    );
}