import {
  getFirestore,
  doc,
  setDoc,
  collection,
  getDocs,
} from "firebase/firestore";
import { firebaseApp, firebaseConfigured } from "../firebase/firebaseConfig.js";

const LOCAL_USERS_KEY = "omyra-user-directory";

export const getAdminEmails = () =>
  String(import.meta.env.VITE_ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

export const isAdminEmail = (email) => {
  const normalized = String(email || "")
    .trim()
    .toLowerCase();
  return Boolean(normalized) && getAdminEmails().includes(normalized);
};

const getLocalUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || "[]");
  } catch {
    return [];
  }
};

const saveLocalUsers = (users) => {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
};

export const upsertUserRecord = async ({ name, email }) => {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  if (!normalizedEmail) return;

  const now = new Date().toISOString();
  const record = {
    id: normalizedEmail,
    name: String(name || normalizedEmail.split("@")[0]).trim(),
    email: normalizedEmail,
    role: isAdminEmail(normalizedEmail) ? "Admin" : "Member",
    lastSeen: now,
  };

  const localUsers = getLocalUsers();
  const nextUsers = [
    record,
    ...localUsers.filter((user) => user.email !== normalizedEmail),
  ].sort((a, b) => new Date(b.lastSeen) - new Date(a.lastSeen));
  saveLocalUsers(nextUsers);

  if (!firebaseConfigured) return record;

  try {
    const firestore = getFirestore(firebaseApp);
    await setDoc(
      doc(firestore, "users", normalizedEmail),
      {
        name: record.name,
        email: normalizedEmail,
        role: record.role,
        lastSeen: new Date(),
      },
      { merge: true },
    );
  } catch (error) {
    console.warn("User directory could not be synced to Firestore.", error);
  }

  return record;
};

export const getUserDirectory = async () => {
  const localUsers = getLocalUsers();

  if (!firebaseConfigured) return localUsers;

  try {
    const firestore = getFirestore(firebaseApp);
    const snapshot = await getDocs(collection(firestore, "users"));
    const remoteUsers = snapshot.docs.map((document) => {
      const data = document.data();
      const lastSeen = data.lastSeen?.toDate?.() || data.lastSeen || null;
      return {
        id: document.id,
        name: data.name || document.id.split("@")[0],
        email: data.email || document.id,
        role:
          data.role ||
          (isAdminEmail(data.email || document.id) ? "Admin" : "Member"),
        lastSeen: lastSeen ? new Date(lastSeen).toISOString() : null,
      };
    });

    if (remoteUsers.length) {
      saveLocalUsers(remoteUsers);
      return remoteUsers.sort((a, b) => {
        if (!a.lastSeen) return 1;
        if (!b.lastSeen) return -1;
        return new Date(b.lastSeen) - new Date(a.lastSeen);
      });
    }
  } catch (error) {
    console.warn("User directory could not be loaded from Firestore.", error);
  }

  return localUsers;
};
