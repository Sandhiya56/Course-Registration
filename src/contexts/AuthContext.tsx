import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export type UserRole = "student" | "teacher";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  bio: string;
  avatar: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role: UserRole) => Promise<{ success: boolean; needsConfirmation: boolean }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, "name" | "bio">>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Fetch profile OUTSIDE of onAuthStateChange to avoid Supabase internal lock deadlock.
// Must be called with setTimeout or after the auth event resolves.
async function fetchProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, email, role, bio")
    .eq("id", userId)
    .single();

  if (error || !data) {
    console.error("fetchProfile error:", error?.message ?? "no data");
    return null;
  }

  return {
    id: (data as any).id,
    name: (data as any).name,
    email: (data as any).email,
    role: (data as any).role as UserRole,
    bio: (data as any).bio ?? "",
    avatar: "",
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // CRITICAL: Do NOT make Supabase DB calls directly inside onAuthStateChange.
    // The callback runs inside an internal lock. Async DB queries deadlock it.
    // Solution: use setTimeout(0) to break out of the lock context first.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        // Break out of Supabase's internal lock before making DB calls
        setTimeout(async () => {
          const profile = await fetchProfile(session.user.id);
          setUser(profile);
          setLoading(false);
        }, 0);
      } else {
        // No session (logged out, or initial load with no prior session)
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) console.error("Login error:", error.message);
    return !error;
  }, []);

  const signup = useCallback(
    async (name: string, email: string, password: string, role: UserRole) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name, role },
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) {
        console.error("Signup error:", error.message);
        return { success: false, needsConfirmation: false };
      }
      // If session is null, Supabase requires email confirmation
      const needsConfirmation = !data.session;
      return { success: true, needsConfirmation };
    },
    []
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<Pick<User, "name" | "bio">>) => {
      if (!user) return;
      const { error } = await supabase
        .from("profiles")
        .update({ name: updates.name, bio: updates.bio })
        .eq("id", user.id);
      if (!error) {
        setUser((prev) => (prev ? { ...prev, ...updates } : null));
      } else {
        console.error("updateProfile error:", error.message);
      }
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, loading, login, signup, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
