"use client"

import * as React from "react"
import { WalletIcon, Plus, Send, Gift, History, Copy, Trash2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction } from "@solana/web3.js"
import TransactionItem from "./components/transaction-item"

interface Wallet {
  id: string
  name: string
  address: string
  balance: number
}

export default function HomePage() {
  const [wallets, setWallets] = React.useState<Wallet[]>([
    {
      id: "1",
      name: "Main Wallet",
      address: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
      balance: 12.45,
    },
    {
      id: "2",
      name: "Trading Wallet",
      address: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
      balance: 8.32,
    },
  ])

  const [selectedWallet, setSelectedWallet] = React.useState<Wallet>(wallets[0])
  const { publicKey, wallet } = useWallet();
  const { connection } = useConnection();
  const [transferAmount, setTransferAmount] = React.useState("")
  const [transferAddress, setTransferAddress] = React.useState("")
  const [airdropAmount, setAirdropAmount] = React.useState('')
  const [transactions, setTransactions] = React.useState<any[]>([]);
  const [balance, setBalance] = React.useState(0);
  const [airdropStatus, setAirdropStatus] = React.useState('');
  const [histroyLimit, setHistoryLimit] = React.useState(10);

  const fetchBalance = async () => {
      if (!publicKey || !connection) return;
      try {
        const lamports = await connection.getBalance(publicKey);
        setBalance(lamports);
        toast.success(`Balance fetched: ${(lamports / LAMPORTS_PER_SOL)} SOL`);
      } catch (error) {
        toast.error(`Failed to fetch balance: ${error instanceof Error ? error.message : 'Unknown error'}`);
        setBalance(0);
      }
    };

  React.useEffect(() => {
    if (!publicKey || !connection) return;
    fetchBalance();
  }, [publicKey, wallet, connection]);

  React.useEffect(() => {
  if (publicKey) {
    getHistory();
  }
}, [histroyLimit, publicKey, connection]);


  const getHistory = React.useCallback(async () => {

    try {
      const signatures = await connection.getSignaturesForAddress(publicKey!, {
        limit: histroyLimit, // you can increase this
      });

      const transactions = await Promise.all(
        signatures.map(async (sigInfo) => {
          const tx = await connection.getTransaction(sigInfo.signature, {
            commitment: 'confirmed',
            maxSupportedTransactionVersion: 0,
          });
          if (!tx) return null;

          const { meta, transaction } = tx;
          if (!meta) return null;
          const message = tx.transaction.message;
          const accountKeys = message.getAccountKeys().staticAccountKeys;
          const accountIndex = accountKeys.findIndex(
            (key) => key.toBase58() === publicKey!.toBase58()
          );

          const signer = accountKeys[0].toBase58();
          const pre = meta.preBalances[accountIndex];
          const post = meta.postBalances[accountIndex];
          const solChange = (post - pre) / LAMPORTS_PER_SOL;

          let recipient: string | null = null;
          for (const ix of message.compiledInstructions) {
            const ixKeys = ix.accountKeyIndexes.map((i) => accountKeys[i]);
            if (ixKeys.length >= 2 && signer === ixKeys[0].toBase58()) {
              recipient = ixKeys[1].toBase58();
              break;
            }
          }

          return {
            signature: tx.transaction.signatures[0],
            blockTime: tx.blockTime,
            slot: tx.slot,
            fee: meta.fee / LAMPORTS_PER_SOL,
            solChange,
            success: meta.err === null,
            fromAddress: signer,
            toAddress: recipient,
            logs: meta.logMessages,
            transaction: tx.transaction,
          };
        })
      );
      console.log("Transactions:", transactions)
      setTransactions(transactions)
    } catch (error) {
      console.error("Error fetching transaction history:", error);
      toast.error(`Failed to fetch transaction history: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setTransactions([]);
      setHistoryLimit(10);
      return;
    }
    
  }, [publicKey, connection, histroyLimit]);
  

   const handleAirdrop = React.useCallback(async () => {
      if (!publicKey) return;

      if (!airdropAmount) {
        toast.error("Please enter an airdrop amount.")
        return
      }

      setAirdropStatus('Requesting airdrop...');
      try {
        const sig = await connection.requestAirdrop(publicKey, Number(airdropAmount) ?? 0 * LAMPORTS_PER_SOL);
        toast.success(`Airdrop successful of ${airdropAmount} SOL! Transaction signature: ${sig}`);
        fetchBalance()
        setAirdropStatus("");
        setAirdropAmount('');
      } catch (err) {
        console.error(err);
        toast.error(`Airdrop failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setAirdropStatus('');
      }
    }, [connection, publicKey]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Address copied to clipboard!")
  }

  const handleTransfer = React.useCallback(async () => {
    const transaction = new Transaction();
        transaction.add(SystemProgram.transfer({
            fromPubkey: publicKey!,
            toPubkey: new PublicKey(transferAddress),
            lamports: Number(transferAmount) * LAMPORTS_PER_SOL,
        }));

        await wallet!.adapter.sendTransaction(transaction, connection, {
          skipPreflight: false,
          preflightCommitment: 'confirmed',
        });
    toast.success(`Transferred ${transferAmount} SOL to ${transferAddress}!`);
    fetchBalance();
    setTransferAddress("");
    setTransferAmount("");
  }, [connection, publicKey, transferAddress, transferAmount]);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`
  }

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleString()
  }

  return (
    <div className="flex h-screen w-full flex-col">
      <header className="flex h-16 shrink-0 items-center gap-2 px-4 bg-pink-400/50 text-pink-900 min-w-[920px] mx-auto rounded-lg shadow-md shadow-pink-200 mt-1">
        <SidebarTrigger className="-ml-1 hover:text-pink-900 hover:bg-pink-100/20 " />
        <Separator orientation="vertical" className="mr-2 h-4 bg-pink-900/20" />
        <div className="flex items-center justify-between flex-1">
          <h1 className="font-semibold">Solana Wallet Manager</h1>
          <WalletMultiButton className="wallet-adapter-button-trigger" />
        </div>
      </header>

      {publicKey ? (
        <div className="flex flex-1 flex-col px-32 pt-20 bg-pink-50 min-h-screen">
          <div className="flex flex-col gap-4">
            {/* Current Wallet Card */}
            <Card className="bg-white border-pink-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-pink-900">
                  <span>{selectedWallet.name}</span>
                  <Badge variant="outline" className="text-lg font-bold border-pink-600 text-pink-700 bg-pink-100">
                    {balance / LAMPORTS_PER_SOL} SOL
                  </Badge>
                </CardTitle>
                <CardDescription className="flex items-center gap-2 text-pink-800">
                  <span className="font-mono text-sm">{publicKey.toString()}</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(publicKey.toString())} className="text-pink-800 hover:bg-pink-100 hover:text-pink-800">
                    <Copy className="h-4 w-4" />
                  </Button>
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Main Tabs */}
            <Tabs defaultValue="transfer" className="flex-1">
              <TabsList className="grid w-full grid-cols-3 bg-pink-100 border-pink-200">
                <TabsTrigger value="transfer" className="flex items-center gap-2 text-pink-700 data-[state=active]:bg-pink-200">
                  <Send className="h-4 w-4" />
                  Transfer SOL
                </TabsTrigger>
                <TabsTrigger value="airdrop" className="flex items-center gap-2 text-pink-700 data-[state=active]:bg-pink-200">
                  <Gift className="h-4 w-4" />
                  Airdrop SOL
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center gap-2 text-pink-700 data-[state=active]:bg-pink-200">
                  <History className="h-4 w-4" />
                  Transaction History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="transfer" className="space-y-4">
                <Card className="bg-white border-pink-200">
                  <CardHeader>
                    <CardTitle className="text-pink-700">Transfer SOL</CardTitle>
                    <CardDescription className="text-pink-700">Send SOL tokens to another wallet address.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="transfer-address" className="text-pink-700">Recipient Address</Label>
                      <Input
                        id="transfer-address"
                        value={transferAddress}
                        onChange={(e) => setTransferAddress(e.target.value)}
                        placeholder="Enter recipient wallet address"
                        className="border-pink-300 focus:border-pink-500"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="transfer-amount" className="text-pink-700">Amount (SOL)</Label>
                      <Input
                        id="transfer-amount"
                        type="number"
                        step="0.01"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        placeholder="0.00"
                        className="border-pink-300 focus:border-pink-500"
                      />
                    </div>
                    <Button onClick={handleTransfer} className="w-full bg-pink-600 hover:bg-pink-600 hover:size-1.2 text-white">
                      <Send className="mr-2 h-4 w-4" />
                      Transfer SOL
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="airdrop" className="space-y-4">
                    <Card className="bg-white border-pink-200">
                  <CardHeader>
                    <CardTitle className="text-pink-700">Request Airdrop</CardTitle>
                    <CardDescription className="text-pink-700">Request free SOL tokens for testing (Devnet only).</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="airdrop-amount" className="text-pink-700">Amount (SOL)</Label>
                      <Input
                        id="airdrop-amount"
                        type="number"
                        step="0.1"
                        value={airdropAmount}
                        onChange={(e) => setAirdropAmount(e.target.value)}
                        placeholder="1.0"
                        className="border-pink-300 focus:border-pink-500"
                      />
                      <span className="text-pink-500">{airdropStatus.toString()}</span>
                    </div>
                    <Button onClick={handleAirdrop} className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                      <Gift className="mr-2 h-4 w-4" />
                      Request Airdrop
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history" className="space-y-4">
                <Card className="bg-white border-pink-200">
                  <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <CardTitle className="text-pink-700">Transaction History</CardTitle>
                      <CardDescription className="text-pink-700">
                        View your recent SOL transactions.
                      </CardDescription>
                    </div>

                    <Button
                      onClick={getHistory}
                      variant="outline"
                      className="flex items-center gap-2 text-pink-800 border-pink-300 hover:bg-pink-100"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span className="hidden sm:inline">Refresh</span>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {transactions.length > 0 ? (
                        transactions.map((tx, index) => (
                          <TransactionItem tx={tx} index={index} />
                        ))
                        
                      ) : (
                        <div className="text-center text-pink-700">
                          No transactions found.
                        </div>
                      )}
                      {transactions.length > 0 && <Button
                        variant="outline"
                        className="w-full border-pink-300 text-pink-700 hover:bg-pink-100"
                        onClick={() => setHistoryLimit((prev) => prev + 10)}
                      >
                        Load More
                      </Button>}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      ): (
        <div>
          <div className="flex flex-col items-center justify-center h-full">
            <h2 className="text-2xl font-bold text-pink-700 mb-4">Connect your wallet</h2>
            <WalletMultiButton className="wallet-adapter-button-trigger" />
          </div>
          <div className="text-center text-pink-600 mt-4">
            <p>Please connect a wallet to manage your SOL and view transactions.</p>
          </div>
        </div>
      )}
    </div>
  )
}
