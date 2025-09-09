// API routes for messaging system
import { type NextRequest, NextResponse } from "next/server"
import { createMessage, getMessagesBetweenUsers } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { senderId, receiverId, content, sessionId, type } = body

    if (!senderId || !receiverId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const messageId = await createMessage({
      senderId,
      receiverId,
      content,
      sessionId,
      type: type || "text",
      read: false,
    })

    return NextResponse.json({ id: messageId, message: "Message sent successfully" })
  } catch (error) {
    console.error("Error sending message:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId1 = searchParams.get("userId1")
    const userId2 = searchParams.get("userId2")

    if (!userId1 || !userId2) {
      return NextResponse.json({ error: "Both user IDs are required" }, { status: 400 })
    }

    const messages = await getMessagesBetweenUsers(userId1, userId2)
    return NextResponse.json(messages)
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 })
  }
}
