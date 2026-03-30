import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { useAppContext } from "@/context/AppContext";
import { ScrollTimePicker } from "@/components/ScrollTimePicker";
import { AppLibraryModal } from "@/components/AppLibraryModal";

function formatTime(h: number, m: number): string {
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const min = m.toString().padStart(2, "0");
  return `${hour12}:${min} ${suffix}`;
}

export default function SleepScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const {
    wakeUpHour, setWakeUpHour, wakeUpMinute, setWakeUpMinute,
    bedtimeHour, setBedtimeHour, bedtimeMinute, setBedtimeMinute,
    apps, updateApp, hapticEnabled,
  } = useAppContext();

  const [showLibrary, setShowLibrary] = useState(false);

  const monitoredApps = apps.filter((a) => a.isTracking);
  const lockedApps = monitoredApps.filter((a) => a.isLockedAtBedtime);
  const unlockedApps = monitoredApps.filter((a) => !a.isLockedAtBedtime);

  const toggleLock = (appId: string, currentlyLocked: boolean) => {
    if (hapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateApp(appId, { isLockedAtBedtime: !currentlyLocked });
  };

  const bedtimeTotalMins = bedtimeHour * 60 + bedtimeMinute;
  const wakeUpTotalMins = wakeUpHour * 60 + wakeUpMinute;
  const sleepTotalMins = ((wakeUpTotalMins - bedtimeTotalMins + 1440) % 1440) || 1440;
  const sleepHours = Math.floor(sleepTotalMins / 60);
  const sleepMins = sleepTotalMins % 60;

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
      <Text style={[styles.title, { color: colors.text }]}>Sleep Time</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Quiet hours lock entertainment apps to help you rest.
      </Text>

      <View style={styles.scheduleCard}>
        <View style={styles.scheduleHeader}>
          <Text style={styles.moonEmoji}>🌙</Text>
          <Text style={styles.scheduleTitle}>Quiet Hours</Text>
        </View>

        <View style={styles.timeRow}>
          <View style={styles.timeBlock}>
            <View style={styles.timeIconWrap}>
              <Feather name="moon" size={20} color="#818CF8" />
            </View>
            <View>
              <Text style={styles.timeLabel}>Sleep</Text>
              <Text style={styles.timeValue}>{formatTime(bedtimeHour, bedtimeMinute)}</Text>
            </View>
          </View>

          <View style={styles.arrowWrap}>
            <View style={styles.durationPill}>
              <Text style={styles.durationText}>{sleepMins > 0 ? `${sleepHours}h ${sleepMins}m` : `${sleepHours}h`}</Text>
            </View>
          </View>

          <View style={styles.timeBlock}>
            <View style={[styles.timeIconWrap, { backgroundColor: "rgba(245,158,11,0.15)" }]}>
              <Feather name="sunrise" size={20} color="#FBBF24" />
            </View>
            <View>
              <Text style={styles.timeLabel}>Wake Up</Text>
              <Text style={styles.timeValue}>{formatTime(wakeUpHour, wakeUpMinute)}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBadge, { backgroundColor: "#6366F114" }]}>
            <Feather name="moon" size={17} color="#6366F1" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Bedtime</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              Apps lock at {formatTime(bedtimeHour, bedtimeMinute)}
            </Text>
          </View>
        </View>

        <View style={styles.pickerWrap}>
          <ScrollTimePicker
            hour24={bedtimeHour}
            minute={bedtimeMinute}
            onChangeHour={setBedtimeHour}
            onChangeMinute={setBedtimeMinute}
            accentColor="#818CF8"
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBadge, { backgroundColor: "#F59E0B14" }]}>
            <Feather name="sunrise" size={17} color="#F59E0B" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Wake-Up Time</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              Apps unlock at {formatTime(wakeUpHour, wakeUpMinute)}
            </Text>
          </View>
        </View>

        <View style={styles.pickerWrap}>
          <ScrollTimePicker
            hour24={wakeUpHour}
            minute={wakeUpMinute}
            onChangeHour={setWakeUpHour}
            onChangeMinute={setWakeUpMinute}
            accentColor="#F59E0B"
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBadge, { backgroundColor: colors.danger + "14" }]}>
            <Feather name="lock" size={17} color={colors.danger} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Locked Apps</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              {lockedApps.length} app{lockedApps.length !== 1 ? "s" : ""} blocked during quiet hours
            </Text>
          </View>
        </View>

        <View style={styles.appToggleList}>
          {lockedApps.length > 0 ? (
            lockedApps.map((app) => (
              <TouchableOpacity
                key={app.id}
                style={[styles.appToggleRow, { backgroundColor: isDark ? "#1A2236" : "#F8FAFC" }]}
                onPress={() => toggleLock(app.id, true)}
                activeOpacity={0.7}
              >
                <View style={[styles.appToggleIcon, { backgroundColor: app.color + "14" }]}>
                  <Feather name={app.icon as any} size={16} color={app.color} />
                </View>
                <Text style={[styles.appToggleName, { color: colors.text }]} numberOfLines={1}>
                  {app.name}
                </Text>
                <View style={[styles.lockBadge, { backgroundColor: colors.danger + "18" }]}>
                  <Feather name="lock" size={12} color={colors.danger} />
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={[styles.noAppsHint, { color: colors.textMuted }]}>
              No apps locked yet. Add apps to block them during quiet hours.
            </Text>
          )}

          {unlockedApps.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                NOT LOCKED
              </Text>
              {unlockedApps.map((app) => (
                <TouchableOpacity
                  key={app.id}
                  style={[styles.appToggleRow, { backgroundColor: isDark ? "#0F1520" : "#F1F5F9" }]}
                  onPress={() => toggleLock(app.id, false)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.appToggleIcon, { backgroundColor: app.color + "14" }]}>
                    <Feather name={app.icon as any} size={16} color={app.color} />
                  </View>
                  <Text style={[styles.appToggleName, { color: colors.textSecondary }]} numberOfLines={1}>
                    {app.name}
                  </Text>
                  <View style={[styles.lockBadge, { backgroundColor: isDark ? "#1E293B" : "#E2E8F0" }]}>
                    <Feather name="unlock" size={12} color={colors.textMuted} />
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}

          <TouchableOpacity
            style={[styles.addAppsBtn, { backgroundColor: isDark ? "#1A2236" : "#F1F5F9" }]}
            onPress={() => setShowLibrary(true)}
            activeOpacity={0.7}
          >
            <Feather name="plus" size={16} color={colors.tint} />
            <Text style={[styles.addAppsBtnText, { color: colors.tint }]}>
              Add Apps
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.tipCard, { backgroundColor: "#6366F10C" }]}>
        <View style={[styles.tipIcon, { backgroundColor: "#6366F118" }]}>
          <Feather name="info" size={14} color="#6366F1" />
        </View>
        <Text style={[styles.tipText, { color: colors.textSecondary }]}>
          Tap any app to toggle its lock status during quiet hours. Locked apps show a lock screen between bedtime and wake-up.
        </Text>
      </View>

      <AppLibraryModal
        visible={showLibrary}
        onClose={() => setShowLibrary(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    marginBottom: 24,
  },
  scheduleCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    backgroundColor: "#0F172A",
  },
  scheduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  moonEmoji: {
    fontSize: 28,
  },
  scheduleTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "white",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  timeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(99,102,241,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  timeLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: "rgba(255,255,255,0.45)",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  timeValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "white",
    marginTop: 2,
  },
  arrowWrap: {
    alignItems: "center",
  },
  durationPill: {
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  durationText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
  },
  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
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
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  cardSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 3,
  },
  pickerWrap: {
    marginTop: 16,
    alignItems: "center",
  },
  appToggleList: {
    marginTop: 16,
    gap: 6,
  },
  appToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    gap: 12,
  },
  appToggleIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  appToggleName: {
    flex: 1,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  lockBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.5,
    marginTop: 10,
    marginBottom: 2,
    marginLeft: 4,
  },
  noApps: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  noAppsHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 12,
  },
  addAppsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  addAppsBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  tipCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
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
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },
});
