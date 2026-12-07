import { useState } from "react"
import { Building2, CircleAlert, Landmark, Loader2, Lock, User, Wallet } from "lucide-react"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { invoiceBalance, invoiceTotal, isValidAccountNumber, isValidRoutingNumber, round2 } from "../../lib/billing"
import { cn, formatMoney } from "../../lib/utils"

/** Segmented choice (Individual / Business, Checking / Savings). */
function Choice({ legend, name, value, onChange, options }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map(({ value: v, label, icon: Icon }) => {
          const on = value === v
          return (
            <label
              key={v}
              className={cn(
                "flex h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                on ? "border-primary bg-primary/10 font-medium text-foreground" : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <input type="radio" name={name} value={v} checked={on} onChange={() => onChange(v)} className="sr-only" />
              {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
              {label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="flex items-center gap-1.5 text-xs font-medium text-destructive">
          <CircleAlert className="h-3.5 w-3.5 flex-none" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

const digitsOnly = (v, max) => v.replace(/\D/g, "").slice(0, max)

/**
 * Pay an invoice: totals, optional account credit, then bank (ACH) details and Confirm payment.
 * onPay({ amount, creditApplied, bank }) is async; it receives the bank details (last4 only is kept).
 */
export default function InvoicePayment({ invoice, credit = 0, user, onPay }) {
  const total = invoiceTotal(invoice)
  const paidSoFar = Number(invoice.amountPaid) || 0
  const balance = invoiceBalance(invoice)

  const [useCredit, setUseCredit] = useState(false)
  const creditApplied = useCredit ? round2(Math.min(credit, balance)) : 0
  const toPay = round2(balance - creditApplied)

  const [bank, setBank] = useState({
    holderType: "individual",
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    company: user?.account?.name || "",
    routing: "",
    account: "",
    accountType: "checking",
  })
  const [authorized, setAuthorized] = useState(false)
  const [showErrors, setShowErrors] = useState(false)
  const [paying, setPaying] = useState(false)
  const set = (k) => (v) => setBank((b) => ({ ...b, [k]: v }))

  const needsBank = toPay > 0
  const errors = needsBank
    ? {
        firstName: !bank.firstName.trim() && "Enter the account holder’s first name.",
        lastName: !bank.lastName.trim() && "Enter the account holder’s last name.",
        company: bank.holderType === "business" && !bank.company.trim() && "Enter the company name on the account.",
        routing: !bank.routing ? "Enter the 9-digit routing number." : !isValidRoutingNumber(bank.routing) && "That routing number isn’t valid. Check the 9 digits on your cheque.",
        account: !bank.account ? "Enter your account number." : !isValidAccountNumber(bank.account) && "Account numbers are 4–17 digits.",
        authorized: !authorized && "Please authorize the payment.",
      }
    : {}
  const hasErrors = Object.values(errors).some(Boolean)
  const err = (k) => (showErrors ? errors[k] || undefined : undefined)
  const inputProps = (k) => ({
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `pay-${k}-err` : undefined,
    className: cn(err(k) && "border-destructive"),
  })

  const confirm = async () => {
    if (hasErrors) {
      setShowErrors(true)
      const first = ["firstName", "lastName", "company", "routing", "account"].find((k) => errors[k])
      if (first) document.getElementById(`pay-${first}`)?.focus()
      return
    }
    setPaying(true)
    try {
      await onPay({ amount: toPay, creditApplied, bank: needsBank ? { ...bank, last4: bank.account.slice(-4) } : null })
    } finally {
      setPaying(false)
    }
  }

  return (
    <section aria-labelledby="pay-title" className="overflow-hidden rounded-xl border bg-card shadow-card print:hidden">
      <div className="flex items-center gap-3 border-b px-6 py-4 sm:px-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
          <Wallet className="h-5 w-5" />
        </span>
        <div>
          <h2 id="pay-title" className="text-lg font-semibold tracking-tight">
            Pay this invoice
          </h2>
          <p className="text-sm text-muted-foreground">Pay by bank transfer (ACH). There’s no fee.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 px-6 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Bank details */}
        <div className="flex flex-col gap-5">
          {needsBank ? (
            <>
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                <Landmark className="h-4 w-4" aria-hidden="true" /> Payment details
              </h3>

              <Choice
                legend="Account holder type"
                name="holderType"
                value={bank.holderType}
                onChange={set("holderType")}
                options={[
                  { value: "individual", label: "Individual", icon: User },
                  { value: "business", label: "Business", icon: Building2 },
                ]}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field id="pay-firstName" label="First name" error={err("firstName")}>
                  <Input id="pay-firstName" autoComplete="given-name" value={bank.firstName} onChange={(e) => set("firstName")(e.target.value)} {...inputProps("firstName")} />
                </Field>
                <Field id="pay-lastName" label="Last name" error={err("lastName")}>
                  <Input id="pay-lastName" autoComplete="family-name" value={bank.lastName} onChange={(e) => set("lastName")(e.target.value)} {...inputProps("lastName")} />
                </Field>
              </div>

              {bank.holderType === "business" && (
                <Field id="pay-company" label="Company name" error={err("company")} hint="As it appears on the bank account.">
                  <Input id="pay-company" autoComplete="organization" value={bank.company} onChange={(e) => set("company")(e.target.value)} {...inputProps("company")} />
                </Field>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field id="pay-routing" label="Routing number" error={err("routing")} hint="9 digits, bottom-left of a cheque.">
                  <Input
                    id="pay-routing"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="000000000"
                    value={bank.routing}
                    onChange={(e) => set("routing")(digitsOnly(e.target.value, 9))}
                    {...inputProps("routing")}
                    className={cn("font-mono tracking-wider", err("routing") && "border-destructive")}
                  />
                </Field>
                <Field id="pay-account" label="Bank account number" error={err("account")} hint="4–17 digits.">
                  <Input
                    id="pay-account"
                    inputMode="numeric"
                    autoComplete="off"
                    value={bank.account}
                    onChange={(e) => set("account")(digitsOnly(e.target.value, 17))}
                    {...inputProps("account")}
                    className={cn("font-mono tracking-wider", err("account") && "border-destructive")}
                  />
                </Field>
              </div>

              <Choice
                legend="Account type"
                name="accountType"
                value={bank.accountType}
                onChange={set("accountType")}
                options={[
                  { value: "checking", label: "Checking" },
                  { value: "savings", label: "Savings" },
                ]}
              />

              <div className={cn("rounded-lg border px-4 py-3.5", err("authorized") ? "border-destructive/60 bg-red-50/60 dark:bg-red-500/10" : "bg-subtle")}>
                <div className="flex items-start gap-3">
                  <Checkbox id="pay-authorize" checked={authorized} onCheckedChange={(v) => setAuthorized(v === true)} className="mt-0.5" />
                  <Label htmlFor="pay-authorize" className="font-normal leading-relaxed">
                    I authorize Harbor Accounting &amp; Advisory to debit {formatMoney(toPay)} from this account once for invoice {invoice.number}.
                  </Label>
                </div>
                {err("authorized") && <p className="mt-2 pl-8 text-xs font-medium text-destructive">{err("authorized")}</p>}
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-start justify-center gap-2 rounded-lg border border-dashed bg-subtle px-5 py-6">
              <p className="font-semibold">Your credit covers this invoice</p>
              <p className="text-sm text-muted-foreground">No bank details needed — confirm to pay {formatMoney(creditApplied)} from your account credit.</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <aside aria-label="Payment summary" className="flex h-fit flex-col gap-4 rounded-xl border bg-subtle p-5 lg:sticky lg:top-24">
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Invoice total</dt>
              <dd className="tabular-nums">{formatMoney(total)}</dd>
            </div>
            {paidSoFar > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Already paid</dt>
                <dd className="tabular-nums">−{formatMoney(paidSoFar)}</dd>
              </div>
            )}
            <div className="flex justify-between font-medium">
              <dt>Balance due</dt>
              <dd className="tabular-nums">{formatMoney(balance)}</dd>
            </div>
          </dl>

          {credit > 0 && (
            <label
              htmlFor="pay-credit"
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors",
                useCredit ? "border-primary/50 bg-primary/10" : "bg-card hover:bg-muted"
              )}
            >
              <Checkbox id="pay-credit" checked={useCredit} onCheckedChange={(v) => setUseCredit(v === true)} className="mt-0.5" />
              <span className="text-sm leading-snug">
                <span className="block font-medium">Apply account credit</span>
                <span className="text-muted-foreground">{formatMoney(credit)} available</span>
              </span>
            </label>
          )}

          <dl className="space-y-2.5 border-t pt-3.5 text-sm">
            {creditApplied > 0 && (
              <div className="flex justify-between text-green-700 dark:text-green-400">
                <dt>Credit applied</dt>
                <dd className="tabular-nums">−{formatMoney(creditApplied)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between">
              <dt className="font-semibold">Total to pay</dt>
              <dd className="text-2xl font-bold tabular-nums">{formatMoney(toPay)}</dd>
            </div>
          </dl>

          <Button size="lg" className="w-full" onClick={confirm} disabled={paying}>
            {paying ? <Loader2 className="animate-spin" /> : <Lock />}
            {paying ? "Processing…" : toPay > 0 ? `Confirm payment · ${formatMoney(toPay)}` : "Pay with credit"}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <Lock className="h-3 w-3" aria-hidden="true" /> Bank details are encrypted and never stored in full.
          </p>
        </aside>
      </div>
    </section>
  )
}
