import { Suspense } from "react"

import { ChatDrawer } from "@/components/chat-drawer"
import { SiteHeader } from "@/components/site-header"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
      <Suspense>
        <ChatDrawer />
      </Suspense>
    </>
  )
}
