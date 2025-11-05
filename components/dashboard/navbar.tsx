"use client"

import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Bell, User } from "lucide-react"

export function Navbar() {
  const { data: session } = useSession()

  return (
    <div className="flex items-center p-4 border-b bg-white">
      <div className="flex items-center justify-between w-full">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-sm text-gray-500">Welcome back, {session?.user?.name}</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            className="flex items-center gap-2"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <User className="h-5 w-5" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

