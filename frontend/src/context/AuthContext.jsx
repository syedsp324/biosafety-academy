import React, { createContext, useContext, useState, useEffect } from 'react';
import { useFirebase, firebaseAuth } from '../firebase';
import { signInWithCustomToken, signOut as fbSignOut, onAuthStateChanged } from 'firebase/auth';
import { api } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('biosafe_token'));
  const [loading, setLoading] = useState(true);

  // Sync token changes to localStorage
  const updateToken = (newToken) => {
    if (newToken) {
      localStorage.setItem('biosafe_token', newToken);
      setToken(newToken);
    } else {
      localStorage.removeItem('biosafe_token');
      setToken(null);
    }
  };

  // ── USER PROFILE SYNC ──
  const refreshUser = async () => {
    try {
      const profile = await api.get('/api/users/profile');
      setUser(profile);
      return profile;
    } catch (err) {
      console.error('Error refreshing user profile:', err.message);
      // If unauthorized, log out
      logout();
    }
  };

  // ── FIREBASE STATE WATCHER ──
  useEffect(() => {
    if (useFirebase && firebaseAuth) {
      const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
        if (fbUser) {
          const idToken = await fbUser.getIdToken();
          updateToken(idToken);
          try {
            const profile = await api.get('/api/users/profile');
            setUser(profile);
          } catch (err) {
            console.error('Firebase user logged in but profile load failed:', err);
          }
        } else {
          // If signed out in firebase but still have token, reset (unless backend is running on custom token)
          if (token && token.startsWith('USER-')) {
            // Probably mock mode login was used previously
          } else {
            setUser(null);
            updateToken(null);
          }
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Mock mode initialization
      const loadMockUser = async () => {
        if (token) {
          try {
            const profile = await api.get('/api/users/profile');
            setUser(profile);
          } catch (err) {
            console.error('Mock profile fetch failed:', err.message);
            updateToken(null);
            setUser(null);
          }
        }
        setLoading(false);
      };
      loadMockUser();
    }
  }, [token]);

  // ── LOGIN FUNCTION ──
  const login = async (name, rollNumber, department, semester) => {
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', {
        name,
        rollNumber,
        department,
        semester
      });

      if (useFirebase && firebaseAuth && res.isFirebase) {
        // Sign in on Firebase client with custom token returned by backend
        const userCredential = await signInWithCustomToken(firebaseAuth, res.token);
        const idToken = await userCredential.user.getIdToken();
        updateToken(idToken);
      } else {
        // Save local token in mock mode
        updateToken(res.token);
      }

      setUser(res.user);
      setLoading(false);
      return res.user;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // ── LOGOUT FUNCTION ──
  const logout = async () => {
    setLoading(true);
    try {
      if (useFirebase && firebaseAuth) {
        await fbSignOut(firebaseAuth);
      }
    } catch (err) {
      console.error('Error signing out of Firebase:', err);
    }
    setUser(null);
    updateToken(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
