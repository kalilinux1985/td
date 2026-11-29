import type { Metadata } from "next"
import { Suspense } from "react"

import { MessengerFromParams } from "@/components/messenger"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Messaging" }

function MessengerSkeleton() {
  return (
    <Card className="grid h-[calc(100dvh-8.5rem)] min-h-[32rem] gap-4 p-4 md:grid-cols-[20rem_1fr]">
      <div className="space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
      <Skeleton className="hidden h-full md:block" />
    </Card>
  )
}

export default function MessagingPage() {
  return (
    <Suspense fallback={<MessengerSkeleton />}>
      <MessengerFromParams />
    </Suspense>
  )
}
