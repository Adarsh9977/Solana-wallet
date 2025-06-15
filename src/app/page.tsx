"use client"

import * as React from "react"
import { WalletIcon, Plus, Send, Gift, History, Copy, Trash2 } from "lucide-react"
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
      if (!publicKey) return;
      const lamports = await connection.getBalance(publicKey);
      setBalance(lamports);
    };

  React.useEffect(() => {
    if (!publicKey || !connection) return;
    fetchBalance();
  }, [publicKey, wallet, connection]);

  React.useEffect(() => {
  if (publicKey) {
    getHistory();
  }
}, [histroyLimit, publicKey]);


  const deleteWallet = (walletId: string) => {
    if (wallets.length <= 1) {
      toast.warning("You must have at least one wallet.")
      return
    }

    const updatedWallets = wallets.filter((w) => w.id !== walletId)
    setWallets(updatedWallets)

    if (selectedWallet.id === walletId) {
      setSelectedWallet(updatedWallets[0])
    }

    toast.success("Wallet deleted successfully!")
  }

  const getHistory = React.useCallback(async () => {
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
        from: signer,
        to: recipient,
        logs: meta.logMessages,
        transaction: tx.transaction,
      };
    })
  );
  console.log("Transactions:", transactions)
  setTransactions(transactions)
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
        toast.error(`Airdrop failed: ${err.error?.message}`);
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
    <div className="flex h-screen w-screen flex-col">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <div className="flex items-center justify-between flex-1">
          <h1 className="font-semibold">Solana Wallet Manager</h1>
          <WalletMultiButton />
        </div>
      </header>

      {publicKey && <div className="flex flex-1 flex-col gap-4 p-32">
        {/* Current Wallet Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{selectedWallet.name}</span>
              <Badge variant="outline" className="text-lg font-bold">
                {balance / LAMPORTS_PER_SOL} SOL
              </Badge>
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
              <span className="font-mono text-sm">{publicKey.toString()}</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(publicKey.toString())}>
                <Copy className="h-4 w-4" />
              </Button>
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="transfer" className="flex-1">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="transfer" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              Transfer SOL
            </TabsTrigger>
            <TabsTrigger value="airdrop" className="flex items-center gap-2">
              <Gift className="h-4 w-4" />
              Airdrop SOL
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              Transaction History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transfer" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Transfer SOL</CardTitle>
                <CardDescription>Send SOL tokens to another wallet address.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="transfer-address">Recipient Address</Label>
                  <Input
                    id="transfer-address"
                    value={transferAddress}
                    onChange={(e) => setTransferAddress(e.target.value)}
                    placeholder="Enter recipient wallet address"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="transfer-amount">Amount (SOL)</Label>
                  <Input
                    id="transfer-amount"
                    type="number"
                    step="0.01"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <Button onClick={handleTransfer} className="w-full">
                  <Send className="mr-2 h-4 w-4" />
                  Transfer SOL
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="airdrop" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Request Airdrop</CardTitle>
                <CardDescription>Request free SOL tokens for testing (Devnet only).</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="airdrop-amount">Amount (SOL)</Label>
                  <Input
                    id="airdrop-amount"
                    type="number"
                    step="0.1"
                    value={airdropAmount}
                    onChange={(e) => setAirdropAmount(e.target.value)}
                    placeholder="1.0"
                  />
                  {airdropStatus.toString()}
                </div>
                <Button onClick={handleAirdrop} className="w-full">
                  <Gift className="mr-2 h-4 w-4" />
                  Request Airdrop
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>View your recent SOL transactions.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {transactions.length > 0 ? (
                    transactions.map((tx, index) => (
                      <div key={index} className="p-4 border rounded-md">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-sm">{tx.signature}</span>
                          <Badge variant={tx.err ? "destructive" : "default"}>
                            {tx.err ? "Failed" : "Success"}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatTimestamp(new Date(tx.blockTime! * 1000))}
                        </div>
                        <div className="mt-2">
                          <span className="font-semibold">Amount: </span>
                          {tx.solChange.toFixed(4)} SOL
                        </div>
                        <div className="mt-2">
                          <span className="font-semibold">Fee: </span>
                          {tx.fee.toFixed(4)} SOL
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-muted-foreground">
                      No transactions found.
                    </div>
                  )}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setHistoryLimit((prev) => prev + 10)}
                  >
                    Load More
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>}
    </div>
  )
}
