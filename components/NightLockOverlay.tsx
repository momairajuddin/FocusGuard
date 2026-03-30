import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Platform,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "@/context/AppContext";

const LOCKED_CATEGORIES = ["entertainment", "social", "games"];

function isNightTime(lockHour: number, lockMinute: number, unlockHour: number, unlockMinute: number): boolean {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const nowMins = h * 60 + m;
  const lockMins = lockHour * 60 + lockMinute;
  const unlockMins = unlockHour * 60 + unlockMinute;

  if (lockMins > unlockMins) {
    return nowMins >= lockMins || nowMins < unlockMins;
  }
  return nowMins >= lockMins && nowMins < unlockMins;
}

function timeUntilUnlock(lockHour: number, lockMinute: number, unlockHour: number, unlockMinute: number): string {
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const lockMins = lockHour * 60 + lockMinute;
  const unlockMins = unlockHour * 60 + unlockMinute;

  let unlockDate = new Date(now);
  unlockDate.setHours(unlockHour, unlockMinute, 0, 0);

  if (lockMins > unlockMins) {
    if (nowMins >= lockMins) {
      unlockDate.setDate(now.getDate() + 1);
    }
  } else {
    if (nowMins < lockMins) {
      unlockDate.setDate(now.getDate());
    }
  }

  const diffMs = unlockDate.getTime() - now.getTime();
  if (diffMs <= 0) return "0h 00m";
  const diffH = Math.floor(diffMs / 3600000);
  const diffM = Math.floor((diffMs % 3600000) / 60000);
  return `${diffH}h ${diffM.toString().padStart(2, "0")}m`;
}

function formatTime(h: number, m: number): string {
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const min = m.toString().padStart(2, "0");
  return `${hour12}:${min} ${suffix}`;
}

export function NightLockOverlay() {
  const insets = useSafeAreaInsets();
  const { apps, wakeUpHour, wakeUpMinute, bedtimeHour, bedtimeMinute } = useAppContext();
  const [active, setActive] = useState(isNightTime(bedtimeHour, bedtimeMinute, wakeUpHour, wakeUpMinute));
  const [remaining, setRemaining] = useState(timeUntilUnlock(bedtimeHour, bedtimeMinute, wakeUpHour, wakeUpMinute));

  useEffect(() => {
    const interval = setInterval(() => {
      const nightNow = isNightTime(bedtimeHour, bedtimeMinute, wakeUpHour, wakeUpMinute);
      setActive(nightNow);
      if (nightNow) setRemaining(timeUntilUnlock(bedtimeHour, bedtimeMinute, wakeUpHour, wakeUpMinute));
    }, 30000);
    return () => clearInterval(interval);
  }, [wakeUpHour, wakeUpMinute, bedtimeHour, bedtimeMinute]);

  const lockedAppNames = apps
    .filter((a) => LOCKED_CATEGORIES.includes(a.category) && a.isTracking)
    .map((a) => a.name);

  if (!active) return null;

  const unlockTime = formatTime(wakeUpHour, wakeUpMinute);

  return (
    <Modal visible={active} animationType="fade" transparent={false} statusBarTranslucent>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 24),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 24),
          },
        ]}
      >
        {/* Stars */}
        {Array.from({ length: 20 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.star,
              {
                width: i % 4 === 0 ? 3 : 2,
                height: i % 4 === 0 ? 3 : 2,
                opacity: 0.2 + (i % 5) * 0.12,
                left: `${(i * 7 + 3) % 95}%` as any,
                top: `${(i * 11 + 4) % 50}%` as any,
              },
            ]}
          />
        ))}

        <View style={styles.content}>
          <View style={styles.moonWrapper}>
            <Text style={styles.moonEmoji}>🌙</Text>
          </View>

          <Text style={styles.heading}>Quiet Hours</Text>
          <Text style={styles.timeRange}>{formatTime(bedtimeHour, bedtimeMinute)} — {unlockTime}</Text>

          <Text style={styles.message}>
            Entertainment and social apps are locked during quiet hours to help you
            rest and recharge.
          </Text>

          <View style={styles.unlockRow}>
            <Feather name="unlock" size={16} color="#6366F1" />
            <Text style={styles.unlockText}>
              Apps unlock at <Text style={styles.unlockTime}>{unlockTime}</Text>
            </Text>
          </View>

          <View style={styles.countdownBox}>
            <Text style={styles.countdownValue}>{remaining}</Text>
            <Text style={styles.countdownLabel}>until unlock</Text>
          </View>

          {lockedAppNames.length > 0 && (
            <View style={styles.lockedApps}>
              <Text style={styles.lockedAppsLabel}>Locked apps</Text>
              <View style={styles.appPills}>
                {lockedAppNames.slice(0, 6).map((name) => (
                  <View key={name} style={styles.appPill}>
                    <Feather name="lock" size={10} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.appPillText}>{name}</Text>
                  </View>
                ))}
                {lockedAppNames.length > 6 && (
                  <View style={styles.appPill}>
                    <Text style={styles.appPillText}>+{lockedAppNames.length - 6} more</Text>
                  </View>
                )}
              </View>
            </View>
          )}

          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              Use this time to read, reflect, or rest. Good things come to those who sleep. 🌟
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0E1A",
    alignItems: "center",
    justifyContent: "center",
  },
  star: {
    position: "absolute",
    backgroundColor: "white",
    borderRadius: 2,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 28,
    maxWidth: 400,
    width: "100%",
  },
  moonWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(99,102,241,0.2)",
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.4)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  moonEmoji: {
    fontSize: 42,
  },
  heading: {
    fontFamily: "Inter_700Bold",
    fontSize: 30,
    color: "white",
    marginBottom: 4,
  },
  timeRange: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "#6366F1",
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  message: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 24,
  },
  unlockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  unlockText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
  },
  unlockTime: {
    fontFamily: "Inter_600SemiBold",
    color: "white",
  },
  countdownBox: {
    backgroundColor: "rgba(99,102,241,0.15)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.3)",
    paddingHorizontal: 28,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 24,
    minWidth: 160,
  },
  countdownValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: "#6366F1",
  },
  countdownLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    marginTop: 2,
  },
  lockedApps: {
    width: "100%",
    marginBottom: 20,
  },
  lockedAppsLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "rgba(255,255,255,0.4)",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
    textAlign: "center",
  },
  appPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  appPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  appPillText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
  },
  tipCard: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    padding: 14,
    width: "100%",
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
    lineHeight: 20,
  },
});
