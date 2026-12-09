// import { useEffect, useState } from "react"
// import { NavLink, useLocation, useNavigate } from "react-router-dom"
// import { LogOut, Menu, Moon, Sun, User, X } from "lucide-react"
// import BrandMark from "./BrandMark"
// import { Avatar, AvatarFallback } from "./ui/avatar"
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "./ui/dropdown-menu"
// import { useAppearance } from "../context/AppearanceContext"
// import { useAuth } from "../context/AuthContext"
// import { getMenuIcon } from "../lib/icons"
// import { cn } from "../lib/utils"

// /**
//  * Top navigation bar. `menus` come from the menus collection
//  * ({ _id, label, path, icon }). `badges` maps a path to a pending count.
//  */
// export default function Header({ menus = [], badges = {} }) {
//   const { user, logout } = useAuth()
//   const { resolvedTheme, setTheme } = useAppearance() || {}
//   const isDark = resolvedTheme === "dark"
//   const navigate = useNavigate()
//   const { pathname, search } = useLocation()
//   const [menuOpen, setMenuOpen] = useState(false)

//   // Close the phone/tablet menu after moving to another page, and on Escape
//   useEffect(() => setMenuOpen(false), [pathname, search])
//   useEffect(() => {
//     if (!menuOpen) return
//     const onKey = (e) => e.key === "Escape" && setMenuOpen(false)
//     window.addEventListener("keydown", onKey)
//     return () => window.removeEventListener("keydown", onKey)
//   }, [menuOpen])

//   const pendingTotal = Object.values(badges).reduce((s, n) => s + (n || 0), 0)

//   const handleSignOut = () => {
//     logout()
//     navigate("/login")
//   }

//   return (
//     <header className="sticky top-0 z-40 bg-navy text-navy-foreground print:hidden">
//       <div className="flex w-full items-center gap-3 px-3 py-3 sm:gap-4 sm:px-6">
//         {/* Phone / tablet / small laptop: menu button */}
//         <button
//           type="button"
//           onClick={() => setMenuOpen((o) => !o)}
//           aria-expanded={menuOpen}
//           aria-controls="mobile-menu"
//           aria-label={menuOpen ? "Close menu" : "Open menu"}
//           className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white xl:hidden"
//         >
//           {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
//           {!menuOpen && pendingTotal > 0 && (
//             <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-navy" aria-hidden="true" />
//           )}
//         </button>

//         <NavLink to="/home" className="min-w-0 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
//           {/* name hides between 1280 and 1536px so the full menu fits */}
//           <BrandMark small nameClassName="hidden sm:inline xl:hidden 2xl:inline" />
//         </NavLink>

//         {/* Desktop menu (1280px and wider) */}
//         <nav aria-label="Main" className="no-scrollbar relative hidden min-w-0 flex-1 overflow-x-auto xl:block">
//           <ul className="flex items-center gap-1">
//             {menus.map((menu) => (
//               <li key={menu._id?.$oid || menu.path}>
//                 <MenuLink menu={menu} badge={badges[menu.path]} />
//               </li>
//             ))}
//           </ul>
//         </nav>

//         <div className="ml-auto flex shrink-0 items-center gap-2">
//           {setTheme && (
//             <button
//               type="button"
//               onClick={() => setTheme(isDark ? "light" : "dark")}
//               aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
//               title={isDark ? "Light mode" : "Dark mode"}
//               className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-muted transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
//             >
//               {isDark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
//             </button>
//           )}
//           <span className="hidden whitespace-nowrap text-sm text-navy-muted 2xl:inline">{user?.account?.name}</span>
//           <DropdownMenu>
//             <DropdownMenuTrigger
//               aria-label={`Account menu for ${user?.firstName} ${user?.lastName}`}
//               className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
//             >
//               <Avatar className="h-9 w-9">
//                 <AvatarFallback className="bg-slate-200 text-navy">{user?.initials}</AvatarFallback>
//               </Avatar>
//             </DropdownMenuTrigger>
//             <DropdownMenuContent align="end">
//               <DropdownMenuLabel>
//                 <span className="block font-semibold">
//                   {user?.firstName} {user?.lastName}
//                 </span>
//                 <span className="block text-muted-foreground">{user?.email}</span>
//               </DropdownMenuLabel>
//               <DropdownMenuSeparator />
//               <DropdownMenuItem onSelect={() => navigate("/settings")}>
//                 <User /> Profile & settings
//               </DropdownMenuItem>
//               <DropdownMenuItem onSelect={handleSignOut}>
//                 <LogOut /> Sign out
//               </DropdownMenuItem>
//             </DropdownMenuContent>
//           </DropdownMenu>
//         </div>
//       </div>

