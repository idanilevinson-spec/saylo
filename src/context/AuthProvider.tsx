"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/browserClient";
import type { Profile } from "@/types/database";

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  // The profile couldn't be read (no signal, the server didn't answer). It is
  // not the same as having no profile: `loading` stays true meanwhile, so no
  // page takes a learner for someone who hasn't finished signing up.
  profileFailed: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// The connection came back: try again without waiting for a tap.
function useOnline(callback: () => void) {
  useEffect(() => {
    window.addEventListener("online", callback);
    return () => window.removeEventListener("online", callback);
  }, [callback]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const [profileFailed, setProfileFailed] = useState(false);

  // Resolves to whether the read worked. A failed one leaves the profile as
  // it was.
  const readProfile = useCallback(async (userId: string): Promise<boolean> => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error) return false;
    setProfile(data ?? null);
    return true;
  }, []);

  const loadProfile = useCallback(
    async (userId: string) => {
      setProfileFailed(false);
      for (const waitMs of [0, 700, 2000]) {
        if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
        if (await readProfile(userId)) {
          setLoading(false);
          return;
        }
      }
      setProfileFailed(true);
    },
    [readProfile],
  );

  const refreshProfile = useCallback(async () => {
    if (session?.user.id) {
      await loadProfile(session.user.id);
    }
  }, [session, loadProfile]);

  const retryAfterFailure = useCallback(() => {
    if (profileFailed) void refreshProfile();
  }, [profileFailed, refreshProfile]);
  useOnline(retryAfterFailure);

  // The profile is loaded from onAuthStateChange alone: it fires
  // INITIAL_SESSION on subscribe, so the separate getSession() call that was
  // here loaded the same row a second time on every page load. Two rules
  // from Supabase's docs apply to that callback:
  // - it runs while the client holds its auth lock, and a query started
  //   inside it has to wait for that lock, so the load is deferred with
  //   setTimeout until the callback has returned;
  // - TOKEN_REFRESHED (and other events for the same user) don't change the
  //   profile, so they don't reload it.
  const loadedFor = useRef<string | null>(null);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      const userId = newSession?.user.id ?? null;
      if (!userId) {
        loadedFor.current = null;
        setProfile(null);
        setProfileFailed(false);
        setLoading(false);
        return;
      }
      if (loadedFor.current === userId && event !== "USER_UPDATED") return;
      loadedFor.current = userId;
      setTimeout(() => {
        void loadProfile(userId);
      }, 0);
    });

    return () => listener.subscription.unsubscribe();
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    loadedFor.current = null;
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider value={{ session, profile, loading, profileFailed, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
