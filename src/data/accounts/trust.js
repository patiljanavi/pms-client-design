/** Sample data for the "Okafor Family Trust" account — a quieter account with little pending. */
import { STANDARD_TERMS } from "../clientProposals"
import { proposalName, proposalTotals } from "../../lib/proposal"

const ava = { name: "Ava Thompson", role: "Senior accountant", initials: "AT" }
const folder = (id, name, children = [], extra = {}) => ({ id, type: "folder", name, children, ...extra })
const file = (id, name, size, updatedAt, addedBy) => ({ id, type: "file", name, size, mime: "application/pdf", updatedAt, addedBy })

const proposals = [
  {
    _id: "tp-1",
    type: "Engagement letter",
    status: "Signed",
    sentBy: "Ava Thompson",
    sentAt: "2026-01-10",
    dueDate: null,
    chatId: "tc-1",
    signature: { name: "Grace Okafor", signedAt: "2026-01-12T10:05:00", paymentMethod: null },
    general: {
      proposalName: "2026 trust engagement letter",
      teamMembers: [ava],
      introductionEnabled: false,
      termsEnabled: true,
      servicesEnabled: true,
      paymentsEnabled: false,
      skipStepper: true,
    },
    introduction: { title: "", content: "" },
    terms: { title: "Terms of engagement", content: STANDARD_TERMS },
    services: {
      invoices: [],
      itemizedData: {
        rows: [
          { id: "r1", service: "Trust tax return (Form 1041)", description: "Federal and one state", quantity: 1, rate: 1200, tax: 0 },
          { id: "r2", service: "Quarterly trust accounting", description: "Per quarter", quantity: 4, rate: 350, tax: 0 },
        ],
      },
      notes: "",
    },
    payments: { methods: [], requireOnSign: false, schedule: "", notes: "" },
  },
]

export const trustData = {
  accountant: { _id: "6877700101bec95e479eb201", name: "Ava Thompson", initials: "AT", role: "Senior accountant", email: "ava.thompson@harbor.example" },
  recentlyCompleted: [
    { _id: "trc-1", title: "Paid INV-3004 · $1,200.00", date: "2026-04-08" },
    { _id: "trc-2", title: "Signed 2026 trust engagement letter", date: "2026-01-12" },
  ],
  documents: [],
  folders: [
    folder("tf-client", "Client Uploaded Documents", [file("tf-deed", "Trust agreement.pdf", 880000, "2025-12-02", "Grace Okafor")], { locked: true }),
    folder(
      "tf-firm",
      "Firm Documents Shared with Client",
      [folder("tf-returns", "Tax returns", [file("tf-1041", "2025 Form 1041 – filed copy.pdf", 640000, "2026-04-10", "Ava Thompson")])],
      { locked: true }
    ),
    folder("tf-private", "Private", [file("tf-p-1", "Trust review notes.docx", 21000, "2026-04-02", "Ava Thompson")], { locked: true }),
  ],
  chats: [
    {
      _id: "tc-1",
      subject: "2025 trust return filed",
      participants: [{ name: "Ava Thompson", initials: "AT", role: "Senior accountant" }],
      unread: 0,
      tasks: [{ _id: "ttk-1", title: "Send the trust’s 2025 bank statements", dueDate: "2026-03-01", done: true }],
      messages: [
        { _id: "tm-1", sender: "firm", senderName: "Ava Thompson", type: "text", text: "The trust’s 2025 return is filed. A copy is in Firm Documents → Tax returns.", sentAt: "2026-04-10T15:30:00" },
        { _id: "tm-2", sender: "client", senderName: "Grace Okafor", type: "text", text: "Thank you, Ava!", sentAt: "2026-04-10T16:02:00", read: true },
      ],
    },
  ],
  organizers: [],
  proposals: proposals.map((p) => ({ ...p, name: proposalName(p), amount: proposalTotals(p).total })),
  invoices: [
    {
      _id: "tinv-3010",
      number: "INV-3010",
      description: "Trust accounting — Q3 2026",
      postedAt: "2026-10-05",
      dueDate: "2026-12-10",
      lineItems: [{ id: "l1", service: "Quarterly trust accounting", description: "Q3 2026", quantity: 1, rate: 350 }],
      total: 350,
      amountPaid: 0,
      lastPaidAt: null,
    },
    {
      _id: "tinv-3004",
      number: "INV-3004",
      description: "2025 trust return (Form 1041)",
      postedAt: "2026-03-25",
      dueDate: "2026-04-10",
      lineItems: [{ id: "l1", service: "Trust tax return (Form 1041)", description: "Federal and one state", quantity: 1, rate: 1200 }],
      total: 1200,
      amountPaid: 1200,
      lastPaidAt: "2026-04-08",
    },
  ],
  payments: [
    { _id: "tp-3021", number: "PMT-3021", date: "2026-04-08", status: "Succeeded", amount: 1200, method: { type: "ach", last4: "4410", accountType: "checking" }, invoiceId: "tinv-3004", invoiceNumber: "INV-3004", refund: 0, description: "2025 trust return", provider: "Stripe" },
  ],
  credit: { balance: 75, note: "Overpayment on INV-2990" },
}
