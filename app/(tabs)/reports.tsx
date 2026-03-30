import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext } from "@/context/AppContext";
import { usePrayerContext } from "@/context/PrayerContext";
import { BarChart } from "@/components/BarChart";
import { PieChart24 } from "@/components/PieChart24";
import { useSubscription } from "@/lib/revenuecat";
import { PaywallModal } from "@/components/PaywallModal";

type Period = "week" | "today";

export default function ReportsScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { apps, usageHistory, todayUsage } = useAppContext();
  const { prayers } = usePrayerContext();
  const [period, setPeriod] = useState<Period>("week");
  const { isSubscribed, subscriptionState, isLoading } = useSubscription();
  const [showPaywall, setShowPaywall] = useState(false);

  const weekDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const dateStr = d.toISOString().split("T")[0];
      const dayUsage = usageHistory.find((u) => u.date === dateStr);
      const total = dayUsage?.sessions.reduce((s, x) => s + x.minutesUsed, 0) ?? 0;
      return {
        label: i === 6 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
        value: total,
        date: dateStr,
      };
    });
  }, [usageHistory]);

  const weekTotal = weekDays.reduce((s, d) => s + d.value, 0);
  const weekAvg = Math.round(weekTotal / 7);
  const todayTotal = todayUsage.reduce((s, u) => s + u.minutesUsed, 0);

  const byApp = useMemo(() => {
    return apps
      .filter((a) => a.isTracking)
      .map((app) => {
        const weekMins = usageHistory.reduce((sum, day) => {
          const session = day.sessions.find((s) => s.appId === app.id);
          return sum + (session?.minutesUsed ?? 0);
        }, 0);
        const todayMins = todayUsage.find((s) => s.appId === app.id)?.minutesUsed ?? 0;
        return { app, weekMins, todayMins };
      })
      .sort((a, b) => (period === "week" ? b.weekMins - a.weekMins : b.todayMins - a.todayMins))
      .slice(0, 6);
  }, [apps, usageHistory, todayUsage, period]);

  const categoryData = useMemo(() => {
    const catMap: Record<string, number> = {};
    apps.filter((a) => a.isTracking).forEach((app) => {
      const mins = period === "week"
        ? usageHistory.reduce((sum, day) => {
            const s = day.sessions.find((x) => x.appId === app.id);
            return sum + (s?.minutesUsed ?? 0);
          }, 0)
        : todayUsage.find((s) => s.appId === app.id)?.minutesUsed ?? 0;
      catMap[app.category] = (catMap[app.category] ?? 0) + mins;
    });
    return Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label: label.charAt(0).toUpperCase() + label.slice(1), value }));
  }, [apps, usageHistory, todayUsage, period]);

  const formatTime = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const todayPrayerMinutes = useMemo(() => {
    return prayers
      .filter((p) => p.key !== "sunrise" && p.completed)
      .reduce((sum, p) => sum + p.durationMinutes, 0);
  }, [prayers]);

  const pieSegments = useMemo(() => [
    { label: "App Usage", minutes: todayTotal, color: "#6366F1" },
    { label: "Prayer", minutes: todayPrayerMinutes, color: "#10B981" },
  ], [todayTotal, todayPrayerMinutes]);

  const maxBarValue = Math.max(...weekDays.map((d) => d.value), 1);

  const catColors: Record<string, string> = {
    Social: "#E1306C",
    Entertainment: "#6366F1",
    Games: "#F59E0B",
    Productivity: "#10B981",
    Other: "#94A3B8",
  };

  const showLocked = !isSubscribed && subscriptionState !== "loading";

  if (showLocked) {
    return (
      <View style={[styles.scroll, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.lockedContent,
            {
              paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>Reports</Text>

          <View style={[styles.lockedCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
            <View style={[styles.lockedIconWrap, { backgroundColor: colors.tint + "14" }]}>
              <Feather name="lock" size={32} color={colors.tint} />
            </View>
            <Text style={[styles.lockedTitle, { color: colors.text }]}>Premium Feature</Text>
            <Text style={[styles.lockedDesc, { color: colors.textSecondary }]}>
              Unlock detailed reports, achievements, custom themes, daily challenges, and more with FocusGuard Premium.
            </Text>

            <View style={styles.lockedFeatures}>
              {[
                { icon: "bar-chart-2" as const, label: "Weekly usage charts" },
                { icon: "pie-chart" as const, label: "Category breakdowns" },
                { icon: "trending-up" as const, label: "Top apps ranking" },
                { icon: "award" as const, label: "Focus achievements & badges" },
                { icon: "droplet" as const, label: "Custom accent colors" },
                { icon: "zap" as const, label: "Daily focus challenges" },
                { icon: "download" as const, label: "Export your data" },
              ].map((f) => (
                <View key={f.label} style={styles.lockedFeatureRow}>
                  <Feather name={f.icon} size={16} color={colors.tint} />
                  <Text style={[styles.lockedFeatureText, { color: colors.text }]}>{f.label}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.unlockBtn, { backgroundColor: colors.tint }]}
              onPress={() => setShowPaywall(true)}
            >
              <Feather name="star" size={16} color="white" />
              <Text style={styles.unlockBtnText}>Upgrade to Premium</Text>
            </TouchableOpacity>
          </View>
        </View>

        <PaywallModal visible={showPaywall} onClose={() => setShowPaywall(false)} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text }]}>Reports</Text>

      <View style={[styles.periodToggle, { backgroundColor: isDark ? "#1A2236" : "#F1F5F9" }]}>
        {(["week", "today"] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[
              styles.periodBtn,
              period === p && { backgroundColor: colors.tint },
            ]}
            onPress={() => setPeriod(p)}
          >
            <Text
              style={[
                styles.periodBtnText,
                { color: period === p ? "white" : colors.textSecondary },
              ]}
            >
              {p === "week" ? "This Week" : "Today"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.statsRow, { gap: 12 }]}>
        <View style={[styles.statCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF", flex: 1 }]}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.tint + "14" }]}>
            <Feather name="clock" size={16} color={colors.tint} />
          </View>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {formatTime(period === "week" ? weekTotal : todayTotal)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            {period === "week" ? "Total this week" : "Today"}
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF", flex: 1 }]}>
          <View style={[styles.statIconWrap, { backgroundColor: colors.teal + "14" }]}>
            <Feather name="trending-up" size={16} color={colors.teal} />
          </View>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {formatTime(weekAvg)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Daily average</Text>
        </View>
      </View>

      {period === "today" ? (
        <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Today's Breakdown</Text>
          <View style={styles.pieSection}>
            <PieChart24 segments={pieSegments} size={180} isDark={isDark} />
            <View style={styles.legendList}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: "#6366F1" }]} />
                <Text style={[styles.legendLabel, { color: colors.text }]}>App Usage</Text>
                <Text style={[styles.legendValue, { color: colors.textSecondary }]}>
                  {formatTime(todayTotal)}
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: "#10B981" }]} />
                <Text style={[styles.legendLabel, { color: colors.text }]}>Prayer</Text>
                <Text style={[styles.legendValue, { color: colors.textSecondary }]}>
                  {formatTime(todayPrayerMinutes)}
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: isDark ? "#1E293B" : "#E2E8F0" }]} />
                <Text style={[styles.legendLabel, { color: colors.text }]}>Other</Text>
                <Text style={[styles.legendValue, { color: colors.textSecondary }]}>
                  {formatTime(Math.max(0, 1440 - todayTotal - todayPrayerMinutes))}
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Weekly Overview</Text>
          <View style={{ marginTop: 18 }}>
            <BarChart data={weekDays} maxValue={maxBarValue} color={colors.tint} height={140} />
          </View>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Top Apps</Text>
        <View style={styles.appList}>
          {byApp.map(({ app, weekMins, todayMins }, i) => {
            const mins = period === "week" ? weekMins : todayMins;
            const total = period === "week" ? weekTotal : todayTotal;
            const pct = total > 0 ? mins / total : 0;
            return (
              <View key={app.id} style={styles.appRow}>
                <Text style={[styles.rankNum, { color: colors.textMuted }]}>
                  {i + 1}
                </Text>
                <View style={[styles.appIcon, { backgroundColor: app.color + "14" }]}>
                  <Feather name={app.icon as any} size={14} color={app.color} />
                </View>
                <View style={styles.appBarWrapper}>
                  <View style={styles.appBarRow}>
                    <Text style={[styles.appBarName, { color: colors.text }]}>
                      {app.name}
                    </Text>
                    <Text style={[styles.appBarValue, { color: colors.textSecondary }]}>
                      {formatTime(mins)}
                    </Text>
                  </View>
                  <View style={[styles.barBg, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${Math.round(pct * 100)}%`, backgroundColor: app.color },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {categoryData.length > 0 && (
        <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>By Category</Text>
          <View style={styles.appList}>
            {categoryData.map(({ label, value }) => {
              const total = categoryData.reduce((s, c) => s + c.value, 0);
              const pct = total > 0 ? value / total : 0;
              const barColor = catColors[label] ?? colors.teal;
              return (
                <View key={label} style={styles.appRow}>
                  <View style={styles.appBarWrapper}>
                    <View style={styles.appBarRow}>
                      <Text style={[styles.appBarName, { color: colors.text }]}>{label}</Text>
                      <Text style={[styles.appBarValue, { color: colors.textSecondary }]}>
                        {formatTime(value)} · {Math.round(pct * 100)}%
                      </Text>
                    </View>
                    <View style={[styles.barBg, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${Math.round(pct * 100)}%`, backgroundColor: barColor },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    marginBottom: 20,
  },
  periodToggle: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 4,
    marginBottom: 20,
  },
  periodBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
  },
  periodBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  statsRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  statCard: {
    borderRadius: 20,
    padding: 18,
    alignItems: "flex-start",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    letterSpacing: 0.2,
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
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  pieSection: {
    alignItems: "center",
    marginTop: 20,
    gap: 20,
  },
  legendList: {
    width: "100%",
    gap: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    flex: 1,
  },
  legendValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  appList: {
    marginTop: 16,
    gap: 16,
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rankNum: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    width: 18,
    textAlign: "center",
  },
  appIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  appBarWrapper: {
    flex: 1,
    gap: 6,
  },
  appBarRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  appBarName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  appBarValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  barBg: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
  lockedContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  lockedCard: {
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  lockedIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  lockedTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginBottom: 10,
  },
  lockedDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  lockedFeatures: {
    width: "100%",
    gap: 14,
    marginBottom: 28,
  },
  lockedFeatureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  lockedFeatureText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
  unlockBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    height: 52,
    borderRadius: 16,
  },
  unlockBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "white",
  },
});
