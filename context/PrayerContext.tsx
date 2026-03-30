import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  CalculationMethod,
  Coordinates,
  PrayerTimes,
  Prayer,
  SunnahTimes,
} from "adhan";
import * as Location from "expo-location";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

export const PRAYER_NAMES: Record<string, string> = {
  fajr: "Fajr",
  sunrise: "Sunrise",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

export const PRAYER_ARABIC: Record<string, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export const PRAYER_ICONS: Record<string, string> = {
  fajr: "sun",
  sunrise: "sunrise",
  dhuhr: "sun",
  asr: "cloud",
  maghrib: "sunset",
  isha: "moon",
};

export interface PrayerEntry {
  name: string;
  arabic: string;
  icon: string;
  time: Date;
  completed: boolean;
  durationMinutes: number;
  key: string;
}

export interface PrayerSettings {
  calculationMethod: string;
  city: string;
  latitude: number;
  longitude: number;
  pauseAppsOnPrayer: boolean;
  reminderMinutesBefore: number;
  timezone: string;
}

const DEVICE_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Chicago";

const DEFAULT_SETTINGS: PrayerSettings = {
  calculationMethod: "NorthAmerica",
  city: "Auto-detect",
  latitude: 30.4,
  longitude: -89.4,
  pauseAppsOnPrayer: true,
  reminderMinutesBefore: 10,
  timezone: DEVICE_TIMEZONE,
};

interface PrayerContextValue {
  prayers: PrayerEntry[];
  nextPrayer: PrayerEntry | null;
  currentPrayer: PrayerEntry | null;
  secondsUntilNext: number;
  isPrayerTime: boolean;
  settings: PrayerSettings;
  locationLoading: boolean;
  completePrayer: (key: string) => void;
  uncompletePrayer: (key: string) => void;
  setPrayerDuration: (key: string, minutes: number) => void;
  dismissPrayerAlert: () => void;
  updateSettings: (s: Partial<PrayerSettings>) => void;
  refreshPrayers: () => void;
  prayerAlertDismissed: boolean;
}

const PrayerContext = createContext<PrayerContextValue | null>(null);

const STORAGE_KEY = "focusguard:prayer:v2";

const CALCULATION_METHODS: Record<string, any> = {
  MuslimWorldLeague: CalculationMethod.MuslimWorldLeague(),
  NorthAmerica: CalculationMethod.NorthAmerica(),
  Egyptian: CalculationMethod.Egyptian(),
  Karachi: CalculationMethod.Karachi(),
  UmmAlQura: CalculationMethod.UmmAlQura(),
  Dubai: CalculationMethod.Dubai(),
  MoonsightingCommittee: CalculationMethod.MoonsightingCommittee(),
};

function buildPrayers(lat: number, lng: number, method: string): PrayerEntry[] {
  const date = new Date();
  const coords = new Coordinates(lat, lng);
  const params = CALCULATION_METHODS[method] ?? CalculationMethod.MuslimWorldLeague();
  const prayerTimes = new PrayerTimes(coords, date, params);

  const keys: string[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const times: Record<string, Date> = {
    fajr: prayerTimes.fajr,
    sunrise: prayerTimes.sunrise,
    dhuhr: prayerTimes.dhuhr,
    asr: prayerTimes.asr,
    maghrib: prayerTimes.maghrib,
    isha: prayerTimes.isha,
  };

  return keys.map((key) => ({
    name: PRAYER_NAMES[key],
    arabic: PRAYER_ARABIC[key],
    icon: PRAYER_ICONS[key],
    time: times[key],
    completed: false,
    durationMinutes: 0,
    key,
  }));
}

function getTodayKey() {
  return new Date().toISOString().split("T")[0];
}

export function PrayerProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PrayerSettings>(DEFAULT_SETTINGS);
  const [prayers, setPrayers] = useState<PrayerEntry[]>(() =>
    buildPrayers(DEFAULT_SETTINGS.latitude, DEFAULT_SETTINGS.longitude, DEFAULT_SETTINGS.calculationMethod)
      .map((p) => ({ ...p, completed: false })),
  );
  const [completedToday, setCompletedToday] = useState<Record<string, boolean>>({});
  const [durationToday, setDurationToday] = useState<Record<string, number>>({});
  const [secondsUntilNext, setSecondsUntilNext] = useState(0);
  const [locationLoading, setLocationLoading] = useState(false);
  const [prayerAlertDismissed, setPrayerAlertDismissed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) {
          const saved = JSON.parse(json);
          if (saved.settings) setSettings(saved.settings);
          const todayKey = getTodayKey();
          if (saved.completedDate === todayKey) {
            if (saved.completed) setCompletedToday(saved.completed);
            if (saved.durations) setDurationToday(saved.durations);
          }
        }
      } catch {}
    }
    load();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ settings, completed: completedToday, durations: durationToday, completedDate: getTodayKey() }),
    );
  }, [settings, completedToday, durationToday]);

  const detectLocation = useCallback(async () => {
    try {
      setLocationLoading(true);

      if (Platform.OS === "web") {
        // Use browser geolocation API on web
        if (!navigator?.geolocation) return;
        await new Promise<void>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              setSettings((prev) => ({
                ...prev,
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                city: "Your location",
              }));
              resolve();
            },
            () => reject(new Error("Location denied")),
            { timeout: 10000, enableHighAccuracy: false },
          );
        });
      } else {
        // Native: use expo-location
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
        const [geo] = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        const city = geo?.city ?? geo?.subregion ?? "Your location";
        setSettings((prev) => ({
          ...prev,
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          city,
        }));
      }
    } catch {
    } finally {
      setLocationLoading(false);
    }
  }, []);

  const buildAndSetPrayers = useCallback(() => {
    const list = buildPrayers(settings.latitude, settings.longitude, settings.calculationMethod);
    const withCompletion = list.map((p) => ({
      ...p,
      completed: !!completedToday[p.key],
      durationMinutes: durationToday[p.key] ?? 0,
    }));
    setPrayers(withCompletion);
    setPrayerAlertDismissed(false);
  }, [settings.latitude, settings.longitude, settings.calculationMethod, completedToday, durationToday]);

  useEffect(() => {
    buildAndSetPrayers();
  }, [settings.latitude, settings.longitude, settings.calculationMethod]);

  useEffect(() => {
    const withCompletion = prayers.map((p) => ({
      ...p,
      completed: !!completedToday[p.key],
      durationMinutes: durationToday[p.key] ?? 0,
    }));
    setPrayers(withCompletion);
  }, [completedToday, durationToday]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsUntilNext((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const lastDayKeyRef = useRef(getTodayKey());

  useEffect(() => {
    const checkDayChange = () => {
      const currentDay = getTodayKey();
      if (currentDay !== lastDayKeyRef.current) {
        lastDayKeyRef.current = currentDay;
        setCompletedToday({});
        setDurationToday({});
        buildAndSetPrayers();
      }
    };

    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();
    const t = setTimeout(checkDayChange, msUntilMidnight + 500);
    const interval = setInterval(checkDayChange, 60000);
    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [buildAndSetPrayers]);

  const prayerKeys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

  const now = new Date();
  const activePrayers = prayers.filter((p) => !["sunrise"].includes(p.key));

  const nextPrayer =
    activePrayers.find((p) => p.time > now && !p.completed) ??
    activePrayers[0] ?? null;

  const currentPrayer = (() => {
    const actionablePrayers = activePrayers.filter((p) => p.key !== "sunrise");
    for (let i = actionablePrayers.length - 1; i >= 0; i--) {
      if (actionablePrayers[i].time <= now) return actionablePrayers[i];
    }
    return null;
  })();

  const PRAYER_WINDOW_MINUTES = 30;
  const isPrayerTime =
    !!currentPrayer &&
    !completedToday[currentPrayer.key] &&
    !prayerAlertDismissed &&
    now.getTime() - currentPrayer.time.getTime() < PRAYER_WINDOW_MINUTES * 60 * 1000;

  useEffect(() => {
    if (nextPrayer) {
      const secs = Math.max(0, Math.round((nextPrayer.time.getTime() - Date.now()) / 1000));
      setSecondsUntilNext(secs);
    }
  }, [nextPrayer?.key, nextPrayer?.time]);

  const completePrayer = useCallback((key: string) => {
    setCompletedToday((prev) => ({ ...prev, [key]: true }));
    setPrayerAlertDismissed(false);
  }, []);

  const uncompletePrayer = useCallback((key: string) => {
    setCompletedToday((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setDurationToday((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const setPrayerDuration = useCallback((key: string, minutes: number) => {
    setDurationToday((prev) => ({ ...prev, [key]: Math.min(60, Math.max(0, minutes)) }));
  }, []);

  const dismissPrayerAlert = useCallback(() => {
    setPrayerAlertDismissed(true);
  }, []);

  const updateSettings = useCallback((updates: Partial<PrayerSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const refreshPrayers = useCallback(() => {
    buildAndSetPrayers();
    if (settings.city === "Auto-detect") detectLocation();
  }, [buildAndSetPrayers, detectLocation, settings.city]);

  useEffect(() => {
    if (settings.city === "Auto-detect") detectLocation();
  }, []);

  return (
    <PrayerContext.Provider
      value={{
        prayers,
        nextPrayer,
        currentPrayer,
        secondsUntilNext,
        isPrayerTime,
        settings,
        locationLoading,
        completePrayer,
        uncompletePrayer,
        setPrayerDuration,
        dismissPrayerAlert,
        updateSettings,
        refreshPrayers,
        prayerAlertDismissed,
      }}
    >
      {children}
    </PrayerContext.Provider>
  );
}

export function usePrayerContext() {
  const ctx = useContext(PrayerContext);
  if (!ctx) throw new Error("usePrayerContext must be used within PrayerProvider");
  return ctx;
}
