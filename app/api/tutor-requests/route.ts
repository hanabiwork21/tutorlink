import { type NextRequest, NextResponse } from "next/server"
import {
  createTutorRequest,
  getTutorRequestsByTutor,
  getTutorRequestsByParent,
  updateTutorRequestStatus,
} from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { parentId, tutorId, studentId, subject, message, preferredSchedule, status } = body

    if (!parentId || !tutorId || !studentId || !subject) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const tutorRequest = await createTutorRequest({
      parentId,
      tutorId,
      studentId,
      subject,
      message: message || "",
      preferredSchedule: preferredSchedule || "",
      status: status || "pending",
    })

    return NextResponse.json(tutorRequest)
  } catch (error) {
    console.error("Error creating tutor request:", error)
    return NextResponse.json({ error: "Failed to create tutor request" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tutorId = searchParams.get("tutorId")
    const parentId = searchParams.get("parentId")

    if (tutorId) {
      const requests = await getTutorRequestsByTutor(tutorId)
      return NextResponse.json(requests)
    }

    if (parentId) {
      const requests = await getTutorRequestsByParent(parentId)
      return NextResponse.json(requests)
    }

    return NextResponse.json({ error: "Missing tutorId or parentId parameter" }, { status: 400 })
  } catch (error) {
    console.error("Error fetching tutor requests:", error)
    return NextResponse.json({ error: "Failed to fetch tutor requests" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { requestId, status, response } = body

    if (!requestId || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const updatedRequest = await updateTutorRequestStatus(requestId, status, response)
    return NextResponse.json(updatedRequest)
  } catch (error) {
    console.error("Error updating tutor request:", error)
    return NextResponse.json({ error: "Failed to update tutor request" }, { status: 500 })
  }
}
