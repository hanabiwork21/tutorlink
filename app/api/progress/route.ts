// API routes for student progress tracking
import { type NextRequest, NextResponse } from "next/server"
import { createOrUpdateProgress, getProgressByStudent } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, subject, currentGrade, progressPercentage, strengths, areasForImprovement, tutorId } = body

    if (!studentId || !subject || !currentGrade || progressPercentage === undefined || !tutorId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const progressId = await createOrUpdateProgress({
      studentId,
      subject,
      currentGrade,
      progressPercentage,
      strengths: strengths || [],
      areasForImprovement: areasForImprovement || [],
      tutorId,
    })

    return NextResponse.json({ id: progressId, message: "Progress updated successfully" })
  } catch (error) {
    console.error("Error updating progress:", error)
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get("studentId")

    if (!studentId) {
      return NextResponse.json({ error: "Student ID is required" }, { status: 400 })
    }

    const progress = await getProgressByStudent(studentId)
    return NextResponse.json(progress)
  } catch (error) {
    console.error("Error fetching progress:", error)
    return NextResponse.json({ error: "Failed to fetch progress" }, { status: 500 })
  }
}
