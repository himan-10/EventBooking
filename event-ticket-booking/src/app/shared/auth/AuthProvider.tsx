"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  type AuthUser,
  type Credentials,
  type RegistrationDetails,
} from "./authApi";
import { getApiErrorMessage, getApiStatus } from "@/shared/api/apiClient";

type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  refreshUser: () => Promise<void>;
  signIn: (credentials: Credentials) => Promise<AuthUser>;
  signUp: (details: RegistrationDetails) => Promise<AuthUser>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    try {
      setUser(await getCurrentUser());
      setError(null);
      setStatus("authenticated");
    } catch (requestError) {
      if (getApiStatus(requestError) === 401) {
        setUser(null);
        setStatus("unauthenticated");
        return;
      }

      setUser(null);
      setError(getApiErrorMessage(requestError, "Could not verify your session."));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    void getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          setError(null);
          setStatus("authenticated");
        }
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (getApiStatus(requestError) === 401) {
          setUser(null);
          setStatus("unauthenticated");
          return;
        }

        setUser(null);
        setError(
          getApiErrorMessage(requestError, "Could not verify your session."),
        );
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (credentials: Credentials) => {
    const currentUser = await loginRequest(credentials);
    setUser(currentUser);
    setError(null);
    setStatus("authenticated");
    return currentUser;
  }, []);

  const signUp = useCallback(async (details: RegistrationDetails) => {
    const currentUser = await registerRequest(details);
    setUser(currentUser);
    setError(null);
    setStatus("authenticated");
    return currentUser;
  }, []);

  const signOut = useCallback(async () => {
    await logoutRequest();
    setUser(null);
    setError(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo(
    () => ({ user, status, error, refreshUser, signIn, signUp, signOut }),
    [user, status, error, refreshUser, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
