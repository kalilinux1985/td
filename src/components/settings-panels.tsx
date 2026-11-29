"use client"

import { createContext, useContext, useState, useTransition } from "react"
import { toast } from "sonner"
import {
  Bell,
  Eye,
  Handshake,
  MessagesSquare,
  Pencil,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react"

import { PasswordInput } from "@/components/password-input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { saveSettings } from "@/lib/actions/settings"
import { loginSessions } from "@/lib/data"
import type { AccountSettings, Preferences } from "@/lib/settings"

const sections = [
  { value: "account", label: "Account", icon: UserRound },
  { value: "notification", label: "Notification", icon: Bell },
  { value: "privacy", label: "Privacy and safety", icon: ShieldCheck },
  { value: "communications", label: "Communications", icon: Handshake },
  { value: "messaging", label: "Messaging", icon: MessagesSquare },
  { value: "close", label: "Close account", icon: Trash2 },
]

const SettingsContext = createContext<{ account: AccountSettings; prefs: Preferences }>({
  account: {
    email: "",
    profile: { fullName: "", username: "", phone: "", birthday: "", bio: "", avatarPath: null, coverPath: null, location: "", title: "" },
    preferences: {},
  },
  prefs: {},
})

/** Stored value for a switch or choice, or the default when the user hasn't saved one yet. */
function useStored<T extends string | boolean>(key: string, fallback: T): T {
  const { prefs } = useContext(SettingsContext)
  const value = prefs[key]
  if (typeof fallback === "boolean") return (typeof value === "boolean" ? value : fallback) as T
  return (typeof value === "string" ? value : fallback) as T
}

/** Submits the panel's fields through the save action and keeps what was typed. */
function SettingsForm({ children }: { children: React.ReactNode }) {
  const [, startTransition] = useTransition()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        startTransition(async () => {
          const result = await saveSettings(formData)
          if (result.error) toast.error(result.error)
          else toast.success("Changes saved")
        })
      }}
      className="space-y-4"
    >
      {children}
    </form>
  )
}

function SaveFooter({ label = "Save changes" }: { label?: string }) {
  return (
    <CardFooter className="justify-end">
      <Button type="submit">{label}</Button>
    </CardFooter>
  )
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

function ToggleRow({ id, title, description, defaultChecked = true, badge }: {
  id: string
  title: string
  description?: string
  defaultChecked?: boolean
  badge?: string
}) {
  const checked = useStored(id, defaultChecked)
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <Label htmlFor={id} className="flex items-center gap-2">
          {title} {badge ? <Badge variant="secondary">{badge}</Badge> : null}
        </Label>
        {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <Switch id={id} name={id} defaultChecked={checked} />
      <input type="hidden" name="switches" value={id} />
    </div>
  )
}

function CheckRow({ id, label, defaultChecked = false }: { id: string; label: string; defaultChecked?: boolean }) {
  const checked = useStored(id, defaultChecked)
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} name={id} defaultChecked={checked} />
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
      <input type="hidden" name="switches" value={id} />
    </div>
  )
}

