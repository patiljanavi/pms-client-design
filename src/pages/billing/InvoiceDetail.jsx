import { useEffect, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ArrowLeft, CircleCheck, Download, Loader2, MessageSquare, Printer } from "lucide-react"
import InvoiceDocument from "../../components/billing/InvoiceDocument"
import InvoicePayment from "../../components/billing/InvoicePayment"
import { Button } from "../../components/ui/button"
import { toast } from "../../components/ui/sonner"
import { useAuth } from "../../context/AuthContext"
import { useData } from "../../context/DataContext"
import { invoiceStatus, methodLabel, nextPaymentNumber, round2 } from "../../lib/billing"
import { nowIso } from "../../lib/dates"
import { downloadElementAsPdf } from "../../lib/pdf"
import { formatMoney } from "../../lib/utils"

/**
 * One invoice: the invoice itself, and below it the payment form while there's a balance.
 * ?do=print / ?do=download (from the Billing table) prints or downloads straight away.
 */
export default function InvoiceDetail({ invoice }) {
  const { user } = useAuth()
  const { payments = [], credit = { balance: 0 }, setBilling } = useData()
  const [searchParams, setSearchParams] = useSearchParams()
  const docRef = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const paid = invoiceStatus(invoice) === "Paid"

  const print = () => window.print()
  const download = async () => {
    setDownloading(true)
    try {
      await downloadElementAsPdf(docRef.current, `${invoice.number}.pdf`)
      toast.success("Invoice downloaded", { description: `${invoice.number}.pdf` })
    } catch {
      toast.error("Couldn’t create the PDF", { description: "Try Print and choose “Save as PDF” instead." })
    } finally {
      setDownloading(false)
    }
  }

  // Print / Download chosen from the Billing table
  const requested = searchParams.get("do")
  useEffect(() => {
    if (!requested || !paid) return
    const t = setTimeout(() => {
      if (requested === "print") print()
      if (requested === "download") download()
      setSearchParams({ invoice: invoice._id }, { replace: true })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested, invoice._id])

  /** Records the payment: invoice paid in full, credit used, and the transactions added. */
  const pay = async ({ amount, creditApplied, bank }) => {
    await new Promise((r) => setTimeout(r, 900)) // stands in for the payment API call
    const today = nowIso().slice(0, 10)
    // Build the transactions first, then save everything in one pure update
    const newPayments = []
    const stamp = Date.now()
    if (creditApplied > 0) {
      newPayments.push({
        _id: `p-${stamp}-c`,
        number: nextPaymentNumber([...payments, ...newPayments]),
        date: today,
        status: "Succeeded",
        amount: creditApplied,
        method: { type: "credit" },
        invoiceId: invoice._id,
        invoiceNumber: invoice.number,
        refund: 0,
        description: `${invoice.description} — account credit applied`,
        provider: "Harbor (account credit)",
      })
    }
    if (amount > 0) {
      newPayments.push({
        _id: `p-${stamp}-a`,
        number: nextPaymentNumber([...payments, ...newPayments]),
        date: today,
        status: "Succeeded",
        amount,
        method: { type: "ach", last4: bank.last4, accountType: bank.accountType },
        invoiceId: invoice._id,
        invoiceNumber: invoice.number,
        refund: 0,
        description: invoice.description,
        provider: "Stripe",
        payer: bank.holderType === "business" ? bank.company : `${bank.firstName} ${bank.lastName}`,
      })
    }
    setBilling(({ invoices, payments: list, credit: cr }) => ({
      invoices: invoices.map((i) => (i._id === invoice._id ? { ...i, amountPaid: round2((Number(i.amountPaid) || 0) + amount + creditApplied), lastPaidAt: today } : i)),
      payments: [...newPayments, ...list],
      credit: { ...cr, balance: round2((cr.balance || 0) - creditApplied) },
    }))
    setReceipt({ amount, creditApplied, method: amount > 0 ? methodLabel({ type: "ach", last4: bank.last4, accountType: bank.accountType }) : "Account credit", numbers: newPayments.map((p) => p.number) })
    window.scrollTo({ top: 0, behavior: "smooth" })
    toast.success("Payment received", { description: `${invoice.number} is now paid. Thank you!` })
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/billing" className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All invoices
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/chatstasks">
              <MessageSquare /> Ask about this invoice
            </Link>
          </Button>
          {paid && (
            <>
              <Button variant="outline" size="sm" onClick={print}>
                <Printer /> Print
              </Button>
              <Button size="sm" onClick={download} disabled={downloading}>
                {downloading ? <Loader2 className="animate-spin" /> : <Download />}
                {downloading ? "Preparing PDF…" : "Download PDF"}
              </Button>
            </>
          )}
        </div>
      </div>

      {receipt && (
        <div role="status" className="flex flex-wrap items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-green-900 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-100 print:hidden">
          <CircleCheck className="mt-0.5 h-5 w-5 flex-none text-green-700 dark:text-green-300" aria-hidden="true" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">Payment received — thank you!</p>
            <p className="mt-0.5">
              {receipt.amount > 0 && `${formatMoney(receipt.amount)} from ${receipt.method}`}
              {receipt.amount > 0 && receipt.creditApplied > 0 && " and "}
              {receipt.creditApplied > 0 && `${formatMoney(receipt.creditApplied)} from account credit`}
              {` · ${receipt.numbers.join(", ")}`}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/billing?tab=payments">View payments</Link>
          </Button>
        </div>
      )}

      <InvoiceDocument ref={docRef} invoice={invoice} user={user} payments={payments} />

      {!paid && <InvoicePayment key={invoice._id} invoice={invoice} credit={credit.balance || 0} user={user} onPay={pay} />}
    </div>
  )
}
