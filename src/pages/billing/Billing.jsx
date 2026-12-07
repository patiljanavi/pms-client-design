import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Download, Eye, Printer } from "lucide-react"
import InvoiceDetail from "./InvoiceDetail"
import { PageHeader } from "../../components/page"
import { Badge } from "../../components/ui/badge"
import { Button } from "../../components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table"
import { useData } from "../../context/DataContext"
import {
  INVOICE_STATUS_VARIANT,
  PAYMENT_STATUS_VARIANT,
  invoiceBalance,
  invoiceStatus,
  invoiceTotal,
  isOpen,
  methodLabel,
} from "../../lib/billing"
import { formatDate, isDueThisWeek, relativeDue } from "../../lib/dates"
import { cn, formatMoney } from "../../lib/utils"

const date = (iso) => (iso ? formatDate(iso.slice(0, 10), { month: "short", day: "numeric", year: "numeric" }) : "—")
const invoiceLink = (id, action) => `/billing?invoice=${encodeURIComponent(id)}${action ? `&do=${action}` : ""}`

export default function Billing() {
  const { invoices = [], payments = [], credit = { balance: 0 } } = useData()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get("tab") === "payments" ? "payments" : "invoices"

  // /billing?invoice=inv-1002 → the invoice page
  const openId = searchParams.get("invoice")
  const open = invoices.find((i) => i._id === openId)
  if (open) return <InvoiceDetail key={open._id} invoice={open} />

  const openInvoices = invoices.filter(isOpen)
  const balanceDue = openInvoices.reduce((s, i) => s + invoiceBalance(i), 0)
  const nextDue = [...openInvoices].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]
  const year = new Date().getFullYear()
  const paidThisYear = payments
    .filter((p) => (p.status === "Succeeded" || p.status === "Partially refunded") && p.method?.type !== "credit" && p.date.startsWith(String(year)))
    .reduce((s, p) => s + p.amount - (p.refund || 0), 0)

  const tabs = [
    { id: "invoices", label: "Invoices", count: invoices.length },
    { id: "payments", label: "Payments", count: payments.length },
  ]

  return (
    <>
      <PageHeader
        title="Billing"
        description={openId ? "That invoice couldn’t be found. Pick one below." : "Your invoices, payments and account credit."}
        action={
          nextDue && (
            <Button asChild size="lg">
              <Link to={invoiceLink(nextDue._id)}>Pay {nextDue.number}</Link>
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Balance due" value={formatMoney(balanceDue)} note={nextDue ? `${openInvoices.length} open · next due ${formatDate(nextDue.dueDate)}` : "Nothing to pay"} tone={balanceDue > 0 ? "warning" : "success"} />
        <Stat label="Account credit" value={formatMoney(credit.balance || 0)} note={credit.balance > 0 ? "Apply it when you pay an invoice" : "No credit available"} />
        <Stat label={`Paid in ${year}`} value={formatMoney(paidThisYear)} note={`${payments.filter((p) => p.date.startsWith(String(year))).length} transactions`} />
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div role="tablist" aria-label="Billing" className="flex gap-1 border-b px-2 pt-2 sm:px-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => setSearchParams(t.id === "invoices" ? {} : { tab: t.id })}
              className={cn(
                "-mb-px flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                tab === t.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
              <span className="rounded-full bg-muted px-2 text-xs tabular-nums">{t.count}</span>
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === "invoices" ? (
            <>
              <div className="hidden lg:block">
                <InvoicesTable invoices={invoices} />
              </div>
              <InvoiceCards invoices={invoices} />
            </>
          ) : (
            <>
              <div className="hidden lg:block">
                <PaymentsTable payments={payments} />
              </div>
              <PaymentCards payments={payments} />
            </>
          )}
        </div>
      </div>
    </>
  )
}

function Stat({ label, value, note, tone }) {
  return (
    <div className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-xl font-bold tabular-nums sm:text-2xl",
          tone === "warning" && "text-amber-700 dark:text-amber-400",
          tone === "success" && "text-green-700 dark:text-green-400"
        )}
      >
        {value}
      </p>
      {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}

function IconAction({ to, label, children }) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:h-4 [&_svg]:w-4"
    >
      {children}
    </Link>
  )
}

