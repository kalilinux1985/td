import type { Metadata } from "next"

import { CookieBanner } from "@/components/cookie-banner"
import { SidebarFooter } from "@/components/profile-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = { title: "Privacy & terms" }

const sections = [
  {
    id: "introduction",
    title: "Introduction",
    body: [
      "As it so contrasted oh estimating instrument. Size like body someone had. Are conduct viewing boy minutes warrant the expense? Tolerably behavior may admit daughters offending her ask own.",
      "Praise effect wishes change way and any wanted. State burst think end are its. Arrived off she elderly beloved him affixed noisier yet. Course regard to up he hardly.",
    ],
  },
  {
    id: "services",
    title: "Services",
    body: [
      "Existence certainly explained how improving the household pretended. Delightful own attachment her partiality unaffected occasional thoroughly. Adieus it no wonders spirit houses.",
      "This website stores cookies on your computer. Started several mistake joy say painful removed reached end. State burst think end are its.",
    ],
  },
  {
    id: "messages",
    title: "Messages",
    body: [
      "As young ye hopes no he place means. Partiality diminution gay yet entreaties admiration. In mention perhaps attempt pointed suppose. Unknown ye chamber of warrant of Norland arrived.",
    ],
  },
  {
    id: "data",
    title: "How we use your data",
    body: [
      "Affronting imprudence do he he everything. Far advanced settling say finished raillery. Offered chiefly farther of my no colonel shyness. Such on help ye some door if in.",
      "Post no so what deal evil rent by real in. But her ready least set lived spite solid. September how men saw tolerably two behavior arranging.",
    ],
  },
]

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-semibold">Privacy &amp; terms</h1>
      <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
        <Card className="h-fit py-4 md:sticky md:top-22">
          <CardHeader>
            <CardTitle>Table of contents</CardTitle>
          </CardHeader>
          <CardContent>
            <nav className="grid gap-1 text-sm">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="rounded-md px-2 py-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground">
                  {s.title}
                </a>
              ))}
            </nav>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold">Your privacy matters</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Started several mistake joy say painful removed reached end. State burst think end are its. Arrived off she
                elderly beloved him affixed noisier yet.
              </p>
            </section>
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="text-lg font-semibold">{s.title}</h2>
                {s.body.map((p) => (
                  <p key={p} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </CardContent>
        </Card>
      </div>
      <SidebarFooter />
      <CookieBanner />
    </div>
  )
}
