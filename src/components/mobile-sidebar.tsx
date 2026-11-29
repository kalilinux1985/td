"use client"

import { SlidersHorizontal } from "lucide-react"

import { ProfileSidebar } from "@/components/profile-sidebar"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

/** On small screens the left profile sidebar lives in a slide-over, like the original offcanvas. */
export function MobileSidebar({ label = "My profile" }: { label?: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary" className="lg:hidden">
          <SlidersHorizontal /> {label}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto p-4 pt-12">
        <SheetTitle className="sr-only">{label}</SheetTitle>
        <ProfileSidebar />
      </SheetContent>
    </Sheet>
  )
}
