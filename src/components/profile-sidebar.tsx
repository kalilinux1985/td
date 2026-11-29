"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, House, Images, LogOut, Mail, SquareUser, UserCog, Users } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { signOut } from "@/lib/actions/auth"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { copyrightYear, currentUser, footerLinks, siteName } from "@/lib/data"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/", label: "Feed", icon: House },
  { href: "/profile/activity", label: "Notifications", icon: Bell },
  { href: "/messaging", label: "Messages", icon: Mail },
  { href: "/profile/connections", label: "Connections", icon: Users },
  { href: "/albums", label: "Photos", icon: Images },
  { href: "/settings", label: "Settings", icon: UserCog },
  { href: "/profile", label: "Profile", icon: SquareUser },
]

export function ProfileSidebar() {
  const pathname = usePathname()

  return (
    <aside className="space-y-4">
      <Card className="gap-0 py-0">
        <CardContent className="p-5 text-center">
          <Link href="/profile" className="inline-block">
            <UserAvatar name={currentUser.name} src={currentUser.avatar} className="size-16 rounded-xl *:rounded-xl" />
          </Link>
          <h2 className="mt-3 font-semibold">
            <Link href="/profile" className="hover:text-primary">
              {currentUser.name}
            </Link>
          </h2>
          <p className="text-xs text-muted-foreground">{currentUser.title}</p>
          <p className="mt-3 text-sm text-muted-foreground">{currentUser.bio}</p>
          <div className="mt-4 grid grid-cols-3 divide-x divide-border">
            {currentUser.stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-semibold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <nav className="grid gap-0.5 text-left">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                  pathname === href && "bg-accent text-accent-foreground"
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
        </CardContent>
        <CardFooter className="justify-center border-t py-3">
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex items-center gap-2 text-sm text-brand-rose hover:underline"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </CardFooter>
      </Card>
      <SidebarFooter />
    </aside>
  )
}

export function SidebarFooter() {
  return (
    <div className="px-2 text-center text-xs text-muted-foreground">
      <nav className="flex flex-wrap justify-center gap-x-3 gap-y-1">
        {footerLinks.map((link) => (
          <Link key={link.href} href={link.href} className="hover:text-foreground">
            {link.label}
          </Link>
        ))}
      </nav>
      <p className="mt-2">
        © {copyrightYear} {siteName}
      </p>
    </div>
  )
}
