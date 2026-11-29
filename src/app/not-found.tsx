import Link from "next/link"
import { House } from "lucide-react"

import { SidebarFooter } from "@/components/profile-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p className="bg-gradient-to-br from-violet-400 to-brand-rose bg-clip-text text-8xl font-bold text-transparent">404</p>
        <h1 className="mt-4 text-2xl font-semibold">Page Not Found!</h1>
        <p className="mt-2 text-muted-foreground">Either something went wrong or this page doesn&apos;t exist anymore.</p>
        <Button asChild className="mt-6">
          <Link href="/">
            <House /> Go to home page
          </Link>
        </Button>
        <div className="mt-12">
          <SidebarFooter />
        </div>
      </main>
    </>
  )
}
