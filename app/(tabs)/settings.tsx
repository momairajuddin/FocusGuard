import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
  Share,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import Colors from "@/constants/colors";
import { useTheme, ACCENT_OPTIONS } from "@/context/ThemeContext";
import { useAppContext } from "@/context/AppContext";
import { useSubscription } from "@/lib/revenuecat";
import { PaywallModal } from "@/components/PaywallModal";
import { AchievementsModal } from "@/components/AchievementsModal";
import { ScrollTimePicker } from "@/components/ScrollTimePicker";

interface SettingRowProps {
  icon: string;
  iconColor: string;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  locked?: boolean;
}

function SettingRow({ icon, iconColor, label, subtitle, right, onPress, danger, locked }: SettingRowProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];

  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.settingIcon, { backgroundColor: iconColor + "14" }]}>
        <Feather name={icon as any} size={17} color={iconColor} />
      </View>
      <View style={styles.settingText}>
        <Text style={[styles.settingLabel, { color: danger ? colors.danger : colors.text }]}>
          {label}
        </Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {locked ? (
        <View style={[styles.lockBadge, { backgroundColor: colors.tint + "14" }]}>
          <Feather name="lock" size={12} color={colors.tint} />
        </View>
      ) : (
        right ?? (onPress && <Feather name="chevron-right" size={16} color={colors.textMuted} />)
      )}
    </TouchableOpacity>
  );
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        {children}
      </View>
    </View>
  );
}

const DAILY_GOALS = [
  { label: "1h", minutes: 60 },
  { label: "2h", minutes: 120 },
  { label: "3h", minutes: 180 },
  { label: "4h", minutes: 240 },
  { label: "5h", minutes: 300 },
] as const;

const BEDTIME_OPTIONS = [20, 21, 22, 23, 0] as const;

function formatBedtime(h: number, m: number = 0): string {
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const min = m.toString().padStart(2, "0");
  return `${hour12}:${min} ${suffix}`;
}

const MOTIVATIONAL_TIPS = [
  "Every minute you save from mindless scrolling is a minute invested in your real life.",
  "Small daily improvements over time lead to stunning results.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "Your phone is a tool, not a lifestyle. Use it with intention.",
  "Discipline is choosing between what you want now and what you want most.",
  "Time is the most valuable thing a person can spend.",
  "Focus on being productive instead of busy.",
];

const DAILY_CHALLENGES = [
  { emoji: "⏱️", challenge: "Stay under 1 hour of total screen time today", difficulty: "Hard" },
  { emoji: "🚫", challenge: "Don't open social media before noon", difficulty: "Medium" },
  { emoji: "📵", challenge: "Take a 2-hour phone-free break", difficulty: "Medium" },
  { emoji: "📉", challenge: "Beat yesterday's screen time by 15 minutes", difficulty: "Medium" },
  { emoji: "🎯", challenge: "Keep your focus score above 80 all day", difficulty: "Easy" },
  { emoji: "🧘", challenge: "No phone during meals today", difficulty: "Easy" },
  { emoji: "🌙", challenge: "Put your phone away 1 hour before bed", difficulty: "Hard" },
  { emoji: "💪", challenge: "Only open 3 entertainment apps today", difficulty: "Hard" },
  { emoji: "📖", challenge: "Replace 30 min of scrolling with reading", difficulty: "Medium" },
  { emoji: "🌅", challenge: "Don't check your phone for the first hour after waking", difficulty: "Hard" },
  { emoji: "🎶", challenge: "Replace social media breaks with music breaks", difficulty: "Easy" },
  { emoji: "🤝", challenge: "Have a phone-free conversation with someone", difficulty: "Easy" },
  { emoji: "✍️", challenge: "Write down 3 things you'd do instead of scrolling", difficulty: "Easy" },
  { emoji: "🏃", challenge: "Walk for 15 min every time you feel the urge to scroll", difficulty: "Medium" },
];

