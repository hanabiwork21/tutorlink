// Real-time messaging hook using Firebase Firestore listeners
"use client"

import { useEffect, useState } from "react"
import { collection, query, where, orderBy, onSnapshot, limit } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Message } from "@/lib/types"

export const useRealTimeMessages = (userId: string, otherUserId?: string) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    let unsubscribe: () => void

    try {
      let q
      if (otherUserId) {
        // Get messages between two specific users
        q = query(
          collection(db, "messages"),
          where("senderId", "in", [userId, otherUserId]),
          where("receiverId", "in", [userId, otherUserId]),
          orderBy("createdAt", "desc"),
          limit(50),
        )
      } else {
        // Get all messages for the user
        q = query(
          collection(db, "messages"),
          where("receiverId", "==", userId),
          orderBy("createdAt", "desc"),
          limit(20),
        )
      }

      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const messagesData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
          })) as Message[]

          setMessages(messagesData)
          setLoading(false)
        },
        (err) => {
          console.error("Error listening to messages:", err)
          setError(err.message)
          setLoading(false)
        },
      )
    } catch (err) {
      console.error("Error setting up message listener:", err)
      setError("Failed to setup real-time messaging")
      setLoading(false)
    }

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [userId, otherUserId])

  return { messages, loading, error }
}
