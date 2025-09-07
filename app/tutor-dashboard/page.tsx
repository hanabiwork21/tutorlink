"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import {
  Calendar,
  MessageSquare,
  BookOpen,
  Star,
  Bell,
  Settings,
  LogOut,
  GraduationCap,
  Users,
  DollarSign,
  Plus,
  Video,
  FileText,
  BarChart3,
} from "lucide-react"

export default function TutorDashboard() {
  const router = useRouter()
  const { user, userData, loading, logout } = useAuth()

  useEffect(() => {
    if (!loading) {
      if (!user || !userData || userData.role !== "tutor") {
        router.push("/signin")
        return
      }
    }
  }, [user, userData, loading, router])

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Don't render if not authenticated or wrong role
  if (!user || !userData || userData.role !== "tutor") {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <Link href="/" className="text-xl font-bold text-foreground hover:text-primary transition-colors">
              EduTutor
            </Link>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-foreground hover:text-primary transition-colors">
              Home
            </Link>
            <Link href="/parent-dashboard" className="text-foreground hover:text-primary transition-colors">
              Parent Dashboard
            </Link>
            <Link href="/tutor-dashboard" className="text-primary font-medium">
              Tutor Dashboard
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback>
                  {userData.displayName
                    ? userData.displayName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                    : "U"}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">{userData.displayName || userData.email}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Good afternoon, {userData.displayName?.split(" ")[0] || "Tutor"}!
          </h1>
          <p className="text-muted-foreground">You have 3 sessions today and 2 new messages from parents.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Students</p>
                      <p className="text-2xl font-bold text-card-foreground">24</p>
                    </div>
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">This Week</p>
                      <p className="text-2xl font-bold text-card-foreground">18 Sessions</p>
                    </div>
                    <Calendar className="h-8 w-8 text-accent" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Rating</p>
                      <p className="text-2xl font-bold text-card-foreground">4.9</p>
                    </div>
                    <Star className="h-8 w-8 text-secondary" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">This Month</p>
                      <p className="text-2xl font-bold text-card-foreground">$2,840</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-accent" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Today's Schedule */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Today's Schedule</CardTitle>
                <CardDescription className="text-muted-foreground">December 16, 2024</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      time: "2:00 PM",
                      student: "Emma Martinez",
                      subject: "Mathematics - Algebra",
                      duration: "1 hour",
                      status: "upcoming",
                      type: "video",
                    },
                    {
                      time: "3:30 PM",
                      student: "Alex Thompson",
                      subject: "Mathematics - Calculus",
                      duration: "1 hour",
                      status: "upcoming",
                      type: "video",
                    },
                    {
                      time: "5:00 PM",
                      student: "Sophia Chen",
                      subject: "Mathematics - Geometry",
                      duration: "1 hour",
                      status: "upcoming",
                      type: "in-person",
                    },
                  ].map((session, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-sm font-medium text-card-foreground">{session.time}</p>
                          <p className="text-xs text-muted-foreground">{session.duration}</p>
                        </div>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src="/placeholder.svg" />
                          <AvatarFallback>
                            {session.student
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-card-foreground">{session.student}</p>
                          <p className="text-sm text-muted-foreground">{session.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={session.type === "video" ? "default" : "secondary"}
                          className={
                            session.type === "video"
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-secondary-foreground"
                          }
                        >
                          {session.type === "video" ? (
                            <Video className="h-3 w-3 mr-1" />
                          ) : (
                            <Users className="h-3 w-3 mr-1" />
                          )}
                          {session.type === "video" ? "Online" : "In-Person"}
                        </Badge>
                        <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                          {session.type === "video" ? "Join Call" : "View Details"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Student Progress Overview */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Student Progress Overview</CardTitle>
                <CardDescription className="text-muted-foreground">Recent performance highlights</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {[
                    {
                      student: "Emma Martinez",
                      subject: "Mathematics",
                      progress: 85,
                      improvement: "+15%",
                      lastSession: "Dec 15",
                    },
                    {
                      student: "Alex Thompson",
                      subject: "Mathematics",
                      progress: 78,
                      improvement: "+22%",
                      lastSession: "Dec 14",
                    },
                    {
                      student: "Sophia Chen",
                      subject: "Mathematics",
                      progress: 92,
                      improvement: "+8%",
                      lastSession: "Dec 13",
                    },
                  ].map((student, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src="/placeholder.svg" />
                          <AvatarFallback>
                            {student.student
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-medium text-card-foreground">{student.student}</p>
                          <p className="text-sm text-muted-foreground">{student.subject}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex-1">
                              <Progress value={student.progress} className="h-2" />
                            </div>
                            <span className="text-sm text-muted-foreground">{student.progress}%</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-accent text-accent-foreground">{student.improvement}</Badge>
                        <p className="text-xs text-muted-foreground mt-1">Last: {student.lastSession}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule Session
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Create Lesson Plan
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Analytics
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Resource Library
                </Button>
              </CardContent>
            </Card>

            {/* Recent Messages */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Recent Messages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">JM</AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium text-card-foreground">Jennifer Martinez</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Thank you for the extra practice problems! Emma is much more confident now.
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">1 hour ago</p>
                </div>
                <div className="p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">DT</AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium text-card-foreground">David Thompson</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Can we reschedule tomorrow's session to 4 PM instead of 3:30 PM?
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">3 hours ago</p>
                </div>
                <Button
                  variant="outline"
                  className="w-full border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  View All Messages
                </Button>
              </CardContent>
            </Card>

            {/* Earnings Summary */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Earnings Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">This Week</span>
                  <span className="font-medium text-card-foreground">$720</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">This Month</span>
                  <span className="font-medium text-card-foreground">$2,840</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <span className="font-medium text-card-foreground">$180</span>
                </div>
                <div className="pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-card-foreground">Total Earned</span>
                    <span className="font-bold text-card-foreground">$12,450</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  View Payment History
                </Button>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Average Rating</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-accent text-accent" />
                    <span className="font-medium text-card-foreground">4.9</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Response Rate</span>
                  <span className="font-medium text-card-foreground">98%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Session Completion</span>
                  <span className="font-medium text-card-foreground">100%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Student Retention</span>
                  <span className="font-medium text-card-foreground">94%</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
