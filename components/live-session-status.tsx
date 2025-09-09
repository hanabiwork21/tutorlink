// Live session status component with real-time updates
"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Clock, Play, Square, Users, Video } from "lucide-react"
import type { TutoringSession } from "@/lib/types"

interface LiveSessionStatusProps {
  session: TutoringSession
  isParticipant: boolean
  onStatusChange?: (sessionId: string, status: TutoringSession["status"]) => void
}

export function LiveSessionStatus({ session, isParticipant, onStatusChange }: LiveSessionStatusProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [sessionProgress, setSessionProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())

      // Calculate session progress if in progress
      if (session.status === "in-progress") {
        const sessionStart = new Date(session.scheduledAt)
        const sessionEnd = new Date(sessionStart.getTime() + session.duration * 60 * 1000)
        const now = new Date()

        if (now >= sessionStart && now <= sessionEnd) {
          const elapsed = now.getTime() - sessionStart.getTime()
          const total = sessionEnd.getTime() - sessionStart.getTime()
          const progress = Math.min((elapsed / total) * 100, 100)
          setSessionProgress(progress)
        }
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [session])

  const getStatusColor = (status: TutoringSession["status"]) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800"
      case "in-progress":
        return "bg-green-100 text-green-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTimeUntilSession = () => {
    const sessionTime = new Date(session.scheduledAt)
    const now = new Date()
    const diff = sessionTime.getTime() - now.getTime()

    if (diff <= 0) return "Session time"

    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(minutes / 60)

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    }
    return `${minutes}m`
  }

  const canJoinSession = () => {
    const sessionTime = new Date(session.scheduledAt)
    const now = new Date()
    const diff = sessionTime.getTime() - now.getTime()

    // Allow joining 5 minutes before scheduled time
    return diff <= 5 * 60 * 1000 && session.status === "scheduled"
  }

  const handleStatusChange = (newStatus: TutoringSession["status"]) => {
    onStatusChange?.(session.id, newStatus)
  }

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {session.type === "online" ? (
                <Video className="h-4 w-4 text-primary" />
              ) : (
                <Users className="h-4 w-4 text-primary" />
              )}
              <span className="font-medium">{session.subject}</span>
            </div>
            <Badge className={getStatusColor(session.status)}>{session.status.replace("-", " ").toUpperCase()}</Badge>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            {session.status === "scheduled" && <span>Starts in {getTimeUntilSession()}</span>}
            {session.status === "in-progress" && <span>{session.duration} min session</span>}
            {session.status === "completed" && <span>Completed</span>}
          </div>
        </div>

        {session.status === "in-progress" && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span>Session Progress</span>
              <span>{Math.round(sessionProgress)}%</span>
            </div>
            <Progress value={sessionProgress} className="h-2" />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            <p>{new Date(session.scheduledAt).toLocaleDateString()}</p>
            <p>{new Date(session.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
          </div>

          <div className="flex items-center gap-2">
            {session.status === "scheduled" && canJoinSession() && (
              <Button
                size="sm"
                onClick={() => handleStatusChange("in-progress")}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play className="h-4 w-4 mr-1" />
                {session.type === "online" ? "Join Call" : "Start Session"}
              </Button>
            )}

            {session.status === "in-progress" && !isParticipant && (
              <Button size="sm" variant="outline" onClick={() => handleStatusChange("completed")}>
                <Square className="h-4 w-4 mr-1" />
                End Session
              </Button>
            )}

            {session.status === "scheduled" && (
              <Button size="sm" variant="outline" onClick={() => handleStatusChange("cancelled")}>
                Cancel
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
