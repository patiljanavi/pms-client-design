import { daysUntil } from "./dates"

/**
 * Billing helpers.
 *
 * invoice: { _id, number, description, postedAt, dueDate, lineItems: [{ id, service, description, quantity, rate }],
 *            total, amountPaid, lastPaidAt, notes }
 * payment: { _id, number, date, status, amount, method: { type, brand?, last4? }, invoiceId, invoiceNumber,
 *            refund, description, provider, failureReason? }
 * Status is worked out from the numbers (see invoiceStatus), so it never disagrees with them.
 */

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100

export const lineTotal = (li) => round2((Number(li.quantity) || 0) * (Number(li.rate) || 0))
export const invoiceTotal = (inv) => round2(inv.total ?? (inv.lineItems || []).reduce((s, li) => s + lineTotal(li), 0))
export const invoiceBalance = (inv) => Math.max(0, round2(invoiceTotal(inv) - (Number(inv.amountPaid) || 0)))

/** "Paid" | "Partially paid" | "Overdue" | "Due" */
export function invoiceStatus(inv) {
  const balance = invoiceBalance(inv)
  if (balance <= 0) return "Paid"
  if (inv.dueDate && daysUntil(inv.dueDate) < 0) return "Overdue"
  if ((Number(inv.amountPaid) || 0) > 0) return "Partially paid"
  return "Due"
}

export const INVOICE_STATUS_VARIANT = { Paid: "success", "Partially paid": "info", Due: "warning", Overdue: "danger" }
export const PAYMENT_STATUS_VARIANT = {
  Succeeded: "success",
  Processing: "info",
  Failed: "danger",
  Refunded: "neutral",
  "Partially refunded": "warning",
}

export const isOpen = (inv) => invoiceBalance(inv) > 0

/** "Visa •• 4242", "Checking •• 6789", "Account credit" */
export function methodLabel(m) {
  if (!m) return "—"
  if (m.type === "card") return `${m.brand || "Card"} •• ${m.last4}`
  if (m.type === "ach") return `${m.accountType === "savings" ? "Savings" : "Checking"} •• ${m.last4}`
  if (m.type === "credit") return "Account credit"
  return m.label || "—"
}

/**
 * US bank routing (ABA) number check: 9 digits and the ABA checksum.
 * 3×(d1+d4+d7) + 7×(d2+d5+d8) + (d3+d6+d9) must be a multiple of 10.
 */
export function isValidRoutingNumber(value) {
  const d = String(value || "").replace(/\D/g, "")
  if (d.length !== 9) return false
  const n = d.split("").map(Number)
  const sum = 3 * (n[0] + n[3] + n[6]) + 7 * (n[1] + n[4] + n[7]) + (n[2] + n[5] + n[8])
  return sum % 10 === 0
}

export const isValidAccountNumber = (value) => /^\d{4,17}$/.test(String(value || "").replace(/\s/g, ""))

/** Next number after the highest PMT-#### so far. */
export function nextPaymentNumber(payments = []) {
  const max = payments.reduce((m, p) => {
    const n = Number(String(p.number).replace(/\D/g, ""))
    return Number.isFinite(n) && n > m ? n : m
  }, 1000)
  return `PMT-${max + 1}`
}