//       {/* Phone / tablet menu panel */}
//       {menuOpen && (
//         <>
//           <button type="button" aria-hidden="true" tabIndex={-1} onClick={() => setMenuOpen(false)} className="fixed inset-0 top-16 z-30 cursor-default bg-black/40 xl:hidden" />
//           <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full z-40 border-t border-white/10 bg-navy px-3 pb-4 pt-3 shadow-pop sm:px-6 xl:hidden">
//             <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
//               {menus.map((menu) => (
//                 <li key={menu._id?.$oid || menu.path}>
//                   <MenuLink menu={menu} badge={badges[menu.path]} large />
//                 </li>
//               ))}
//             </ul>
//             <p className="mt-3 border-t border-white/10 px-3 pt-3 text-sm text-navy-muted sm:hidden">
//               Signed in as <span className="font-medium text-white">{user?.firstName} {user?.lastName}</span> · {user?.account?.name}
//             </p>
//           </nav>
//         </>
//       )}
//     </header>
//   )
// }

// function MenuLink({ menu, badge, large = false }) {
//   const Icon = getMenuIcon(menu.icon)
//   return (
//     <NavLink
//       to={menu.path}
//       className={({ isActive }) =>
//         cn(
//           "relative flex items-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
//           large ? "h-12 px-3 text-base" : "px-2.5 py-2 text-sm",
//           isActive ? "bg-navy-active text-white" : "text-navy-muted hover:bg-white/5 hover:text-white"
//         )
//       }
//     >
//       <Icon className="h-4 w-4" aria-hidden="true" />
//       {menu.label}
//       {badge ? (
//         <span className={cn("rounded-full bg-primary px-1.5 text-xs font-bold leading-5 text-white", large ? "ml-auto" : "ml-0.5")}>
//           {badge}
//           <span className="sr-only"> pending</span>
//         </span>
//       ) : null}
//     </NavLink>
//   )
// }

import { useEffect, useState } from "react"
import { NavLink, useLocation, useNavigate } from "react-router-dom"
import { ArrowLeftRight, LogOut, Menu, Moon, Sun, User, X } from "lucide-react"
import BrandMark from "./BrandMark"
// import AccountSwitcher from "./accounts/AccountSwitcher"
import { AccountAvatar } from "./accounts/AccountList"
import { useSwitchAccount } from "./accounts/useSwitchAccount"
import { Avatar, AvatarFallback } from "./ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { useAppearance } from "../context/AppearanceContext"
import { useAuth } from "../context/AuthContext"
import { getMenuIcon } from "../lib/icons"
import { cn } from "../lib/utils"

/**
 * Top navigation bar. `menus` come from the menus collection
 * ({ _id, label, path, icon }). `badges` maps a path to a pending count.
 */
