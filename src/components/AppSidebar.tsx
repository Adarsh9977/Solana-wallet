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

interface Wallet {
  id: string
  name: string
  address: string
  balance: number
}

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


    const formatAddress = (address: string) => {
        return `${address.slice(0, 4)}...${address.slice(-4)}`
    }

    const formatTimestamp = (timestamp: Date) => {
        return timestamp.toLocaleString()
    }
      

  return (
      <Sidebar>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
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

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Wallets</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {wallets.map((wallet) => (
                  <SidebarMenuItem key={wallet.id}>
                    <SidebarMenuButton
                      isActive={selectedWallet.id === wallet.id}
                      onClick={() => setSelectedWallet(wallet)}
                      className="flex items-center justify-between"
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{wallet.name}</span>
                        <span className="text-xs text-muted-foreground">{formatAddress(wallet.address)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {wallet.balance.toFixed(2)} SOL
                        </Badge>
                        <Button
                          asChild
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation()
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <Dialog open={isAddWalletOpen} onOpenChange={setIsAddWalletOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Add Wallet
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Wallet</DialogTitle>
                <DialogDescription>Create a new wallet to manage your SOL tokens.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="wallet-name">Wallet Name</Label>
                  <Input
                    id="wallet-name"
                    value={newWalletName}
                    onChange={(e) => setNewWalletName(e.target.value)}
                    placeholder="Enter wallet name"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={()=>{}}>Add Wallet</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>
  )
}

export default AppSidebar