export default function SettingsScreen() {
  const { isDark, themeMode, setThemeMode, accentColor, setAccentColor } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { isSubscribed, subscriptionState } = useSubscription();
  const isPremium = isSubscribed;
  const {
    notificationsEnabled,
    setNotificationsEnabled,
    warningThresholdPercent,
    setWarningThresholdPercent,
    dailyGoalMinutes,
    setDailyGoalMinutes,
    bedtimeHour,
    bedtimeMinute,
    setBedtimeHour,
    setBedtimeMinute,
    hapticEnabled,
    setHapticEnabled,
    apps,
    todayUsage,
    usageHistory,
    resetTodayUsage,
    resetAllData,
  } = useAppContext();

  const [showPaywall, setShowPaywall] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const doHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (hapticEnabled) Haptics.impactAsync(style);
  };

  const totalTodayMinutes = useMemo(
    () => todayUsage.reduce((sum, s) => sum + s.minutesUsed, 0),
    [todayUsage],
  );

  const focusScore = useMemo(() => {
    if (dailyGoalMinutes <= 0) return 100;
    const ratio = totalTodayMinutes / dailyGoalMinutes;
    if (ratio <= 0.5) return 100;
    if (ratio <= 0.75) return 90;
    if (ratio <= 1) return 75;
    if (ratio <= 1.25) return 50;
    if (ratio <= 1.5) return 30;
    return 10;
  }, [totalTodayMinutes, dailyGoalMinutes]);

  const streak = useMemo(() => {
    let count = 0;
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayData = usageHistory.find((u) => u.date === dateStr);
      if (!dayData) break;
      const dayTotal = dayData.sessions.reduce((s, x) => s + x.minutesUsed, 0);
      if (dayTotal <= dailyGoalMinutes) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }, [usageHistory, dailyGoalMinutes]);

  const scoreColor = focusScore >= 75 ? colors.success : focusScore >= 50 ? colors.warning : colors.danger;
  const scoreLabel = focusScore >= 75 ? "Great focus!" : focusScore >= 50 ? "Room to improve" : "Over your goal";

  const tipOfDay = MOTIVATIONAL_TIPS[new Date().getDay()];

  const todayDateStr = new Date().toISOString().split("T")[0];
  const todayChallenge = useMemo(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    return DAILY_CHALLENGES[dayOfYear % DAILY_CHALLENGES.length];
  }, [todayDateStr]);

  const handlePremiumAction = (action: () => void) => {
    if (isPremium) {
      action();
    } else {
      setShowPaywall(true);
    }
  };

  const handleExportData = async () => {
    const lines: string[] = [
      "📊 FocusGuard Usage Report",
      `Generated: ${new Date().toLocaleDateString()}`,
      "",
      `Daily Goal: ${Math.floor(dailyGoalMinutes / 60)}h ${dailyGoalMinutes % 60}m`,
      `Today's Usage: ${Math.floor(totalTodayMinutes / 60)}h ${totalTodayMinutes % 60}m`,
      `Focus Score: ${focusScore}/100`,
      `Current Streak: ${streak} days`,
      "",
      "— App Usage Today —",
    ];

    for (const session of todayUsage) {
      const app = apps.find((a) => a.id === session.appId);
      if (app) {
        lines.push(`  ${app.name}: ${session.minutesUsed}m`);
      }
    }

    lines.push("");
    lines.push("— Last 7 Days —");
    const last7 = usageHistory.slice(-7);
    for (const day of last7) {
      const total = day.sessions.reduce((s, x) => s + x.minutesUsed, 0);
      const underGoal = total <= dailyGoalMinutes;
      lines.push(`  ${day.date}: ${Math.floor(total / 60)}h ${total % 60}m ${underGoal ? "✅" : "⚠️"}`);
    }

    const report = lines.join("\n");

    try {
      if (Platform.OS === "web") {
        await Clipboard.setStringAsync(report);
        setExportMsg("Copied to clipboard!");
      } else {
        await Share.share({ message: report, title: "FocusGuard Report" });
        setExportMsg("Shared!");
      }
    } catch {
      try {
        await Clipboard.setStringAsync(report);
        setExportMsg("Copied to clipboard!");
      } catch {
        setExportMsg("Could not export");
      }
    }

    setTimeout(() => setExportMsg(null), 3000);
  };

  const handleResetToday = () => {
    if (Platform.OS === "web") {
      const ok = window.confirm("Reset Today's Usage?\n\nThis will clear all usage data for today. This cannot be undone.");
      if (ok) {
        if (hapticEnabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        resetTodayUsage();
      }
    } else {
      Alert.alert(
        "Reset Today's Usage",
        "This will clear all usage data for today. This cannot be undone.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Reset",
            style: "destructive",
            onPress: () => {
              if (hapticEnabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              resetTodayUsage();
            },
          },
        ],
      );
    }
  };

  const handleResetAll = () => {
    if (Platform.OS === "web") {
      const ok = window.confirm("Reset All Data?\n\nThis will reset usage history to sample data. This cannot be undone.");
      if (ok) {
        if (hapticEnabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        resetAllData();
      }
    } else {
      Alert.alert(
        "Reset All Data",
        "This will reset usage history to sample data. This cannot be undone.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Reset All",
            style: "destructive",
            onPress: () => {
              if (hapticEnabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              resetAllData();
            },
          },
        ],
      );
    }
  };

  const thresholds = [70, 80, 90] as const;

  const difficultyColor = (d: string) =>
    d === "Easy" ? colors.success : d === "Medium" ? colors.warning : colors.danger;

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
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      <View style={[styles.scoreCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <View style={styles.scoreTop}>
          <View>
            <Text style={[styles.scoreTitle, { color: colors.textSecondary }]}>Today's Focus Score</Text>
            <View style={styles.scoreRow}>
              <Text style={[styles.scoreValue, { color: scoreColor }]}>{focusScore}</Text>
              <Text style={[styles.scoreMax, { color: colors.textMuted }]}>/100</Text>
            </View>
            <Text style={[styles.scoreLabel, { color: scoreColor }]}>{scoreLabel}</Text>
          </View>
          <View style={styles.scoreRight}>
            <View style={[styles.streakBadge, { backgroundColor: colors.warning + "14" }]}>
              <Text style={styles.streakFire}>🔥</Text>
              <Text style={[styles.streakNum, { color: colors.warning }]}>{streak}</Text>
            </View>
            <Text style={[styles.streakLabel, { color: colors.textMuted }]}>day streak</Text>
          </View>
        </View>
        <View style={[styles.scoreBar, { backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}>
          <View
            style={[
              styles.scoreBarFill,
              {
                width: `${Math.min(focusScore, 100)}%`,
                backgroundColor: scoreColor,
              },
            ]}
          />
        </View>
        <View style={styles.scoreDetails}>
          <Text style={[styles.scoreDetailText, { color: colors.textSecondary }]}>
            {Math.floor(totalTodayMinutes / 60)}h {totalTodayMinutes % 60}m used of {Math.floor(dailyGoalMinutes / 60)}h goal
          </Text>
        </View>
      </View>

      <View style={[styles.challengeCard, { backgroundColor: isDark ? "#151B2B" : "#FFFFFF" }]}>
        <View style={styles.challengeHeader}>
          <Text style={[styles.challengeLabel, { color: colors.textMuted }]}>TODAY'S CHALLENGE</Text>
          {!isPremium && (
            <TouchableOpacity
              style={[styles.premiumPill, { backgroundColor: accentColor + "14" }]}
              onPress={() => setShowPaywall(true)}
            >
              <Feather name="lock" size={10} color={accentColor} />
              <Text style={[styles.premiumPillText, { color: accentColor }]}>Premium</Text>
            </TouchableOpacity>
          )}
        </View>
        {isPremium ? (
          <View style={styles.challengeContent}>
            <Text style={styles.challengeEmoji}>{todayChallenge.emoji}</Text>
            <View style={styles.challengeTextWrap}>
              <Text style={[styles.challengeText, { color: colors.text }]}>
                {todayChallenge.challenge}
              </Text>
              <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor(todayChallenge.difficulty) + "18" }]}>
                <Text style={[styles.difficultyText, { color: difficultyColor(todayChallenge.difficulty) }]}>
                  {todayChallenge.difficulty}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={styles.challengeLockedContent} onPress={() => setShowPaywall(true)}>
            <Text style={[styles.challengeLockedText, { color: colors.textMuted }]}>
              Unlock premium to see daily challenges
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Section title="PREMIUM FEATURES">
        <SettingRow
          icon="award"
          iconColor="#F59E0B"
          label="Focus Achievements"
          subtitle={isPremium ? "View your unlocked badges" : "Gamify your focus journey"}
          onPress={() => handlePremiumAction(() => setShowAchievements(true))}
          locked={!isPremium}
        />
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <SettingRow
          icon="droplet"
          iconColor={accentColor}
          label="Accent Color"
          subtitle={isPremium ? ACCENT_OPTIONS.find(a => a.color === accentColor)?.name || "Custom" : "Personalize your app theme"}
          onPress={() => handlePremiumAction(() => {})}
          locked={!isPremium}
        />
        {isPremium && (
          <View style={styles.colorRow}>
            {ACCENT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.color}
                style={[
                  styles.colorDot,
                  { backgroundColor: opt.color },
                  accentColor === opt.color && styles.colorDotActive,
                ]}
                onPress={() => {
                  doHaptic();
                  setAccentColor(opt.color);
                }}
              >
                {accentColor === opt.color && (
                  <Feather name="check" size={14} color="white" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <SettingRow
          icon="download"
          iconColor="#3B82F6"
          label="Export Data"
          subtitle={exportMsg || (isPremium ? "Share your usage report" : "Export & share your stats")}
          onPress={() => handlePremiumAction(handleExportData)}
          locked={!isPremium}
        />
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <SettingRow
          icon="star"
          iconColor={accentColor}
          label={isPremium ? "Premium Active" : "Upgrade to Premium"}
          subtitle={isPremium ? "Thank you for your support!" : "Unlock all features"}
          onPress={isPremium ? undefined : () => setShowPaywall(true)}
        />
      </Section>

      <Section title="DAILY GOAL">
        <SettingRow
          icon="target"
          iconColor={colors.success}
          label="Screen time goal"
          subtitle="Set your daily screen time target"
          right={null}
        />
        <View style={styles.chipRow}>
          {DAILY_GOALS.map(({ label, minutes }) => (
            <TouchableOpacity
              key={minutes}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    dailyGoalMinutes === minutes ? colors.success : (isDark ? "#1E293B" : "#F1F5F9"),
                },
              ]}
              onPress={() => {
                doHaptic();
                setDailyGoalMinutes(minutes);
              }}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: dailyGoalMinutes === minutes ? "white" : colors.textSecondary },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>

      <Section title="BEDTIME">
        <SettingRow
          icon="moon"
          iconColor="#818CF8"
          label="Quiet hours start"
          subtitle={`Apps lock at ${formatBedtime(bedtimeHour, bedtimeMinute)}`}
          right={null}
        />
        <View style={{ alignItems: "center", marginTop: 8, marginBottom: 4 }}>
          <ScrollTimePicker
            hour24={bedtimeHour}
            minute={bedtimeMinute}
            onChangeHour={setBedtimeHour}
            onChangeMinute={setBedtimeMinute}
            accentColor="#818CF8"
          />
        </View>
      </Section>

      <Section title="NOTIFICATIONS">
        <SettingRow
          icon="bell"
          iconColor={accentColor}
          label="Notifications"
          subtitle="Alerts for limits and warnings"
          right={
            <Switch
              value={notificationsEnabled}
              onValueChange={(v) => {
                doHaptic();
                setNotificationsEnabled(v);
              }}
              trackColor={{ true: accentColor, false: colors.textMuted }}
            />
          }
        />
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <SettingRow
          icon="alert-triangle"
          iconColor={colors.warning}
          label="Warning threshold"
          subtitle="Warn when you reach this % of your limit"
          right={null}
        />
        <View style={styles.chipRow}>
          {thresholds.map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    warningThresholdPercent === t ? colors.warning : (isDark ? "#1E293B" : "#F1F5F9"),
                },
              ]}
              onPress={() => {
                doHaptic();
                setWarningThresholdPercent(t);
              }}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: warningThresholdPercent === t ? "white" : colors.textSecondary },
                ]}
              >
                {t}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>

      <Section title="APPEARANCE">
        <SettingRow
          icon={isDark ? "moon" : "sun"}
          iconColor="#F59E0B"
          label="Theme"
          subtitle={themeMode === "system" ? "Follows device setting" : themeMode === "dark" ? "Always dark" : "Always light"}
          right={null}
        />
        <View style={styles.chipRow}>
          {(["system", "light", "dark"] as const).map((mode) => {
            const active = themeMode === mode;
            const label = mode === "system" ? "System" : mode === "light" ? "Light" : "Dark";
            return (
              <TouchableOpacity
                key={mode}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? "#F59E0B" : (isDark ? "#1E293B" : "#F1F5F9"),
                  },
                ]}
                onPress={() => {
                  doHaptic();
                  setThemeMode(mode);
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? "white" : colors.textSecondary },
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </Section>

      <Section title="PREFERENCES">
        <SettingRow
          icon="smartphone"
          iconColor={colors.teal}
          label="Haptic feedback"
          subtitle="Vibration on button presses"
          right={
            <Switch
              value={hapticEnabled}
              onValueChange={(v) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setHapticEnabled(v);
              }}
              trackColor={{ true: colors.teal, false: colors.textMuted }}
            />
          }
        />
      </Section>

      <View style={[styles.tipCard, { backgroundColor: accentColor + "0C" }]}>
        <View style={[styles.tipIcon, { backgroundColor: accentColor + "18" }]}>
          <Feather name="zap" size={14} color={accentColor} />
        </View>
        <Text style={[styles.tipText, { color: colors.textSecondary }]}>
          {tipOfDay}
        </Text>
      </View>

      <Section title="ABOUT">
        <SettingRow
          icon="info"
          iconColor={colors.teal}
          label="How tracking works"
          subtitle="Manual sessions + estimated usage"
        />
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <SettingRow
          icon="shield"
          iconColor={accentColor}
          label="FocusGuard"
          subtitle="Version 1.0.0"
        />
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <SettingRow
          icon="lock"
          iconColor={colors.textSecondary}
          label="App locking"
          subtitle="Soft limits with reminder overlays"
        />
      </Section>

      <View style={[styles.infoBox, { backgroundColor: accentColor + "0C" }]}>
        <View style={[styles.infoIcon, { backgroundColor: accentColor + "18" }]}>
          <Feather name="info" size={14} color={accentColor} />
        </View>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          FocusGuard uses in-app tracking. For full system-level app blocking, enable Screen Time on iOS or Digital Wellbeing on Android.
        </Text>
      </View>

      <Section title="DATA">
        <SettingRow
          icon="refresh-cw"
          iconColor={colors.warning}
          label="Reset today's usage"
          subtitle="Clear usage data for today only"
          onPress={handleResetToday}
        />
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <SettingRow
          icon="trash-2"
          iconColor={colors.danger}
          label="Reset all data"
          subtitle="Restore to sample data"
          onPress={handleResetAll}
          danger
        />
      </Section>

      <PaywallModal visible={showPaywall} onClose={() => setShowPaywall(false)} />
      <AchievementsModal visible={showAchievements} onClose={() => setShowAchievements(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    marginBottom: 24,
  },
  scoreCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  scoreTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  scoreTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  scoreValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 42,
    letterSpacing: -1,
  },
  scoreMax: {
    fontFamily: "Inter_500Medium",
    fontSize: 18,
    marginLeft: 2,
  },
  scoreLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    marginTop: 4,
  },
  scoreRight: {
    alignItems: "center",
    gap: 4,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  streakFire: {
    fontSize: 20,
  },
  streakNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  streakLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
  scoreBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 12,
  },
  scoreBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  scoreDetails: {
    flexDirection: "row",
    justifyContent: "center",
  },
  scoreDetailText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  challengeCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  challengeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  challengeLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1,
  },
  premiumPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premiumPillText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  challengeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  challengeEmoji: {
    fontSize: 32,
  },
  challengeTextWrap: {
    flex: 1,
    gap: 6,
  },
  challengeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    lineHeight: 21,
  },
  difficultyBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  difficultyText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  challengeLockedContent: {
    paddingVertical: 8,
  },
  challengeLockedText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    fontStyle: "italic",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  sectionCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  settingSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 3,
  },
  lockBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  separator: {
    height: 1,
    marginLeft: 66,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexWrap: "wrap",
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
  },
  chipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  colorRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexWrap: "wrap",
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  colorDotActive: {
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.5)",
  },
  customInputWrap: {
    marginTop: 10,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignSelf: "flex-start",
  },
  customInput: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    textAlign: "center",
    padding: 0,
    margin: 0,
    minWidth: 60,
  },
  tipCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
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
    fontStyle: "italic",
  },
  infoBox: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },
});
