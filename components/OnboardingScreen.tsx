import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";

const ONBOARDING_KEY = "focusguard:onboarding_complete";

export function OnboardingScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY).then((val) => {
      if (!val) setVisible(true);
    });
  }, []);

  const handleAllow = () => {
    AsyncStorage.setItem(ONBOARDING_KEY, "allowed");
    setVisible(false);
  };

  const handleDeny = () => {
    AsyncStorage.setItem(ONBOARDING_KEY, "denied");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent>
      <View style={styles.overlay}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              marginTop: insets.top + (Platform.OS === "web" ? 67 : 40),
            },
          ]}
        >
          <View style={styles.iconWrap}>
            <View style={[styles.iconCircle, { backgroundColor: colors.tint + "18" }]}>
              <Feather name="shield" size={36} color={colors.tint} />
            </View>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            FocusGuard Needs Access
          </Text>

          <Text style={[styles.desc, { color: colors.textSecondary }]}>
            To track your screen time and enforce daily limits, FocusGuard needs
            permission to manage app usage on your device.
          </Text>

          <View style={styles.permissionsList}>
            {[
              { icon: "clock" as const, text: "Track daily app usage time" },
              { icon: "lock" as const, text: "Enforce daily time limits" },
              { icon: "moon" as const, text: "Lock apps during quiet hours (10 PM – wake-up)" },
              { icon: "bell" as const, text: "Show prayer time reminders" },
              { icon: "map-pin" as const, text: "Use location for accurate prayer times" },
            ].map((item, i) => (
              <View key={i} style={styles.permRow}>
                <View style={[styles.permIcon, { backgroundColor: colors.tint + "12" }]}>
                  <Feather name={item.icon} size={14} color={colors.tint} />
                </View>
                <Text style={[styles.permText, { color: colors.text }]}>{item.text}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.privacy, { color: colors.textMuted }]}>
            Your data stays on your device. Nothing is uploaded or shared.
          </Text>

          <TouchableOpacity
            style={[styles.allowBtn, { backgroundColor: colors.tint }]}
            onPress={handleAllow}
          >
            <Feather name="check" size={18} color="white" />
            <Text style={styles.allowBtnText}>Allow Access</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.denyBtn} onPress={handleDeny}>
            <Text style={[styles.denyBtnText, { color: colors.textSecondary }]}>
              Deny
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 28,
    width: "100%",
    maxWidth: 380,
    alignItems: "center",
  },
  iconWrap: {
    marginBottom: 18,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    textAlign: "center",
    marginBottom: 10,
  },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },
  permissionsList: {
    width: "100%",
    gap: 12,
    marginBottom: 20,
  },
  permRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  permIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  permText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    flex: 1,
  },
  privacy: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 17,
  },
  allowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 28,
    paddingHorizontal: 32,
    paddingVertical: 14,
    width: "100%",
    marginBottom: 12,
  },
  allowBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "white",
  },
  denyBtn: {
    paddingVertical: 8,
  },
  denyBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
});
