import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { CommentSection, LikeButton, PostActionsMenu, PostAuthor, ShareMenu } from "@/components/post-card"
import { TopBuyers } from "@/components/top-buyers"
import { Card, CardContent } from "@/components/ui/card"
import { getCurrentProfile, getPost } from "@/lib/social"

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const { id } = await params
  const post = await getPost(id)
  return { title: post?.title ?? post?.author.name ?? "Post" }
}

export default function PostDetailsPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <article className="lg:col-span-8">
        <Suspense>
          <PostDetails params={params} />
        </Suspense>
      </article>
      <div className="lg:col-span-4">
        <TopBuyers />
      </div>
    </div>
  )
}

async function PostDetails({ params }: { params: PageProps<"/posts/[id]">["params"] }) {
  const { id } = await params
  const [post, me] = await Promise.all([getPost(id), getCurrentProfile()])
  if (!post) notFound()

  return (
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
          <LikeButton postId={post.id} count={post.likes} liked={post.likedByMe} />
          <span className="px-2 text-sm text-muted-foreground">{post.comments} comments</span>
          <ShareMenu postId={post.id} count={post.shares} />
        </div>
        <CommentSection postId={post.id} initial={post.commentList} me={me} />
      </CardContent>
    </Card>
  )
}
