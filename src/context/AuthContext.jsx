import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const USERS_KEY = 'pglife-demo-users';
const SESSION_KEY = 'pglife-demo-session';

async function hashDemoPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function readUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
  catch { return []; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
    catch { return null; }
  });

  const signup = useCallback(async ({ fullName, email, phone, password }) => {
    const users = readUsers();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((item) => item.email === normalizedEmail)) throw new Error('An account with this email already exists. Please log in.');
    const account = { id: globalThis.crypto?.randomUUID?.() || `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`, fullName: fullName.trim(), email: normalizedEmail, phone: phone.trim(), passwordHash: await hashDemoPassword(password) };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, account]));
    const session = { id: account.id, fullName: account.fullName, email: account.email, phone: account.phone };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
    return session;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const account = readUsers().find((item) => item.email === normalizedEmail);
    if (!account || account.passwordHash !== await hashDemoPassword(password)) throw new Error('Email or password is incorrect.');
    const session = { id: account.id, fullName: account.fullName, email: account.email, phone: account.phone };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
    return session;
  }, []);

  const updateProfile = useCallback(({ fullName, email, phone }) => {
    if (!user) throw new Error('Please log in to update your profile.');
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error('Enter a valid email address.');
    const users = readUsers();
    if (users.some((item) => item.id !== user.id && item.email === normalizedEmail)) throw new Error('That email is already linked to another account.');
    const updated = { ...user, fullName: fullName.trim(), email: normalizedEmail, phone: phone.trim() };
    const nextUsers = users.map((item) => item.id === user.id ? { ...item, ...updated } : item);
    localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    setUser(updated);
    return updated;
  }, [user]);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user), signup, login, updateProfile, logout }), [user, signup, login, updateProfile, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
