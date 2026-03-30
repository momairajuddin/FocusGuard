import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { usePrayerContext, PRAYER_ICONS } from "@/context/PrayerContext";

const METHODS = [
  { key: "MuslimWorldLeague", label: "Muslim World League" },
  { key: "NorthAmerica", label: "ISNA (North America)" },
  { key: "Egyptian", label: "Egyptian Authority" },
  { key: "Karachi", label: "University of Karachi" },
  { key: "UmmAlQura", label: "Umm Al-Qura (Mecca)" },
  { key: "Dubai", label: "Dubai" },
];

const PRAYER_COLORS: Record<string, string> = {
  fajr: "#7C3AED",
  sunrise: "#F59E0B",
  dhuhr: "#6366F1",
  asr: "#14B8A6",
  maghrib: "#EF4444",
  isha: "#4F46E5",
};

export default function PrayerScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const {
    prayers,
    nextPrayer,
    secondsUntilNext,
    isPrayerTime,
    settings,
    locationLoading,
    completePrayer,
    uncompletePrayer,
    setPrayerDuration,
    updateSettings,
    refreshPrayers,
  } = usePrayerContext();

  const [showMethodPicker, setShowMethodPicker] = useState(false);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatCountdown = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
    return `${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  const now = new Date();
  const completedCount = prayers.filter((p) => p.key !== "sunrise" && p.completed).length;
  const actionableTotal = prayers.filter((p) => p.key !== "sunrise").length;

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
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Prayer Times</Text>
          <View style={styles.locationRow}>
            {locationLoading ? (
              <ActivityIndicator size="small" color={colors.tint} />
            ) : (
              <Feather name="map-pin" size={12} color={colors.textSecondary} />
            )}
            <Text style={[styles.locationText, { color: colors.textSecondary }]}>
              {settings.city}
            </Text>
          </View>
        </View>
      </View>

      {nextPrayer && (
        <View style={[styles.nextPrayerCard, { backgroundColor: PRAYER_COLORS[nextPrayer.key] }]}>
          <Text style={styles.nextLabel}>Next Prayer</Text>
          <View style={styles.nextRow}>
            <View>
              <Text style={styles.nextPrayerName}>{nextPrayer.name}</Text>
              <Text style={styles.nextPrayerArabic}>{nextPrayer.arabic}</Text>
              <Text style={styles.nextPrayerTime}>{formatTime(nextPrayer.time)}</Text>
            </View>
            <View style={styles.countdownBox}>
              <Text style={styles.countdownValue}>{formatCountdown(secondsUntilNext)}</Text>
              <Text style={styles.countdownLabel}>remaining</Text>
            </View>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${(completedCount / actionableTotal) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {completedCount} of {actionableTotal} prayers completed today
          </Text>
        </View>
      )}

      {completedCount === actionableTotal && (
        <View style={[styles.allDoneCard, { backgroundColor: colors.success + "12" }]}>
          <Text style={styles.allDoneEmoji}>🌟</Text>
          <Text style={[styles.allDoneTitle, { color: colors.success }]}>
            Alhamdulillah!
          </Text>
          <Text style={[styles.allDoneText, { color: colors.textSecondary }]}>
            All prayers completed for today. May Allah accept your prayers.
          </Text>
        </View>
      )}

      <View style={[styles.prayerList, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        {prayers.map((prayer, i) => {
          const isPast = prayer.time < now;
          const isNext = nextPrayer?.key === prayer.key;
          const isSunrise = prayer.key === "sunrise";
          const isFuture = !isPast && !isSunrise;
          const isDisabled = isSunrise || (isFuture && !prayer.completed);
          const prayerColor = PRAYER_COLORS[prayer.key] ?? colors.tint;

          return (
            <View key={prayer.key}>
              <TouchableOpacity
                style={[
                  styles.prayerRow,
                  isNext && { backgroundColor: prayerColor + "08" },
                  isDisabled && { opacity: isSunrise ? 1 : 0.5 },
                ]}
                onPress={() => {
                  if (isDisabled) return;
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  if (prayer.completed) {
                    uncompletePrayer(prayer.key);
                  } else {
                    completePrayer(prayer.key);
                  }
                }}
                disabled={isDisabled}
                activeOpacity={isDisabled ? 1 : 0.7}
              >
                <View
                  style={[
                    styles.prayerIconBadge,
                    { backgroundColor: prayerColor + (isPast ? "14" : "1A") },
                  ]}
                >
                  <Feather
                    name={prayer.icon as any}
                    size={17}
                    color={isPast ? prayerColor + "88" : prayerColor}
                  />
                </View>

                <View style={styles.prayerInfo}>
                  <View style={styles.prayerNameRow}>
                    <Text
                      style={[
                        styles.prayerName,
                        {
                          color: isPast && !isSunrise
                            ? colors.textMuted
                            : colors.text,
                        },
                      ]}
                    >
                      {prayer.name}
                    </Text>
                    {isNext && (
                      <View style={[styles.nextBadge, { backgroundColor: prayerColor }]}>
                        <Text style={styles.nextBadgeText}>NEXT</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.arabicSmall, { color: colors.textMuted }]}>
                    {prayer.arabic}
                  </Text>
                </View>

                <View style={styles.prayerRight}>
                  <Text
                    style={[
                      styles.prayerTime,
                      { color: isNext ? prayerColor : isPast ? colors.textMuted : colors.text },
                    ]}
                  >
                    {formatTime(prayer.time)}
                  </Text>
                  {!isSunrise && (
                    prayer.completed ? (
                      <View style={[styles.checkBadge, { backgroundColor: colors.success + "18" }]}>
                        <Feather name="check" size={14} color={colors.success} />
                      </View>
                    ) : (
                      <View style={[styles.checkBadge, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}>
                        <Feather name="circle" size={14} color={colors.textMuted} />
                      </View>
                    )
                  )}
                </View>
              </TouchableOpacity>
              {!isSunrise && prayer.completed && (
                <View style={[styles.durationRow, { backgroundColor: isDark ? "#0F1520" : "#F8FAFC" }]}>
                  <Feather name="clock" size={13} color={colors.textMuted} />
                  <Text style={[styles.durationLabel, { color: colors.textMuted }]}>Time spent</Text>
                  <View style={styles.durationStepper}>
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: isDark ? "#1E293B" : "#E2E8F0" }]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setPrayerDuration(prayer.key, prayer.durationMinutes - 5);
                      }}
                      disabled={prayer.durationMinutes <= 0}
                      activeOpacity={0.6}
                    >
                      <Feather name="minus" size={14} color={prayer.durationMinutes <= 0 ? colors.textMuted + "44" : colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.durationValue, { color: colors.text }]}>
                      {prayer.durationMinutes} min
                    </Text>
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: isDark ? "#1E293B" : "#E2E8F0" }]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setPrayerDuration(prayer.key, prayer.durationMinutes + 5);
                      }}
                      disabled={prayer.durationMinutes >= 60}
                      activeOpacity={0.6}
                    >
                      <Feather name="plus" size={14} color={prayer.durationMinutes >= 60 ? colors.textMuted + "44" : colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {i < prayers.length - 1 && (
                <View style={[styles.rowDivider, { backgroundColor: colors.separator, marginLeft: 64 }]} />
              )}
            </View>
          );
        })}
      </View>

      <View style={[styles.settingsCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <Text style={[styles.settingsTitle, { color: colors.text }]}>Prayer Settings</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <View style={[styles.settingIconBadge, { backgroundColor: colors.danger + "14" }]}>
              <Feather name="pause-circle" size={16} color={colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Pause apps at prayer time
              </Text>
              <Text style={[styles.settingHint, { color: colors.textSecondary }]}>
                Locks entertainment apps during prayer
              </Text>
            </View>
          </View>
          <Switch
            value={settings.pauseAppsOnPrayer}
            onValueChange={(v) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              updateSettings({ pauseAppsOnPrayer: v });
            }}
            trackColor={{ true: colors.tint, false: colors.textMuted }}
          />
        </View>

        <View style={[styles.settingDivider, { backgroundColor: colors.separator }]} />

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowMethodPicker(!showMethodPicker)}
        >
          <View style={styles.settingInfo}>
            <View style={[styles.settingIconBadge, { backgroundColor: colors.tint + "14" }]}>
              <Feather name="book-open" size={16} color={colors.tint} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Calculation method
              </Text>
              <Text style={[styles.settingHint, { color: colors.textSecondary }]}>
                {METHODS.find((m) => m.key === settings.calculationMethod)?.label ?? settings.calculationMethod}
              </Text>
            </View>
          </View>
          <Feather
            name={showMethodPicker ? "chevron-up" : "chevron-down"}
            size={16}
            color={colors.textMuted}
          />
        </TouchableOpacity>

        {showMethodPicker && (
          <View style={[styles.methodList, { borderTopColor: colors.separator, borderTopWidth: 1 }]}>
            {METHODS.map((method) => (
              <TouchableOpacity
                key={method.key}
                style={[styles.methodOption, { backgroundColor: settings.calculationMethod === method.key ? colors.tint + "0A" : "transparent" }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateSettings({ calculationMethod: method.key });
                  setShowMethodPicker(false);
                }}
              >
                <Text
                  style={[
                    styles.methodLabel,
                    {
                      color:
                        settings.calculationMethod === method.key
                          ? colors.tint
                          : colors.text,
                      fontFamily:
                        settings.calculationMethod === method.key
                          ? "Inter_600SemiBold"
                          : "Inter_400Regular",
                    },
                  ]}
                >
                  {method.label}
                </Text>
                {settings.calculationMethod === method.key && (
                  <Feather name="check" size={16} color={colors.tint} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={[styles.hadithCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <Text style={[styles.hadithArabic, { color: colors.tint }]}>
          اغْتَنِمْ خَمْسًا قَبْلَ خَمْسٍ: شَبَابَكَ قَبْلَ هَرَمِكَ، وَصِحَّتَكَ قَبْلَ سَقَمِكَ، وَغِنَاكَ قَبْلَ فَقْرِكَ، وَفَرَاغَكَ قَبْلَ شُغْلِكَ، وَحَيَاتَكَ قَبْلَ مَوْتِكَ
        </Text>
        <Text style={[styles.hadithTranslation, { color: colors.textSecondary }]}>
          "Take advantage of five before five: your youth before your old age, your health before your sickness, your wealth before your poverty, your free time before your busyness, and your life before your death."
        </Text>
        <Text style={[styles.hadithSource, { color: colors.textMuted }]}>— Hadith, narrated by Ibn Abbas (رضي الله عنه)</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 4,
  },
  locationText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  nextPrayerCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
  },
  nextLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  nextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  nextPrayerName: {
    fontFamily: "Inter_700Bold",
    fontSize: 30,
    color: "white",
    letterSpacing: -0.3,
  },
  nextPrayerArabic: {
    fontFamily: "Inter_400Regular",
    fontSize: 18,
    color: "rgba(255,255,255,0.65)",
    marginTop: 2,
  },
  nextPrayerTime: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 6,
  },
  countdownBox: {
    alignItems: "flex-end",
  },
  countdownValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: "white",
  },
  countdownLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    marginTop: 2,
  },
  progressBarBg: {
    height: 5,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 3,
  },
  progressText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "rgba(255,255,255,0.65)",
  },
  allDoneCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
    gap: 8,
  },
  allDoneEmoji: { fontSize: 36 },
  allDoneTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  allDoneText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  prayerList: {
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  prayerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 14,
  },
  prayerIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  prayerInfo: {
    flex: 1,
    gap: 3,
  },
  prayerNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  prayerName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  arabicSmall: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  nextBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  nextBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    color: "white",
    letterSpacing: 0.5,
  },
  prayerRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  prayerTime: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  durationRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 12,
    marginBottom: 6,
    borderRadius: 12,
    gap: 8,
  },
  durationLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    flex: 1,
  },
  durationStepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepperBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  durationValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    minWidth: 50,
    textAlign: "center",
  },
  rowDivider: {
    height: 1,
  },
  settingsCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    gap: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  settingsTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    marginBottom: 14,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    flex: 1,
  },
  settingIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  settingLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  settingHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  settingDivider: {
    height: 1,
    marginVertical: 12,
  },
  methodList: {
    paddingTop: 10,
    gap: 2,
  },
  methodOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  methodLabel: {
    fontSize: 14,
  },
  hadithCard: {
    borderRadius: 20,
    padding: 24,
    gap: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  hadithArabic: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    textAlign: "center",
    lineHeight: 28,
    writingDirection: "rtl",
  },
  hadithTranslation: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 21,
    fontStyle: "italic",
  },
  hadithSource: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
});
