/**
 * Invoices, payments and account credit for the client (see lib/billing.js for the shapes).
 * Status (Paid / Partially paid / Due / Overdue) is worked out from total, amountPaid and dueDate.
 */
const li = (id, service, description, quantity, rate) => ({ id, service, description, quantity, rate })

export const clientInvoices = [
  {
    _id: "inv-1005",
    number: "INV-1005",
    description: "Year-end tax planning",
    postedAt: "2026-11-14",
    dueDate: "2026-12-14",
    lineItems: [li("l1", "Year-end tax planning meeting", "60-minute call with Ava Thompson", 1, 450), li("l2", "Q4 estimated tax calculation", "Federal and state", 1, 150)],
    total: 600,
    amountPaid: 0,
    lastPaidAt: null,
  },
  {
    _id: "inv-1002",
    number: "INV-1002",
    description: "October bookkeeping",
    postedAt: "2026-11-10",
    dueDate: "2026-11-20",
    lineItems: [
      li("l1", "Monthly bookkeeping", "October 2026 · up to 300 transactions", 1, 450),
      li("l2", "Payroll processing", "Two pay runs", 2, 120),
      li("l3", "Sales tax filing", "October return", 1, 52.8),
    ],
    total: 742.8,
    amountPaid: 0,
    lastPaidAt: null,
  },
  {
    _id: "inv-0995",
    number: "INV-0995",
    description: "Q3 sales tax filing",
    postedAt: "2026-10-01",
    dueDate: "2026-10-31",
    lineItems: [li("l1", "Q3 sales tax returns", "Two states", 2, 190)],
    total: 380,
    amountPaid: 200,
    lastPaidAt: "2026-10-20",
  },
  {
    _id: "inv-0998",
    number: "INV-0998",
    description: "September bookkeeping",
    postedAt: "2026-10-10",
    dueDate: "2026-10-20",
    lineItems: [li("l1", "Monthly bookkeeping", "September 2026 · up to 300 transactions", 1, 450)],
    total: 450,
    amountPaid: 450,
    lastPaidAt: "2026-11-02",
  },
  {
    _id: "inv-0991",
    number: "INV-0991",
    description: "Payroll setup",
    postedAt: "2026-09-30",
    dueDate: "2026-10-10",
    lineItems: [li("l1", "Payroll setup", "One-time · up to 5 employees", 1, 360)],
    total: 360,
    amountPaid: 360,
    lastPaidAt: "2026-10-03",
  },
  {
    _id: "inv-0984",
    number: "INV-0984",
    description: "August bookkeeping",
    postedAt: "2026-09-10",
    dueDate: "2026-09-20",
    lineItems: [li("l1", "Monthly bookkeeping", "August 2026 · up to 300 transactions", 1, 450)],
    total: 450,
    amountPaid: 450,
    lastPaidAt: "2026-09-15",
  },
]

const card = (brand, last4) => ({ type: "card", brand, last4 })
const ach = (last4, accountType = "checking") => ({ type: "ach", last4, accountType })

export const clientPayments = [
  { _id: "p-1048", number: "PMT-1048", date: "2026-11-02", status: "Succeeded", amount: 450, method: ach("6789"), invoiceId: "inv-0998", invoiceNumber: "INV-0998", refund: 0, description: "September bookkeeping", provider: "Stripe" },
  { _id: "p-1041", number: "PMT-1041", date: "2026-10-20", status: "Succeeded", amount: 200, method: card("Visa", "4242"), invoiceId: "inv-0995", invoiceNumber: "INV-0995", refund: 0, description: "Q3 sales tax filing — part payment", provider: "Stripe" },
  { _id: "p-1037", number: "PMT-1037", date: "2026-10-03", status: "Succeeded", amount: 360, method: ach("6789"), invoiceId: "inv-0991", invoiceNumber: "INV-0991", refund: 0, description: "Payroll setup", provider: "Stripe" },
  { _id: "p-1030", number: "PMT-1030", date: "2026-09-15", status: "Partially refunded", amount: 500, method: card("Visa", "4242"), invoiceId: "inv-0984", invoiceNumber: "INV-0984", refund: 50, description: "August bookkeeping — $50 overpayment refunded", provider: "Stripe" },
  { _id: "p-1029", number: "PMT-1029", date: "2026-09-14", status: "Failed", amount: 450, method: ach("1122", "savings"), invoiceId: "inv-0984", invoiceNumber: "INV-0984", refund: 0, description: "August bookkeeping", provider: "Stripe", failureReason: "Insufficient funds" },
  { _id: "p-1022", number: "PMT-1022", date: "2026-08-28", status: "Refunded", amount: 150, method: card("Mastercard", "5100"), invoiceId: null, invoiceNumber: null, refund: 150, description: "Retainer — refunded as account credit", provider: "Stripe" },
]

/** Account credit the client can apply to any invoice. */
export const clientCredit = { balance: 150, note: "From your August retainer refund" }
