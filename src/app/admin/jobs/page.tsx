"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RefreshCw, AlertTriangle, CheckCircle, Clock, Loader2 } from "lucide-react"

interface Job {
  id: string
  type: string
  status: "pending" | "processing" | "completed" | "failed"
  payload: Record<string, unknown>
  error: string | null
  attempts: number
  maxAttempts: number
  scheduledFor: string
  completedAt: string | null
  createdAt: string
}

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [retrying, setRetrying] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>("all")
  
  async function fetchJobs() {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/jobs?status=${filter}`)
      const data = await response.json()
      setJobs(data.jobs || [])
    } catch (error) {
      console.error("Failed to fetch jobs:", error)
    } finally {
      setLoading(false)
    }
  }
  
  async function retryJob(jobId: string) {
    setRetrying(jobId)
    try {
      await fetch(`/api/admin/jobs/${jobId}/retry`, { method: "POST" })
      await fetchJobs()
    } catch (error) {
      console.error("Failed to retry job:", error)
    } finally {
      setRetrying(null)
    }
  }
  
  useEffect(() => {
    fetchJobs()
  }, [filter])
  
  const statusIcon = (status: Job["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <AlertTriangle className="h-4 w-4 text-destructive" />
      case "processing":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Background Jobs</h1>
          <p className="text-muted-foreground">Monitor and manage async tasks</p>
        </div>
        <Button onClick={fetchJobs} variant="outline" disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>
      
      <Tabs defaultValue="all" onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="processing">Processing</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="failed">Failed</TabsTrigger>
        </TabsList>
        
        <TabsContent value={filter} className="mt-4">
          {loading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </CardContent>
            </Card>
          ) : jobs.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <p className="text-muted-foreground">No jobs found</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {jobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-4">
                      {statusIcon(job.status)}
                      <div>
                        <p className="font-medium">{job.type}</p>
                        <p className="text-sm text-muted-foreground">
                          {job.id.slice(0, 8)}... • 
                          Attempt {job.attempts}/{job.maxAttempts} • 
                          {new Date(job.createdAt).toLocaleString()}
                        </p>
                        {job.error && (
                          <p className="text-sm text-destructive mt-1">{job.error}</p>
                        )}
                      </div>
                    </div>
                    {job.status === "failed" && job.attempts < job.maxAttempts && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => retryJob(job.id)}
                        disabled={retrying === job.id}
                      >
                        {retrying === job.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "Retry"
                        )}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
