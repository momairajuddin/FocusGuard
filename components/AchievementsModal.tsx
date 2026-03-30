import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
  ScrollView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext } from "@/context/AppContext";

interface Achievement {
  id: string;
  emoji: string;
  title: string;
  description: string;
  unlocked: boolean;
}

interface AchievementsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function AchievementsModal({ visible, onClose }: AchievementsModalProps) {
  const { isDark, accentColor } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const { apps, todayUsage, usageHistory, dailyGoalMinutes } = useAppContext();

  const achievements = useMemo<Achievement[]>(() => {
    const totalToday = todayUsage.reduce((s, x) => s + x.minutesUsed, 0);
    const trackingApps = apps.filter((a) => a.isTracking).length;
    const appsWithLimits = apps.filter((a) => a.dailyLimitMinutes > 0).length;

    let streak = 0;
    const today = new Date();
    for (let i = 1; i <= 60; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayData = usageHistory.find((u) => u.date === dateStr);
      if (!dayData) break;
      const dayTotal = dayData.sessions.reduce((s, x) => s + x.minutesUsed, 0);
      if (dayTotal <= dailyGoalMinutes) {
        streak++;
      } else {
        break;
      }
    }

    let daysUnderGoalInRow = 0;
    for (let i = 1; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayData = usageHistory.find((u) => u.date === dateStr);
      if (!dayData) break;
      const dayTotal = dayData.sessions.reduce((s, x) => s + x.minutesUsed, 0);
      if (dayTotal <= dailyGoalMinutes) daysUnderGoalInRow++;
      else break;
    }

    let hasDetoxDay = false;
    let hasHighScore = false;
    for (const day of usageHistory) {
      const dayTotal = day.sessions.reduce((s, x) => s + x.minutesUsed, 0);
      if (dayTotal <= 30) hasDetoxDay = true;
      if (dailyGoalMinutes > 0 && dayTotal <= dailyGoalMinutes * 0.5) hasHighScore = true;
    }

    return [
      {
        id: "first-steps",
        emoji: "🌱",
        title: "First Steps",
        description: "Start tracking your screen time",
        unlocked: usageHistory.length > 0 || todayUsage.length > 0,
      },
      {
        id: "app-tamer",
        emoji: "📱",
        title: "App Tamer",
        description: "Set limits on 5 or more apps",
        unlocked: appsWithLimits >= 5,
      },
      {
        id: "goal-crusher",
        emoji: "🎯",
        title: "Goal Crusher",
        description: "Stay under your daily goal 3 days in a row",
        unlocked: daysUnderGoalInRow >= 3,
      },
      {
        id: "week-warrior",
        emoji: "🔥",
        title: "Week Warrior",
        description: "Maintain a 7-day streak",
        unlocked: streak >= 7,
      },
      {
        id: "focused-mind",
        emoji: "🧠",
        title: "Focused Mind",
        description: "Use less than half your daily goal",
        unlocked: hasHighScore,
      },
      {
        id: "digital-detox",
        emoji: "🧘",
        title: "Digital Detox",
        description: "Use your phone less than 30 minutes in a day",
        unlocked: hasDetoxDay,
      },
      {
        id: "consistency-king",
        emoji: "👑",
        title: "Consistency King",
        description: "Maintain a 14-day streak",
        unlocked: streak >= 14,
      },
      {
        id: "master-focus",
        emoji: "🏆",
        title: "Master of Focus",
        description: "Maintain a 30-day streak",
        unlocked: streak >= 30,
      },
    ];
  }, [apps, todayUsage, usageHistory, dailyGoalMinutes]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: isDark ? "rgba(0,0,0,0.85)" : "rgba(15,23,42,0.6)" }]}>
        <View style={[styles.sheet, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Feather name="x" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <Text style={styles.headerEmoji}>🏅</Text>
          <Text style={[styles.title, { color: colors.text }]}>Achievements</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {unlockedCount} of {achievements.length} unlocked
          </Text>

          <View style={[styles.progressBar, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(unlockedCount / achievements.length) * 100}%`,
                  backgroundColor: accentColor,
                },
              ]}
            />
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {achievements.map((a) => (
              <View
                key={a.id}
                style={[
                  styles.achievementRow,
                  {
                    backgroundColor: a.unlocked
                      ? accentColor + "0C"
                      : isDark ? "#1A2236" : "#F8FAFC",
                    borderColor: a.unlocked ? accentColor + "30" : "transparent",
                  },
                ]}
              >
                <Text style={[styles.achievementEmoji, !a.unlocked && styles.locked]}>
                  {a.unlocked ? a.emoji : "🔒"}
                </Text>
                <View style={styles.achievementText}>
                  <Text
                    style={[
                      styles.achievementTitle,
                      { color: a.unlocked ? colors.text : colors.textMuted },
                    ]}
                  >
                    {a.title}
                  </Text>
                  <Text
                    style={[
                      styles.achievementDesc,
                      { color: a.unlocked ? colors.textSecondary : colors.textMuted },
                    ]}
                  >
                    {a.description}
                  </Text>
                </View>
                {a.unlocked && (
                  <Feather name="check-circle" size={18} color={accentColor} />
                )}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: Platform.OS === "web" ? 34 : 40,
    maxHeight: "85%",
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  headerEmoji: {
    fontSize: 40,
    marginTop: 8,
    marginBottom: 8,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    marginBottom: 16,
  },
  progressBar: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 20,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  list: {
    width: "100%",
  },
  achievementRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    gap: 14,
  },
  achievementEmoji: {
    fontSize: 28,
  },
  locked: {
    opacity: 0.5,
  },
  achievementText: {
    flex: 1,
    gap: 2,
  },
  achievementTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  achievementDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
});
