/**
 * Client accounts. One person (one email) can open several accounts — e.g. their company,
 * their personal taxes and a family trust — and switch between them. Each account has its own data.
 *
 * account: { _id, name, type: "Business" | "Individual" | "Trust", role, initials }
 */
export const clientAccounts = [
  { _id: "6877700101bec95e479eb101", name: "Okafor Holdings", type: "Business", role: "Owner", initials: "OH" },
  { _id: "6877700101bec95e479eb102", name: "Grace Okafor", type: "Individual", role: "Personal taxes", initials: "GO" },
  { _id: "6877700101bec95e479eb103", name: "Okafor Family Trust", type: "Trust", role: "Trustee", initials: "OT" },
]

const [HOLDINGS, PERSONAL, TRUST] = clientAccounts.map((a) => a._id)
export const ACCOUNT_IDS = { HOLDINGS, PERSONAL, TRUST }

/** Which accounts each email can open (lower-case emails). */
const accountsByEmail = {
  "grace@okaforholdings.com": [HOLDINGS, PERSONAL, TRUST],
  "daniel@okaforholdings.com": [HOLDINGS], // an email with one account goes straight in
}

/**
 * Accounts for an email. Dummy sign-in accepts any email, so an unknown email gets
 * Grace's three sample accounts (so you can try switching). Replace with your API.
 */
export function accountsForEmail(email = "") {
  const ids = accountsByEmail[email.trim().toLowerCase()] || [HOLDINGS, PERSONAL, TRUST]
  return ids.map((id) => clientAccounts.find((a) => a._id === id)).filter(Boolean)
}
