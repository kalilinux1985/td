"use client"

import Image from "next/image"
import { Camera, Download, Flag, Pencil, Plus, Tag, UserRound, UserSquare } from "lucide-react"

import { CommentSection, LikeButton, PostActionsMenu, PostAuthor, ShareMenu } from "@/components/post-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { albumPhotos, posts } from "@/lib/data"

const sections = ["Photos of you", "Your photos", "Recently added", "Family", "Albums"]
const photoPost = { ...posts[2], id: "3", author: posts[0].author }

function PhotoMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon-sm" className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100" aria-label="Photo options">
          <Pencil />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <Tag /> Remove tag
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Download /> Download
        </DropdownMenuItem>
        <DropdownMenuItem>
          <UserRound /> Make profile picture
        </DropdownMenuItem>
        <DropdownMenuItem>
          <UserSquare /> Make cover photo
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Flag /> Report photo
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function PhotoGrid({ photos }: { photos: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <button className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-primary">
        <Camera className="size-6" />
        <span className="text-sm font-medium">Add photo</span>
      </button>
      {photos.map((src) => (
        <div key={src} className="group relative">
          <Dialog>
            <DialogTrigger asChild>
              <button className="block w-full overflow-hidden rounded-lg" aria-label="Open photo">
                <Image src={src} alt="" width={600} height={600} className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              </button>
            </DialogTrigger>
            <DialogContent className="grid max-h-[90vh] gap-0 overflow-hidden p-0 sm:max-w-4xl md:grid-cols-[1fr_22rem]">
              <DialogTitle className="sr-only">Photo</DialogTitle>
              <div className="flex items-center justify-center bg-black">
                <Image src={src} alt="" width={600} height={600} className="max-h-[90vh] w-full object-contain" />
              </div>
              <div className="flex flex-col gap-4 overflow-y-auto p-4">
                <div className="flex items-center justify-between gap-2 pr-6">
                  <PostAuthor post={photoPost} />
                  <PostActionsMenu authorName={photoPost.author.name} />
                </div>
                <p className="text-sm">{photoPost.text}</p>
                <div className="flex items-center gap-1 border-y py-1">
                  <LikeButton count={photoPost.likes} />
                  <ShareMenu postId={photoPost.id} count={photoPost.shares} />
                </div>
                <CommentSection initial={photoPost.commentList} me={null} />
              </div>
            </DialogContent>
          </Dialog>
          <PhotoMenu />
        </div>
      ))}
    </div>
  )
}

export function PhotoAlbums() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Photos</CardTitle>
        <CardAction>
          <Button variant="secondary" size="sm">
            <Plus /> Create album
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={sections[0]}>
          <TabsList variant="line" className="mb-4 w-full justify-start overflow-x-auto">
            {sections.map((s) => (
              <TabsTrigger key={s} value={s} className="flex-none">
                {s}
              </TabsTrigger>
            ))}
          </TabsList>
          {sections.map((s, i) => (
            <TabsContent key={s} value={s}>
              <PhotoGrid photos={i % 2 ? [...albumPhotos].reverse() : albumPhotos} />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  )
}
