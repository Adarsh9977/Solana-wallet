'use client'
import React from 'react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Plus, Trash2, WalletIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Label } from './ui/label'
import { Input } from './ui/input'
import { toast } from 'sonner'
import { Connection, clusterApiUrl } from "@solana/web3.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { useSolanaNetwork } from '@/lib/providers'
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base'

interface Wallet {
  id: string
  name: string
  address: string
  balance: number
}

const NETWORKS = [
  { label: "Devnet", value: "devnet" },
  { label: "Testnet", value: "testnet" },
  { label: "Mainnet", value: "mainnet-beta" },
];

const AppSidebar = () => {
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
    const [newWalletName, setNewWalletName] = React.useState("")
    const [transferAmount, setTransferAmount] = React.useState("")
    const [transferAddress, setTransferAddress] = React.useState("")
    const [airdropAmount, setAirdropAmount] = React.useState("")
    const [isAddWalletOpen, setIsAddWalletOpen] = React.useState(false)
    const [selectedNetwork, setSelectedNetwork] = React.useState("devnet")
    const { network, setNetwork } = useSolanaNetwork()


    const formatAddress = (address: string) => {
        return `${address.slice(0, 4)}...${address.slice(-4)}`
    }

    const formatTimestamp = (timestamp: Date) => {
        return timestamp.toLocaleString()
    }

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
      

  return (
      <Sidebar className='shadow-lg overflow-hidden'>
        <SidebarHeader className='bg-pink-400/50 text-pink-900'>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent hover:bg-pink-100/40">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-sidebar-primary-foreground bg-pink-900">
                  <WalletIcon className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">Solana Wallet</span>
                  <span className="text-xs">Manage your SOL</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent className='bg-pink-400/50'>
          <SidebarGroup>
            <SidebarGroupLabel>Wallets</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {wallets.map((wallet) => (
                  <SidebarMenuItem key={wallet.id}>
                    <SidebarMenuButton
                      isActive={selectedWallet.id === wallet.id}
                      onClick={() => setSelectedWallet(wallet)}
                      className="flex items-center justify-between data-[state=open]:bg-pink-300/40 [state=open]:border-pink-800/30 hover:bg-pink-100/20 rounded-md transition-colors border border-pink-800/30 hover:border-pink-800/70  py-5"
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{wallet.name}</span>
                        <span className="text-xs text-muted-foreground">{formatAddress(wallet.address)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs bg-transparent text-pink-800 border border-pink-800/30">
                          {wallet.balance.toFixed(2)} SOL
                        </Badge>
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="p-1 h-6 w-6 hover:bg-pink-100/20 hover:text-pink-900 text-pink-800"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteWallet(wallet.id)
                          }}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className='bg-pink-400/50 p-0'>
          <SidebarGroup>
            <SidebarGroupLabel>Network</SidebarGroupLabel>
            <SidebarGroupContent>
                <Select
                  value={network}
                  onValueChange={(value) => {
                    setNetwork(value as WalletAdapterNetwork)
                  }
                }
                >
                  <SelectTrigger className="w-full rounded-md border border-pink-300 bg-pink-50 text-pink-900 focus:border-pink-500 focus:ring-0 focus:ring-pink-200">
                    <SelectValue placeholder="Select Network" />
                  </SelectTrigger>
                  <SelectContent>
                    {NETWORKS.map((net) => (
                      <SelectItem key={net.value} value={net.value}>
                        {net.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>
  )
}

export default AppSidebar
