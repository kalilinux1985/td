import { CurrentUserProvider } from "@/components/current-user"
import { getCurrentProfile } from "@/lib/social"

/** Server wrapper: loads the signed-in profile once for everything inside the app layout. */
export async function CurrentUserScope({ children }: { children: React.ReactNode }) {
  const me = await getCurrentProfile()
  return <CurrentUserProvider value={me}>{children}</CurrentUserProvider>
}
