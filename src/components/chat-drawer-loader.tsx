import { ChatDrawer } from "@/components/chat-drawer"
import { getConversations } from "@/lib/messaging"

/** Server wrapper that loads the signed-in user's chats for the floating drawer. */
export async function ChatDrawerLoader() {
  const conversations = await getConversations()
  return <ChatDrawer conversations={conversations} />
}
