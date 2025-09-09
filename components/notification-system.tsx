// Real-time notification system
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, X, MessageSquare, Calendar, TrendingUp } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useRealTimeMessages } from "@/hooks/useRealTimeMessages"
import { useRealTimeSessions } from "@/hooks/useRealTimeSessions"

interface Notification {
  id: string
  type: "message" | "session" | "progress" | "reminder"
  title: string
  message: string
  timestamp: Date
  read: boolean
  actionUrl?: string
}

export function NotificationSystem() {
  const { user, userData } = useAuth()
  const { messages } = useRealTimeMessages(user?.uid || "")
  const { sessions } = useRealTimeSessions(user?.uid || "", userData?.role || "parent")
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    if (!user || !userData) return

    // Generate notifications from real-time data
    const newNotifications: Notification[] = []

    // Unread messages
    const unreadMessages = messages.filter((msg) => !msg.read && msg.receiverId === user.uid)
    unreadMessages.forEach((msg) => {
      newNotifications.push({
        id: `msg-${msg.id}`,
        type: "message",
        title: "New Message",
        message: `You have a new message: ${msg.content.substring(0, 50)}${msg.content.length > 50 ? "..." : ""}`,
        timestamp: new Date(msg.createdAt),
        read: false,
      })
    })

    // Upcoming sessions (within next 30 minutes)
    const now = new Date()
    const thirtyMinutesFromNow = new Date(now.getTime() + 30 * 60 * 1000)
    const upcomingSessions = sessions.filter((session) => {
      const sessionTime = new Date(session.scheduledAt)
      return sessionTime > now && sessionTime <= thirtyMinutesFromNow && session.status === "scheduled"
    })

    upcomingSessions.forEach((session) => {
      newNotifications.push({
        id: `session-${session.id}`,
        type: "session",
        title: "Upcoming Session",
        message: `Your ${session.subject} session starts in ${Math.round(
          (new Date(session.scheduledAt).getTime() - now.getTime()) / (1000 * 60),
        )} minutes`,
        timestamp: new Date(session.scheduledAt),
        read: false,
      })
    })

    // Session reminders (1 hour before)
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000)
    const sessionReminders = sessions.filter((session) => {
      const sessionTime = new Date(session.scheduledAt)
      return sessionTime > thirtyMinutesFromNow && sessionTime <= oneHourFromNow && session.status === "scheduled"
    })

    sessionReminders.forEach((session) => {
      newNotifications.push({
        id: `reminder-${session.id}`,
        type: "reminder",
        title: "Session Reminder",
        message: `Don't forget: ${session.subject} session in 1 hour`,
        timestamp: new Date(session.scheduledAt),
        read: false,
      })
    })

    setNotifications(newNotifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()))
  }, [messages, sessions, user, userData])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = (notificationId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)))
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "message":
        return <MessageSquare className="h-4 w-4" />
      case "session":
        return <Calendar className="h-4 w-4" />
      case "progress":
        return <TrendingUp className="h-4 w-4" />
      case "reminder":
        return <Bell className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  return (
    <div className="relative">
      <Button variant="ghost" size="sm" onClick={() => setShowNotifications(!showNotifications)} className="relative">
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
      </Button>

      {showNotifications && (
        <Card className="absolute right-0 top-full mt-2 w-80 max-h-96 z-50 shadow-lg">
          <CardContent className="p-0">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={markAllAsRead} className="text-xs">
                    Mark all read
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => setShowNotifications(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No notifications</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b hover:bg-muted/50 cursor-pointer ${
                      !notification.read ? "bg-primary/5" : ""
                    }`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 ${notification.read ? "text-muted-foreground" : "text-primary"}`}>
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`font-medium text-sm ${notification.read ? "text-muted-foreground" : ""}`}>
                            {notification.title}
                          </p>
                          {!notification.read && <div className="w-2 h-2 bg-primary rounded-full" />}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {notification.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
