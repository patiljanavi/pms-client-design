import { Building2, Check, ChevronRight, Landmark, UserRound } from "lucide-react"
import { Badge } from "../ui/badge"
import { cn } from "../../lib/utils"

const TYPE = {
  Business: { icon: Building2, tone: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200" },
  Individual: { icon: UserRound, tone: "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200" },
  Trust: { icon: Landmark, tone: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200" },
}

/** Coloured square with the account's initials (business / individual / trust). */
export function AccountAvatar({ account, size = "md", className }) {
  const { tone } = TYPE[account?.type] || TYPE.Business
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex flex-none items-center justify-center rounded-lg font-bold",
        size === "sm" ? "h-7 w-7 text-[11px]" : size === "lg" ? "h-11 w-11 text-sm" : "h-9 w-9 text-xs",
        tone,
        className
      )}
    >
      {account?.initials}
    </span>
  )
}

/** "Business · Owner" with the type icon. */
export function AccountMeta({ account, className }) {
  const { icon: Icon } = TYPE[account?.type] || TYPE.Business
  return (
    <span className={cn("flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <Icon className="h-3.5 w-3.5 flex-none" aria-hidden="true" />
      {account?.type}
      {account?.role && ` · ${account.role}`}
    </span>
  )
}

/**
 * Accounts on one email, as large choices.
 * mode "choose" (sign in / sign up): every row is a button → onChoose(id); `selectedId` highlights one.
 * mode "manage" (profile): the open account shows "Current"; the others have a Switch button.
 * pending = { [accountId]: number } adds "3 to do"; lastUsedId adds a "Last used" tag.
 */
export default function AccountList({ accounts = [], currentId, selectedId, pending = {}, lastUsedId, onChoose, mode = "choose", radioName }) {
  if (mode === "radio") {
    // sign-up: pick the account to open first
    return (
      <div role="radiogroup" aria-label="Account to open first" className="flex flex-col gap-2">
        {accounts.map((a) => {
          const on = a._id === selectedId
          return (
            <label
              key={a._id}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                on ? "border-primary bg-primary/5" : "bg-card hover:bg-muted"
              )}
            >
              <input type="radio" name={radioName || "account"} value={a._id} checked={on} onChange={() => onChoose(a._id)} className="sr-only" />
              <AccountAvatar account={a} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{a.name}</span>
                <AccountMeta account={a} />
              </span>
              <span
                aria-hidden="true"
                className={cn("flex h-5 w-5 flex-none items-center justify-center rounded-full", on ? "bg-primary text-primary-foreground" : "border border-line-strong")}
              >
                {on && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            </label>
          )
        })}
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {accounts.map((a) => {
        const current = a._id === currentId
        const count = pending[a._id] || 0
        const body = (
          <>
            <AccountAvatar account={a} size="lg" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="truncate font-semibold">{a.name}</span>
                {a._id === lastUsedId && mode === "choose" && <Badge variant="neutral">Last used</Badge>}
                {current && mode === "manage" && (
                  <Badge variant="success" dot>
                    Current
                  </Badge>
                )}
              </span>
              <AccountMeta account={a} className="mt-0.5" />
            </span>
            {count > 0 ? (
              <span className="flex-none rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                {count} to do
              </span>
            ) : (
              <span className="flex-none text-xs text-muted-foreground">All caught up</span>
            )}
          </>
        )
        return (
          <li key={a._id}>
            {mode === "choose" ? (
              <button
                type="button"
                onClick={() => onChoose(a._id)}
                className="group flex w-full items-center gap-3.5 rounded-xl border bg-card px-4 py-3.5 text-left shadow-xs transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {body}
                <ChevronRight className="h-4 w-4 flex-none text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            ) : (
              <div className={cn("flex flex-wrap items-center gap-3.5 rounded-xl border px-4 py-3.5 sm:flex-nowrap", current ? "border-primary/40 bg-primary/5" : "bg-card")}>
                {body}
                {!current && (
                  <button
                    type="button"
                    onClick={() => onChoose(a._id)}
                    className="h-9 flex-none rounded-lg border bg-card px-3.5 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:w-full"
                  >
                    Switch
                  </button>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
