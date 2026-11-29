"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"
import { Camera, Download, Loader2, Trash2, UserRound, UserSquare } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { deletePhoto, setAvatar, setCover } from "@/lib/actions/media"
import type { Photo } from "@/lib/photos"
import { promotePhoto, uploadImage } from "@/lib/upload"

function PhotoMenu({ photo, onChanged }: { photo: Photo; onChanged: () => void }) {
  const [pending, startTransition] = useTransition()

  const run = (task: () => Promise<void>, done: string) =>
    startTransition(async () => {
      try {
        await task()
        if (done) toast.success(done)
        onChanged()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong.")
      }
    })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          size="icon-sm"
          className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          aria-label="Photo options"
          disabled={pending}
        >
          {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onSelect={() =>
            run(async () => {
              const path = await promotePhoto(photo.path, "avatars")
              const result = await setAvatar(path)
              if (result.error) throw new Error(result.error)
            }, "Profile picture updated")
          }
        >
          <UserRound /> Make profile picture
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() =>
            run(async () => {
              const path = await promotePhoto(photo.path, "covers")
              const result = await setCover(path)
              if (result.error) throw new Error(result.error)
            }, "Cover photo updated")
          }
        >
          <UserSquare /> Make cover photo
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={photo.url} download>
            <Download /> Download
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() =>
            run(async () => {
              const result = await deletePhoto(photo.path)
              if (result.error) throw new Error(result.error)
            }, "Photo deleted")
          }
        >
          <Trash2 /> Delete photo
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function PhotoAlbums({ photos }: { photos: Photo[] }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const refresh = () => router.refresh()

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    let done = 0
    for (const file of Array.from(files)) {
      try {
        await uploadImage("photos", file)
        done++
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Upload failed.")
      }
    }
    setUploading(false)
    if (inputRef.current) inputRef.current.value = ""
    if (done) toast.success(done === 1 ? "Photo added" : `${done} photos added`)
    refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Photos</CardTitle>
      </CardHeader>
      <CardContent>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="sr-only"
          aria-label="Choose photos to upload"
          onChange={(e) => void upload(e.target.files)}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
          >
            {uploading ? <Loader2 className="size-6 animate-spin" /> : <Camera className="size-6" />}
            <span className="text-sm font-medium">{uploading ? "Uploading..." : "Add photos"}</span>
          </button>
          {photos.map((photo) => (
            <div key={photo.path} className="group relative">
              <Dialog>
                <DialogTrigger asChild>
                  <button className="block w-full overflow-hidden rounded-lg" aria-label="Open photo">
                    <Image
                      src={photo.url}
                      alt=""
                      width={600}
                      height={600}
                      unoptimized
                      className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-hidden p-0 sm:max-w-4xl">
                  <DialogTitle className="sr-only">Photo</DialogTitle>
                  <div className="flex items-center justify-center bg-black">
                    <Image src={photo.url} alt="" width={1200} height={1200} unoptimized className="max-h-[85vh] w-full object-contain" />
                  </div>
                </DialogContent>
              </Dialog>
              <PhotoMenu photo={photo} onChanged={refresh} />
            </div>
          ))}
        </div>
        {photos.length === 0 ? (
          <p className="pt-6 text-center text-sm text-muted-foreground">No photos yet. Add some to start your album.</p>
        ) : null}
      </CardContent>
    </Card>
  )
}
