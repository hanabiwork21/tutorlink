"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import type { Student, TutoringSession, StudentProgress, Message, TutorRequest } from "@/lib/types"
import { RealTimeChat } from "@/components/real-time-chat"
import {
  Calendar,
  MessageSquare,
  TrendingUp,
  BookOpen,
  Star,
  Bell,
  Settings,
  LogOut,
  GraduationCap,
  Users,
  BarChart3,
  FileText,
  Plus,
  Send,
  Video,
  Play,
  CheckCircle,
  DollarSign,
  Check,
  X,
  Mail,
  User,
} from "lucide-react"

export default function TutorDashboard() {
  const router = useRouter()
  const { user, userData, loading, logout } = useAuth()

  const [sessions, setSessions] = useState<TutoringSession[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [progress, setProgress] = useState<StudentProgress[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [tutorRequests, setTutorRequests] = useState<TutorRequest[]>([])
  const [connectedParents, setConnectedParents] = useState<any[]>([])
  const [isSchedulingSession, setIsSchedulingSession] = useState(false)
  const [availableParents, setAvailableParents] = useState<any[]>([])
  const [isRespondingToRequest, setIsRespondingToRequest] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<TutorRequest | null>(null)
  const [isChatting, setIsChatting] = useState(false)
  const [selectedParentForChat, setSelectedParentForChat] = useState<any>(null)
  const [requestResponse, setRequestResponse] = useState({
    status: "" as "accepted" | "declined",
    message: "",
  })
  const [newSession, setNewSession] = useState({
    parentId: "",
    studentName: "",
    subject: "",
    date: "",
    time: "",
    duration: "60",
    type: "online" as "online" | "in-person",
    notes: "",
  })
  const [stats, setStats] = useState({
    activeStudents: 0,
    weeklySessions: 0,
    averageRating: 4.9,
    monthlyEarnings: 0,
    weeklyEarnings: 0,
    totalEarnings: 0,
    pendingEarnings: 0,
  })
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false)
  const [isCreatingLessonPlan, setIsCreatingLessonPlan] = useState(false)
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState("")
  const [progressUpdate, setProgressUpdate] = useState({
    studentId: "",
    subject: "",
    currentGrade: "",
    progressPercentage: "",
    strengths: "",
    areasForImprovement: "",
  })
  const [lessonPlan, setLessonPlan] = useState({
    studentId: "",
    subject: "",
    topic: "",
    objectives: "",
    materials: "",
    activities: "",
  })
  const [newMessage, setNewMessage] = useState({
    receiverId: "",
    content: "",
  })

  useEffect(() => {
    if (!loading) {
      if (!user || !userData || userData.role !== "tutor") {
        router.push("/signin")
        return
      }
      loadDashboardData()
    }
  }, [user, userData, loading, router])

  const loadDashboardData = async () => {
    if (!user) return

    try {
      // Load sessions
      const sessionsResponse = await fetch(`/api/sessions?userId=${user.uid}&role=tutor`)
      if (sessionsResponse.ok) {
        const sessionsData = await sessionsResponse.json()
        setSessions(sessionsData)

        // Calculate stats
        const currentWeek = new Date()
        const weekStart = new Date(currentWeek.setDate(currentWeek.getDate() - currentWeek.getDay()))
        const currentMonth = new Date().getMonth()

        const weeklySessions = sessionsData.filter(
          (session: TutoringSession) => new Date(session.scheduledAt) >= weekStart,
        ).length

        const monthlyEarnings = sessionsData
          .filter(
            (session: TutoringSession) =>
              new Date(session.scheduledAt).getMonth() === currentMonth && session.status === "completed",
          )
          .reduce((total: number, session: TutoringSession) => total + (session.duration / 60) * 50, 0) // $50/hour rate

        const uniqueStudents = new Set(sessionsData.map((session: TutoringSession) => session.studentId))

        setStats({
          activeStudents: uniqueStudents.size,
          weeklySessions,
          averageRating: 4.9,
          monthlyEarnings: Math.round(monthlyEarnings),
          weeklyEarnings: 0,
          totalEarnings: 0,
          pendingEarnings: 0,
        })
      }

      // Load progress data
      const progressResponse = await fetch(`/api/progress?tutorId=${user.uid}`)
      if (progressResponse.ok) {
        const progressData = await progressResponse.json()
        setProgress(progressData)
      }

      // Load available parents for scheduling
      const parentsResponse = await fetch("/api/users?role=parent")
      if (parentsResponse.ok) {
        const parentsData = await parentsResponse.json()
        setAvailableParents(parentsData)
      }

      const requestsResponse = await fetch(`/api/tutor-requests?tutorId=${user.uid}`)
      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json()
        setTutorRequests(requestsData)

        const acceptedRequests = requestsData.filter((req: TutorRequest) => req.status === "accepted")
        const parentIds = acceptedRequests.map((req: TutorRequest) => req.parentId)

        if (parentIds.length > 0) {
          const parentsResponse = await fetch("/api/users?role=parent")
          if (parentsResponse.ok) {
            const parentsData = await parentsResponse.json()
            const connectedParentsData = parentsData.filter((parent: any) => parentIds.includes(parent.uid))
            setConnectedParents(connectedParentsData)
          }
        }
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    }
  }

  const handleScheduleSession = async () => {
    if (
      !user ||
      !newSession.parentId ||
      !newSession.studentName ||
      !newSession.subject ||
      !newSession.date ||
      !newSession.time
    )
      return

    try {
      // First, find or create the student
      const studentsResponse = await fetch(`/api/students?parentId=${newSession.parentId}`)
      let studentId = ""

      if (studentsResponse.ok) {
        const studentsData = await studentsResponse.json()
        const existingStudent = studentsData.find((s: Student) => s.name === newSession.studentName)

        if (existingStudent) {
          studentId = existingStudent.id
        } else {
          // Create new student
          const createStudentResponse = await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              parentId: newSession.parentId,
              name: newSession.studentName,
              grade: 8, // Default grade, could be made configurable
              subjects: [newSession.subject],
            }),
          })

          if (createStudentResponse.ok) {
            const newStudentData = await createStudentResponse.json()
            studentId = newStudentData.id
          }
        }
      }

      if (studentId) {
        const scheduledAt = new Date(`${newSession.date}T${newSession.time}`)

        const response = await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId,
            tutorId: user.uid,
            parentId: newSession.parentId,
            subject: newSession.subject,
            scheduledAt: scheduledAt.toISOString(),
            duration: Number.parseInt(newSession.duration),
            type: newSession.type,
            notes: newSession.notes,
            meetingLink: newSession.type === "online" ? "https://meet.example.com/session" : undefined,
          }),
        })

        if (response.ok) {
          setIsSchedulingSession(false)
          setNewSession({
            parentId: "",
            studentName: "",
            subject: "",
            date: "",
            time: "",
            duration: "60",
            type: "online",
            notes: "",
          })
          loadDashboardData()
        }
      }
    } catch (error) {
      console.error("Error scheduling session:", error)
    }
  }

  const handleUpdateProgress = async () => {
    if (!user || !progressUpdate.studentId || !progressUpdate.subject) return

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: progressUpdate.studentId,
          subject: progressUpdate.subject,
          currentGrade: progressUpdate.currentGrade,
          progressPercentage: Number.parseInt(progressUpdate.progressPercentage),
          strengths: progressUpdate.strengths.split(",").map((s) => s.trim()),
          areasForImprovement: progressUpdate.areasForImprovement.split(",").map((s) => s.trim()),
          tutorId: user.uid,
        }),
      })

      if (response.ok) {
        setIsUpdatingProgress(false)
        setProgressUpdate({
          studentId: "",
          subject: "",
          currentGrade: "",
          progressPercentage: "",
          strengths: "",
          areasForImprovement: "",
        })
        loadDashboardData()
      }
    } catch (error) {
      console.error("Error updating progress:", error)
    }
  }

  const handleSendMessage = async () => {
    if (!user || !newMessage.receiverId || !newMessage.content) return

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: user.uid,
          receiverId: newMessage.receiverId,
          content: newMessage.content,
          type: "text",
        }),
      })

      if (response.ok) {
        setIsSendingMessage(false)
        setNewMessage({ receiverId: "", content: "" })
        loadDashboardData()
      }
    } catch (error) {
      console.error("Error sending message:", error)
    }
  }

  const handleSessionStatusUpdate = async (sessionId: string, status: TutoringSession["status"]) => {
    try {
      const response = await fetch("/api/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, status }),
      })

      if (response.ok) {
        loadDashboardData()
      }
    } catch (error) {
      console.error("Error updating session status:", error)
    }
  }

  const handleRespondToRequest = (request: TutorRequest) => {
    setSelectedRequest(request)
    setIsRespondingToRequest(true)
  }

  const handleSendRequestResponse = async () => {
    if (!selectedRequest || !requestResponse.status) return

    try {
      const response = await fetch("/api/tutor-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: selectedRequest.id,
          status: requestResponse.status,
          response: requestResponse.message,
        }),
      })

      if (response.ok) {
        setIsRespondingToRequest(false)
        setSelectedRequest(null)
        setRequestResponse({ status: "" as "accepted" | "declined", message: "" })
        loadDashboardData()

        // Show success message
        alert(`Request ${requestResponse.status} successfully!`)
      }
    } catch (error) {
      console.error("Error responding to request:", error)
    }
  }

  const handleQuickRequestResponse = async (requestId: string, status: "accepted" | "declined") => {
    try {
      const response = await fetch("/api/tutor-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          status,
          response:
            status === "accepted"
              ? "Request accepted! I'll be in touch soon."
              : "Thank you for your interest. Unfortunately, I'm not available at this time.",
        }),
      })

      if (response.ok) {
        loadDashboardData()
        alert(`Request ${status} successfully!`)
      }
    } catch (error) {
      console.error("Error responding to request:", error)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  const handleStartChat = (parent: any) => {
    setSelectedParentForChat(parent)
    setIsChatting(true)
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

  const todaySessions = sessions.filter(
    (session) => new Date(session.scheduledAt).toDateString() === new Date().toDateString(),
  )
  const upcomingSessions = sessions.filter(
    (session) => new Date(session.scheduledAt) > new Date() && session.status === "scheduled",
  )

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
          <p className="text-muted-foreground">
            You have {todaySessions.length} sessions today and {upcomingSessions.length} upcoming sessions.
          </p>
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
                      <p className="text-2xl font-bold text-card-foreground">{stats.activeStudents}</p>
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
                      <p className="text-2xl font-bold text-card-foreground">{stats.weeklySessions} Sessions</p>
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
                      <p className="text-2xl font-bold text-card-foreground">{stats.averageRating}</p>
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
                      <p className="text-2xl font-bold text-card-foreground">${stats.monthlyEarnings}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-accent" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {tutorRequests.length > 0 && (
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Tutor Requests</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    New requests from parents looking for tutoring services
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tutorRequests
                      .filter((request) => request.status === "pending")
                      .slice(0, 3)
                      .map((request) => (
                        <div key={request.id} className="p-4 border border-border rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback>
                                    <User className="h-4 w-4" />
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-card-foreground">Parent Request</p>
                                  <p className="text-sm text-muted-foreground">Subject: {request.subject}</p>
                                </div>
                              </div>
                              {request.message && (
                                <p className="text-sm text-muted-foreground mb-2">"{request.message}"</p>
                              )}
                              {request.preferredSchedule && (
                                <p className="text-xs text-muted-foreground mb-3">
                                  Preferred Schedule: {request.preferredSchedule}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                Received: {new Date(request.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2 ml-4">
                              <Button
                                size="sm"
                                onClick={() => handleQuickRequestResponse(request.id, "accepted")}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleQuickRequestResponse(request.id, "declined")}
                                className="border-red-200 text-red-600 hover:bg-red-50"
                              >
                                <X className="h-4 w-4 mr-1" />
                                Decline
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleRespondToRequest(request)}>
                                <Mail className="h-4 w-4 mr-1" />
                                Respond
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Today's Schedule */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Today's Schedule</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Your tutoring sessions for {new Date().toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {todaySessions.length > 0 ? (
                    todaySessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src="/placeholder.svg" />
                            <AvatarFallback>S</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-card-foreground">{session.subject}</p>
                            <p className="text-sm text-muted-foreground">Student Session</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(session.scheduledAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}{" "}
                              • {session.duration} min
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              session.status === "completed"
                                ? "default"
                                : session.status === "in-progress"
                                  ? "secondary"
                                  : "outline"
                            }
                            className={
                              session.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : session.status === "in-progress"
                                  ? "bg-blue-100 text-blue-800"
                                  : ""
                            }
                          >
                            {session.status}
                          </Badge>
                          {session.status === "scheduled" && (
                            <Button
                              size="sm"
                              onClick={() => handleSessionStatusUpdate(session.id, "in-progress")}
                              className="bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                              <Play className="h-4 w-4 mr-1" />
                              Start
                            </Button>
                          )}
                          {session.status === "in-progress" && (
                            <Button
                              size="sm"
                              onClick={() => handleSessionStatusUpdate(session.id, "completed")}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Complete
                            </Button>
                          )}
                          {session.type === "online" && session.status !== "completed" && (
                            <Button size="sm" variant="outline">
                              <Video className="h-4 w-4 mr-1" />
                              Join
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No sessions scheduled for today</p>
                      <p className="text-sm text-muted-foreground">Enjoy your free time or schedule new sessions</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Student Progress */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Student Progress</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Track and update your students' academic progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {progress.length > 0 ? (
                    progress.slice(0, 3).map((prog) => (
                      <div key={prog.id} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-medium text-card-foreground">{prog.subject}</p>
                            <p className="text-sm text-muted-foreground">Current Grade: {prog.currentGrade}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-card-foreground">{prog.progressPercentage}%</p>
                            <p className="text-sm text-muted-foreground">Progress</p>
                          </div>
                        </div>
                        <Progress value={prog.progressPercentage} className="h-2 mb-3" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-medium text-card-foreground mb-1">Strengths:</p>
                            <ul className="text-muted-foreground">
                              {prog.strengths.map((strength, index) => (
                                <li key={index}>• {strength}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-medium text-card-foreground mb-1">Areas for Improvement:</p>
                            <ul className="text-muted-foreground">
                              {prog.areasForImprovement.map((area, index) => (
                                <li key={index}>• {area}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No progress data available</p>
                      <p className="text-sm text-muted-foreground">
                        Start updating student progress after completing sessions
                      </p>
                    </div>
                  )}

                  <Dialog open={isUpdatingProgress} onOpenChange={setIsUpdatingProgress}>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                        <Plus className="h-4 w-4 mr-2" />
                        Update Student Progress
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Update Student Progress</DialogTitle>
                        <DialogDescription>Record a student's progress and performance metrics.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="progress-student">Student</Label>
                          <Select
                            value={progressUpdate.studentId}
                            onValueChange={(value) => setProgressUpdate({ ...progressUpdate, studentId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select student" />
                            </SelectTrigger>
                            <SelectContent>
                              {/* This would be populated with actual student data */}
                              <SelectItem value="student1">Student 1</SelectItem>
                              <SelectItem value="student2">Student 2</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="progress-subject">Subject</Label>
                            <Select
                              value={progressUpdate.subject}
                              onValueChange={(value) => setProgressUpdate({ ...progressUpdate, subject: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select subject" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Mathematics">Mathematics</SelectItem>
                                <SelectItem value="Science">Science</SelectItem>
                                <SelectItem value="English">English</SelectItem>
                                <SelectItem value="History">History</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="progress-grade">Current Grade</Label>
                            <Select
                              value={progressUpdate.currentGrade}
                              onValueChange={(value) => setProgressUpdate({ ...progressUpdate, currentGrade: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select grade" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="A+">A+</SelectItem>
                                <SelectItem value="A">A</SelectItem>
                                <SelectItem value="A-">A-</SelectItem>
                                <SelectItem value="B+">B+</SelectItem>
                                <SelectItem value="B">B</SelectItem>
                                <SelectItem value="B-">B-</SelectItem>
                                <SelectItem value="C+">C+</SelectItem>
                                <SelectItem value="C">C</SelectItem>
                                <SelectItem value="C-">C-</SelectItem>
                                <SelectItem value="D">D</SelectItem>
                                <SelectItem value="F">F</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="progress-percentage">Progress Percentage</Label>
                          <Input
                            id="progress-percentage"
                            type="number"
                            min="0"
                            max="100"
                            value={progressUpdate.progressPercentage}
                            onChange={(e) =>
                              setProgressUpdate({ ...progressUpdate, progressPercentage: e.target.value })
                            }
                            placeholder="Enter progress percentage (0-100)"
                          />
                        </div>
                        <div>
                          <Label htmlFor="progress-strengths">Strengths (comma-separated)</Label>
                          <Textarea
                            id="progress-strengths"
                            value={progressUpdate.strengths}
                            onChange={(e) => setProgressUpdate({ ...progressUpdate, strengths: e.target.value })}
                            placeholder="e.g., Problem-solving, Quick learner, Good attention to detail"
                            rows={2}
                          />
                        </div>
                        <div>
                          <Label htmlFor="progress-improvements">Areas for Improvement (comma-separated)</Label>
                          <Textarea
                            id="progress-improvements"
                            value={progressUpdate.areasForImprovement}
                            onChange={(e) =>
                              setProgressUpdate({ ...progressUpdate, areasForImprovement: e.target.value })
                            }
                            placeholder="e.g., Time management, Reading comprehension, Mathematical reasoning"
                            rows={2}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleUpdateProgress} className="flex-1">
                            Update Progress
                          </Button>
                          <Button variant="outline" onClick={() => setIsUpdatingProgress(false)} className="flex-1">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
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
                <Dialog open={isSchedulingSession} onOpenChange={setIsSchedulingSession}>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                      <Plus className="h-4 w-4 mr-2" />
                      Schedule Session
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Schedule New Session</DialogTitle>
                      <DialogDescription>
                        Schedule a tutoring session with a student. This will appear in both your dashboard and the
                        parent's dashboard.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="session-parent">Parent</Label>
                        <Select
                          value={newSession.parentId}
                          onValueChange={(value) => setNewSession({ ...newSession, parentId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select parent" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableParents.map((parent) => (
                              <SelectItem key={parent.id} value={parent.id}>
                                {parent.displayName || parent.email}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="session-student-name">Student Name</Label>
                        <Input
                          id="session-student-name"
                          value={newSession.studentName}
                          onChange={(e) => setNewSession({ ...newSession, studentName: e.target.value })}
                          placeholder="Enter student's name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="session-subject">Subject</Label>
                        <Select
                          value={newSession.subject}
                          onValueChange={(value) => setNewSession({ ...newSession, subject: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select subject" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Mathematics">Mathematics</SelectItem>
                            <SelectItem value="Science">Science</SelectItem>
                            <SelectItem value="English">English</SelectItem>
                            <SelectItem value="History">History</SelectItem>
                            <SelectItem value="Physics">Physics</SelectItem>
                            <SelectItem value="Chemistry">Chemistry</SelectItem>
                            <SelectItem value="Biology">Biology</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="session-date">Date</Label>
                          <Input
                            id="session-date"
                            type="date"
                            value={newSession.date}
                            onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
                            min={new Date().toISOString().split("T")[0]}
                          />
                        </div>
                        <div>
                          <Label htmlFor="session-time">Time</Label>
                          <Input
                            id="session-time"
                            type="time"
                            value={newSession.time}
                            onChange={(e) => setNewSession({ ...newSession, time: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="session-duration">Duration (minutes)</Label>
                          <Select
                            value={newSession.duration}
                            onValueChange={(value) => setNewSession({ ...newSession, duration: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="30">30 minutes</SelectItem>
                              <SelectItem value="45">45 minutes</SelectItem>
                              <SelectItem value="60">60 minutes</SelectItem>
                              <SelectItem value="90">90 minutes</SelectItem>
                              <SelectItem value="120">120 minutes</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="session-type">Session Type</Label>
                          <Select
                            value={newSession.type}
                            onValueChange={(value: "online" | "in-person") =>
                              setNewSession({ ...newSession, type: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="online">Online</SelectItem>
                              <SelectItem value="in-person">In-Person</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="session-notes">Session Notes (Optional)</Label>
                        <Textarea
                          id="session-notes"
                          value={newSession.notes}
                          onChange={(e) => setNewSession({ ...newSession, notes: e.target.value })}
                          placeholder="Add any notes about the session objectives or special requirements..."
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleScheduleSession} className="flex-1">
                          Schedule Session
                        </Button>
                        <Button variant="outline" onClick={() => setIsSchedulingSession(false)} className="flex-1">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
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
                <CardTitle className="text-card-foreground">Messages & Communication</CardTitle>
              </CardHeader>
              <CardContent>
                {connectedParents.length > 0 && (
                  <div className="space-y-3 mb-4">
                    <p className="text-sm font-medium text-card-foreground">Connected Parents:</p>
                    {connectedParents.map((parent) => (
                      <div
                        key={parent.uid}
                        className="flex items-center justify-between p-3 border border-border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={parent.photoURL || "/placeholder.svg"} />
                            <AvatarFallback>
                              {parent.displayName
                                ?.split(" ")
                                .map((n: string) => n[0])
                                .join("") || "P"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium text-card-foreground">
                              {parent.displayName || parent.email}
                            </p>
                            <p className="text-xs text-muted-foreground">Available for messaging</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleStartChat(parent)}
                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          <MessageSquare className="h-4 w-4 mr-1" />
                          Chat
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {messages.length > 0 ? (
                  <div className="space-y-4">
                    {messages.slice(0, 3).map((message, index) => (
                      <div key={index} className="p-3 border border-border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                              {message.senderName
                                ?.split(" ")
                                .map((n) => n[0])
                                .join("") || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <p className="text-sm font-medium text-card-foreground">{message.senderName || "Parent"}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{message.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : connectedParents.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No connected parents yet</p>
                    <p className="text-sm text-muted-foreground">Accept tutor requests to start messaging</p>
                  </div>
                ) : null}

                <Dialog open={isSendingMessage} onOpenChange={setIsSendingMessage}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full mt-4 border-border text-foreground hover:bg-muted bg-transparent"
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Send Message
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Send Message</DialogTitle>
                      <DialogDescription>Send a message to a parent about their child's progress.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="message-parent">Parent</Label>
                        <Select
                          value={newMessage.receiverId}
                          onValueChange={(value) => setNewMessage({ ...newMessage, receiverId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select parent" />
                          </SelectTrigger>
                          <SelectContent>{/* Populate parent options from real data */}</SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="message-content">Message</Label>
                        <Textarea
                          id="message-content"
                          value={newMessage.content}
                          onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
                          placeholder="Type your message here..."
                          rows={4}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleSendMessage} className="flex-1">
                          <Send className="h-4 w-4 mr-2" />
                          Send Message
                        </Button>
                        <Button variant="outline" onClick={() => setIsSendingMessage(false)} className="flex-1">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            {/* Upcoming Sessions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Upcoming Sessions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingSessions.slice(0, 3).map((session) => (
                  <div key={session.id} className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-card-foreground">{session.subject}</p>
                      <Badge className="bg-primary text-primary-foreground">
                        {new Date(session.scheduledAt).toDateString() === new Date().toDateString()
                          ? "Today"
                          : new Date(session.scheduledAt).toLocaleDateString()}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Student Session</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(session.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} •{" "}
                      {session.duration} min
                    </p>
                    {session.type === "online" && (
                      <Button size="sm" className="w-full mt-3 bg-primary text-primary-foreground hover:bg-primary/90">
                        <Video className="h-4 w-4 mr-2" />
                        Join Session
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <Dialog open={isRespondingToRequest} onOpenChange={setIsRespondingToRequest}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Respond to Tutor Request</DialogTitle>
              <DialogDescription>Send a personalized response to the parent's tutoring request.</DialogDescription>
            </DialogHeader>
            {selectedRequest && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="font-medium text-card-foreground mb-2">Request Details:</p>
                  <p className="text-sm text-muted-foreground mb-1">Subject: {selectedRequest.subject}</p>
                  {selectedRequest.message && (
                    <p className="text-sm text-muted-foreground mb-1">Message: "{selectedRequest.message}"</p>
                  )}
                  {selectedRequest.preferredSchedule && (
                    <p className="text-sm text-muted-foreground">
                      Preferred Schedule: {selectedRequest.preferredSchedule}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="response-status">Response</Label>
                  <Select
                    value={requestResponse.status}
                    onValueChange={(value: "accepted" | "declined") =>
                      setRequestResponse({ ...requestResponse, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Accept or decline request" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="accepted">Accept Request</SelectItem>
                      <SelectItem value="declined">Decline Request</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="response-message">Your Message</Label>
                  <Textarea
                    id="response-message"
                    value={requestResponse.message}
                    onChange={(e) => setRequestResponse({ ...requestResponse, message: e.target.value })}
                    placeholder={
                      requestResponse.status === "accepted"
                        ? "Thank you for your interest! I'd be happy to help your child with their studies. Let me know your preferred schedule and we can get started."
                        : "Thank you for considering me for tutoring. Unfortunately, I'm not available at this time, but I wish you the best in finding the right tutor."
                    }
                    rows={4}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSendRequestResponse} className="flex-1">
                    Send Response
                  </Button>
                  <Button variant="outline" onClick={() => setIsRespondingToRequest(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={isChatting} onOpenChange={setIsChatting}>
          <DialogContent className="max-w-2xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Chat with {selectedParentForChat?.displayName || selectedParentForChat?.email}</DialogTitle>
              <DialogDescription>Real-time messaging with connected parent</DialogDescription>
            </DialogHeader>
            {selectedParentForChat && user && (
              <RealTimeChat
                currentUserId={user.uid}
                otherUserId={selectedParentForChat.uid}
                otherUserName={selectedParentForChat.displayName || selectedParentForChat.email}
                otherUserRole="parent"
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
