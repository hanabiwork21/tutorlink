// Database utilities for Firestore operations
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore"
import { db } from "./firebase"
import type {
  Student,
  TutoringSession,
  Message,
  StudentProgress,
  Subject,
  TutorProfile,
  ParentProfile,
  TutorRequest,
} from "./types"

// Students
export const createStudent = async (studentData: Omit<Student, "id" | "createdAt" | "updatedAt">) => {
  const docRef = await addDoc(collection(db, "students"), {
    ...studentData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  })
  return docRef.id
}

export const getStudentsByParent = async (parentId: string): Promise<Student[]> => {
  const q = query(collection(db, "students"), where("parentId", "==", parentId))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate(),
  })) as Student[]
}

// Sessions
export const createSession = async (sessionData: Omit<TutoringSession, "id" | "createdAt" | "updatedAt">) => {
  const docRef = await addDoc(collection(db, "sessions"), {
    ...sessionData,
    scheduledAt: Timestamp.fromDate(sessionData.scheduledAt),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  })
  return docRef.id
}

export const getSessionsByUser = async (userId: string, role: "parent" | "tutor"): Promise<TutoringSession[]> => {
  const field = role === "parent" ? "parentId" : "tutorId"
  const q = query(collection(db, "sessions"), where(field, "==", userId), orderBy("scheduledAt", "desc"), limit(10))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    scheduledAt: doc.data().scheduledAt.toDate(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate(),
  })) as TutoringSession[]
}

export const updateSessionStatus = async (sessionId: string, status: TutoringSession["status"]) => {
  await updateDoc(doc(db, "sessions", sessionId), {
    status,
    updatedAt: Timestamp.now(),
  })
}

// Messages
export const createMessage = async (messageData: Omit<Message, "id" | "createdAt">) => {
  const docRef = await addDoc(collection(db, "messages"), {
    ...messageData,
    createdAt: Timestamp.now(),
  })
  return docRef.id
}

export const getMessagesBetweenUsers = async (userId1: string, userId2: string): Promise<Message[]> => {
  const q = query(
    collection(db, "messages"),
    where("senderId", "in", [userId1, userId2]),
    where("receiverId", "in", [userId1, userId2]),
    orderBy("createdAt", "desc"),
    limit(50),
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
  })) as Message[]
}

// Student Progress
export const createOrUpdateProgress = async (progressData: Omit<StudentProgress, "id" | "lastUpdated">) => {
  const q = query(
    collection(db, "progress"),
    where("studentId", "==", progressData.studentId),
    where("subject", "==", progressData.subject),
  )
  const querySnapshot = await getDocs(q)

  if (querySnapshot.empty) {
    // Create new progress record
    const docRef = await addDoc(collection(db, "progress"), {
      ...progressData,
      lastUpdated: Timestamp.now(),
    })
    return docRef.id
  } else {
    // Update existing progress record
    const docId = querySnapshot.docs[0].id
    await updateDoc(doc(db, "progress", docId), {
      ...progressData,
      lastUpdated: Timestamp.now(),
    })
    return docId
  }
}

export const getProgressByStudent = async (studentId: string): Promise<StudentProgress[]> => {
  const q = query(collection(db, "progress"), where("studentId", "==", studentId))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    lastUpdated: doc.data().lastUpdated.toDate(),
  })) as StudentProgress[]
}

// Tutor Profiles
export const createTutorProfile = async (profileData: Omit<TutorProfile, "createdAt">) => {
  await updateDoc(doc(db, "tutorProfiles", profileData.userId), {
    ...profileData,
    createdAt: Timestamp.now(),
  })
}

export const getTutorProfile = async (userId: string): Promise<TutorProfile | null> => {
  const docSnap = await getDoc(doc(db, "tutorProfiles", userId))
  if (docSnap.exists()) {
    return {
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
    } as TutorProfile
  }
  return null
}

// Parent Profiles
export const createParentProfile = async (profileData: Omit<ParentProfile, "createdAt">) => {
  await updateDoc(doc(db, "parentProfiles", profileData.userId), {
    ...profileData,
    createdAt: Timestamp.now(),
  })
}

export const getParentProfile = async (userId: string): Promise<ParentProfile | null> => {
  const docSnap = await getDoc(doc(db, "parentProfiles", userId))
  if (docSnap.exists()) {
    return {
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt.toDate(),
    } as ParentProfile
  }
  return null
}

// Subjects
export const getAllSubjects = async (): Promise<Subject[]> => {
  const querySnapshot = await getDocs(collection(db, "subjects"))
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Subject[]
}

// Tutor Requests
export const createTutorRequest = async (requestData: Omit<TutorRequest, "id" | "createdAt" | "updatedAt">) => {
  const docRef = await addDoc(collection(db, "tutorRequests"), {
    ...requestData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  })
  return docRef.id
}

export const getTutorRequestsByTutor = async (tutorId: string): Promise<TutorRequest[]> => {
  const q = query(collection(db, "tutorRequests"), where("tutorId", "==", tutorId), orderBy("createdAt", "desc"))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate(),
  })) as TutorRequest[]
}

export const getTutorRequestsByParent = async (parentId: string): Promise<TutorRequest[]> => {
  const q = query(collection(db, "tutorRequests"), where("parentId", "==", parentId), orderBy("createdAt", "desc"))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate(),
  })) as TutorRequest[]
}

export const updateTutorRequestStatus = async (
  requestId: string,
  status: TutorRequest["status"],
  response?: string,
) => {
  const updateData: any = {
    status,
    updatedAt: Timestamp.now(),
  }

  if (response) {
    updateData.response = response
  }

  await updateDoc(doc(db, "tutorRequests", requestId), updateData)
  return requestId
}
