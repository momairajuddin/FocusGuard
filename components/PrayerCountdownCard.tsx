import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { usePrayerContext } from "@/context/PrayerContext";

export function PrayerCountdownCard() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const { nextPrayer, secondsUntilNext, prayers, settings } = usePrayerContext();

  const completedCount = prayers.filter((p) => p.key !== "sunrise" && p.completed).length;
  const actionableTotal = prayers.filter((p) => p.key !== "sunrise").length;

  const formatCountdown = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}h ${m.toString().padStart(2, "0")}m`;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}
      onPress={() => router.push("/(tabs)/prayer")}
      activeOpacity={0.8}
    >
      <View style={styles.topRow}>
        <View style={styles.left}>
          <View style={styles.labelRow}>
            <Text style={styles.crescent}>☽</Text>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Prayer Tracker
            </Text>
          </View>
          {nextPrayer ? (
            <>
              <Text style={[styles.nextName, { color: colors.text }]}>
                {nextPrayer.name}
                <Text style={[styles.nextArabic, { color: colors.textMuted }]}>
                  {"  "}{nextPrayer.arabic}
                </Text>
              </Text>
              <Text style={[styles.nextTime, { color: colors.textSecondary }]}>
                {formatTime(nextPrayer.time)}
              </Text>
            </>
          ) : (
            <Text style={[styles.nextName, { color: colors.text }]}>
              All prayers complete
            </Text>
          )}
        </View>
        <View style={styles.right}>
          {nextPrayer ? (
            <>
              <Text style={[styles.countdown, { color: colors.tint }]}>
                {formatCountdown(secondsUntilNext)}
              </Text>
              <Text style={[styles.countdownLabel, { color: colors.textMuted }]}>
                until {nextPrayer.name}
              </Text>
            </>
          ) : (
            <View style={[styles.doneCheck, { backgroundColor: colors.success + "18" }]}>
              <Feather name="check" size={22} color={colors.success} />
            </View>
          )}
        </View>
      </View>

      <View style={[styles.progressRow, { backgroundColor: colors.tint + "18" }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${(completedCount / actionableTotal) * 100}%`,
              backgroundColor: colors.tint,
            },
          ]}
        />
      </View>
      <Text style={[styles.progressLabel, { color: colors.textMuted }]}>
        {completedCount}/{actionableTotal} prayers completed · {settings.city}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  left: {
    flex: 1,
    gap: 4,
  },
  right: {
    alignItems: "flex-end",
    gap: 3,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  crescent: {
    fontSize: 14,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.2,
  },
  nextName: {
    fontFamily: "Inter_700Bold",
    fontSize: 21,
  },
  nextArabic: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
  },
  nextTime: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 1,
  },
  countdown: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  countdownLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
  doneCheck: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  progressRow: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
});
