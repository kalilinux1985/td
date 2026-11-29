import { Suspense } from "react"

import { ChatDrawerLoader } from "@/components/chat-drawer-loader"
import { CurrentUserScope } from "@/components/current-user-scope"
import { SiteHeader } from "@/components/site-header"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense>
      <CurrentUserScope>
        <SiteHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
        <Suspense>
          <ChatDrawerLoader />
        </Suspense>
      </CurrentUserScope>
    </Suspense>
  )
}
