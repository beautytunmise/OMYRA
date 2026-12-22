import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, sendEmailVerification, onAuthStateChanged, updateProfile } from 'firebase/auth'
import { firebaseApp, firebaseConfigured } from './firebaseConfig.js'

export const firebaseAuth = firebaseConfigured ? getAuth(firebaseApp) : null

export const createFirebaseAccount = async ({name, email, password}) => {
  if (!firebaseAuth) throw new Error('Firebase Authentication is not configured.')
  const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password)
  if (name) await updateProfile(credential.user, {displayName:name})
  await sendEmailVerification(credential.user)
  return credential.user
}

export const signInFirebase = async ({email, password}) => {
  if (!firebaseAuth) throw new Error('Firebase Authentication is not configured.')
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password)
  return credential.user
}

export const sendFirebasePasswordReset = async (email) => {
  if (!firebaseAuth) throw new Error('Firebase Authentication is not configured.')
  await sendPasswordResetEmail(firebaseAuth, email)
}

export const signOutFirebase = async () => {
  if (firebaseAuth) await signOut(firebaseAuth)
}

export const subscribeToFirebaseAuth = (callback) => {
  if (!firebaseAuth) return () => {}
  return onAuthStateChanged(firebaseAuth, callback)
}
