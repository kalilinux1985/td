import { Suspense } from "react"

import { Feed } from "@/components/feed"
import { MobileSidebar } from "@/components/mobile-sidebar"
import { ProfileSidebar } from "@/components/profile-sidebar"
import { TopBuyers } from "@/components/top-buyers"
import { getCurrentProfile, getFeed } from "@/lib/social"

export default function HomePage() {
  return (
    <div className="grid gap-6 md:grid-cols-12">
      <div className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-22">
          <ProfileSidebar />
        </div>
      </div>
      <div className="space-y-4 md:col-span-8 lg:col-span-6">
        <MobileSidebar />
        <Suspense fallback={<p className="py-10 text-center text-sm text-muted-foreground">Loading posts...</p>}>
          <FeedList />
        </Suspense>
      </div>
      <div className="md:col-span-4 lg:col-span-3">
        <div className="sticky top-22">
          <TopBuyers />
        </div>
      </div>
    </div>
  )
}

async function FeedList() {
  const [posts, me] = await Promise.all([getFeed(), getCurrentProfile()])
  return <Feed posts={posts} me={me} />
}
