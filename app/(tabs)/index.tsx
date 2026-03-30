import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  RefreshControl,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext } from "@/context/AppContext";
import { UsageRing } from "@/components/UsageRing";
import { AppCard } from "@/components/AppCard";
import { PrayerCountdownCard } from "@/components/PrayerCountdownCard";
import { router } from "expo-router";

export default function HomeScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { apps, todayUsage, getTodayMinutes, isOverLimit, isNearLimit } = useAppContext();
  const [refreshing, setRefreshing] = React.useState(false);

  const trackingApps = apps.filter((a) => a.isTracking);

  const totalTodayMinutes = useMemo(
    () => todayUsage.reduce((sum, s) => sum + s.minutesUsed, 0),
    [todayUsage],
  );

  const totalLimitMinutes = useMemo(
    () => trackingApps.reduce((sum, a) => sum + a.dailyLimitMinutes, 0),
    [trackingApps],
  );

  const appsAtLimit = trackingApps.filter((a) => isOverLimit(a.id)).length;
  const appsNearLimit = trackingApps.filter(
    (a) => !isOverLimit(a.id) && isNearLimit(a.id),
  ).length;

  const topApps = [...trackingApps]
    .sort((a, b) => getTodayMinutes(b.id) - getTodayMinutes(a.id))
    .slice(0, 3);

  const today = new Date();
  const greeting = "Asalamu Alaykum";

  const dateStr = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
  };

  const statusMessage = appsAtLimit > 0
    ? `${appsAtLimit} app${appsAtLimit > 1 ? "s" : ""} reached daily limit`
    : appsNearLimit > 0
      ? `${appsNearLimit} app${appsNearLimit > 1 ? "s" : ""} nearing limit`
      : "You're within all limits today";

  const statusColor = appsAtLimit > 0
    ? colors.danger
    : appsNearLimit > 0
      ? colors.warning
      : colors.success;

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 90),
        },
      ]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            {greeting}
          </Text>
          <Text style={[styles.dateStr, { color: colors.text }]}>{dateStr}</Text>
        </View>
        <View style={[styles.alertBadge, { backgroundColor: statusColor + "14" }]}>
          <View style={[styles.alertDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.alertText, { color: statusColor }]}>
            {appsAtLimit > 0 ? "Limit reached" : appsNearLimit > 0 ? "Near limit" : "On track"}
          </Text>
        </View>
      </View>

      <PrayerCountdownCard />

      <View style={[styles.summaryCard, { backgroundColor: isDark ? "#131926" : "#FFFFFF" }]}>
        <View style={styles.summaryTop}>
          <View style={styles.summaryText}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Today's Screen Time
            </Text>
            <Text style={[styles.totalTime, { color: colors.text }]}>
              {Math.floor(totalTodayMinutes / 60)}h {totalTodayMinutes % 60}m
            </Text>
            <View style={[styles.statusPill, { backgroundColor: statusColor + "14" }]}>
              <View style={[styles.statusPillDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusPillText, { color: statusColor }]}>
                {statusMessage}
              </Text>
            </View>
          </View>
          <UsageRing
            used={totalTodayMinutes}
            limit={totalLimitMinutes}
            size={92}
            strokeWidth={10}
            label="of limit"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.separator }]} />

        <View style={styles.quickStats}>
          <View style={styles.quickStat}>
            <View style={[styles.quickStatIcon, { backgroundColor: colors.success + "14" }]}>
              <Feather name="check-circle" size={16} color={colors.success} />
            </View>
            <Text style={[styles.quickStatVal, { color: colors.text }]}>
              {trackingApps.filter((a) => !isOverLimit(a.id) && !isNearLimit(a.id)).length}
            </Text>
            <Text style={[styles.quickStatLabel, { color: colors.textMuted }]}>On track</Text>
          </View>
          <View style={[styles.quickStatDivider, { backgroundColor: colors.separator }]} />
          <View style={styles.quickStat}>
            <View style={[styles.quickStatIcon, { backgroundColor: colors.warning + "14" }]}>
              <Feather name="alert-triangle" size={16} color={colors.warning} />
            </View>
            <Text style={[styles.quickStatVal, { color: colors.text }]}>
              {appsNearLimit}
            </Text>
            <Text style={[styles.quickStatLabel, { color: colors.textMuted }]}>Warning</Text>
          </View>
          <View style={[styles.quickStatDivider, { backgroundColor: colors.separator }]} />
          <View style={styles.quickStat}>
            <View style={[styles.quickStatIcon, { backgroundColor: colors.danger + "14" }]}>
              <Feather name="lock" size={16} color={colors.danger} />
            </View>
            <Text style={[styles.quickStatVal, { color: colors.text }]}>
              {appsAtLimit}
            </Text>
            <Text style={[styles.quickStatLabel, { color: colors.textMuted }]}>Locked</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Most Used Today</Text>
          <Text
            style={[styles.seeAll, { color: colors.tint }]}
            onPress={() => router.push("/(tabs)/apps")}
          >
            See all
          </Text>
        </View>
        {topApps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            compact
            onPress={() => router.push(`/app/${app.id}`)}
          />
        ))}
      </View>

      <View style={[styles.tipCard, { backgroundColor: colors.tint + "0C" }]}>
        <View style={[styles.tipIcon, { backgroundColor: colors.tint + "18" }]}>
          <Feather name="zap" size={14} color={colors.tint} />
        </View>
        <Text style={[styles.tipText, { color: colors.textSecondary }]}>
          Track sessions manually in the Apps tab to build awareness of your usage habits.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  greeting: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    letterSpacing: 0.2,
  },
  dateStr: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginTop: 4,
  },
  alertBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 24,
  },
  alertDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  alertText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  summaryCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryText: {
    flex: 1,
    paddingRight: 16,
  },
  summaryLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  totalTime: {
    fontFamily: "Inter_700Bold",
    fontSize: 34,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusPillText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  divider: {
    height: 1,
    marginVertical: 18,
  },
  quickStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  quickStat: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  quickStatIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  quickStatVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  quickStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    letterSpacing: 0.2,
  },
  quickStatDivider: {
    width: 1,
    height: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  seeAll: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  tipCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    flex: 1,
    lineHeight: 19,
  },
});
