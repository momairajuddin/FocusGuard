import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { AppEntry, useAppContext } from "@/context/AppContext";
import { UsageRing } from "./UsageRing";

interface AppCardProps {
  app: AppEntry;
  onPress?: () => void;
  onRemove?: () => void;
  compact?: boolean;
}

export function AppCard({ app, onPress, onRemove, compact = false }: AppCardProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const { getTodayMinutes, isOverLimit, isNearLimit } = useAppContext();

  const used = getTodayMinutes(app.id);
  const over = isOverLimit(app.id);
  const near = isNearLimit(app.id);

  const formatTime = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const statusColor = over
    ? colors.danger
    : near
      ? colors.warning
      : colors.success;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View style={[styles.iconBadge, { backgroundColor: app.color + "14" }]}>
          <Feather name={app.icon as any} size={16} color={app.color} />
        </View>
        <View style={styles.compactInfo}>
          <Text style={[styles.appName, { color: colors.text }]} numberOfLines={1}>
            {app.name}
          </Text>
          <Text style={[styles.categoryLabel, { color: colors.textMuted }]}>
            {app.category}
          </Text>
        </View>
        <UsageRing used={used} limit={app.dailyLimitMinutes} size={52} strokeWidth={5} showMinutes />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconBadge, styles.iconBadgeLarge, { backgroundColor: app.color + "12" }]}>
          <Feather name={app.icon as any} size={22} color={app.color} />
        </View>
        <View style={styles.appInfo}>
          <Text style={[styles.appName, { color: colors.text }]}>{app.name}</Text>
          <View style={styles.metaRow}>
            <View style={[styles.statusPill, { backgroundColor: statusColor + "14" }]}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.metaText, { color: statusColor }]}>
                {app.isTracking ? (over ? "Limit reached" : near ? "Near limit" : "Tracking") : "Not tracked"}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.cardActions}>
          <UsageRing used={used} limit={app.dailyLimitMinutes} size={60} strokeWidth={6} showMinutes />
          {onRemove && (
            <TouchableOpacity
              style={[styles.removeBtn, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}
              onPress={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather name="x" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.separator, { backgroundColor: colors.separator }]} />

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {formatTime(used)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Today</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.separator }]} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {app.dailyLimitMinutes > 0 ? formatTime(app.dailyLimitMinutes) : "None"}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Limit</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.separator }]} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {app.dailyLimitMinutes > 0
              ? formatTime(Math.max(0, app.dailyLimitMinutes - used))
              : "--"}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Left</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  compactCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeLarge: {
    width: 48,
    height: 48,
    borderRadius: 14,
  },
  appInfo: {
    flex: 1,
    gap: 4,
  },
  appName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  separator: {
    height: 1,
    marginVertical: 14,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    letterSpacing: 0.2,
  },
  statDivider: {
    width: 1,
    height: 28,
  },
  cardActions: {
    alignItems: "center",
    gap: 6,
  },
  removeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  compactInfo: {
    flex: 1,
  },
  categoryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
    textTransform: "capitalize",
  },
});
