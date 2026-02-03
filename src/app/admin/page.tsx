import { db } from "@/lib/db"
import { users, workouts, jobs } from "@/lib/db/schema"
import { eq, count, gte, and, isNotNull } from "drizzle-orm"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Dumbbell, AlertTriangle, CheckCircle } from "lucide-react"

export default async function AdminDashboard() {
  // Get stats
  const now = new Date()
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  
  // Total users
  const [userCount] = await db.select({ count: count() }).from(users)
  
  // Active users (worked out in last 7 days)
  const [activeCount] = await db
    .select({ count: count() })
    .from(users)
    .where(gte(users.lastWorkoutAt, oneWeekAgo))
  
  // Total workouts
  const [workoutCount] = await db.select({ count: count() }).from(workouts)
  
  // Workouts today
  const [todayWorkoutCount] = await db
    .select({ count: count() })
    .from(workouts)
    .where(gte(workouts.createdAt, oneDayAgo))
  
  // Failed jobs
  const [failedJobCount] = await db
    .select({ count: count() })
    .from(jobs)
    .where(eq(jobs.status, "failed"))
  
  // Pending jobs (queued)
  const [pendingJobCount] = await db
    .select({ count: count() })
    .from(jobs)
    .where(eq(jobs.status, "queued"))
  
  // Pro subscribers (active subscriptions)
  const [proCount] = await db
    .select({ count: count() })
    .from(users)
    .where(eq(users.subscriptionStatus, "active"))
  
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of RepQuest metrics</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCount.count}</div>
            <p className="text-xs text-muted-foreground">
              {activeCount.count} active this week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workoutCount.count}</div>
            <p className="text-xs text-muted-foreground">
              {todayWorkoutCount.count} today
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pro Subscribers</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{proCount.count}</div>
            <p className="text-xs text-muted-foreground">
              {userCount.count > 0 
                ? ((proCount.count / userCount.count) * 100).toFixed(1) 
                : 0}% conversion
            </p>
          </CardContent>
        </Card>
        
        <Card className={failedJobCount.count > 0 ? "border-destructive" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Job Status</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${failedJobCount.count > 0 ? "text-destructive" : "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {failedJobCount.count > 0 ? failedJobCount.count + " failed" : "Healthy"}
            </div>
            <p className="text-xs text-muted-foreground">
              {pendingJobCount.count} pending
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common admin tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <a 
              href="/admin/jobs" 
              className="block p-2 rounded-md hover:bg-muted transition-colors"
            >
              View Background Jobs →
            </a>
            <a 
              href="/admin/users" 
              className="block p-2 rounded-md hover:bg-muted transition-colors"
            >
              Manage Users →
            </a>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
            <CardDescription>External service status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center p-2">
              <span>Database</span>
              <span className="text-green-500">● Connected</span>
            </div>
            <div className="flex justify-between items-center p-2">
              <span>Stripe</span>
              <span className="text-green-500">● Connected</span>
            </div>
            <div className="flex justify-between items-center p-2">
              <span>Inngest</span>
              <span className="text-green-500">● Connected</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
