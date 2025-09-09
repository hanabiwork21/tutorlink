// Real-time session updates hook
"use client"

import { useEffect, useState } from "react"
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { TutoringSession } from "@/lib/types"

export const useRealTimeSessions = (userId: string, role: "parent" | "tutor") => {
  const [sessions, setSessions] = useState<TutoringSession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    let unsubscribe: () => void

    try {
      const field = role === "parent" ? "parentId" : "tutorId"
      const q = query(collection(db, "sessions"), where(field, "==", userId), orderBy("scheduledAt", "desc"))

      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const sessionsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            scheduledAt: doc.data().scheduledAt?.toDate() || new Date(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
            updatedAt: doc.data().updatedAt?.toDate() || new Date(),
          })) as TutoringSession[]

          setSessions(sessionsData)
          setLoading(false)
        },
        (err) => {
          console.error("Error listening to sessions:", err)
          setError(err.message)
          setLoading(false)
        },
      )
    } catch (err) {
      console.error("Error setting up session listener:", err)
      setError("Failed to setup real-time session updates")
      setLoading(false)
    }

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [userId, role])

  return { sessions, loading, error }
}
