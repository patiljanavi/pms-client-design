import { useCallback } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "../ui/sonner"
import { useAuth } from "../../context/AuthContext"

/**
 * Switch to another account on the same email and stay on the same menu page
 * (any open invoice, chat or organizer is closed, since it belongs to the old account).
 */
export function useSwitchAccount() {
  const { user, switchAccount } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return useCallback(
    (accountId, { to } = {}) => {
      if (accountId === user?.account?._id) return
      const account = switchAccount(accountId)
      if (!account) return
      navigate(to || pathname, { replace: true })
      toast.success(`Switched to ${account.name}`, { description: `${account.type} account · ${user.email}` })
    },
    [user, switchAccount, navigate, pathname]
  )
}
