import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut, getRedirectResult } from 'firebase/auth';
import { auth } from '../firebase';
import axios from 'axios';

const API_SYNC = 'http://127.0.0.1:5000/api/auth/sync';
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

async function syncWithBackend(user, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const token = await user.getIdToken(true);
      const res = await axios.post(
        API_SYNC,
        { display_name: user.displayName, photo_url: user.photoURL },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 }
      );
      return res.data;
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState(null);

  const handleUser = useCallback(async (user) => {
    if (user) {
      try {
        const data = await syncWithBackend(user);
        setIsAdmin(!!data.is_admin);
        setSyncError(null);
      } catch (err) {
        console.warn('Auth sync failed:', err.message);
        setSyncError(err.message);
        setIsAdmin(false);
      }
      setCurrentUser(user);
    } else {
      setCurrentUser(null);
      setIsAdmin(false);
      setSyncError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, handleUser);
    return unsubscribe;
  }, [handleUser]);

  const refreshAuth = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    setLoading(true);
    await handleUser(user);
  }, [handleUser]);

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ currentUser, isAdmin, loading, syncError, logout, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}
