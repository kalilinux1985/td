import type { Metadata } from "next"
import { Suspense } from "react"

import { Messenger } from "@/components/messenger"
import { getConversations, getThreadMessages } from "@/lib/messaging"

export const metadata: Metadata = { title: "Messaging" }

export default function MessagingPage({ searchParams }: PageProps<"/messaging">) {
  return (
    <Suspense>
      <MessagingContent searchParams={searchParams} />
    </Suspense>
  )
}

async function MessagingContent({ searchParams }: { searchParams: PageProps<"/messaging">["searchParams"] }) {
  const { chat } = await searchParams
  const threads = await getConversations()
  const requested = typeof chat === "string" ? threads.find((t) => t.id === chat) : undefined
  const activeId = requested?.id ?? threads[0]?.id
  const messages = activeId ? (await getThreadMessages(activeId)) ?? [] : []
  return <Messenger threads={threads} activeId={activeId} messages={messages} />
}
