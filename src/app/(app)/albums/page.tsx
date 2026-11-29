import type { Metadata } from "next"
import { Suspense } from "react"

import { MobileSidebar } from "@/components/mobile-sidebar"
import { PhotoAlbums } from "@/components/photo-albums"
import { ProfileSidebar } from "@/components/profile-sidebar"
import { getPhotos } from "@/lib/photos"

export const metadata: Metadata = { title: "Photos" }

export default function AlbumsPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-22">
          <ProfileSidebar />
        </div>
      </div>
      <div className="space-y-4 lg:col-span-9">
        <MobileSidebar />
        <Suspense>
          <AlbumContent />
        </Suspense>
      </div>
    </div>
  )
}

async function AlbumContent() {
  const photos = await getPhotos()
  return <PhotoAlbums photos={photos} />
}
