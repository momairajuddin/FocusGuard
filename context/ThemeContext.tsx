import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type ThemeMode = "system" | "light" | "dark";

const DEFAULT_ACCENT = "#6366F1";

interface ThemeContextValue {
  themeMode: ThemeMode;
  isDark: boolean;
  accentColor: string;
  setThemeMode: (mode: ThemeMode) => void;
  setAccentColor: (color: string) => void;
}

const STORAGE_KEY = "focusguard:theme";
const ACCENT_KEY = "focusguard:accent";

const ThemeContext = createContext<ThemeContextValue>({
  themeMode: "system",
  isDark: false,
  accentColor: DEFAULT_ACCENT,
  setThemeMode: () => {},
  setAccentColor: () => {},
});

export const ACCENT_OPTIONS = [
  { name: "Indigo", color: "#6366F1" },
  { name: "Blue", color: "#3B82F6" },
  { name: "Violet", color: "#8B5CF6" },
  { name: "Rose", color: "#F43F5E" },
  { name: "Emerald", color: "#10B981" },
  { name: "Teal", color: "#14B8A6" },
  { name: "Amber", color: "#F59E0B" },
  { name: "Orange", color: "#F97316" },
] as const;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [accentColor, setAccentColorState] = useState(DEFAULT_ACCENT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem(ACCENT_KEY),
    ]).then(([themeVal, accentVal]) => {
      if (themeVal === "light" || themeVal === "dark" || themeVal === "system") {
        setThemeModeState(themeVal);
      }
      if (accentVal && accentVal.startsWith("#")) {
        setAccentColorState(accentVal);
      }
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    AsyncStorage.setItem(STORAGE_KEY, mode).catch(() => {});
  }, []);

  const setAccentColor = useCallback((color: string) => {
    setAccentColorState(color);
    AsyncStorage.setItem(ACCENT_KEY, color).catch(() => {});
  }, []);

  const isDark =
    themeMode === "system"
      ? systemScheme === "dark"
      : themeMode === "dark";

  return (
    <ThemeContext.Provider value={{ themeMode, isDark, accentColor, setThemeMode, setAccentColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
