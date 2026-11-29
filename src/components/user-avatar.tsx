import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export function initials(name: string) {
  return name
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

type UserAvatarProps = {
  name: string
  src?: string
  className?: string
  online?: boolean
  /** Violet ring, used for people with an active story in the original theme. */
  story?: boolean
}

export function UserAvatar({ name, src, className, online, story }: UserAvatarProps) {
  return (
    <span className="relative inline-flex shrink-0">
      <Avatar
        className={cn(
          "size-10",
          story && "ring-2 ring-primary ring-offset-2 ring-offset-card",
          className
        )}
      >
        {src ? (
          <AvatarImage
            src={src}
            alt={name}
            // Brand logos are SVGs on transparent backgrounds; give them a light tile.
            className={src.endsWith(".svg") ? "bg-white object-contain p-1.5" : "object-cover"}
          />
        ) : null}
        <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      {online ? (
        <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
      ) : null}
    </span>
  )
}

export function AvatarStack({ srcs, size = "size-6" }: { srcs: string[]; size?: string }) {
  return (
    <div className="flex -space-x-2">
      {srcs.map((src, i) => (
        <UserAvatar key={`${src}-${i}`} name="" src={src} className={cn(size, "ring-2 ring-card")} />
      ))}
    </div>
  )
}
