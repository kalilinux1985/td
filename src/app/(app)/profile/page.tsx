import type { Metadata } from "next"
import { Suspense } from "react"

import { Feed } from "@/components/feed"
import { getCurrentProfile, getFeed } from "@/lib/social"

export const metadata: Metadata = { title: "My profile" }

export default function ProfilePostsPage() {
  return (
    <Suspense>
      <ProfilePosts />
    </Suspense>
  )
}

async function ProfilePosts() {
  const me = await getCurrentProfile()
  const posts = me ? await getFeed({ authorId: me.id }) : []
  return <Feed posts={posts} me={me} />
}
