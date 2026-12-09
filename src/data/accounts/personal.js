/** Sample data for the "Grace Okafor" (Individual) account — personal taxes. */
import { STANDARD_TERMS } from "../clientProposals"
import { TAX_ORGANIZER_SECTIONS } from "../clientOrganizers"
import { withProgress } from "../../lib/organizer"
import { proposalName, proposalTotals } from "../../lib/proposal"

const ava = { name: "Ava Thompson", role: "Senior accountant", initials: "AT" }
const folder = (id, name, children = [], extra = {}) => ({ id, type: "folder", name, children, ...extra })
const file = (id, name, size, updatedAt, addedBy, action) => ({
  id,
  type: "file",
  name,
  size,
  mime: name.endsWith(".pdf") ? "application/pdf" : "image/jpeg",
  updatedAt,
  addedBy,
  ...(action && { action }),
})

const proposals = [
  {
    _id: "pp-1",
    type: "Engagement letter",
    status: "Awaiting signature",
    sentBy: "Ava Thompson",
    sentAt: "2026-11-15",
    dueDate: "2026-11-28",
    chatId: "pc-1",
    general: {
      proposalName: "2026 individual tax engagement letter",
      teamMembers: [ava],
      introductionEnabled: true,
      termsEnabled: true,
      servicesEnabled: true,
      paymentsEnabled: false,
      skipStepper: false,
    },
    introduction: {
      title: "Welcome",
      content: "<p>Thanks for trusting us with your <strong>personal tax return</strong> again this year. This letter covers your 2026 federal and state returns.</p>",
    },
    terms: { title: "Terms of engagement", content: STANDARD_TERMS },
    services: {
      invoices: [],
      itemizedData: {
        rows: [
          { id: "r1", service: "2026 individual tax return", description: "Federal and one state return", quantity: 1, rate: 1700, tax: 0 },
          { id: "r2", service: "Schedule E – rental income", description: "One property", quantity: 1, rate: 250, tax: 0 },
        ],
      },
      notes: "A $900 deposit is billed when you sign.",
    },
    payments: { methods: [], requireOnSign: false, schedule: "", notes: "" },
  },
]

export const personalData = {
  accountant: { _id: "6877700101bec95e479eb201", name: "Ava Thompson", initials: "AT", role: "Senior accountant", email: "ava.thompson@harbor.example" },
  recentlyCompleted: [
    { _id: "prc-1", title: "Paid INV-1988 · $1,700.00", date: "2026-04-02" },
    { _id: "prc-2", title: "Signed 2025 e-file authorization", date: "2026-03-28" },
  ],
  documents: [
    { _id: "preq-1", name: "Mortgage statement (Form 1098)", folder: "2026 tax return", folderId: "pf-c-tax", requestedBy: "Ava Thompson", status: "Requested" },
  ],
  folders: [
    folder(
      "pf-client",
      "Client Uploaded Documents",
      [
        folder("pf-c-tax", "2026 tax return", [file("pf-w2", "W-2 Okafor Holdings 2026.pdf", 182000, "2026-11-12", "Grace Okafor")]),
        folder("pf-c-medical", "Medical receipts", [file("pf-med-1", "Pharmacy receipts 2026.pdf", 210000, "2026-10-30", "Grace Okafor")]),
      ],
      { locked: true }
    ),
    folder(
      "pf-firm",
      "Firm Documents Shared with Client",
      [
        folder("pf-s-returns", "Tax returns", [file("pf-2025", "2025 individual return – filed copy.pdf", 1520000, "2026-04-10", "Ava Thompson")]),
        file("pf-est", "2026 estimated tax vouchers.pdf", 96000, "2026-11-13", "Ava Thompson", {
          type: "approval",
          status: "pending",
          requestedBy: "Ava Thompson",
          requestedAt: "2026-11-13",
          dueDate: "2026-12-01",
          note: "These are your Q4 estimated payments. Please check the amounts before we schedule them.",
        }),
      ],
      { locked: true }
    ),
    folder("pf-private", "Private", [file("pf-p-1", "Planning notes – Grace.docx", 32000, "2026-11-02", "Ava Thompson")], { locked: true }),
  ],
  chats: [
    {
      _id: "pc-1",
      subject: "Your 2026 personal return",
      participants: [{ name: "Ava Thompson", initials: "AT", role: "Senior accountant" }],
      unread: 1,
      tasks: [
        { _id: "ptk-1", title: "Upload your mortgage statement (Form 1098)", dueDate: "2026-12-05", done: false },
        { _id: "ptk-2", title: "Confirm Chidi is still your dependent", dueDate: "2026-11-30", done: false },
      ],
      messages: [
        { _id: "pm-1", sender: "firm", senderName: "Ava Thompson", type: "text", text: "Hi Grace — starting on your personal return. I’ve added two small tasks on the right.", sentAt: "2026-11-15T09:40:00" },
        { _id: "pm-2", sender: "firm", senderName: "Ava Thompson", type: "text", text: "Is Chidi still living with you full time this year?", sentAt: "2026-11-16T08:20:00" },
      ],
    },
  ],
  organizers: [
    withProgress({
      _id: "porg-1",
      name: "2026 personal tax organizer",
      description: "Personal details, income, home office and donations.",
      year: 2026,
      dueDate: "2026-12-05",
      status: "In progress",
      chatId: "pc-1",
      sections: TAX_ORGANIZER_SECTIONS,
      copies: { "s-dependents": 0 },
      answers: { "q-name": "Grace Adaeze Okafor", "q-dob": "1986-03-14", "q-status": "Single", "q-has-deps": "Yes", "q-dep-name": "Chidi Okafor" },
      updatedAt: "2026-11-15T21:10:00",
    }),
  ],
  proposals: proposals.map((p) => ({ ...p, name: proposalName(p), amount: proposalTotals(p).total })),
  invoices: [
    {
      _id: "pinv-2011",
      number: "INV-2011",
      description: "2026 individual tax return — deposit",
      postedAt: "2026-11-15",
      dueDate: "2026-12-01",
      lineItems: [{ id: "l1", service: "Tax return deposit", description: "50% of the 2026 individual return fee", quantity: 1, rate: 900 }],
      total: 900,
      amountPaid: 0,
      lastPaidAt: null,
    },
    {
      _id: "pinv-1988",
      number: "INV-1988",
      description: "2025 individual tax return",
      postedAt: "2026-03-20",
      dueDate: "2026-04-05",
      lineItems: [{ id: "l1", service: "2025 individual tax return", description: "Federal and one state return", quantity: 1, rate: 1700 }],
      total: 1700,
      amountPaid: 1700,
      lastPaidAt: "2026-04-02",
    },
  ],
  payments: [
    { _id: "pp-2040", number: "PMT-2040", date: "2026-04-02", status: "Succeeded", amount: 1700, method: { type: "card", brand: "Visa", last4: "4242" }, invoiceId: "pinv-1988", invoiceNumber: "INV-1988", refund: 0, description: "2025 individual tax return", provider: "Stripe" },
  ],
  credit: { balance: 0 },
}
