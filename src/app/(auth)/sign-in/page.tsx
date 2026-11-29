import type { Metadata } from "next"
import { Suspense } from "react"

import { SignInForm } from "@/components/auth-forms"

export const metadata: Metadata = { title: "Sign in" }

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return (
    <Suspense>
      <SignInPageContent searchParams={searchParams} />
    </Suspense>
  )
}

async function SignInPageContent({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const { next } = await searchParams
  return <SignInForm next={typeof next === "string" ? next : "/"} />
}
