/** The signed-in client and the accountant assigned to them. */
export const clientUser = {
  _id: "6877700101bec95e479eb001",
  firstName: "Grace",
  lastName: "Okafor",
  email: "grace@okaforholdings.com",
  initials: "GO",
  phone: "(555) 014-2290",
  // accounts / account are set at sign-in from the email (see data/accounts and AuthContext)
}

export const assignedAccountant = {
  _id: "6877700101bec95e479eb201",
  name: "Ava Thompson",
  initials: "AT",
  role: "Senior accountant",
  email: "ava.thompson@harbor.example",
}

/** Shown on Register: who invited this client. */
export const invitation = {
  invitedBy: "Ava Thompson",
  accountId: "6877700101bec95e479eb101", // the account the invitation is for (opened first by default)
  accountName: "Okafor Holdings",
  email: "grace@okaforholdings.com",
  firstName: "Grace",
  lastName: "Okafor",
}
