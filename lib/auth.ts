// Authentication utilities and user management
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
  updateProfile,
} from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore"
import { auth, db } from "./firebase"

export type UserRole = "parent" | "tutor"

export interface UserData {
  uid: string
  email: string
  role: UserRole
  displayName?: string
  createdAt: Date
}

// Sign up new user with role
export const signUpUser = async (
  email: string,
  password: string,
  role: UserRole,
  displayName?: string,
): Promise<UserData> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Update display name if provided
    if (displayName) {
      await updateProfile(user, { displayName })
    }

    // Create user document in Firestore
    const userData: UserData = {
      uid: user.uid,
      email: user.email!,
      role,
      displayName: displayName || user.displayName || "",
      createdAt: new Date(),
    }

    await setDoc(doc(db, "users", user.uid), userData)

    return userData
  } catch (error) {
    console.error("Error signing up:", error)
    throw error
  }
}

// Sign in existing user
export const signInUser = async (email: string, password: string): Promise<UserData> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid))

    if (!userDoc.exists()) {
      throw new Error("User data not found")
    }

    return userDoc.data() as UserData
  } catch (error) {
    console.error("Error signing in:", error)
    throw error
  }
}

// Sign out user
export const signOutUser = async (): Promise<void> => {
  try {
    await signOut(auth)
  } catch (error) {
    console.error("Error signing out:", error)
    throw error
  }
}

// Get user data from Firestore
export const getUserData = async (uid: string): Promise<UserData | null> => {
  try {
    const userDoc = await getDoc(doc(db, "users", uid))
    return userDoc.exists() ? (userDoc.data() as UserData) : null
  } catch (error) {
    console.error("Error getting user data:", error)
    return null
  }
}

// Auth state listener
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback)
}
