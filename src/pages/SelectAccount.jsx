import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { LogOut } from "lucide-react"
import AccountList from "../components/accounts/AccountList"
import AuthShell from "../components/AuthShell"
import { lastAccountFor, useAuth } from "../context/AuthContext"
import { useData } from "../context/DataContext"
import { HOME_PATH } from "../config"

/** After signing in (or up) with an email that can open several accounts: pick one. */
export default function SelectAccount() {
  const { user, isAuthenticated, switchAccount, logout } = useAuth()
  const { pendingByAccount = {} } = useData()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || HOME_PATH

  if (!isAuthenticated) return <Navigate to="/login" replace />
  const accounts = user.accounts || []
  const lastUsed = lastAccountFor(user.email, accounts)

  const choose = (id) => {
    if (switchAccount(id)) navigate(from, { replace: true })
  }

  return (
    <AuthShell
      mobileIntro={`${user.email} can open ${accounts.length} accounts.`}
      panel={
        <>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">One sign-in, all your accounts.</h2>
          <p className="mt-6 text-lg leading-relaxed text-navy-muted">
            Your business, your personal taxes and any trusts each keep their own documents, chats, organizers and invoices. Switch between them any time
            from the top bar.
          </p>
        </>
      }
    >
      <h1 className="text-3xl font-extrabold tracking-tight">Choose an account</h1>
      <p className="mt-1.5 text-muted-foreground">
        <span className="font-medium text-foreground">{user.email}</span> can open {accounts.length} accounts. You can switch any time.
      </p>

      <div className="mt-7">
        <AccountList accounts={accounts} pending={pendingByAccount} lastUsedId={lastUsed?._id} onChoose={choose} mode="choose" />
      </div>

      <button
        type="button"
        onClick={() => {
          logout()
          navigate("/login", { replace: true })
        }}
        className="mx-auto mt-7 flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-2 hover:underline"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" /> Use a different email
      </button>
    </AuthShell>
  )
}
