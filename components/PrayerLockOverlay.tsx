import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Platform,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePrayerContext } from "@/context/PrayerContext";

const PRAYER_BG: Record<string, { bg: string; accent: string }> = {
  fajr: { bg: "#1A1035", accent: "#7C3AED" },
  dhuhr: { bg: "#0A2647", accent: "#0A84FF" },
  asr: { bg: "#0D2137", accent: "#30D5C8" },
  maghrib: { bg: "#2D1B00", accent: "#F59E0B" },
  isha: { bg: "#0D1117", accent: "#6366F1" },
  default: { bg: "#0D1B2A", accent: "#0A84FF" },
};

export function PrayerLockOverlay() {
  const { currentPrayer, isPrayerTime, completePrayer, dismissPrayerAlert } =
    usePrayerContext();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const theme = PRAYER_BG[currentPrayer?.key ?? "default"] ?? PRAYER_BG.default;

  useEffect(() => {
    if (isPrayerTime) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    }
  }, [isPrayerTime]);

  if (!currentPrayer) return null;

  const handleComplete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completePrayer(currentPrayer.key);
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dismissPrayerAlert();
  };

  return (
    <Modal
      visible={isPrayerTime}
      animationType="fade"
      transparent={false}
      statusBarTranslucent
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.bg,
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20),
          },
        ]}
      >
        {/* Stars background */}
        <View style={styles.starsRow}>
          {Array.from({ length: 12 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.star,
                {
                  width: i % 3 === 0 ? 3 : 2,
                  height: i % 3 === 0 ? 3 : 2,
                  opacity: 0.4 + (i % 4) * 0.15,
                  left: `${(i * 8 + 4) % 100}%` as any,
                  top: `${(i * 13 + 5) % 35}%` as any,
                },
              ]}
            />
          ))}
        </View>

        <Animated.View
          style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}
        >
          {/* Mosque icon */}
          <View style={[styles.iconRing, { borderColor: theme.accent + "40" }]}>
            <View style={[styles.iconInner, { backgroundColor: theme.accent + "20" }]}>
              <Text style={styles.mosqueEmoji}>🕌</Text>
            </View>
          </View>

          <Text style={styles.prayerTime}>Prayer Time</Text>
          <Text style={[styles.prayerName, { color: theme.accent }]}>
            {currentPrayer.name}
          </Text>
          <Text style={styles.arabicName}>{currentPrayer.arabic}</Text>

          <View style={[styles.divider, { backgroundColor: theme.accent + "30" }]} />

          <Text style={styles.message}>
            It's time for <Text style={[styles.bold, { color: theme.accent }]}>{currentPrayer.name}</Text> prayer.{"\n"}
            Your entertainment apps are paused.{"\n"}
            Take a moment to connect with Allah.
          </Text>

          <View style={[styles.tipCard, { backgroundColor: theme.accent + "15", borderColor: theme.accent + "30" }]}>
            <Text style={[styles.tipText, { color: "rgba(255,255,255,0.85)" }]}>
              ﴾ وَأَقِمِ الصَّلَاةَ لِذِكْرِي ﴿{"\n"}
              <Text style={[styles.tipSub, { color: "rgba(255,255,255,0.55)" }]}>
                "And establish prayer for My remembrance." — Quran 20:14
              </Text>
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.completeBtn, { backgroundColor: theme.accent }]}
            onPress={handleComplete}
            activeOpacity={0.85}
          >
            <Feather name="check" size={20} color="white" />
            <Text style={styles.completeBtnText}>I've Prayed — Alhamdulillah</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
            <Text style={styles.skipText}>Remind me later</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  starsRow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
  iconRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  iconInner: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: "center",
    justifyContent: "center",
  },
  mosqueEmoji: {
    fontSize: 42,
  },
  prayerTime: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  prayerName: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    marginBottom: 4,
  },
  arabicName: {
    fontFamily: "Inter_400Regular",
    fontSize: 22,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 20,
  },
  divider: {
    height: 1,
    width: "60%",
    marginBottom: 20,
  },
  message: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 20,
  },
  bold: {
    fontFamily: "Inter_600SemiBold",
  },
  tipCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 28,
    width: "100%",
  },
  tipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
  },
  tipSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  completeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 30,
    width: "100%",
    justifyContent: "center",
    marginBottom: 14,
  },
  completeBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "white",
  },
  skipBtn: {
    paddingVertical: 10,
  },
  skipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.45)",
  },
});
