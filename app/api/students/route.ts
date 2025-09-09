// API routes for student management
import { type NextRequest, NextResponse } from "next/server"
import { createStudent, getStudentsByParent } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { parentId, name, grade, subjects } = body

    if (!parentId || !name || !grade) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const studentId = await createStudent({
      parentId,
      name,
      grade,
      subjects: subjects || [],
    })

    return NextResponse.json({ id: studentId, message: "Student created successfully" })
  } catch (error) {
    console.error("Error creating student:", error)
    return NextResponse.json({ error: "Failed to create student" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const parentId = searchParams.get("parentId")

    if (!parentId) {
      return NextResponse.json({ error: "Parent ID is required" }, { status: 400 })
    }

    const students = await getStudentsByParent(parentId)
    return NextResponse.json(students)
  } catch (error) {
    console.error("Error fetching students:", error)
    return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 })
  }
}
