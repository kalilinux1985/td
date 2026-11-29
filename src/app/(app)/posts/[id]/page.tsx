import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"

import { CommentSection, LikeButton, PostActionsMenu, PostAuthor, ShareMenu } from "@/components/post-card"
import { TopBuyers } from "@/components/top-buyers"
import { Card, CardContent } from "@/components/ui/card"
import { posts } from "@/lib/data"

export function generateStaticParams() {
  return posts.map((post) => ({ id: post.id }))
}

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const { id } = await params
  const post = posts.find((p) => p.id === id)
  return { title: post?.title ?? post?.author.name ?? "Post" }
}

export default async function PostDetailsPage({ params }: PageProps<"/posts/[id]">) {
  const { id } = await params
  const post = posts.find((p) => p.id === id)
  if (!post) notFound()

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <article className="lg:col-span-8">
        <Card className="gap-0 py-0">
          {post.image ? (
            <Image
              src={post.image}
              alt=""
              width={1300}
              height={800}
              priority
              sizes="(min-width: 1024px) 800px, 100vw"
              className="aspect-video w-full object-cover"
            />
          ) : null}
          <CardContent className="space-y-4 py-5">
            <div className="flex items-center justify-between gap-2">
              <PostAuthor post={post} />
              <PostActionsMenu authorName={post.author.name} />
            </div>
            {post.title ? <h1 className="text-2xl font-semibold">{post.title}</h1> : null}
            <p className="leading-relaxed text-muted-foreground">{post.text}</p>
            <div className="flex items-center gap-1 border-y py-1">
              <LikeButton count={post.likes} />
              <span className="px-2 text-sm text-muted-foreground">{post.comments} comments</span>
              <ShareMenu postId={post.id} count={post.shares} />
            </div>
            <CommentSection initial={post.commentList} />
          </CardContent>
        </Card>
      </article>
      <div className="lg:col-span-4">
        <TopBuyers />
      </div>
    </div>
  )
}
