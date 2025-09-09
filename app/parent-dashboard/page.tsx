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
import type { Student, TutoringSession, StudentProgress, Message } from "@/lib/types"
import type { TutorProfile, TutorRequest } from "@/lib/types"
import { RealTimeChat } from "@/components/real-time-chat"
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
  Send,
  Video,
  Search,
} from "lucide-react"

export default function ParentDashboard() {
  const router = useRouter()
  const { user, userData, loading, logout } = useAuth()

  const [students, setStudents] = useState<Student[]>([])
  const [sessions, setSessions] = useState<TutoringSession[]>([])
  const [progress, setProgress] = useState<StudentProgress[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [tutors, setTutors] = useState<TutorProfile[]>([])
  const [filteredTutors, setFilteredTutors] = useState<TutorProfile[]>([])
  const [acceptedTutors, setAcceptedTutors] = useState<TutorProfile[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("")
  const [isSearchingTutors, setIsSearchingTutors] = useState(false)
  const [isRequestingTutor, setIsRequestingTutor] = useState(false)
  const [selectedTutorForRequest, setSelectedTutorForRequest] = useState<TutorProfile | null>(null)
  const [isChatting, setIsChatting] = useState(false)
  const [selectedTutorForChat, setSelectedTutorForChat] = useState<TutorProfile | null>(null)
  const [tutorRequest, setTutorRequest] = useState({
    studentId: "",
    subject: "",
    message: "",
    preferredSchedule: "",
  })
  const [stats, setStats] = useState({
    monthlySessions: 0,
    averageGrade: "N/A",
    hoursStudied: 0,
  })
  const [isAddingStudent, setIsAddingStudent] = useState(false)
  const [isSchedulingSession, setIsSchedulingSession] = useState(false)
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [selectedTutor, setSelectedTutor] = useState("")
  const [newStudent, setNewStudent] = useState({
    name: "",
    grade: "",
    subjects: [] as string[],
  })
  const [newSession, setNewSession] = useState({
    studentId: "",
    subject: "",
    date: "",
    time: "",
    duration: "60",
    type: "online" as "online" | "in-person",
  })
  const [newMessage, setNewMessage] = useState({
    receiverId: "",
    content: "",
  })

  useEffect(() => {
    if (!loading) {
      if (!user || !userData || userData.role !== "parent") {
        router.push("/signin")
        return
      }
      loadDashboardData()
    }
  }, [user, userData, loading, router])

  const loadDashboardData = async () => {
    if (!user) return

    try {
      // Load students
      const studentsResponse = await fetch(`/api/students?parentId=${user.uid}`)
      if (studentsResponse.ok) {
        const studentsData = await studentsResponse.json()
        setStudents(studentsData)

        // Load sessions for all students
        const sessionsResponse = await fetch(`/api/sessions?userId=${user.uid}&role=parent`)
        if (sessionsResponse.ok) {
          const sessionsData = await sessionsResponse.json()
          setSessions(sessionsData)

          // Calculate stats
          const currentMonth = new Date().getMonth()
          const monthlySessionsCount = sessionsData.filter(
            (session: TutoringSession) => new Date(session.scheduledAt).getMonth() === currentMonth,
          ).length

          const totalHours = sessionsData.reduce(
            (total: number, session: TutoringSession) => total + session.duration / 60,
            0,
          )

          setStats({
            monthlySessions: monthlySessionsCount,
            averageGrade: "B+", // This would be calculated from progress data
            hoursStudied: Math.round(totalHours),
          })
        }

        // Load progress for first student (or all students)
        if (studentsData.length > 0) {
          const progressResponse = await fetch(`/api/progress?studentId=${studentsData[0].id}`)
          if (progressResponse.ok) {
            const progressData = await progressResponse.json()
            setProgress(progressData)
          }
        }
      }

      // Load recent messages
      // This would need to be implemented to get messages between parent and tutors
      // For now, we'll use mock data but the structure is ready

      const tutorsResponse = await fetch("/api/users?role=tutor")
      if (tutorsResponse.ok) {
        const tutorsData = await tutorsResponse.json()
        setTutors(tutorsData)
        setFilteredTutors(tutorsData)
      }

      const requestsResponse = await fetch(`/api/tutor-requests?parentId=${user.uid}`)
      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json()
        const acceptedRequests = requestsData.filter((req: TutorRequest) => req.status === "accepted")

        // Get tutor profiles for accepted requests
        const acceptedTutorIds = acceptedRequests.map((req: TutorRequest) => req.tutorId)

        const tutorsResponse = await fetch("/api/users?role=tutor")
        let tutorsData: TutorProfile[] = []
        if (tutorsResponse.ok) {
          tutorsData = await tutorsResponse.json()
        }

        const acceptedTutorsData = tutorsData.filter((tutor: TutorProfile) => acceptedTutorIds.includes(tutor.uid))
        setAcceptedTutors(acceptedTutorsData)
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    }
  }

  const handleAddStudent = async () => {
    if (!user || !newStudent.name || !newStudent.grade) return

    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentId: user.uid,
          name: newStudent.name,
          grade: Number.parseInt(newStudent.grade),
          subjects: newStudent.subjects,
        }),
      })

      if (response.ok) {
        setIsAddingStudent(false)
        setNewStudent({ name: "", grade: "", subjects: [] })
        loadDashboardData() // Reload data
      }
    } catch (error) {
      console.error("Error adding student:", error)
    }
  }

  const handleScheduleSession = async () => {
    if (!user || !newSession.studentId || !newSession.subject || !newSession.date || !newSession.time) return

    try {
      const scheduledAt = new Date(`${newSession.date}T${newSession.time}`)

      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: newSession.studentId,
          tutorId: selectedTutor, // This would come from tutor selection
          parentId: user.uid,
          subject: newSession.subject,
          scheduledAt: scheduledAt.toISOString(),
          duration: Number.parseInt(newSession.duration),
          type: newSession.type,
          meetingLink: newSession.type === "online" ? "https://meet.example.com/session" : undefined,
        }),
      })

      if (response.ok) {
        setIsSchedulingSession(false)
        setNewSession({
          studentId: "",
          subject: "",
          date: "",
          time: "",
          duration: "60",
          type: "online",
        })
        loadDashboardData() // Reload data
      }
    } catch (error) {
      console.error("Error scheduling session:", error)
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
        loadDashboardData() // Reload data
      }
    } catch (error) {
      console.error("Error sending message:", error)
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

  const handleTutorSearch = (query: string) => {
    setSearchQuery(query)
    filterTutors(query, selectedSubject)
  }

  const handleSubjectFilter = (subject: string) => {
    setSelectedSubject(subject)
    filterTutors(searchQuery, subject)
  }

  const filterTutors = (query: string, subject: string) => {
    let filtered = tutors

    if (query) {
      filtered = filtered.filter(
        (tutor) =>
          tutor.displayName?.toLowerCase().includes(query.toLowerCase()) ||
          tutor.bio?.toLowerCase().includes(query.toLowerCase()) ||
          tutor.subjects?.some((s) => s.toLowerCase().includes(query.toLowerCase())),
      )
    }

    if (subject) {
      filtered = filtered.filter((tutor) => tutor.subjects?.includes(subject))
    }

    setFilteredTutors(filtered)
  }

  const handleRequestTutor = (tutor: TutorProfile) => {
    setSelectedTutorForRequest(tutor)
    setIsRequestingTutor(true)
  }

  const handleSendTutorRequest = async () => {
    if (!user || !selectedTutorForRequest || !tutorRequest.studentId || !tutorRequest.subject) return

    try {
      const response = await fetch("/api/tutor-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentId: user.uid,
          tutorId: selectedTutorForRequest.uid,
          studentId: tutorRequest.studentId,
          subject: tutorRequest.subject,
          message: tutorRequest.message,
          preferredSchedule: tutorRequest.preferredSchedule,
          status: "pending",
        }),
      })

      if (response.ok) {
        setIsRequestingTutor(false)
        setSelectedTutorForRequest(null)
        setTutorRequest({
          studentId: "",
          subject: "",
          message: "",
          preferredSchedule: "",
        })
        // Show success message or notification
        alert("Tutor request sent successfully!")
      }
    } catch (error) {
      console.error("Error sending tutor request:", error)
    }
  }

  const handleStartChat = (tutor: TutorProfile) => {
    setSelectedTutorForChat(tutor)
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
  if (!user || !userData || userData.role !== "parent") {
    return null
  }

  const primaryStudent = students[0]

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
          <p className="text-muted-foreground">
            {primaryStudent
              ? `Here's what's happening with ${primaryStudent.name}'s learning journey.`
              : "Get started by adding your first student to track their learning progress."}
          </p>
        </div>

        {students.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="p-8 text-center">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">No Students Added Yet</h3>
              <p className="text-muted-foreground mb-6">
                Add your first student to start tracking their tutoring progress and schedule sessions.
              </p>
              <Dialog open={isAddingStudent} onOpenChange={setIsAddingStudent}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Student
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Student</DialogTitle>
                    <DialogDescription>
                      Add a student to start tracking their tutoring progress and scheduling sessions.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="student-name">Student Name</Label>
                      <Input
                        id="student-name"
                        value={newStudent.name}
                        onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                        placeholder="Enter student's full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="student-grade">Grade Level</Label>
                      <Select
                        value={newStudent.grade}
                        onValueChange={(value) => setNewStudent({ ...newStudent, grade: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select grade level" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
                            <SelectItem key={grade} value={grade.toString()}>
                              Grade {grade}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddStudent} className="flex-1">
                        Add Student
                      </Button>
                      <Button variant="outline" onClick={() => setIsAddingStudent(false)} className="flex-1">
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ) : (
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
                        <p className="text-2xl font-bold text-card-foreground">{stats.monthlySessions} Sessions</p>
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
                        <p className="text-2xl font-bold text-card-foreground">{stats.averageGrade}</p>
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
                        <p className="text-2xl font-bold text-card-foreground">{stats.hoursStudied}h</p>
                      </div>
                      <Clock className="h-8 w-8 text-secondary" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Progress Overview */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">{primaryStudent?.name}'s Progress</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Subject performance over the last 3 months
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {progress.length > 0 ? (
                      progress.map((prog) => (
                        <div key={prog.id}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-card-foreground">{prog.subject}</span>
                            <span className="text-sm text-muted-foreground">{prog.progressPercentage}%</span>
                          </div>
                          <Progress value={prog.progressPercentage} className="h-2" />
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No progress data available yet</p>
                        <p className="text-sm text-muted-foreground">
                          Progress will appear here after tutoring sessions are completed
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Sessions */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Recent Sessions</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {primaryStudent?.name}'s latest tutoring sessions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sessions.length > 0 ? (
                      sessions.slice(0, 3).map((session) => (
                        <div
                          key={session.id}
                          className="flex items-center justify-between p-4 border border-border rounded-lg"
                        >
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src="/placeholder.svg" />
                              <AvatarFallback>T</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-card-foreground">{session.subject}</p>
                              <p className="text-sm text-muted-foreground">with Tutor</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(session.scheduledAt).toLocaleDateString()} • {session.duration} min
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {session.rating && (
                              <div className="flex items-center gap-1">
                                {[...Array(session.rating)].map((_, i) => (
                                  <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                                ))}
                              </div>
                            )}
                            <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                              {session.status}
                            </Badge>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No sessions scheduled yet</p>
                        <p className="text-sm text-muted-foreground">
                          Schedule your first tutoring session to get started
                        </p>
                      </div>
                    )}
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
                  {sessions
                    .filter((s) => new Date(s.scheduledAt) > new Date() && s.status === "scheduled")
                    .slice(0, 2)
                    .map((session) => (
                      <div key={session.id} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-card-foreground">{session.subject}</p>
                          <Badge className="bg-primary text-primary-foreground">
                            {new Date(session.scheduledAt).toDateString() === new Date().toDateString()
                              ? "Today"
                              : "Upcoming"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">with Tutor</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(session.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                        {session.type === "online" && (
                          <Button
                            size="sm"
                            className="w-full mt-3 bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            <Video className="h-4 w-4 mr-2" />
                            Join Session
                          </Button>
                        )}
                      </div>
                    ))}

                  <Dialog open={isSchedulingSession} onOpenChange={setIsSchedulingSession}>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                        <Plus className="h-4 w-4 mr-2" />
                        Schedule New Session
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Schedule New Session</DialogTitle>
                        <DialogDescription>Book a tutoring session for your student.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="session-student">Student</Label>
                          <Select
                            value={newSession.studentId}
                            onValueChange={(value) => setNewSession({ ...newSession, studentId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select student" />
                            </SelectTrigger>
                            <SelectContent>
                              {students.map((student) => (
                                <SelectItem key={student.id} value={student.id}>
                                  {student.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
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
                </CardContent>
              </Card>

              {/* Messages */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Messages & Communication</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {acceptedTutors.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-card-foreground">Connected Tutors:</p>
                      {acceptedTutors.map((tutor) => (
                        <div
                          key={tutor.uid}
                          className="flex items-center justify-between p-3 border border-border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={tutor.photoURL || "/placeholder.svg"} />
                              <AvatarFallback>
                                {tutor.displayName
                                  ?.split(" ")
                                  .map((n) => n[0])
                                  .join("") || "T"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium text-card-foreground">{tutor.displayName}</p>
                              <p className="text-xs text-muted-foreground">Available for messaging</p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleStartChat(tutor)}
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
                    messages.slice(0, 3).map((message) => (
                      <div key={message.id} className="p-3 border border-border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                              {message.senderName
                                ?.split(" ")
                                .map((n) => n[0])
                                .join("") || "T"}
                            </AvatarFallback>
                          </Avatar>
                          <p className="text-sm font-medium text-card-foreground">{message.senderName || "Tutor"}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{message.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(message.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  ) : acceptedTutors.length === 0 ? (
                    <div className="text-center py-6">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No connected tutors yet</p>
                      <p className="text-sm text-muted-foreground">Send tutor requests to start messaging</p>
                    </div>
                  ) : null}

                  <Dialog open={isSendingMessage} onOpenChange={setIsSendingMessage}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full border-border text-foreground hover:bg-muted bg-transparent"
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Send Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Send Message</DialogTitle>
                        <DialogDescription>Send a message to your child's tutor.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="message-tutor">Tutor</Label>
                          <Select
                            value={newMessage.receiverId}
                            onValueChange={(value) => setNewMessage({ ...newMessage, receiverId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select tutor" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="tutor1">Sarah Johnson</SelectItem>
                              <SelectItem value="tutor2">Michael Chen</SelectItem>
                            </SelectContent>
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

              {/* Quick Actions */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Dialog open={isSearchingTutors} onOpenChange={setIsSearchingTutors}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                      >
                        <Search className="h-4 w-4 mr-2" />
                        Find Tutors
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Find Available Tutors</DialogTitle>
                        <DialogDescription>
                          Search and connect with qualified tutors for your student's needs.
                        </DialogDescription>
                      </DialogHeader>

                      {/* Search and Filter Controls */}
                      <div className="space-y-4">
                        <div className="flex gap-4">
                          <div className="flex-1">
                            <Label htmlFor="tutor-search">Search Tutors</Label>
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                id="tutor-search"
                                placeholder="Search by name, subject, or expertise..."
                                value={searchQuery}
                                onChange={(e) => handleTutorSearch(e.target.value)}
                                className="pl-10"
                              />
                            </div>
                          </div>
                          <div className="w-48">
                            <Label htmlFor="subject-filter">Filter by Subject</Label>
                            <Select value={selectedSubject} onValueChange={handleSubjectFilter}>
                              <SelectTrigger>
                                <SelectValue placeholder="All Subjects" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">All Subjects</SelectItem>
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
                        </div>

                        {/* Tutors Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                          {filteredTutors.length > 0 ? (
                            filteredTutors.map((tutor) => (
                              <Card key={tutor.uid} className="bg-card border-border">
                                <CardContent className="p-4">
                                  <div className="flex items-start gap-3">
                                    <Avatar className="h-12 w-12">
                                      <AvatarImage src={tutor.photoURL || "/placeholder.svg"} />
                                      <AvatarFallback>
                                        {tutor.displayName
                                          ?.split(" ")
                                          .map((n) => n[0])
                                          .join("") || "T"}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                      <h4 className="font-semibold text-card-foreground">{tutor.displayName}</h4>
                                      <div className="flex items-center gap-1 mb-2">
                                        {[...Array(5)].map((_, i) => (
                                          <Star
                                            key={i}
                                            className={`h-3 w-3 ${
                                              i < (tutor.rating || 0)
                                                ? "fill-accent text-accent"
                                                : "text-muted-foreground"
                                            }`}
                                          />
                                        ))}
                                        <span className="text-xs text-muted-foreground ml-1">
                                          ({tutor.rating || 0}/5)
                                        </span>
                                      </div>
                                      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                                        {tutor.bio || "Experienced tutor ready to help students succeed."}
                                      </p>
                                      <div className="flex flex-wrap gap-1 mb-3">
                                        {tutor.subjects?.slice(0, 3).map((subject) => (
                                          <Badge key={subject} variant="secondary" className="text-xs">
                                            {subject}
                                          </Badge>
                                        ))}
                                        {(tutor.subjects?.length || 0) > 3 && (
                                          <Badge variant="secondary" className="text-xs">
                                            +{(tutor.subjects?.length || 0) - 3} more
                                          </Badge>
                                        )}
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-card-foreground">
                                          ${tutor.hourlyRate || 25}/hour
                                        </span>
                                        <Button
                                          size="sm"
                                          onClick={() => handleRequestTutor(tutor)}
                                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                                        >
                                          Request Tutor
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))
                          ) : (
                            <div className="col-span-2 text-center py-8">
                              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                              <p className="text-muted-foreground">No tutors found matching your criteria</p>
                              <p className="text-sm text-muted-foreground">
                                Try adjusting your search or filter options
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {/* Tutor Request Dialog */}
                  <Dialog open={isRequestingTutor} onOpenChange={setIsRequestingTutor}>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Request Tutor</DialogTitle>
                        <DialogDescription>
                          Send a request to {selectedTutorForRequest?.displayName} for tutoring services.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="request-student">Student</Label>
                          <Select
                            value={tutorRequest.studentId}
                            onValueChange={(value) => setTutorRequest({ ...tutorRequest, studentId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select student" />
                            </SelectTrigger>
                            <SelectContent>
                              {students.map((student) => (
                                <SelectItem key={student.id} value={student.id}>
                                  {student.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="request-subject">Subject</Label>
                          <Select
                            value={tutorRequest.subject}
                            onValueChange={(value) => setTutorRequest({ ...tutorRequest, subject: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select subject" />
                            </SelectTrigger>
                            <SelectContent>
                              {selectedTutorForRequest?.subjects?.map((subject) => (
                                <SelectItem key={subject} value={subject}>
                                  {subject}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="request-schedule">Preferred Schedule</Label>
                          <Input
                            id="request-schedule"
                            value={tutorRequest.preferredSchedule}
                            onChange={(e) => setTutorRequest({ ...tutorRequest, preferredSchedule: e.target.value })}
                            placeholder="e.g., Weekdays 4-6 PM, Weekends morning"
                          />
                        </div>
                        <div>
                          <Label htmlFor="request-message">Message (Optional)</Label>
                          <Textarea
                            id="request-message"
                            value={tutorRequest.message}
                            onChange={(e) => setTutorRequest({ ...tutorRequest, message: e.target.value })}
                            placeholder="Tell the tutor about your student's needs, goals, or any specific requirements..."
                            rows={3}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleSendTutorRequest} className="flex-1">
                            Send Request
                          </Button>
                          <Button variant="outline" onClick={() => setIsRequestingTutor(false)} className="flex-1">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={isAddingStudent} onOpenChange={setIsAddingStudent}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start border-border text-foreground hover:bg-muted bg-transparent"
                      >
                        <User className="h-4 w-4 mr-2" />
                        Add Another Student
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Student</DialogTitle>
                        <DialogDescription>Add another student to track their tutoring progress.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="student-name">Student Name</Label>
                          <Input
                            id="student-name"
                            value={newStudent.name}
                            onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                            placeholder="Enter student's full name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="student-grade">Grade Level</Label>
                          <Select
                            value={newStudent.grade}
                            onValueChange={(value) => setNewStudent({ ...newStudent, grade: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select grade level" />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
                                <SelectItem key={grade} value={grade.toString()}>
                                  Grade {grade}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleAddStudent} className="flex-1">
                            Add Student
                          </Button>
                          <Button variant="outline" onClick={() => setIsAddingStudent(false)} className="flex-1">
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
        )}

        <Dialog open={isChatting} onOpenChange={setIsChatting}>
          <DialogContent className="max-w-2xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Chat with {selectedTutorForChat?.displayName}</DialogTitle>
              <DialogDescription>Real-time messaging with your connected tutor</DialogDescription>
            </DialogHeader>
            {selectedTutorForChat && user && (
              <RealTimeChat
                currentUserId={user.uid}
                otherUserId={selectedTutorForChat.uid}
                otherUserName={selectedTutorForChat.displayName || "Tutor"}
                otherUserRole="tutor"
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
