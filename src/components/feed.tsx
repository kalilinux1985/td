"use client"

import { useTransition } from "react"
import { toast } from "sonner"

import { PostCard } from "@/components/post-card"
import { PostComposer } from "@/components/post-composer"
import { createPost } from "@/lib/actions/social"
import type { Post, User } from "@/lib/data"

export function Feed({ posts, me }: { posts: (Post & { likedByMe?: boolean })[]; me: User | null }) {
  const [, startTransition] = useTransition()

  const addPost = (text: string) => {
    if (!me) {
      toast.error("Sign in to post.")
      return
    }
    startTransition(async () => {
      const result = await createPost(text)
      if (result.error) toast.error(result.error)
    })
  }

  return (
    <div className="space-y-4">
      <PostComposer onPost={addPost} me={me} />
      {posts.length ? (
        posts.map((post) => <PostCard key={post.id} post={post} me={me} />)
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">No posts yet. Be the first to share something.</p>
      )}
    </div>
  )
}
