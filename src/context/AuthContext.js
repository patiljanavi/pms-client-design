import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { clientUser } from "../data/clientProfile"
import { accountsForEmail } from "../data/accounts"

const AuthContext = createContext(null)
const STORAGE_KEY = "client-portal-auth"
const lastAccountKey = (email) => `client-portal-last-account:${(email || "").toLowerCase()}`

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const stored = JSON.parse(raw)
    // Sessions saved before accounts existed: add the account list, keep the account they were in
    if (!Array.isArray(stored.accounts)) {
      const accounts = accountsForEmail(stored.email)
      stored.accounts = accounts
      stored.account = accounts.find((a) => a._id === stored.account?._id) || (accounts.length === 1 ? accounts[0] : null)
    }
    return stored
  } catch {
    return null
  }
}

/** Saves the session where it already lives ("Keep me signed in" → localStorage, else this tab only). */
function saveUser(user, remember) {
  try {
    const useLocal = remember ?? Boolean(localStorage.getItem(STORAGE_KEY))
    ;(useLocal ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(user))
  } catch {
    /* storage unavailable — the session still works until the tab closes */
  }
}

/** The account this email used last, if it can still open it. */
export function lastAccountFor(email, accounts) {
  try {
    const id = localStorage.getItem(lastAccountKey(email))
    return accounts.find((a) => a._id === id) || null
  } catch {
    return null
  }
}

/**
 * user = { …profile, accounts: [every account this email can open], account: the open one | null }
 * account is null right after signing in with several accounts → RequireAuth sends them to /select-account.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  /** Dummy sign-in: any email + password works. Replace the body with your login API call. */
  const login = useCallback(async ({ email, remember }) => {
    const accounts = accountsForEmail(email)
    const signedIn = {
      ...clientUser,
      email: email || clientUser.email,
      accounts,
      account: accounts.length === 1 ? accounts[0] : null, // several → choose next
    }
    setUser(signedIn)
    saveUser(signedIn, remember)
    return signedIn
  }, [])

  /** Dummy registration. accountId = the account to open first (from the sign-up page). */
  const register = useCallback(async ({ firstName, lastName, email, accountId }) => {
    const accounts = accountsForEmail(email)
    const created = {
      ...clientUser,
      firstName,
      lastName,
      email,
      initials: `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase(),
      accounts,
      account: accounts.find((a) => a._id === accountId) || (accounts.length === 1 ? accounts[0] : null),
    }
    setUser(created)
    saveUser(created, false)
    return created
  }, [])

  /** Open another account on the same email. Returns the account, or null if this email can't open it. */
  const switchAccount = useCallback(
    (accountId) => {
      const account = user?.accounts?.find((a) => a._id === accountId)
      if (!account) return null
      const next = { ...user, account }
      setUser(next)
      saveUser(next)
      try {
        localStorage.setItem(lastAccountKey(user.email), account._id)
      } catch {
        /* ignore */
      }
      return account
    },
    [user]
  )

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      needsAccount: Boolean(user && !user.account),
      login,
      register,
      switchAccount,
      logout,
    }),
    [user, login, register, switchAccount, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}
