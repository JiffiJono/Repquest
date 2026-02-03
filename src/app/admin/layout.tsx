import { redirect } from "next/navigation"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import Link from "next/link"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  // In production, verify admin role here
  // For now, allow authenticated users
  
  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/admin" className="text-xl font-bold">
                RepQuest Admin
              </Link>
              <nav className="flex gap-4">
                <Link 
                  href="/admin" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dashboard
                </Link>
                <Link 
                  href="/admin/jobs" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Jobs
                </Link>
                <Link 
                  href="/admin/users" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Users
                </Link>
              </nav>
            </div>
            <Link 
              href="/app" 
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              ← Back to App
            </Link>
          </div>
        </div>
      </header>
      
      {/* Admin Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
