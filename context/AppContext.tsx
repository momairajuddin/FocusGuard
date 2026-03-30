import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface AppEntry {
  id: string;
  name: string;
  category: "social" | "entertainment" | "games" | "productivity" | "other";
  icon: string;
  color: string;
  dailyLimitMinutes: number;
  isTracking: boolean;
  isLockedAtBedtime: boolean;
}

export interface UsageSession {
  appId: string;
  date: string;
  minutesUsed: number;
}

export interface DailyUsage {
  date: string;
  sessions: UsageSession[];
}

export const DEFAULT_APP_IDS = new Set([
  "instagram", "tiktok", "youtube", "twitter", "games", "netflix", "reddit", "snapchat",
]);

export function shouldLockByDefault(category: string): boolean {
  return category === "social" || category === "entertainment" || category === "games";
}

const defaultApps: AppEntry[] = [
  {
    id: "instagram",
    name: "Instagram",
    category: "social",
    icon: "instagram",
    color: "#E1306C",
    dailyLimitMinutes: 60,
    isTracking: true,
    isLockedAtBedtime: true,
  },
  {
    id: "tiktok",
    name: "TikTok",
    category: "entertainment",
    icon: "video",
    color: "#010101",
    dailyLimitMinutes: 45,
    isTracking: true,
    isLockedAtBedtime: true,
  },
  {
    id: "youtube",
    name: "YouTube",
    category: "entertainment",
    icon: "youtube",
    color: "#FF0000",
    dailyLimitMinutes: 60,
    isTracking: true,
    isLockedAtBedtime: true,
  },
  {
    id: "twitter",
    name: "X / Twitter",
    category: "social",
    icon: "twitter",
    color: "#1DA1F2",
    dailyLimitMinutes: 30,
    isTracking: true,
    isLockedAtBedtime: true,
  },
  {
    id: "games",
    name: "Mobile Games",
    category: "games",
    icon: "cpu",
    color: "#7C3AED",
    dailyLimitMinutes: 45,
    isTracking: true,
    isLockedAtBedtime: true,
  },
  {
    id: "netflix",
    name: "Netflix",
    category: "entertainment",
    icon: "tv",
    color: "#E50914",
    dailyLimitMinutes: 90,
    isTracking: false,
    isLockedAtBedtime: true,
  },
  {
    id: "reddit",
    name: "Reddit",
    category: "social",
    icon: "message-circle",
    color: "#FF4500",
    dailyLimitMinutes: 30,
    isTracking: true,
    isLockedAtBedtime: true,
  },
  {
    id: "snapchat",
    name: "Snapchat",
    category: "social",
    icon: "camera",
    color: "#FFFC00",
    dailyLimitMinutes: 30,
    isTracking: false,
    isLockedAtBedtime: true,
  },
];

function generateMockUsage(): DailyUsage[] {
  const today = new Date();
  const result: DailyUsage[] = [];
  for (let d = 6; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const dateStr = date.toISOString().split("T")[0];
    const sessions: UsageSession[] = defaultApps
      .filter((a) => a.isTracking)
      .map((app) => ({
        appId: app.id,
        date: dateStr,
        minutesUsed:
          d === 0
            ? Math.floor(Math.random() * (app.dailyLimitMinutes * 0.9))
            : Math.floor(
                Math.random() * (app.dailyLimitMinutes * 1.2),
              ),
      }));
    result.push({ date: dateStr, sessions });
  }
  return result;
}

