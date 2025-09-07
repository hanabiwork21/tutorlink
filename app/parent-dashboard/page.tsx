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
  Clock,
  MessageSquare,
  TrendingUp,
  BookOpen,
  Star,
  Bell,
  Settings,
  LogOut,
  GraduationCap,
  User,
  CreditCard,
  Plus,
} from "lucide-react"

export default function ParentDashboard() {
  const router = useRouter()
  const { user, userData, loading, logout } = useAuth()

  useEffect(() => {
    if (!loading) {
      if (!user || !userData || userData.role !== "parent") {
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
  if (!user || !userData || userData.role !== "parent") {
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
            <Link href="/parent-dashboard" className="text-primary font-medium">
              Parent Dashboard
            </Link>
            <Link href="/tutor-dashboard" className="text-foreground hover:text-primary transition-colors">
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
            Welcome back, {userData.displayName?.split(" ")[0] || "Parent"}!
          </h1>
          <p className="text-muted-foreground">Here's what's happening with your child's learning journey.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">This Month</p>
                      <p className="text-2xl font-bold text-card-foreground">12 Sessions</p>
                    </div>
                    <Calendar className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Average Grade</p>
                      <p className="text-2xl font-bold text-card-foreground">B+</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-accent" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Hours Studied</p>
                      <p className="text-2xl font-bold text-card-foreground">24h</p>
                    </div>
                    <Clock className="h-8 w-8 text-secondary" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Overview */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Emma's Progress</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Subject performance over the last 3 months
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-card-foreground">Mathematics</span>
                      <span className="text-sm text-muted-foreground">85%</span>
                    </div>
                    <Progress value={85} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-card-foreground">Science</span>
                      <span className="text-sm text-muted-foreground">78%</span>
                    </div>
                    <Progress value={78} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-card-foreground">English</span>
                      <span className="text-sm text-muted-foreground">92%</span>
                    </div>
                    <Progress value={92} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Sessions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Recent Sessions</CardTitle>
                <CardDescription className="text-muted-foreground">Emma's latest tutoring sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      subject: "Mathematics",
                      tutor: "Sarah Johnson",
                      date: "Dec 15, 2024",
                      time: "4:00 PM",
                      duration: "1 hour",
                      status: "Completed",
                      rating: 5,
                    },
                    {
                      subject: "Science",
                      tutor: "Michael Chen",
                      date: "Dec 13, 2024",
                      time: "3:30 PM",
                      duration: "1 hour",
                      status: "Completed",
                      rating: 4,
                    },
                    {
                      subject: "Mathematics",
                      tutor: "Sarah Johnson",
                      date: "Dec 11, 2024",
                      time: "4:00 PM",
                      duration: "1 hour",
                      status: "Completed",
                      rating: 5,
                    },
                  ].map((session, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src="/placeholder.svg" />
                          <AvatarFallback>
                            {session.tutor
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-card-foreground">{session.subject}</p>
                          <p className="text-sm text-muted-foreground">with {session.tutor}</p>
                          <p className="text-sm text-muted-foreground">
                            {session.date} • {session.time} • {session.duration}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          {[...Array(session.rating)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                          ))}
                        </div>
                        <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                          {session.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Sessions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Upcoming Sessions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-card-foreground">Mathematics</p>
                    <Badge className="bg-primary text-primary-foreground">Today</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">with Sarah Johnson</p>
                  <p className="text-sm text-muted-foreground">4:00 PM - 5:00 PM</p>
                  <Button size="sm" className="w-full mt-3 bg-primary text-primary-foreground hover:bg-primary/90">
                    Join Session
                  </Button>
                </div>
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-card-foreground">Science</p>
                    <Badge variant="outline" className="border-border text-muted-foreground">
                      Tomorrow
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">with Michael Chen</p>
                  <p className="text-sm text-muted-foreground">3:30 PM - 4:30 PM</p>
                </div>
                <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule New Session
                </Button>
              </CardContent>
            </Card>

            {/* Messages */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Recent Messages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">SJ</AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium text-card-foreground">Sarah Johnson</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Emma did great with algebra today! She's really improving with quadratic equations.
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                </div>
                <div className="p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">MC</AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium text-card-foreground">Michael Chen</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Don't forget to review the chemistry worksheet before our next session.
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">1 day ago</p>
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

            {/* Quick Actions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <User className="h-4 w-4 mr-2" />
                  View Emma's Profile
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Learning Resources
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Billing & Payments
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
