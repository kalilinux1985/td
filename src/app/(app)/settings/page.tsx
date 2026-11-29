import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { SettingsPanels } from "@/components/settings-panels"
import { getAccountSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "Settings" }

export default function SettingsPage() {
  return (
    <Suspense>
      <SettingsContent />
    </Suspense>
  )
}

async function SettingsContent() {
  const account = await getAccountSettings()
  if (!account) notFound()
  return <SettingsPanels account={account} />
}
