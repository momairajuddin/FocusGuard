import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext, DEFAULT_APP_IDS } from "@/context/AppContext";
import { UsageRing } from "@/components/UsageRing";
import { SessionTimer } from "@/components/SessionTimer";
import { LockScreen } from "@/components/LockScreen";
import { BarChart } from "@/components/BarChart";

export default function AppDetailScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    apps,
    updateApp,
    removeApp,
    usageHistory,
    getTodayMinutes,
    isOverLimit,
    isNearLimit,
    logUsage,
  } = useAppContext();

  const app = apps.find((a) => a.id === id);
  const [showLock, setShowLock] = useState(false);
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState("");
  const [manualMinutes, setManualMinutes] = useState("");

  if (!app) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>App not found</Text>
      </View>
    );
  }

  const used = getTodayMinutes(app.id);
  const over = isOverLimit(app.id);
  const near = isNearLimit(app.id);

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const today = new Date();
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const dateStr = d.toISOString().split("T")[0];
    const dayUsage = usageHistory.find((u) => u.date === dateStr);
    const mins = dayUsage?.sessions.find((s) => s.appId === app.id)?.minutesUsed ?? 0;
    return {
      label: i === 6 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
      value: mins,
    };
  });

  const weekTotal = weekData.reduce((s, d) => s + d.value, 0);

  const formatTime = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const limitAlreadySet = app.dailyLimitMinutes > 0;

  const handleSaveLimit = () => {
    const mins = parseInt(limitInput);
    if (!isNaN(mins) && mins >= 0) {
      if (limitAlreadySet && mins > app.dailyLimitMinutes) {
        Alert.alert(
          "Limit Locked",
          "You cannot increase your daily limit once it's been set. You can only reduce it.",
        );
        return;
      }
      updateApp(app.id, { dailyLimitMinutes: mins });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setEditingLimit(false);
    setLimitInput("");
  };

  const handleToggleTracking = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateApp(app.id, { isTracking: !app.isTracking });
  };

  const handleLogManual = () => {
    const mins = parseInt(manualMinutes);
    if (!isNaN(mins) && mins > 0) {
      logUsage(app.id, mins);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setManualMinutes("");
    }
  };

  const isCustomApp = !DEFAULT_APP_IDS.has(app.id);

  const handleDeleteApp = () => {
    if (Platform.OS === "web") {
      if (window.confirm(`Remove "${app.name}" from your app list? This cannot be undone.`)) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        removeApp(app.id);
        router.back();
      }
    } else {
      Alert.alert(
        "Remove App",
        `Remove "${app.name}" from your app list? This cannot be undone.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Remove",
            style: "destructive",
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              removeApp(app.id);
              router.back();
            },
          },
        ],
      );
    }
  };

  const statusColor = over ? colors.danger : near ? colors.warning : colors.success;
  const statusLabel = over ? "Limit reached" : near ? "Near limit" : "Within limit";

  return (
    <>
      <ScrollView
        style={[styles.scroll, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: isDark ? "#1A2236" : "#F1F5F9" }]}
            onPress={() => router.back()}
          >
            <Feather name="arrow-left" size={18} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.trackToggle,
              {
                backgroundColor: app.isTracking ? app.color + "12" : (isDark ? "#1A2236" : "#F1F5F9"),
              },
            ]}
            onPress={handleToggleTracking}
          >
            <View
              style={[
                styles.toggleDot,
                { backgroundColor: app.isTracking ? app.color : colors.textMuted },
              ]}
            />
            <Text
              style={[
                styles.toggleText,
                { color: app.isTracking ? app.color : colors.textSecondary },
              ]}
            >
              {app.isTracking ? "Tracking" : "Not tracking"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.heroSection}>
          <View style={[styles.heroIcon, { backgroundColor: app.color + "12" }]}>
            <Feather name={app.icon as any} size={38} color={app.color} />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>{app.name}</Text>
          <Text style={[styles.appCategory, { color: colors.textSecondary }]}>
            {app.category}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + "14" }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusLabel, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>

        <View style={[styles.ringCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <UsageRing used={used} limit={app.dailyLimitMinutes} size={110} strokeWidth={10} label="today" />
          <View style={styles.ringStats}>
            <View style={styles.ringStat}>
              <Text style={[styles.ringStatVal, { color: colors.text }]}>
                {formatTime(used)}
              </Text>
              <Text style={[styles.ringStatLabel, { color: colors.textMuted }]}>Used today</Text>
            </View>
            <View style={[styles.ringStatDivider, { backgroundColor: colors.separator }]} />
            <View style={styles.ringStat}>
              <Text style={[styles.ringStatVal, { color: colors.text }]}>
                {app.dailyLimitMinutes > 0 ? formatTime(app.dailyLimitMinutes) : "None"}
              </Text>
              <Text style={[styles.ringStatLabel, { color: colors.textMuted }]}>Limit</Text>
            </View>
            <View style={[styles.ringStatDivider, { backgroundColor: colors.separator }]} />
            <View style={styles.ringStat}>
              <Text style={[styles.ringStatVal, { color: colors.text }]}>
                {formatTime(weekTotal)}
              </Text>
              <Text style={[styles.ringStatLabel, { color: colors.textMuted }]}>This week</Text>
            </View>
          </View>
        </View>

        {over && (
          <TouchableOpacity
            style={[styles.lockBanner, { backgroundColor: colors.danger }]}
            onPress={() => setShowLock(true)}
          >
            <Feather name="lock" size={16} color="white" />
            <Text style={styles.lockBannerText}>This app has reached its limit — tap to see details</Text>
          </TouchableOpacity>
        )}

        <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.cardIconBadge, { backgroundColor: colors.tint + "14" }]}>
              <Feather name="clock" size={16} color={colors.tint} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily Limit</Text>
          </View>
          <View style={styles.limitRow}>
            <Text style={[styles.limitValue, { color: colors.text }]}>
              {app.dailyLimitMinutes > 0 ? `${app.dailyLimitMinutes} minutes` : "No limit set"}
            </Text>
          </View>
          <View style={styles.limitPresets}>
            {[15, 30, 45, 60, 90, 120].map((mins) => {
              const isDisabled = limitAlreadySet && mins > app.dailyLimitMinutes;
              const isActive = app.dailyLimitMinutes === mins;
              return (
                <TouchableOpacity
                  key={mins}
                  disabled={isDisabled}
                  style={[
                    styles.presetBtn,
                    {
                      backgroundColor: isActive ? colors.tint : (isDark ? "#1E293B" : "#F1F5F9"),
                      opacity: isDisabled ? 0.35 : 1,
                    },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    updateApp(app.id, { dailyLimitMinutes: mins });
                  }}
                >
                  <Text
                    style={[
                      styles.presetBtnText,
                      {
                        color: isActive ? "white" : colors.textSecondary,
                      },
                    ]}
                  >
                    {mins < 60 ? `${mins}m` : `${mins / 60}h`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {limitAlreadySet && (
            <View style={styles.limitLockedRow}>
              <Feather name="lock" size={12} color={colors.textMuted} />
              <Text style={[styles.limitLockedText, { color: colors.textMuted }]}>
                Limit cannot be increased once set
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.cardIconBadge, { backgroundColor: app.color + "14" }]}>
              <Feather name="play-circle" size={16} color={app.color} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Track Session</Text>
          </View>
          <View style={{ marginTop: 12 }}>
            <SessionTimer appId={app.id} appName={app.name} color={app.color} />
          </View>
          <View style={[styles.separator, { backgroundColor: colors.separator }]} />
          <Text style={[styles.manualLabel, { color: colors.textSecondary }]}>
            Or log time manually
          </Text>
          <View style={styles.manualRow}>
            <TextInput
              style={[styles.manualInput, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9", color: colors.text }]}
              value={manualMinutes}
              onChangeText={setManualMinutes}
              keyboardType="number-pad"
              placeholder="Minutes"
              placeholderTextColor={colors.textMuted}
            />
            <TouchableOpacity
              style={[styles.logBtn, { backgroundColor: app.color }]}
              onPress={handleLogManual}
            >
              <Feather name="plus" size={16} color="white" />
              <Text style={styles.logBtnText}>Log</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.cardIconBadge, { backgroundColor: colors.teal + "14" }]}>
              <Feather name="bar-chart-2" size={16} color={colors.teal} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>7-Day History</Text>
          </View>
          <View style={{ marginTop: 18 }}>
            <BarChart data={weekData} color={app.color} height={130} />
          </View>
        </View>

        {isCustomApp && (
          <TouchableOpacity
            style={[styles.deleteBtn, { backgroundColor: colors.danger + "10" }]}
            onPress={handleDeleteApp}
          >
            <Feather name="trash-2" size={16} color={colors.danger} />
            <Text style={[styles.deleteBtnText, { color: colors.danger }]}>
              Remove App
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {showLock && (
        <LockScreen
          app={app}
          visible={showLock}
          onDismiss={() => setShowLock(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 20 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  trackToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  toggleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  toggleText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 28,
    gap: 8,
  },
  heroIcon: {
    width: 76,
    height: 76,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  appName: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    letterSpacing: -0.3,
  },
  appCategory: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textTransform: "capitalize",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 24,
    marginTop: 4,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  ringCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    padding: 20,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  ringStats: {
    flex: 1,
    paddingLeft: 24,
    gap: 16,
  },
  ringStat: {
    gap: 3,
  },
  ringStatVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  ringStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    letterSpacing: 0.2,
  },
  ringStatDivider: {
    height: 1,
  },
  lockBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  lockBannerText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "white",
    flex: 1,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  limitRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
  },
  limitValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  limitPresets: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  presetBtn: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 24,
  },
  presetBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  limitLockedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
  },
  limitLockedText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  separator: {
    height: 1,
    marginVertical: 16,
  },
  manualLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginBottom: 12,
  },
  manualRow: {
    flexDirection: "row",
    gap: 10,
  },
  manualInput: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    flex: 1,
    textAlign: "center",
  },
  logBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  logBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "white",
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
    marginBottom: 20,
  },
  deleteBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
});
