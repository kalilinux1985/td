import type { Metadata } from "next"

import { SettingsPanels } from "@/components/settings-panels"

export const metadata: Metadata = { title: "Settings" }

export default function SettingsPage() {
  return <SettingsPanels />
}
