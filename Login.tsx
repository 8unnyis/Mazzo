import { useState, useCallback } from "react";
import {
  readAccountData,
  writeAccountData,
  writeUserProfile,
  clearAccountData,
  clearSession,
  getSession,
  setSession,
  isLoggedIn,
  mockHashPassword,
  generateSessionToken,
} from "@/lib/localStorage";
import type { AccountData } from "@/types";

export interface AuthState {
  isAuthenticated: boolean;
  username: string | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(() => ({
    isAuthenticated: isLoggedIn(),
    username: readAccountData()?.username ?? null,
  }));

  const register = useCallback(
    (username: string, displayName: string, password: string): { success: boolean; error?: string } => {
      if (username.length < 3) return { success: false, error: "Username must be at least 3 characters." };
      if (username.length > 30) return { success: false, error: "Username must be 30 characters or fewer." };
      if (!/^[a-z0-9_.]+$/i.test(username)) return { success: false, error: "Username can only contain letters, numbers, dots, and underscores." };
      if (password.length < 6) return { success: false, error: "Password must be at least 6 characters." };

      const existing = readAccountData();
      if (existing && existing.username === username.toLowerCase()) {
        return { success: false, error: "Username is already taken." };
      }

      const token = generateSessionToken();
      const account: AccountData = {
        username: username.toLowerCase(),
        passwordHash: mockHashPassword(password),
        sessionToken: token,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      };

      writeAccountData(account);
      setSession(token);
      writeUserProfile({ username: username.toLowerCase(), displayName, createdAt: new Date().toISOString() });

      setAuthState({ isAuthenticated: true, username: username.toLowerCase() });
      console.log("[Mazo Auth] Registered and logged in:", username);
      return { success: true };
    },
    []
  );

  const login = useCallback(
    (username: string, password: string): { success: boolean; error?: string } => {
      const account = readAccountData();
      if (!account) return { success: false, error: "No account found. Please register first." };
      if (account.username !== username.toLowerCase()) return { success: false, error: "Invalid username or password." };
      if (account.passwordHash !== mockHashPassword(password)) return { success: false, error: "Invalid username or password." };

      const newToken = generateSessionToken();
      writeAccountData({ ...account, sessionToken: newToken, lastLogin: new Date().toISOString() });
      setSession(newToken);

      setAuthState({ isAuthenticated: true, username: account.username });
      console.log("[Mazo Auth] Logged in:", username);
      return { success: true };
    },
    []
  );

  const logout = useCallback(() => {
    clearAccountData();
    clearSession();
    setAuthState({ isAuthenticated: false, username: null });
    console.log("[Mazo Auth] Logged out");
  }, []);

  return { authState, register, login, logout };
}