function InvoicesTable({ invoices }) {
  const navigate = useNavigate()
  const sorted = [...invoices].sort((a, b) => b.postedAt.localeCompare(a.postedAt))
  return (
    <Table className="min-w-[900px] [&_td:first-child]:pl-5 [&_td]:px-2.5 [&_th:first-child]:pl-5 [&_th]:px-2.5 xl:[&_td]:px-4 xl:[&_th]:px-4">
      <TableHeader>
        <TableRow className="bg-subtle hover:bg-subtle">
          <TableHead>Invoice number</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Posted</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead className="text-right">Amount paid</TableHead>
          <TableHead className="text-right">Balance due</TableHead>
          <TableHead>Last paid</TableHead>
          <TableHead>Description</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((inv) => {
          const status = invoiceStatus(inv)
          const balance = invoiceBalance(inv)
          const paid = status === "Paid"
          return (
            <TableRow key={inv._id} className="cursor-pointer" onClick={() => navigate(invoiceLink(inv._id))}>
              <TableCell>
                <Link to={invoiceLink(inv._id)} onClick={(e) => e.stopPropagation()} className="whitespace-nowrap font-semibold text-primary hover:underline">
                  {inv.number}
                </Link>
              </TableCell>
              <TableCell>
                <Badge variant={INVOICE_STATUS_VARIANT[status]} dot={paid}>
                  {status}
                </Badge>
                {!paid && isDueThisWeek(inv.dueDate) && status !== "Overdue" && (
                  <span className="mt-1 block text-xs text-amber-700 dark:text-amber-400">Due {relativeDue(inv.dueDate)}</span>
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{date(inv.postedAt)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatMoney(invoiceTotal(inv))}</TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">{formatMoney(Number(inv.amountPaid) || 0)}</TableCell>
              <TableCell className={cn("text-right font-semibold tabular-nums", balance > 0 ? "text-foreground" : "text-muted-foreground")}>{formatMoney(balance)}</TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{date(inv.lastPaidAt)}</TableCell>
              <TableCell className="max-w-[150px] truncate xl:max-w-[240px]" title={inv.description}>
                {inv.description}
              </TableCell>
              <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                {paid ? (
                  <div className="flex justify-end gap-0.5">
                    <IconAction to={invoiceLink(inv._id)} label={`View ${inv.number}`}>
                      <Eye />
                    </IconAction>
                    <IconAction to={invoiceLink(inv._id, "print")} label={`Print ${inv.number}`}>
                      <Printer />
                    </IconAction>
                    <IconAction to={invoiceLink(inv._id, "download")} label={`Download ${inv.number}`}>
                      <Download />
                    </IconAction>
                  </div>
                ) : (
                  <Button asChild size="sm" className="whitespace-nowrap">
                    <Link to={invoiceLink(inv._id)}>Pay {formatMoney(balance)}</Link>
                  </Button>
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function PaymentsTable({ payments }) {
  if (!payments.length) return <p className="px-6 py-10 text-center text-sm text-muted-foreground">No payments yet.</p>
  const sorted = [...payments].sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number))
  return (
    <Table className="min-w-[900px] [&_td:first-child]:pl-5 [&_td]:px-2.5 [&_th:first-child]:pl-5 [&_th]:px-2.5 xl:[&_td]:px-4 xl:[&_th]:px-4">
      <TableHeader>
        <TableRow className="bg-subtle hover:bg-subtle">
          <TableHead>Payment number</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Payment method</TableHead>
          <TableHead>Invoice paid</TableHead>
          <TableHead className="text-right">Refund</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Payment provider</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((p) => (
          <TableRow key={p._id}>
            <TableCell className="whitespace-nowrap font-semibold">{p.number}</TableCell>
            <TableCell className="whitespace-nowrap text-muted-foreground">{date(p.date)}</TableCell>
            <TableCell>
              <Badge variant={PAYMENT_STATUS_VARIANT[p.status] || "neutral"} dot={p.status === "Succeeded"}>
                {p.status}
              </Badge>
              {p.failureReason && <span className="mt-1 block text-xs text-red-700 dark:text-red-400">{p.failureReason}</span>}
            </TableCell>
            <TableCell className={cn("text-right font-medium tabular-nums", p.status === "Failed" && "text-muted-foreground line-through")}>{formatMoney(p.amount)}</TableCell>
            <TableCell className="whitespace-nowrap">{methodLabel(p.method)}</TableCell>
            <TableCell>
              {p.invoiceId ? (
                <Link to={invoiceLink(p.invoiceId)} className="font-medium text-primary hover:underline">
                  {p.invoiceNumber}
                </Link>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </TableCell>
            <TableCell className="text-right tabular-nums">{p.refund > 0 ? <span className="text-red-700 dark:text-red-400">−{formatMoney(p.refund)}</span> : <span className="text-muted-foreground">—</span>}</TableCell>
            <TableCell className="max-w-[130px] truncate xl:max-w-[280px]" title={p.description}>
              {p.description}
            </TableCell>
            <TableCell className="min-w-[96px] text-muted-foreground">{p.provider}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** Phones: one card per invoice instead of the wide table. */
function InvoiceCards({ invoices }) {
  const sorted = [...invoices].sort((a, b) => b.postedAt.localeCompare(a.postedAt))
  return (
    <ul className="divide-y md:grid md:grid-cols-2 md:divide-y-0 lg:hidden [&>li]:md:border-b [&>li:nth-child(odd)]:md:border-r">
      {sorted.map((inv) => {
        const status = invoiceStatus(inv)
        const balance = invoiceBalance(inv)
        const paid = status === "Paid"
        return (
          <li key={inv._id} className="px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link to={invoiceLink(inv._id)} className="font-semibold text-primary hover:underline">
                  {inv.number}
                </Link>
                <p className="truncate text-sm text-muted-foreground">{inv.description}</p>
              </div>
              <Badge variant={INVOICE_STATUS_VARIANT[status]} dot={paid} className="flex-none">
                {status}
              </Badge>
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Total</dt>
                <dd className="tabular-nums">{formatMoney(invoiceTotal(inv))}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Paid</dt>
                <dd className="tabular-nums">{formatMoney(Number(inv.amountPaid) || 0)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Balance due</dt>
                <dd className={cn("font-semibold tabular-nums", balance > 0 ? "text-foreground" : "text-muted-foreground")}>{formatMoney(balance)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-muted-foreground">
              Posted {date(inv.postedAt)} · Last paid {date(inv.lastPaidAt)}
              {!paid && isDueThisWeek(inv.dueDate) && status !== "Overdue" && <span className="text-amber-700 dark:text-amber-400"> · Due {relativeDue(inv.dueDate)}</span>}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {paid ? (
                <>
                  <Button asChild variant="outline" size="sm">
                    <Link to={invoiceLink(inv._id)}>
                      <Eye /> View
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to={invoiceLink(inv._id, "print")}>
                      <Printer /> Print
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to={invoiceLink(inv._id, "download")}>
                      <Download /> Download
                    </Link>
                  </Button>
                </>
              ) : (
                <Button asChild size="sm" className="w-full sm:w-auto">
                  <Link to={invoiceLink(inv._id)}>Pay {formatMoney(balance)}</Link>
                </Button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** Phones: one card per payment instead of the wide table. */
function PaymentCards({ payments }) {
  if (!payments.length) return <p className="px-6 py-10 text-center text-sm text-muted-foreground lg:hidden">No payments yet.</p>
  const sorted = [...payments].sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number))
  return (
    <ul className="divide-y md:grid md:grid-cols-2 md:divide-y-0 lg:hidden [&>li]:md:border-b [&>li:nth-child(odd)]:md:border-r">
      {sorted.map((p) => (
        <li key={p._id} className="px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold">{p.number}</p>
              <p className="text-sm text-muted-foreground">{date(p.date)}</p>
            </div>
            <div className="flex-none text-right">
              <p className={cn("font-semibold tabular-nums", p.status === "Failed" && "text-muted-foreground line-through")}>{formatMoney(p.amount)}</p>
              <Badge variant={PAYMENT_STATUS_VARIANT[p.status] || "neutral"} dot={p.status === "Succeeded"} className="mt-1">
                {p.status}
              </Badge>
            </div>
          </div>
          <p className="mt-2 text-sm">{p.description}</p>
          {p.failureReason && <p className="text-xs text-red-700 dark:text-red-400">{p.failureReason}</p>}
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Payment method</dt>
              <dd>{methodLabel(p.method)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Invoice paid</dt>
              <dd>
                {p.invoiceId ? (
                  <Link to={invoiceLink(p.invoiceId)} className="font-medium text-primary hover:underline">
                    {p.invoiceNumber}
                  </Link>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Refund</dt>
              <dd className="tabular-nums">{p.refund > 0 ? <span className="text-red-700 dark:text-red-400">−{formatMoney(p.refund)}</span> : "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Payment provider</dt>
              <dd>{p.provider}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}
