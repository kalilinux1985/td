import type { Metadata } from "next"

import { Feed } from "@/components/feed"
import { posts } from "@/lib/data"

export const metadata: Metadata = { title: "My profile" }

export default function ProfilePostsPage() {
  return <Feed initialPosts={posts.slice(0, 2)} />
}
