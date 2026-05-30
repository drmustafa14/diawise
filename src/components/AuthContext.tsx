import React, { createContext, useContext, useState, useEffect } from "react";
import { getUser, logout, login, signup, onAuthChange, requestPasswordRecovery, updateUser, AUTH_EVENTS, User } from "@netlify/identity";
import { getProfile } from "../server/actions.js";

interface Profile {
  id: string;
  fullName: string;
  age: number | null;
  gender: string | null;
  height: number | null;
  weight: number | null;
  diabetesType: string | null;
  diagnosisDate: string | null;
  currentMedications: string | null;
  latestHba1c: number | null;
  glucoseTargetLow: number;
  glucoseTargetHigh: number;
  weightTarget: number | null;
  notificationSettings: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  onboardingRequired: boolean;
  refreshProfile: () => Promise<void>;
  handleLogout: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingRequired, setOnboardingRequired] = useState(false);

  const fetchProfile = async (userId: string) => {
    try {
      const p = await getProfile({ data: { userId } });
      if (p) {
        setProfile(p as any);
        setOnboardingRequired(false);
      } else {
        setProfile(null);
        setOnboardingRequired(true);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      // Fallback local profile for development or offline usage
      const local = localStorage.getItem(`diawise_profile_${userId}`);
      if (local) {
        setProfile(JSON.parse(local));
        setOnboardingRequired(false);
      } else {
        setOnboardingRequired(true);
      }
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    // Check initial user session
    const initAuth = async () => {
      try {
        const currentUser = await getUser();
        if (currentUser) {
          setUser(currentUser);
          await fetchProfile(currentUser.id);
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Subscribe to auth changes
    const unsubscribe = onAuthChange(async (event, changedUser) => {
      if (event === AUTH_EVENTS.LOGIN && changedUser) {
        setUser(changedUser);
        setLoading(true);
        await fetchProfile(changedUser.id);
        setLoading(false);
      } else if (event === AUTH_EVENTS.LOGOUT) {
        setUser(null);
        setProfile(null);
        setOnboardingRequired(false);
      } else if (event === AUTH_EVENTS.USER_UPDATED && changedUser) {
        setUser(changedUser);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      setUser(null);
      setProfile(null);
      setOnboardingRequired(false);
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.app_metadata?.roles?.includes("admin") || profile?.fullName?.toLowerCase().includes("admin") || false;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        onboardingRequired,
        refreshProfile,
        handleLogout,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