export default function Header({ menus = [], badges = {} }) {
  const { user, logout } = useAuth()
  const { resolvedTheme, setTheme } = useAppearance() || {}
  const isDark = resolvedTheme === "dark"
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const switchTo = useSwitchAccount()
  const otherAccounts = (user?.accounts || []).filter((a) => a._id !== user?.account?._id)

  // Close the phone/tablet menu after moving to another page, and on Escape
  useEffect(() => setMenuOpen(false), [pathname, search])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  const pendingTotal = Object.values(badges).reduce((s, n) => s + (n || 0), 0)

  const handleSignOut = () => {
    logout()
    navigate("/login")
  }

  return (
    <header className="sticky top-0 z-40 bg-navy text-navy-foreground print:hidden">
      <div className="flex w-full items-center gap-3 px-3 py-3 sm:gap-4 sm:px-6">
        {/* Phone / tablet / small laptop: menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white xl:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          {!menuOpen && pendingTotal > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-navy" aria-hidden="true" />
          )}
        </button>

        <NavLink to="/home" className="min-w-0 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          {/* name hides between 1280 and 1536px so the full menu fits */}
          <BrandMark small nameClassName="hidden sm:inline xl:hidden 2xl:inline" />
        </NavLink>

        {/* Desktop menu (1280px and wider) */}
        <nav aria-label="Main" className="no-scrollbar relative hidden min-w-0 flex-1 overflow-x-auto xl:block">
          <ul className="flex items-center gap-1">
            {menus.map((menu) => (
              <li key={menu._id?.$oid || menu.path}>
                <MenuLink menu={menu} badge={badges[menu.path]} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex min-w-0 shrink-0 items-center gap-1 sm:gap-2">
          {/* Account switcher — the name hides on phones and between 1280–1536px, where the menu needs the room */}
          {/* <AccountSwitcher nameClassName="hidden sm:inline xl:hidden 2xl:inline" /> */}
          {setTheme && (
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-muted transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isDark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Account menu for ${user?.firstName} ${user?.lastName}`}
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-slate-200 text-navy">{user?.initials}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <span className="block font-semibold">
                  {user?.firstName} {user?.lastName}
                </span>
                <span className="block text-muted-foreground">{user?.email}</span>
              </DropdownMenuLabel>
              {otherAccounts.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="flex items-center gap-1.5 py-1 text-xs font-medium text-muted-foreground">
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" /> Switch account
                  </DropdownMenuLabel>
                  {otherAccounts.map((a) => (
                    <DropdownMenuItem key={a._id} onSelect={() => switchTo(a._id)} className="gap-2.5">
                      <AccountAvatar account={a} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{a.name}</span>
                        <span className="block text-xs text-muted-foreground">{a.type}</span>
                      </span>
                    </DropdownMenuItem>
                  ))}
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate("/settings")}>
                <User /> Profile & settings
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={handleSignOut}>
                <LogOut /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Phone / tablet menu panel */}
      {menuOpen && (
        <>
          <button type="button" aria-hidden="true" tabIndex={-1} onClick={() => setMenuOpen(false)} className="fixed inset-0 top-16 z-30 cursor-default bg-black/40 xl:hidden" />
          <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full z-40 border-t border-white/10 bg-navy px-3 pb-4 pt-3 shadow-pop sm:px-6 xl:hidden">
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
              {menus.map((menu) => (
                <li key={menu._id?.$oid || menu.path}>
                  <MenuLink menu={menu} badge={badges[menu.path]} large />
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-white/10 px-3 pt-3 text-sm text-navy-muted sm:hidden">
              Signed in as <span className="font-medium text-white">{user?.firstName} {user?.lastName}</span> · {user?.account?.name}
            </p>
          </nav>
        </>
      )}
    </header>
  )
}

function MenuLink({ menu, badge, large = false }) {
  const Icon = getMenuIcon(menu.icon)
  return (
    <NavLink
      to={menu.path}
      className={({ isActive }) =>
        cn(
          "relative flex items-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
          large ? "h-12 px-3 text-base" : "px-2.5 py-2 text-sm",
          isActive ? "bg-navy-active text-white" : "text-navy-muted hover:bg-white/5 hover:text-white"
        )
      }
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {menu.label}
      {badge ? (
        <span className={cn("rounded-full bg-primary px-1.5 text-xs font-bold leading-5 text-white", large ? "ml-auto" : "ml-0.5")}>
          {badge}
          <span className="sr-only"> pending</span>
        </span>
      ) : null}
    </NavLink>
  )
}