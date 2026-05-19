import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export type SessionMode = "soft" | "standard" | "vault";
export type SubscriptionTier = "free" | "plus" | "pro";

export interface FocusSession {
  id: string;
  durationMs: number;
  startTime: number;
  endTime: number | null;
  mode: SessionMode;
  completedFully: boolean;
  tokensEarned: number;
  intention: string | null;
  mood: number | null;
  reflection: string | null;
}

export interface BlockConfig {
  blockReels: boolean;
  blockShorts: boolean;
  blockTikTok: boolean;
}

export interface UserProfile {
  name: string;
  tokens: number;
  lifetimeTokens: number;
  streak: number;
  lastSessionDate: string | null;
  tier: SubscriptionTier;
  hapticsEnabled: boolean;
}

interface StoredData {
  profile: UserProfile;
  sessions: FocusSession[];
  blockConfig: BlockConfig;
  onboardingDone: boolean;
}

interface AppContextValue {
  profile: UserProfile;
  sessions: FocusSession[];
  blockConfig: BlockConfig;
  onboardingDone: boolean;
  isLoaded: boolean;
  completeOnboarding: (name: string) => Promise<void>;
  createSession: (params: { durationMs: number; mode: SessionMode; intention: string | null }) => Promise<string>;
  endSession: (params: { sessionId: string; completedFully: boolean; mood?: number; reflection?: string }) => Promise<void>;
  updateBlockConfig: (config: Partial<BlockConfig>) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const defaultProfile: UserProfile = {
  name: "",
  tokens: 0,
  lifetimeTokens: 0,
  streak: 0,
  lastSessionDate: null,
  tier: "free",
  hapticsEnabled: true,
};

const defaultBlockConfig: BlockConfig = {
  blockReels: true,
  blockShorts: true,
  blockTikTok: true,
};

const STORAGE_KEY = "@focusvault_v1";

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [blockConfig, setBlockConfig] = useState<BlockConfig>(defaultBlockConfig);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const latestRef = useRef({ profile, sessions, blockConfig, onboardingDone });
  useEffect(() => {
    latestRef.current = { profile, sessions, blockConfig, onboardingDone };
  }, [profile, sessions, blockConfig, onboardingDone]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const data: StoredData = JSON.parse(raw);
          setProfile(data.profile ?? defaultProfile);
          setSessions(data.sessions ?? []);
          setBlockConfig(data.blockConfig ?? defaultBlockConfig);
          setOnboardingDone(data.onboardingDone ?? false);
        }
      })
      .catch(console.error)
      .finally(() => setIsLoaded(true));
  }, []);

  const persist = async (overrides: Partial<StoredData>) => {
    const cur = latestRef.current;
    const data: StoredData = {
      profile: overrides.profile ?? cur.profile,
      sessions: overrides.sessions ?? cur.sessions,
      blockConfig: overrides.blockConfig ?? cur.blockConfig,
      onboardingDone: overrides.onboardingDone ?? cur.onboardingDone,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const completeOnboarding = async (name: string) => {
    const newProfile = { ...latestRef.current.profile, name };
    setProfile(newProfile);
    setOnboardingDone(true);
    await persist({ profile: newProfile, onboardingDone: true });
  };

  const createSession = async ({
    durationMs,
    mode,
    intention,
  }: {
    durationMs: number;
    mode: SessionMode;
    intention: string | null;
  }): Promise<string> => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const session: FocusSession = {
      id,
      durationMs,
      startTime: Date.now(),
      endTime: null,
      mode,
      completedFully: false,
      tokensEarned: 0,
      intention,
      mood: null,
      reflection: null,
    };
    const newSessions = [session, ...latestRef.current.sessions];
    setSessions(newSessions);
    await persist({ sessions: newSessions });
    return id;
  };

  const endSession = async ({
    sessionId,
    completedFully,
    mood,
    reflection,
  }: {
    sessionId: string;
    completedFully: boolean;
    mood?: number;
    reflection?: string;
  }) => {
    const { profile: p, sessions: s } = latestRef.current;
    const session = s.find((x) => x.id === sessionId);

    let tokensEarned = 0;
    if (session) {
      if (completedFully) {
        tokensEarned = session.mode === "soft" ? 1 : session.mode === "standard" ? 2 : 3;
      } else if (session.mode === "standard") {
        tokensEarned = -1;
      }
    }

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    let newStreak = p.streak;
    if (completedFully) {
      if (!p.lastSessionDate) {
        newStreak = 1;
      } else if (p.lastSessionDate === today) {
        // no change
      } else if (p.lastSessionDate === yesterday) {
        newStreak = p.streak + 1;
      } else {
        newStreak = 1;
      }
    }

    const newTokens = Math.max(0, p.tokens + tokensEarned);
    const newLifetime = p.lifetimeTokens + Math.max(0, tokensEarned);

    const newProfile: UserProfile = {
      ...p,
      tokens: newTokens,
      lifetimeTokens: newLifetime,
      streak: newStreak,
      lastSessionDate: completedFully ? today : p.lastSessionDate,
    };

    const updatedSession: FocusSession = session
      ? { ...session, endTime: Date.now(), completedFully, tokensEarned, mood: mood ?? null, reflection: reflection ?? null }
      : {
          id: sessionId,
          durationMs: 0,
          startTime: Date.now(),
          endTime: Date.now(),
          mode: "soft",
          completedFully,
          tokensEarned: 0,
          intention: null,
          mood: mood ?? null,
          reflection: reflection ?? null,
        };

    const newSessions = s.map((x) => (x.id === sessionId ? updatedSession : x));
    setSessions(newSessions);
    setProfile(newProfile);
    await persist({ profile: newProfile, sessions: newSessions });
  };

  const updateBlockConfig = (config: Partial<BlockConfig>) => {
    const newConfig = { ...latestRef.current.blockConfig, ...config };
    setBlockConfig(newConfig);
    persist({ blockConfig: newConfig }).catch(console.error);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    const newProfile = { ...latestRef.current.profile, ...updates };
    setProfile(newProfile);
    persist({ profile: newProfile }).catch(console.error);
  };

  return (
    <AppContext.Provider
      value={{
        profile,
        sessions,
        blockConfig,
        onboardingDone,
        isLoaded,
        completeOnboarding,
        createSession,
        endSession,
        updateBlockConfig,
        updateProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
