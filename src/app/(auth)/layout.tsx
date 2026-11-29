import Image from "next/image"
import Link from "next/link"

import { copyrightYear, siteName } from "@/lib/data"

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
      />
      <Link href="/" className="relative mb-6 flex items-center gap-2 font-semibold">
        <Image src="/images/logo.svg" alt="" width={36} height={36} />
        {siteName}
      </Link>
      <div className="relative w-full max-w-md">{children}</div>
      <p className="relative mt-6 text-xs text-muted-foreground">
        © {copyrightYear} {siteName}. All rights reserved.
      </p>
    </main>
  )
}
