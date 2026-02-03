import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dumbbell, Home, History, User, LogOut, Trophy, Settings } from "lucide-react"
import { getInitials } from "@/lib/utils"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  const displayName = user.user_metadata?.display_name || user.email
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/app" className="flex items-center gap-2">
            <Dumbbell className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">RepQuest</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link href="/app/profile">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
      
      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            <Link href="/app" className="flex flex-col items-center gap-1 p-2 text-muted-foreground hover:text-primary">
              <Home className="h-5 w-5" />
              <span className="text-xs">Home</span>
            </Link>
            <Link href="/app/history" className="flex flex-col items-center gap-1 p-2 text-muted-foreground hover:text-primary">
              <History className="h-5 w-5" />
              <span className="text-xs">History</span>
            </Link>
            <Link href="/app/progress" className="flex flex-col items-center gap-1 p-2 text-muted-foreground hover:text-primary">
              <Trophy className="h-5 w-5" />
              <span className="text-xs">Progress</span>
            </Link>
            <Link href="/app/profile" className="flex flex-col items-center gap-1 p-2 text-muted-foreground hover:text-primary">
              <User className="h-5 w-5" />
              <span className="text-xs">Profile</span>
            </Link>
          </div>
        </div>
      </nav>
    </div>
  )
}
