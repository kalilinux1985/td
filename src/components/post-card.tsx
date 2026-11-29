"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import {
  Bookmark,
  BookmarkCheck,
  Ellipsis,
  Flag,
  Link2,
  Mail,
  MessageCircle,
  Ban,
  CircleX,
  Send,
  Share2,
  ThumbsUp,
  UserX,
} from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { currentUser, type Comment, type Post, type Reply } from "@/lib/data"
import { cn } from "@/lib/utils"

function CommentBubble({ comment, nested }: { comment: Reply; nested?: boolean }) {
  const [liked, setLiked] = useState(false)
  const likes = (comment.likes ?? 0) + (liked ? 1 : 0)

  return (
    <div className="flex gap-2.5">
      <UserAvatar name={comment.author.name} src={comment.author.avatar} className={nested ? "size-7" : "size-8"} />
      <div className="min-w-0 flex-1">
        <div className="rounded-xl rounded-tl-none bg-secondary px-3 py-2">
          <div className="flex items-baseline justify-between gap-2">
            <Link href="/profile" className="text-sm font-semibold hover:text-primary">
              {comment.author.name}
            </Link>
            <span className="text-xs text-muted-foreground">{comment.time}</span>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">{comment.text}</p>
        </div>
        <div className="mt-1 flex gap-3 px-1 text-xs text-muted-foreground">
          <button className={cn("hover:text-foreground", liked && "text-primary")} onClick={() => setLiked((v) => !v)}>
            Like{likes ? ` (${likes})` : ""}
          </button>
          <button className="hover:text-foreground">Reply</button>
        </div>
      </div>
    </div>
  )
}

function CommentThread({ comment }: { comment: Comment }) {
  return (
    <li className="space-y-3">
      <CommentBubble comment={comment} />
      {comment.replies?.length ? (
        <ul className="ml-10 space-y-3 border-l pl-4">
          {comment.replies.map((reply) => (
            <li key={reply.id}>
              <CommentBubble comment={reply} nested />
            </li>
          ))}
        </ul>
      ) : null}
      {comment.moreReplies ? (
        <button className="ml-10 text-xs font-medium text-primary hover:underline">
          View {comment.moreReplies} replies
        </button>
      ) : null}
    </li>
  )
}

export function PostActionsMenu({ authorName }: { authorName: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Post actions">
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => toast.success("Post saved")}>
          <Bookmark /> Save post
        </DropdownMenuItem>
        <DropdownMenuItem>
          <UserX /> Unfollow {authorName}
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CircleX /> Hide post
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Ban /> Block
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Flag /> Report post
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ShareMenu({ postId, count }: { postId: string; count: number }) {
  const copyLink = async () => {
    const url = `${window.location.origin}/posts/${postId}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Link copied")
    } catch {
      toast.error("Couldn't copy the link")
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground">
          <Share2 /> Share ({count})
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem>
          <Mail /> Send via Direct Message
        </DropdownMenuItem>
        <DropdownMenuItem>
          <BookmarkCheck /> Bookmark
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={copyLink}>
          <Link2 /> Copy link to post
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function LikeButton({ count }: { count: number }) {
  const [liked, setLiked] = useState(false)
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={liked}
      onClick={() => setLiked((v) => !v)}
      className={cn("text-muted-foreground", liked && "text-primary hover:text-primary")}
    >
      <ThumbsUp className={cn(liked && "fill-current")} /> {liked ? "Liked" : "Like"} ({count + (liked ? 1 : 0)})
    </Button>
  )
}

export function CommentSection({ initial }: { initial: Comment[] }) {
  const [comments, setComments] = useState(initial)
  const [draft, setDraft] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setComments((list) => [{ id: crypto.randomUUID(), author: currentUser, time: "Just now", text }, ...list])
    setDraft("")
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="flex items-start gap-2.5">
        <UserAvatar name={currentUser.name} src={currentUser.avatar} className="size-8" />
        <div className="relative flex-1">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) submit(e)
            }}
            rows={1}
            placeholder="Add a comment..."
            aria-label="Add a comment"
            className="min-h-9 resize-none pr-10"
          />
          <Button type="submit" variant="ghost" size="icon-sm" className="absolute top-1 right-1" aria-label="Post comment">
            <Send />
          </Button>
        </div>
      </form>
      {comments.length ? (
        <ul className="space-y-4">
          {comments.map((c) => (
            <CommentThread key={c.id} comment={c} />
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function PostAuthor({ post }: { post: Post }) {
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name={post.author.name} src={post.author.avatar} story />
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          <Link href="/profile" className="hover:text-primary">
            {post.author.name}
          </Link>
          <span className="font-normal text-muted-foreground"> · {post.time}</span>
        </p>
        <p className="truncate text-xs text-muted-foreground">{post.author.title}</p>
      </div>
    </div>
  )
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 py-4">
        <PostAuthor post={post} />
        <PostActionsMenu authorName={post.author.name} />
      </CardHeader>
      <CardContent className="space-y-3 pb-3">
        <p className="text-sm leading-relaxed">{post.text}</p>
        {post.tags?.length ? (
          <p className="flex flex-wrap gap-2 text-sm text-primary">
            {post.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </p>
        ) : null}
        {post.image ? (
          <Link href={`/posts/${post.id}`} className="block overflow-hidden rounded-lg">
            <Image
              src={post.image}
              alt=""
              width={1300}
              height={800}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[3/2] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
            />
          </Link>
        ) : null}
        <div className="flex items-center gap-1 border-y py-1">
          <LikeButton count={post.likes} />
          <Button variant="ghost" size="sm" className="text-muted-foreground" asChild>
            <Link href={`/posts/${post.id}`}>
              <MessageCircle /> Comments ({post.comments})
            </Link>
          </Button>
          <ShareMenu postId={post.id} count={post.shares} />
        </div>
      </CardContent>
      <CardFooter className="block border-t-0 bg-transparent pt-1 pb-4">
        <CommentSection initial={post.commentList} />
      </CardFooter>
    </Card>
  )
}
