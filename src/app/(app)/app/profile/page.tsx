import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getUserById } from "@/lib/db/queries/users"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LogOut, CreditCard, Trash2, Crown } from "lucide-react"
import { getInitials, formatDate } from "@/lib/utils"

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/sign-in")
  }
  
  const userData = await getUserById(user.id)
  const isPro = userData?.subscriptionStatus === 'active'
  
  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
      </div>
      
      {/* User Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-xl">
                {getInitials(userData?.displayName || user.email)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-lg font-medium">
                {userData?.displayName || 'Lifter'}
              </p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              {isPro && (
                <div className="flex items-center gap-1 mt-1 text-primary">
                  <Crown className="h-4 w-4" />
                  <span className="text-sm font-medium">Pro Member</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Stats</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Member since</span>
            <span>{formatDate(userData?.createdAt || user.created_at)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total XP</span>
            <span>{userData?.xp || 0} XP</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Level</span>
            <span>Level {userData?.level || 1}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Longest streak</span>
            <span>{userData?.longestStreak || 0} days</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Subscription */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isPro ? (
            <div className="space-y-4">
              <div>
                <p className="font-medium">RepQuest Pro</p>
                <p className="text-sm text-muted-foreground">
                  Renews {userData?.subscriptionCurrentPeriodEnd 
                    ? formatDate(userData.subscriptionCurrentPeriodEnd) 
                    : 'N/A'}
                </p>
              </div>
              <form action="/api/stripe/portal" method="POST">
                <Button variant="outline" className="w-full">
                  Manage Subscription
                </Button>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                You're on the free plan. Upgrade to Pro for unlimited workouts and more!
              </p>
              <Link href="/app/upgrade">
                <Button className="w-full">
                  <Crown className="mr-2 h-4 w-4" />
                  Upgrade to Pro
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Actions */}
      <div className="space-y-3">
        <form action="/api/auth/signout" method="POST">
          <Button variant="outline" className="w-full justify-start">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </form>
        
        <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Account
        </Button>
      </div>
    </div>
  )
}
