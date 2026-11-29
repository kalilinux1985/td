import Link from "next/link"

import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { topBuyers } from "@/lib/data"

export function TopBuyers() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Buyers</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {topBuyers.map((user, i) => (
          <div key={user.id} className="flex items-center gap-3">
            <UserAvatar name={user.name} src={user.avatar} story={i === 1} />
            <div className="min-w-0">
              <Link href="/profile" className="block truncate text-sm font-semibold hover:text-primary">
                {user.name}
              </Link>
              <p className="truncate text-xs text-muted-foreground">{user.title}</p>
            </div>
          </div>
        ))}
        <Button variant="secondary" size="sm" className="w-full">
          View more
        </Button>
      </CardContent>
    </Card>
  )
}