function ActionRow({ title, description, action = "Change", icon: Icon = Pencil }: {
  title: string
  description?: string
  action?: string
  icon?: typeof Pencil
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium">{title}</p>
        {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <Button variant="secondary" size="sm" type="button" disabled>
        <Icon /> {action}
      </Button>
    </div>
  )
}

function Choice({ name, options, defaultValue }: { name: string; options: string[]; defaultValue: string }) {
  const value = useStored(name, defaultValue)
  return (
    <RadioGroup name={`pref.${name}`} defaultValue={value} className="gap-2">
      {options.map((option, i) => (
        <div key={option} className="flex items-center gap-2">
          <RadioGroupItem value={option} id={`${name}-${i}`} />
          <Label htmlFor={`${name}-${i}`} className="font-normal">
            {option}
          </Label>
        </div>
      ))}
    </RadioGroup>
  )
}

function AccountPanel() {
  const { account, prefs } = useContext(SettingsContext)
  const [overview, setOverview] = useState(account.profile.bio)
  const [first = "", ...rest] = account.profile.fullName.split(" ")
  const last = rest.join(" ")
  const additionalName = typeof prefs.additionalName === "string" ? prefs.additionalName : ""
  const allowTeam = useStored("allow-team", true)

  return (
    <SettingsForm>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Account Settings</CardTitle>
          <CardDescription>Update the details people see on your profile.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field id="first-name" label="First name">
            <Input id="first-name" name="first-name" defaultValue={first} maxLength={60} />
          </Field>
          <Field id="last-name" label="Last name">
            <Input id="last-name" name="last-name" defaultValue={last} maxLength={60} />
          </Field>
          <Field id="additional-name" label="Additional name">
            <Input id="additional-name" name="pref.additionalName" defaultValue={additionalName} maxLength={60} />
          </Field>
          <Field id="username" label="User name">
            <Input id="username" name="username" defaultValue={account.profile.username} minLength={3} maxLength={30} required />
          </Field>
          <Field id="birthday" label="Birthday">
            <Input id="birthday" name="birthday" type="date" defaultValue={account.profile.birthday} />
          </Field>
          <div className="flex items-center gap-2 self-end pb-2">
            <Checkbox id="allow-team" name="allow-team" defaultChecked={allowTeam} />
            <input type="hidden" name="switches" value="allow-team" />
            <Label htmlFor="allow-team" className="font-normal">
              Allow anyone to add you to their team
            </Label>
          </div>
          <Field id="phone" label="Phone number">
            <Input id="phone" name="phone" type="tel" defaultValue={account.profile.phone} maxLength={30} />
          </Field>
          <Field id="email" label="Email">
            <Input id="email" type="email" value={account.email} readOnly disabled />
            <p className="text-xs text-muted-foreground">Email changes aren&apos;t available yet.</p>
          </Field>
          <div className="sm:col-span-2">
            <Field id="overview" label="Overview">
              <Textarea
                id="overview"
                name="overview"
                rows={4}
                maxLength={300}
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Character limit: {300 - overview.length} left</p>
            </Field>
          </div>
        </CardContent>
        <SaveFooter />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Change your password</CardTitle>
          <CardDescription>Use at least 8 characters with a mix of letters and numbers.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field id="current-password" label="Current password">
              <PasswordInput id="current-password" name="current-password" autoComplete="current-password" />
            </Field>
          </div>
          <Field id="new-password" label="New password">
            <PasswordInput id="new-password" name="new-password" placeholder="Enter new password" autoComplete="new-password" />
          </Field>
          <Field id="confirm-password" label="Confirm password">
            <PasswordInput id="confirm-password" name="confirm-password" autoComplete="new-password" />
          </Field>
        </CardContent>
        <SaveFooter label="Update password" />
      </Card>
    </SettingsForm>
  )
}

function NotificationPanel() {
  return (
    <SettingsForm>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Notification</CardTitle>
          <CardDescription>Choose what you hear about and how.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          <ToggleRow id="n-likes" title="Likes and Comments" description="When someone reacts to or comments on your posts." />
          <ToggleRow id="n-replies" title="Reply to My comments" description="When someone replies to you." />
          <ToggleRow id="n-subs" title="Subscriptions" description="Updates from people and sellers you follow." />
          <ToggleRow id="n-birthdays" title="Birthdays" description="Reminders about your connections' birthdays." defaultChecked={false} />
          <ToggleRow id="n-events" title="Events" description="Invites and reminders for events." />
          <div className="py-3">
            <ToggleRow id="n-email" title="Email notifications" description="Get a summary of activity by email." />
            <div className="mt-1 space-y-2 pl-1">
              <CheckRow id="n-product" label="Product emails" defaultChecked />
              <CheckRow id="n-feedback" label="Feedback emails" />
            </div>
            <p className="mt-4 mb-2 text-sm font-medium">Email frequency</p>
            <Choice name="frequency" defaultValue="Weekly" options={["Daily", "Weekly", "Periodically", "Off"]} />
          </div>
          <ToggleRow id="n-push" title="Push notifications" description="Alerts on this device." />
          <ToggleRow id="n-weekly" title="Weekly account summary" badge="Pro only" defaultChecked={false} />
        </CardContent>
        <SaveFooter />
      </Card>
    </SettingsForm>
  )
}

function PrivacyPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Privacy and safety</CardTitle>
        <CardDescription>
          See information about your account, download an archive of your data, or learn about your account deactivation options.
        </CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        <ActionRow title="Use two-factor authentication" description="Add a second step when you sign in." />
        <ActionRow title="Login activity" description="Where your account is signed in." action="View" icon={Eye} />
        <ActionRow title="Manage your data and activity" description="Download or delete what you've shared." />
        <ActionRow title="Search history" description="Review and clear past searches." />
        <ActionRow title="Permitted services" description="Apps and services connected to your account." />
      </CardContent>
    </Card>
  )
}

