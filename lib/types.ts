// Database types and interfaces for the tutoring platform
export interface Student {
  id: string
  parentId: string // Reference to parent user
  name: string
  grade: number
  subjects: string[]
  createdAt: Date
  updatedAt: Date
}

export interface TutoringSession {
  id: string
  studentId: string
  tutorId: string
  parentId: string
  subject: string
  scheduledAt: Date
  duration: number // in minutes
  status: "scheduled" | "in-progress" | "completed" | "cancelled"
  type: "online" | "in-person"
  meetingLink?: string
  notes?: string
  rating?: number
  feedback?: string
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  id: string
  senderId: string
  receiverId: string
  sessionId?: string
  content: string
  type: "text" | "file"
  read: boolean
  createdAt: Date
}

export interface StudentProgress {
  id: string
  studentId: string
  subject: string
  currentGrade: string
  progressPercentage: number
  strengths: string[]
  areasForImprovement: string[]
  lastUpdated: Date
  tutorId: string
}

export interface Subject {
  id: string
  name: string
  category: string
  description: string
  grades: number[]
}

export interface TutorProfile {
  uid: string // Firebase user ID
  userId: string
  displayName?: string
  email: string
  photoURL?: string
  specializations: string[]
  subjects?: string[] // Available subjects for tutoring
  hourlyRate: number
  bio: string
  experience: number // years
  education: string
  rating: number
  totalSessions: number
  availability: {
    [key: string]: { start: string; end: string }[] // day of week -> time slots
  }
  createdAt: Date
}

export interface TutorRequest {
  id: string
  parentId: string
  tutorId: string
  studentId: string
  subject: string
  message: string
  preferredSchedule: string
  status: "pending" | "accepted" | "declined" | "cancelled"
  response?: string // Tutor's response message
  createdAt: Date
  updatedAt: Date
}

export interface ParentProfile {
  userId: string
  children: string[] // student IDs
  preferredContactMethod: "email" | "sms" | "app"
  createdAt: Date
}
