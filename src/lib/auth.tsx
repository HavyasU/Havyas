// ============================================
// Firebase Auth Helpers & Context for Admin
// ============================================
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
  updatePassword,
  updateEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { auth } from './firebase';

function clearLegacyMockAuthStorage() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('demo_admin_user');
    localStorage.removeItem('mock_admin_email');
    localStorage.removeItem('mock_admin_password');
  } catch {
    // Ignore storage errors
  }
}

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Sign in with your Firebase Authentication admin account.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication.';
    default:
      return err instanceof Error
        ? err.message
        : 'Authentication failed. Please try again.';
  }
}

// ── Auth Functions ───────────────────────────────────────────────
export async function signIn(email: string, password: string) {
  if (!auth) {
    throw new Error('Firebase Authentication is not configured.');
  }

  const cleanEmail = email.trim();
  clearLegacyMockAuthStorage();

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      cleanEmail,
      password
    );
    return userCredential.user;
  } catch (err: unknown) {
    throw new Error(formatAuthError(err));
  }
}

export async function signOut() {
  clearLegacyMockAuthStorage();
  if (!auth) return;
  return firebaseSignOut(auth);
}

// ── Auth Context ─────────────────────────────────────────────────
interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(auth));

  useEffect(() => {
    clearLegacyMockAuthStorage();

    if (!auth) {
      return;
    }

    const unsubscribeFirebase = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });

    return () => {
      unsubscribeFirebase();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export async function updateAdminAccount(
  currentPass: string,
  newEmail?: string,
  newPass?: string
): Promise<void> {
  if (!auth || !auth.currentUser || !auth.currentUser.email) {
    throw new Error('You must be signed in with Firebase Auth to update settings.');
  }

  const currentUser = auth.currentUser;
  const credential = EmailAuthProvider.credential(currentUser.email!, currentPass);
  await reauthenticateWithCredential(currentUser, credential);

  if (newEmail && newEmail !== currentUser.email) {
    await updateEmail(currentUser, newEmail);
  }

  if (newPass) {
    await updatePassword(currentUser, newPass);
  }
}
