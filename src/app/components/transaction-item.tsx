"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useSolanaNetwork } from "@/lib/providers"
import { ExternalLink, ArrowUpRight, ArrowDownLeft, Copy } from "lucide-react"
import { toast } from "sonner"

interface Transaction {
  signature: string
  err: boolean
  blockTime: number
  solChange: number
  fee: number
  toAddress?: string
}

interface TransactionItemProps {
  tx: Transaction
  index: number
}

function formatTimestamp(date: Date): string {
  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function TransactionItem({ tx, index }: TransactionItemProps) {
    const { network } = useSolanaNetwork()
    const isSent = tx.solChange < 0
    const absoluteAmount = Math.abs(tx.solChange)

    const handleViewTransaction = () => {
        window.open(`https://explorer.solana.com/tx/${tx.signature}?cluster=${network}`, "_blank")
    }

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text).then(() => {
        toast.success(`${label} copied to clipboard!`, {
            duration: 2000,
        })
        })
    }

return (
    <div
    key={index}
    className="rounded-xl p-4 space-y-2 text-sm border border-pink-700 shadow-sm text-pink-900"
    >
    {/* Top Row */}
    <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-4">
    <div className="flex items-center gap-2 min-w-[150px] max-w-[200px] truncate font-mono text-pink-900">
        <span title={tx.signature} className="truncate">
            {tx.signature}
        </span>
        <button
            onClick={() => copyToClipboard(tx.signature, "signature")}
            className="text-pink-800 hover:text-pink-900 hover:bg-pink-200/50 rounded p-1"
            title="Copy signature"
        >
            <Copy className="w-4 h-4" />
        </button>
        </div>

        <div className={`font-mono min-w-[100px] ${isSent ? "text-red-600" : "text-green-700"}`}>
        {isSent ? "-" : "+"}
        {absoluteAmount.toFixed(4)} SOL
        </div>

        <div className="font-mono text-pink-800 min-w-[70px]">
        {tx.fee.toFixed(4)} SOL
        </div>

        {tx.toAddress && (
        <div className="flex items-center gap-2 truncate max-w-[160px] font-mono text-xs text-pink-900">
            <span className="truncate" title={tx.toAddress}>
            {isSent ? `To: ${tx.toAddress}` : `From: ${tx.toAddress}`}
            </span>
            <button
            onClick={() => copyToClipboard(tx.toAddress!, "address")}
            className="text-pink-800 hover:text-pink-900 hover:bg-pink-200/50 rounded p-1"
            title="Copy address"
            >
            <Copy className="w-4 h-4" />
            </button>
        </div>
        )}

        <div className="ml-auto">
        <Button
            variant="outline"
            size="sm"
            onClick={handleViewTransaction}
            className="flex items-center gap-1 text-pink-900 border-pink-700 hover:bg-pink-100"
        >
            <ExternalLink className="w-4 h-4" />
            View
        </Button>
        </div>
    </div>

    {/* Bottom Row */}
    <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
        <Badge
            variant={tx.err ? "destructive" : "outline"}
            className={tx.err ? "" : "border-pink-700 text-pink-700"}
        >
            {tx.err ? "Failed" : "Success"}
        </Badge>
        <Badge
            variant={isSent ? "secondary" : "default"}
            className={`flex items-center gap-1 ${isSent ? "bg-pink-200 text-pink-800" : "bg-pink-500 text-white"}`}
        >
            {isSent ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
            {isSent ? "Sent" : "Received"}
        </Badge>
        </div>

        <div className="text-xs text-pink-800">
        {formatTimestamp(new Date(tx.blockTime! * 1000))}
        </div>
    </div>
    </div>
)
}