interface AppContextValue {
  apps: AppEntry[];
  usageHistory: DailyUsage[];
  todayUsage: UsageSession[];
  activeSession: { appId: string; startTime: number } | null;
  notificationsEnabled: boolean;
  warningThresholdPercent: number;
  wakeUpHour: number;
  wakeUpMinute: number;
  dailyGoalMinutes: number;
  bedtimeHour: number;
  bedtimeMinute: number;
  hapticEnabled: boolean;
  setApps: (apps: AppEntry[]) => void;
  updateApp: (id: string, updates: Partial<AppEntry>) => void;
  addApp: (app: AppEntry) => void;
  removeApp: (id: string) => void;
  startSession: (appId: string) => void;
  stopSession: () => void;
  logUsage: (appId: string, minutes: number) => void;
  getTodayMinutes: (appId: string) => number;
  getWeekMinutes: (appId: string) => number;
  isOverLimit: (appId: string) => boolean;
  isNearLimit: (appId: string) => boolean;
  setNotificationsEnabled: (v: boolean) => void;
  setWarningThresholdPercent: (v: number) => void;
  setWakeUpHour: (v: number) => void;
  setWakeUpMinute: (v: number) => void;
  setDailyGoalMinutes: (v: number) => void;
  setBedtimeHour: (v: number) => void;
  setBedtimeMinute: (v: number) => void;
  setHapticEnabled: (v: boolean) => void;
  resetTodayUsage: () => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  APPS: "focusguard:apps",
  USAGE: "focusguard:usage",
  SETTINGS: "focusguard:settings",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [apps, setAppsState] = useState<AppEntry[]>(defaultApps);
  const [usageHistory, setUsageHistory] = useState<DailyUsage[]>(
    generateMockUsage(),
  );
  const [activeSession, setActiveSession] = useState<{
    appId: string;
    startTime: number;
  } | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [warningThresholdPercent, setWarningThresholdPercent] = useState(80);
  const [wakeUpHour, setWakeUpHour] = useState(9);
  const [wakeUpMinute, setWakeUpMinute] = useState(0);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(180);
  const [bedtimeHour, setBedtimeHour] = useState(22);
  const [bedtimeMinute, setBedtimeMinute] = useState(0);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [appsJson, usageJson, settingsJson] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.APPS),
          AsyncStorage.getItem(STORAGE_KEYS.USAGE),
          AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
        ]);
        if (appsJson) {
          const parsed = JSON.parse(appsJson) as AppEntry[];
          setAppsState(parsed.map((a) => ({
            ...a,
            isLockedAtBedtime: a.isLockedAtBedtime ?? shouldLockByDefault(a.category),
          })));
        }
        if (usageJson) setUsageHistory(JSON.parse(usageJson));
        if (settingsJson) {
          const s = JSON.parse(settingsJson);
          setNotificationsEnabled(s.notificationsEnabled ?? true);
          setWarningThresholdPercent(s.warningThresholdPercent ?? 80);
          setWakeUpHour(s.wakeUpHour ?? 9);
          setWakeUpMinute(s.wakeUpMinute ?? 0);
          setDailyGoalMinutes(s.dailyGoalMinutes ?? 180);
          setBedtimeHour(s.bedtimeHour ?? 22);
          setBedtimeMinute(s.bedtimeMinute ?? 0);
          setHapticEnabled(s.hapticEnabled ?? true);
        }
      } catch {}
      setLoaded(true);
    }
    load();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(apps));
  }, [apps, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.USAGE, JSON.stringify(usageHistory));
  }, [usageHistory, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(
      STORAGE_KEYS.SETTINGS,
      JSON.stringify({ notificationsEnabled, warningThresholdPercent, wakeUpHour, wakeUpMinute, dailyGoalMinutes, bedtimeHour, bedtimeMinute, hapticEnabled }),
    );
  }, [notificationsEnabled, warningThresholdPercent, wakeUpHour, wakeUpMinute, dailyGoalMinutes, bedtimeHour, bedtimeMinute, hapticEnabled, loaded]);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayUsage =
    usageHistory.find((d) => d.date === todayStr)?.sessions ?? [];

  const setApps = useCallback((newApps: AppEntry[]) => {
    setAppsState(newApps);
  }, []);

  const updateApp = useCallback((id: string, updates: Partial<AppEntry>) => {
    setAppsState((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    );
  }, []);

  const addApp = useCallback((app: AppEntry) => {
    setAppsState((prev) => [...prev, app]);
  }, []);

  const removeApp = useCallback((id: string) => {
    setAppsState((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const startSession = useCallback((appId: string) => {
    setActiveSession({ appId, startTime: Date.now() });
  }, []);

  const stopSession = useCallback(() => {
    if (!activeSession) return;
    const minutesUsed = Math.max(
      1,
      Math.round((Date.now() - activeSession.startTime) / 60000),
    );
    logUsage(activeSession.appId, minutesUsed);
    setActiveSession(null);
  }, [activeSession]);

  const logUsage = useCallback((appId: string, minutes: number) => {
    const today = new Date().toISOString().split("T")[0];
    setUsageHistory((prev) => {
      const dayIdx = prev.findIndex((d) => d.date === today);
      if (dayIdx === -1) {
        return [
          ...prev,
          {
            date: today,
            sessions: [{ appId, date: today, minutesUsed: minutes }],
          },
        ];
      }
      const day = prev[dayIdx];
      const sessionIdx = day.sessions.findIndex((s) => s.appId === appId);
      let newSessions: UsageSession[];
      if (sessionIdx === -1) {
        newSessions = [
          ...day.sessions,
          { appId, date: today, minutesUsed: minutes },
        ];
      } else {
        newSessions = day.sessions.map((s, i) =>
          i === sessionIdx
            ? { ...s, minutesUsed: s.minutesUsed + minutes }
            : s,
        );
      }
      const newHistory = [...prev];
      newHistory[dayIdx] = { ...day, sessions: newSessions };
      return newHistory;
    });
  }, []);

  const getTodayMinutes = useCallback(
    (appId: string) => {
      return todayUsage.find((s) => s.appId === appId)?.minutesUsed ?? 0;
    },
    [todayUsage],
  );

  const getWeekMinutes = useCallback(
    (appId: string) => {
      return usageHistory.reduce((sum, day) => {
        const session = day.sessions.find((s) => s.appId === appId);
        return sum + (session?.minutesUsed ?? 0);
      }, 0);
    },
    [usageHistory],
  );

  const isOverLimit = useCallback(
    (appId: string) => {
      const app = apps.find((a) => a.id === appId);
      if (!app || !app.isTracking || app.dailyLimitMinutes === 0) return false;
      return getTodayMinutes(appId) >= app.dailyLimitMinutes;
    },
    [apps, getTodayMinutes],
  );

  const isNearLimit = useCallback(
    (appId: string) => {
      const app = apps.find((a) => a.id === appId);
      if (!app || !app.isTracking || app.dailyLimitMinutes === 0) return false;
      const used = getTodayMinutes(appId);
      return used >= (app.dailyLimitMinutes * warningThresholdPercent) / 100;
    },
    [apps, getTodayMinutes, warningThresholdPercent],
  );

  const resetTodayUsage = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    setUsageHistory((prev) =>
      prev.filter((d) => d.date !== today),
    );
  }, []);

  const resetAllData = useCallback(() => {
    setUsageHistory(generateMockUsage());
  }, []);

  return (
    <AppContext.Provider
      value={{
        apps,
        usageHistory,
        todayUsage,
        activeSession,
        notificationsEnabled,
        warningThresholdPercent,
        wakeUpHour,
        wakeUpMinute,
        dailyGoalMinutes,
        bedtimeHour,
        bedtimeMinute,
        hapticEnabled,
        setApps,
        updateApp,
        addApp,
        removeApp,
        startSession,
        stopSession,
        logUsage,
        getTodayMinutes,
        getWeekMinutes,
        isOverLimit,
        isNearLimit,
        setNotificationsEnabled,
        setWarningThresholdPercent,
        setWakeUpHour,
        setWakeUpMinute,
        setDailyGoalMinutes,
        setBedtimeHour,
        setBedtimeMinute,
        setHapticEnabled,
        resetTodayUsage,
        resetAllData,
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
