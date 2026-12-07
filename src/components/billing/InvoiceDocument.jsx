import { forwardRef } from "react"
import { Badge } from "../ui/badge"
import { APP_NAME } from "../../config"
import { INVOICE_STATUS_VARIANT, invoiceBalance, invoiceStatus, invoiceTotal, lineTotal, methodLabel } from "../../lib/billing"
import { formatDate } from "../../lib/dates"
import { formatMoney } from "../../lib/utils"

const FIRM = { name: "Harbor Accounting & Advisory", email: "billing@harbor.example" }
const date = (iso) => (iso ? formatDate(iso.slice(0, 10), { month: "short", day: "numeric", year: "numeric" }) : "—")

/** The invoice itself — this is what prints and downloads. */
const InvoiceDocument = forwardRef(function InvoiceDocument({ invoice, user, payments = [] }, ref) {
  const status = invoiceStatus(invoice)
  const total = invoiceTotal(invoice)
  const balance = invoiceBalance(invoice)
  const paidFor = payments.filter((p) => p.invoiceId === invoice._id && (p.status === "Succeeded" || p.status === "Partially refunded"))

  return (
    <article ref={ref} className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-card print:rounded-none print:border-0 print:shadow-none">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-6 border-b px-5 py-6 sm:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Invoice</p>
          <h1 className="mt-1 flex flex-wrap items-center gap-2.5 text-2xl font-bold tracking-tight">
            {invoice.number}
            <Badge variant={INVOICE_STATUS_VARIANT[status]} dot={status === "Paid"}>
              {status}
            </Badge>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{invoice.description}</p>
        </div>
        <div className="sm:text-right">
          <div className="flex items-center gap-2.5 sm:justify-end">
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
              H
            </span>
            <span className="font-semibold">{FIRM.name}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{FIRM.email}</p>
          <p className="text-xs text-muted-foreground">{APP_NAME}</p>
        </div>
      </header>

      {/* Parties & dates */}
      <div className="grid grid-cols-1 gap-6 border-b px-5 py-5 sm:grid-cols-2 sm:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Billed to</p>
          <p className="mt-1.5 font-semibold">{user?.account?.name}</p>
          <p className="text-sm">{`${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim()}</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:justify-self-end">
          <dt className="text-muted-foreground">Posted</dt>
          <dd className="text-right font-medium">{date(invoice.postedAt)}</dd>
          <dt className="text-muted-foreground">Due</dt>
          <dd className="text-right font-medium">{date(invoice.dueDate)}</dd>
          <dt className="text-muted-foreground">Last paid</dt>
          <dd className="text-right font-medium">{date(invoice.lastPaidAt)}</dd>
        </dl>
      </div>

      {/* Line items */}
      <div className="px-5 py-5 sm:px-8">
        <table className="w-full text-sm">
          <caption className="sr-only">Invoice items</caption>
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th scope="col" className="pb-2.5 font-semibold">Service</th>
              <th scope="col" className="hidden w-16 pb-2.5 text-right font-semibold sm:table-cell">Qty</th>
              <th scope="col" className="hidden w-28 pb-2.5 text-right font-semibold sm:table-cell">Rate</th>
              <th scope="col" className="w-28 pb-2.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.lineItems || []).map((l) => (
              <tr key={l.id} className="border-b border-border/60 last:border-0">
                <td className="py-3 pr-4">
                  <span className="font-medium">{l.service}</span>
                  {l.description && <span className="block text-xs text-muted-foreground">{l.description}</span>}
                  {/* phones: quantity × rate under the service */}
                  <span className="block text-xs tabular-nums text-muted-foreground sm:hidden">
                    {l.quantity} × {formatMoney(l.rate)}
                  </span>
                </td>
                <td className="hidden py-3 text-right tabular-nums sm:table-cell">{l.quantity}</td>
                <td className="hidden py-3 text-right tabular-nums sm:table-cell">{formatMoney(l.rate)}</td>
                <td className="py-3 text-right font-medium tabular-nums">{formatMoney(lineTotal(l))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <dl className="ml-auto mt-4 w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Invoice total</dt>
            <dd className="tabular-nums">{formatMoney(total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Amount paid</dt>
            <dd className="tabular-nums">{Number(invoice.amountPaid) > 0 ? `−${formatMoney(Number(invoice.amountPaid))}` : formatMoney(0)}</dd>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-bold">
            <dt>Balance due</dt>
            <dd className="tabular-nums">{formatMoney(balance)}</dd>
          </div>
        </dl>
      </div>

      {/* Payments received */}
      {paidFor.length > 0 && (
        <div className="border-t bg-subtle px-6 py-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Payments received</p>
          <ul className="mt-2.5 divide-y divide-border/60 text-sm">
            {paidFor.map((p) => (
              <li key={p._id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <span className="font-medium">{p.number}</span>
                  <span className="text-muted-foreground"> · {date(p.date)} · {methodLabel(p.method)}</span>
                </span>
                <span className="font-medium tabular-nums">
                  {formatMoney(p.amount - (p.refund || 0))}
                  {p.refund > 0 && <span className="ml-1 text-xs font-normal text-muted-foreground">({formatMoney(p.refund)} refunded)</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className="border-t px-6 py-4 text-xs text-muted-foreground sm:px-8">
        Questions about this invoice? Message your accountant in the portal or email {FIRM.email}.
      </footer>
    </article>
  )
})

export default InvoiceDocument
