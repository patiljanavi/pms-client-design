import { Check, ChevronsUpDown, Settings2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { AccountAvatar, AccountMeta } from "./AccountList"
import { useSwitchAccount } from "./useSwitchAccount"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { useAuth } from "../../context/AuthContext"
import { useData } from "../../context/DataContext"
import { cn } from "../../lib/utils"

/**
 * Header account switcher. Shows the open account; lists every account on this email.
 * With one account it's just a label. nameClassName controls when the name shows.
 */
export default function AccountSwitcher({ nameClassName }) {
  const { user } = useAuth()
  const { pendingByAccount = {} } = useData()
  const switchTo = useSwitchAccount()
  const navigate = useNavigate()
  const account = user?.account
  const accounts = user?.accounts || []
  if (!account) return null

  const label = (
    <>
      <AccountAvatar account={account} size="sm" className="ring-1 ring-white/20" />
      <span className={cn("min-w-0 max-w-[180px] truncate text-sm font-medium text-white", nameClassName)}>{account.name}</span>
    </>
  )

  if (accounts.length < 2) return <span className="flex min-w-0 items-center gap-2">{label}</span>

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account: ${account.name}. Switch account`}
        className="flex h-10 min-w-0 items-center gap-2 rounded-lg px-1.5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white data-[state=open]:bg-white/10 sm:pr-2"
      >
        {label}
        <ChevronsUpDown className="h-4 w-4 flex-none text-navy-muted" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[300px] max-w-[calc(100vw-1.5rem)]">
        <DropdownMenuLabel className="pb-1">
          <span className="block font-semibold">Switch account</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        {accounts.map((a) => {
          const current = a._id === account._id
          const count = pendingByAccount[a._id] || 0
          return (
            <DropdownMenuItem key={a._id} onSelect={() => switchTo(a._id)} className={cn("gap-3 py-2.5", current && "bg-accent")} aria-current={current ? "true" : undefined}>
              <AccountAvatar account={a} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{a.name}</span>
                <AccountMeta account={a} />
              </span>
              {current ? (
                <Check className="h-4 w-4 flex-none text-primary" aria-label="Current account" />
              ) : (
                count > 0 && (
                  <span className="flex-none rounded-full bg-amber-100 px-2 text-xs font-semibold leading-5 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                    {count}
                    <span className="sr-only"> to do</span>
                  </span>
                )
              )}
            </DropdownMenuItem>
          )
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/settings#accounts")}>
          <Settings2 /> Manage accounts
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
