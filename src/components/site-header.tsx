"use client"

import Image from "next/image"
import Link from "next/link"
import {
  Bell,
  LogOut,
  Menu,
  MessagesSquare,
  Search,
  Settings,
  SquareUser,
} from "lucide-react"

import { NotificationsMenu } from "@/components/notifications-menu"
import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { signOut } from "@/lib/actions/auth"
import { useCurrentUser } from "@/components/current-user"
import { categories, siteName } from "@/lib/data"

function SearchBox({ className }: { className?: string }) {
  return (
    <form role="search" className={className} onSubmit={(e) => e.preventDefault()}>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" placeholder="Search..." aria-label="Search" className="h-9 rounded-full pl-9" />
      </div>
    </form>
  )
}

export function SiteHeader() {
  const me = useCurrentUser()
  const displayName = me?.name ?? "Guest"
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{siteName}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-5 px-4 pb-6">
              <SearchBox />
              {categories.map((category) => (
                <div key={category.label}>
                  <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {category.label}
                  </p>
                  <ul className="grid gap-1">
                    {category.items.map((item) => (
                      <li key={item}>
                        {/* Category pages don't exist yet. */}
                        <a href="#" className="block rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground">
                          {item}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={`${siteName} home`}>
          <Image src="/images/logo.svg" alt="" width={32} height={32} priority />
          <span className="hidden font-semibold tracking-tight sm:inline">{siteName}</span>
        </Link>

        <SearchBox className="hidden w-56 md:block xl:w-64" />

        <NavigationMenu viewport={false} className="hidden lg:flex">
          <NavigationMenuList>
            {categories.map((category) => (
              <NavigationMenuItem key={category.label}>
                <NavigationMenuTrigger className="bg-transparent px-2.5 text-[13px]">
                  {category.label}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-52 gap-0.5 p-1">
                    {category.items.map((item) => (
                      <li key={item}>
                        <NavigationMenuLink asChild>
                          <a href="#">{item}</a>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="secondary" size="icon-lg" asChild>
            <Link href="/messaging" aria-label="Messages">
              <MessagesSquare />
            </Link>
          </Button>

          <NotificationsMenu>
            <Button variant="secondary" size="icon-lg" aria-label="Notifications" className="relative">
              <Bell />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-brand-rose ring-2 ring-secondary" />
            </Button>
          </NotificationsMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu">
                <UserAvatar name={displayName} src={me?.avatar} className="size-9" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="flex items-center gap-3 py-2">
                <UserAvatar name={displayName} src={me?.avatar} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{me?.title ?? ""}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <SquareUser /> View profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings /> Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => void signOut()}>
                <LogOut /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
