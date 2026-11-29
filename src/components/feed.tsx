"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { PostCard } from "@/components/post-card"
import { PostComposer } from "@/components/post-composer"
import { Button } from "@/components/ui/button"
import { currentUser, type Post } from "@/lib/data"

export function Feed({ initialPosts }: { initialPosts: Post[] }) {
  const [posts, setPosts] = useState(initialPosts)
  const [loading, setLoading] = useState(false)

  const addPost = (text: string) =>
    setPosts((list) => [
      {
        id: crypto.randomUUID(),
        author: currentUser,
        time: "Just now",
        text,
        likes: 0,
        comments: 0,
        shares: 0,
        commentList: [],
      },
      ...list,
    ])

  return (
    <div className="space-y-4">
      <PostComposer onPost={addPost} />
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      <Button
        variant="secondary"
        className="w-full"
        disabled={loading}
        onClick={() => {
          setLoading(true)
          setTimeout(() => setLoading(false), 800)
        }}
      >
        {loading ? <Loader2 className="animate-spin" /> : null}
        {loading ? "Loading..." : "Load more"}
      </Button>
    </div>
  )
}
