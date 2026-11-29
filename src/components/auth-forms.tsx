"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Info } from "lucide-react"
import { toast } from "sonner"

import { PasswordInput } from "@/components/password-input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// These forms are UI only. Nothing is sent anywhere until a backend is chosen.
const NOT_CONNECTED = "Accounts aren't connected to a backend yet."

function AuthCard({ title, description, children }: { title: string; description: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card className="px-2 py-8 sm:px-4">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-semibold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function strength(password: string) {
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return score
}

const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"]
const strengthColors = ["bg-destructive", "bg-destructive", "bg-amber-500", "bg-sky-500", "bg-emerald-500"]

function StrengthMeter({ password }: { password: string }) {
  const score = strength(password)
  if (!password) return null
  return (
    <div className="space-y-1">
      <div className="grid grid-cols-4 gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn("h-1 rounded-full bg-muted", i < score && strengthColors[score])} />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{strengthLabels[score]}</p>
    </div>
  )
}

export function SignInForm() {
  const router = useRouter()

  return (
    <AuthCard
      title="Sign in"
      description={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-primary hover:underline">
            Click here to sign up
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          toast.info(NOT_CONNECTED, { description: "Showing the demo feed instead." })
          router.push("/")
        }}
      >
        <Input type="email" placeholder="Enter email" aria-label="Email" autoComplete="email" required className="h-10" />
        <PasswordInput placeholder="Enter password" aria-label="Password" autoComplete="current-password" required className="h-10" />
        <div className="flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2">
            <Checkbox id="remember" />
            <Label htmlFor="remember" className="font-normal">
              Remember me?
            </Label>
          </div>
          <Link href="/forgot-password" className="text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="h-10 w-full">
          Login
        </Button>
      </form>
    </AuthCard>
  )
}

export function SignUpForm() {
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const mismatch = confirm.length > 0 && confirm !== password

  return (
    <AuthCard
      title="Sign up"
      description={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="text-primary hover:underline">
            Sign in here
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (password !== confirm) {
            toast.error("Passwords do not match")
            return
          }
          toast.info(NOT_CONNECTED, { description: "Your details weren't saved." })
        }}
      >
        <Input placeholder="Enter username" aria-label="Username" autoComplete="username" required className="h-10" />
        <Input type="email" placeholder="Enter email" aria-label="Email" autoComplete="email" required className="h-10" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <PasswordInput
                placeholder="Enter new password"
                aria-label="New password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10"
              />
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="size-4 shrink-0 text-muted-foreground" aria-label="Password tips" />
              </TooltipTrigger>
              <TooltipContent>Include at least 8 characters, a number and a symbol.</TooltipContent>
            </Tooltip>
          </div>
          <StrengthMeter password={password} />
        </div>
        <div className="space-y-1">
          <PasswordInput
            placeholder="Confirm password"
            aria-label="Confirm password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            aria-invalid={mismatch}
            className="h-10"
          />
          {mismatch ? <p className="text-xs text-destructive">Passwords do not match.</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="font-medium">Account type:</span>
          <RadioGroup name="accountType" defaultValue="buyer" className="flex gap-4">
            <div className="flex items-center gap-2">
              <RadioGroupItem value="buyer" id="buyer" />
              <Label htmlFor="buyer" className="font-normal">Buyer</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="seller" id="seller" />
              <Label htmlFor="seller" className="font-normal">Seller</Label>
            </div>
          </RadioGroup>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Checkbox id="keep-signed-in" />
          <Label htmlFor="keep-signed-in" className="font-normal">
            Keep me signed in
          </Label>
        </div>
        <Button type="submit" size="lg" className="h-10 w-full">
          Sign me up
        </Button>
      </form>
    </AuthCard>
  )
}

export function ForgotPasswordForm() {
  return (
    <AuthCard title="Forgot password?" description="Enter the email address associated with your account.">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          toast.info(NOT_CONNECTED, { description: "No reset email was sent." })
        }}
      >
        <Input type="email" placeholder="Enter email" aria-label="Email" autoComplete="email" required className="h-10" />
        <p className="text-sm text-muted-foreground">
          Back to{" "}
          <Link href="/sign-in" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
        <Button type="submit" size="lg" className="h-10 w-full">
          Reset password
        </Button>
      </form>
    </AuthCard>
  )
}