function CommunicationsPanel() {
  return (
    <SettingsForm>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Who can connect with you?</CardTitle>
          <CardDescription>Control who can reach you and find your profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="mb-2 text-sm font-medium">Connection request</p>
            <Choice
              name="connect"
              defaultValue="Everyone (recommended)"
              options={[
                "Everyone (recommended)",
                "Only people who know your email address",
                "Only people who appear in your mutual connection list",
              ]}
            />
          </div>
          <Separator />
          <div className="divide-y">
            <p className="pb-1 text-sm font-medium">Who can message you</p>
            <ToggleRow id="c-requests" title="Enable message request notifications" />
            <ToggleRow id="c-groups" title="Allow connections to add you on group" />
            <ToggleRow
              id="c-sponsored"
              title="Allow sponsored messages"
              description="Your personal information is safe with our marketing partners unless you respond to their sponsored messages."
              defaultChecked={false}
            />
          </div>
          <Separator />
          <div className="divide-y">
            <p className="pb-1 text-sm font-medium">How people can find you</p>
            <ToggleRow id="c-search" title="Allow search engines to show your profile?" />
            <ToggleRow id="c-email" title="Allow people to search by your email address?" defaultChecked={false} />
          </div>
        </CardContent>
        <SaveFooter />
      </Card>
    </SettingsForm>
  )
}

function MessagingPanel() {
  return (
    <SettingsForm>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Messaging privacy settings</CardTitle>
          <CardDescription>Decide which messages and invitations reach your inbox.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          <ToggleRow id="m-requests" title="Enable message request notifications" />
          <ToggleRow id="m-invites" title="Invitations from your network" />
          <ToggleRow id="m-groups" title="Allow connections to add you on group" defaultChecked={false} />
          <ToggleRow id="m-replies" title="Reply to comments" />
          <ToggleRow id="m-activity" title="Messages from activity on my page or channel" />
          <ToggleRow id="m-tips" title="Personalise tips for my page" defaultChecked={false} />
        </CardContent>
        <SaveFooter />
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Messaging experience</CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          <ActionRow title="Read receipts and typing indicators" />
          <ActionRow title="Message suggestions" />
          <ActionRow title="Message nudges" />
        </CardContent>
      </Card>
    </SettingsForm>
  )
}

function ClosePanel() {
  const [confirmed, setConfirmed] = useState(false)
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Delete account</CardTitle>
          <CardDescription>This can&apos;t be undone.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="font-medium">Before you go...</p>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>If you delete your account, you will lose all your data.</li>
          </ul>
          <div className="flex items-center gap-2 pt-2">
            <Checkbox id="confirm-delete" checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} />
            <Label htmlFor="confirm-delete" className="font-normal">
              Yes, I&apos;d like to delete my account
            </Label>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="secondary" type="button">Keep my account</Button>
          <Button variant="destructive" type="button" disabled={!confirmed} onClick={() => toast("Account deletion isn't connected yet.")}>
            Delete my account
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Where you&apos;re logged in</CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          {loginSessions.map((s) => (
            <div key={s.place} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-medium">{s.place}</p>
                <p className="text-sm text-muted-foreground">
                  <span className="text-emerald-400">{s.status}</span> · {s.device}
                </p>
              </div>
              <Button variant="destructive" size="sm" type="button" disabled>
                Log out
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  )
}

const panels: Record<string, () => React.ReactNode> = {
  account: AccountPanel,
  notification: NotificationPanel,
  privacy: PrivacyPanel,
  communications: CommunicationsPanel,
  messaging: MessagingPanel,
  close: ClosePanel,
}

export function SettingsPanels({ account }: { account: AccountSettings }) {
  return (
    <SettingsContext.Provider value={{ account, prefs: account.preferences }}>
      <Tabs defaultValue="account" orientation="vertical" className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <Card className="py-2 lg:sticky lg:top-22 lg:w-64 lg:shrink-0">
          <CardContent className="px-2">
            <h1 className="px-2 pt-2 pb-3 text-lg font-semibold">Settings</h1>
            <TabsList variant="line" className="h-auto! w-full items-stretch">
              {sections.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className="justify-start gap-2 px-3 py-2 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                  <Icon /> {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </CardContent>
        </Card>
        <div className="min-w-0 flex-1">
          {sections.map(({ value }) => {
            const Panel = panels[value]
            return (
              <TabsContent key={value} value={value} className="space-y-4">
                <Panel />
              </TabsContent>
            )
          })}
        </div>
      </Tabs>
    </SettingsContext.Provider>
  )
}
