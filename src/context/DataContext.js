import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { API_URL } from "../config"
import { useAuth } from "./AuthContext"
import menusData from "../data/menus"
import { ACCOUNT_IDS } from "../data/accounts"
import { personalData } from "../data/accounts/personal"
import { trustData } from "../data/accounts/trust"
import { assignedAccountant } from "../data/clientProfile"
import { recentlyCompleted } from "../data/recentlyCompleted"
import { clientDocuments } from "../data/clientDocuments"
import { clientFolders } from "../data/clientFolders"
import { clientChats } from "../data/clientChats"
import { clientOrganizers } from "../data/clientOrganizers"
import { clientProposals } from "../data/clientProposals"
import { clientCredit, clientInvoices, clientPayments } from "../data/clientInvoices"
import { notificationSettings } from "../data/notificationSettings"
import { getMenuBadges } from "../lib/pending"

const DataContext = createContext(null)

/**
 * Dummy data per account (keyed by account _id). Every account has the same keys,
 * which match the API endpoints below. Menus are shared by all accounts.
 */
const dummyByAccount = {
  [ACCOUNT_IDS.HOLDINGS]: {
    accountant: assignedAccountant,
    recentlyCompleted,
    documents: clientDocuments,
    folders: clientFolders,
    chats: clientChats,
    organizers: clientOrganizers,
    proposals: clientProposals,
    invoices: clientInvoices,
    payments: clientPayments,
    credit: clientCredit,
    notificationSettings,
  },
  [ACCOUNT_IDS.PERSONAL]: { ...personalData, notificationSettings },
  [ACCOUNT_IDS.TRUST]: { ...trustData, notificationSettings },
}
const ACCOUNT_KEYS = Object.keys(dummyByAccount[ACCOUNT_IDS.HOLDINGS])
const EMPTY = { recentlyCompleted: [], documents: [], folders: [], chats: [], organizers: [], proposals: [], invoices: [], payments: [], credit: { balance: 0 } }

/**
 * With REACT_APP_API_URL set, menus come from GET {API_URL}/menus and each account's data from
 * GET {API_URL}/accounts/{accountId}/{key} (e.g. /accounts/6877…/invoices). Without it, the dummy data above is used.
 */
async function loadAccount(accountId) {
  const entries = await Promise.all(
    ACCOUNT_KEYS.map(async (key) => {
      const res = await fetch(`${API_URL}/accounts/${accountId}/${key}`, { credentials: "include" })
      if (!res.ok) throw new Error(`Could not load ${key} (${res.status})`)
      return [key, await res.json()]
    })
  )
  return Object.fromEntries(entries)
}

export function DataProvider({ children }) {
  const { user } = useAuth()
  const accountId = user?.account?._id || null

  const [menus, setMenus] = useState(() => (API_URL ? [] : menusData))
  const [byAccount, setByAccount] = useState(() => (API_URL ? {} : dummyByAccount))
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [error, setError] = useState(null)

  // The setters below always change the account that's open right now
  const accountRef = useRef(accountId)
  accountRef.current = accountId
  const setData = useCallback(
    (change) =>
      setByAccount((all) => {
        const id = accountRef.current
        if (!id) return all
        return { ...all, [id]: change(all[id] || EMPTY) }
      }),
    []
  )

  // API: menus once, then each account's data the first time it's opened
  useEffect(() => {
    if (!API_URL) return
    fetch(`${API_URL}/menus`, { credentials: "include" })
      .then((r) => r.json())
      .then(setMenus)
      .catch((err) => setError(err.message))
  }, [])
  useEffect(() => {
    if (!API_URL || !accountId || byAccount[accountId]) return
    let active = true
    setLoading(true)
    loadAccount(accountId)
      .then((d) => active && setByAccount((all) => ({ ...all, [accountId]: d })))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [accountId, byAccount])

  const data = (accountId && byAccount[accountId]) || EMPTY

  /** Pending count per account (for the account switcher). Counts only accounts already loaded. */
  const pendingByAccount = useMemo(() => {
    const out = {}
    Object.entries(byAccount).forEach(([id, d]) => {
      // same numbers as the menu badges: unread chats + open invoices, proposals, organizers, documents
      out[id] = Object.values(getMenuBadges(d)).reduce((sum, n) => sum + (n || 0), 0)
    })
    return out
  }, [byAccount])

  /** Update chats (new messages, read state, ticked tasks). Accepts a value or an updater function. */
  const setChats = useCallback(
    (next) => setData((d) => ({ ...d, chats: typeof next === "function" ? next(d.chats || []) : next })),
    [setData]
  )

  /** Update organizers (answers saved as you go, submitting). Value or updater function. */
  const setOrganizers = useCallback(
    (next) => setData((d) => ({ ...d, organizers: typeof next === "function" ? next(d.organizers || []) : next })),
    [setData]
  )

  /** Update proposals (signing). Value or updater function. */
  const setProposals = useCallback(
    (next) => setData((d) => ({ ...d, proposals: typeof next === "function" ? next(d.proposals || []) : next })),
    [setData]
  )

  /** Update the folder tree (upload, new folder, rename, move, delete). Value or updater function. */
  const setFolders = useCallback(
    (next) => setData((d) => ({ ...d, folders: typeof next === "function" ? next(d.folders || []) : next })),
    [setData]
  )

  /** Update document requests (mark received after upload). */
  const setDocuments = useCallback(
    (next) => setData((d) => ({ ...d, documents: typeof next === "function" ? next(d.documents || []) : next })),
    [setData]
  )

  /** Billing: update invoices, payments and account credit together after a payment. */
  const setBilling = useCallback(
    (change) =>
      setData((d) => {
        const next = change({ invoices: d.invoices || [], payments: d.payments || [], credit: d.credit || { balance: 0 } })
        return { ...d, ...next }
      }),
    [setData]
  )

  const value = useMemo(
    () => ({ menus, ...data, pendingByAccount, setChats, setOrganizers, setProposals, setFolders, setDocuments, setBilling, loading, error }),
    [menus, data, pendingByAccount, setChats, setOrganizers, setProposals, setFolders, setDocuments, setBilling, loading, error]
  )
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error("useData must be used inside <DataProvider>")
  return ctx
}
