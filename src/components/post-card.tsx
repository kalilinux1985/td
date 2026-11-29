"use client"

import Image from "next/image"
import Link from "next/link"
import { useOptimistic, useState, useTransition } from "react"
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
import { addComment, togglePostLike } from "@/lib/actions/social"
import { type Comment, type Post, type Reply, type User } from "@/lib/data"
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

// postId is omitted for demo content (photos) that has no backing record yet.
export function LikeButton({ postId, count, liked: likedInitially = false }: { postId?: string; count: number; liked?: boolean }) {
  const [liked, setLiked] = useState(likedInitially)
  const [likes, setLikes] = useState(count)
  const [, startTransition] = useTransition()

  const toggle = () => {
    const next = !liked
    setLiked(next)
    setLikes((n) => n + (next ? 1 : -1))
    if (!postId) return
    startTransition(async () => {
      const result = await togglePostLike(postId, next)
      if (result.error) {
        setLiked(!next)
        setLikes((n) => n + (next ? -1 : 1))
        toast.error(result.error)
      }
    })
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={liked}
      onClick={toggle}
      className={cn("text-muted-foreground", liked && "text-primary hover:text-primary")}
    >
      <ThumbsUp className={cn(liked && "fill-current")} /> {liked ? "Liked" : "Like"} ({likes})
    </Button>
  )
}

// postId is omitted for demo content (photos) that has no backing record yet.
export function CommentSection({ postId, initial, me }: { postId?: string; initial: Comment[]; me: User | null }) {
  const [comments, addOptimistic] = useOptimistic(initial, (list, draft: Comment) => [...list, draft])
  const [draft, setDraft] = useState("")
  const [, startTransition] = useTransition()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    if (!postId) {
      toast.info("Photo comments aren't saved yet.")
      return
    }
    if (!me) {
      toast.error("Sign in to comment.")
      return
    }
    setDraft("")
    startTransition(async () => {
      addOptimistic({ id: crypto.randomUUID(), author: me, time: "Just now", text })
      const result = await addComment(postId, text)
      if (result.error) toast.error(result.error)
    })
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="flex items-start gap-2.5">
        <UserAvatar name={me?.name ?? "?"} src={me?.avatar} className="size-8" />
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

export function PostCard({ post, me }: { post: Post & { likedByMe?: boolean }; me: User | null }) {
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
          <LikeButton postId={post.id} count={post.likes} liked={!!post.likedByMe} />
          <Button variant="ghost" size="sm" className="text-muted-foreground" asChild>
            <Link href={`/posts/${post.id}`}>
              <MessageCircle /> Comments ({post.comments})
            </Link>
          </Button>
          <ShareMenu postId={post.id} count={post.shares} />
        </div>
      </CardContent>
      <CardFooter className="block border-t-0 bg-transparent pt-1 pb-4">
        <CommentSection postId={post.id} initial={post.commentList} me={me} />
      </CardFooter>
    </Card>
  )
}
