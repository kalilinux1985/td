import { Suspense } from "react"

import { ProfileAside } from "@/components/profile-aside"
import { ProfileHeader } from "@/components/profile-header"

export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  return (
    <div className="space-y-6">
      <Suspense>
        <ProfileHeader />
      </Suspense>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">{children}</div>
        <div className="lg:col-span-4">
          <ProfileAside />
        </div>
      </div>
    </div>
  )
}
