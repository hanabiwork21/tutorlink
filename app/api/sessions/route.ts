// API routes for session management
import { type NextRequest, NextResponse } from "next/server"
import { createSession, getSessionsByUser, updateSessionStatus } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, tutorId, parentId, subject, scheduledAt, duration, type, meetingLink } = body

    if (!studentId || !tutorId || !parentId || !subject || !scheduledAt || !duration) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const sessionId = await createSession({
      studentId,
      tutorId,
      parentId,
      subject,
      scheduledAt: new Date(scheduledAt),
      duration,
      status: "scheduled",
      type: type || "online",
      meetingLink,
    })

    return NextResponse.json({ id: sessionId, message: "Session created successfully" })
  } catch (error) {
    console.error("Error creating session:", error)
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const role = searchParams.get("role") as "parent" | "tutor"

    if (!userId || !role) {
      return NextResponse.json({ error: "User ID and role are required" }, { status: 400 })
    }

    const sessions = await getSessionsByUser(userId, role)
    return NextResponse.json(sessions)
  } catch (error) {
    console.error("Error fetching sessions:", error)
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, status } = body

    if (!sessionId || !status) {
      return NextResponse.json({ error: "Session ID and status are required" }, { status: 400 })
    }

    await updateSessionStatus(sessionId, status)
    return NextResponse.json({ message: "Session status updated successfully" })
  } catch (error) {
    console.error("Error updating session:", error)
    return NextResponse.json({ error: "Failed to update session" }, { status: 500 })
  }
}
