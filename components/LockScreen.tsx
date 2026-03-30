import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";
import { AppEntry } from "@/context/AppContext";

interface LockScreenProps {
  app: AppEntry;
  visible: boolean;
  onDismiss: () => void;
}

export function LockScreen({ app, visible, onDismiss }: LockScreenProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();

  const handleDismiss = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      statusBarTranslucent
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: isDark ? "#0D1117" : "#0A84FF",
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
          },
        ]}
      >
        <View style={styles.content}>
          <View style={styles.lockIconWrapper}>
            <Feather name="lock" size={56} color="white" />
          </View>

          <Text style={styles.title}>Time's Up</Text>
          <Text style={styles.appName}>{app.name}</Text>
          <Text style={styles.message}>
            You've reached your daily limit of{" "}
            <Text style={styles.bold}>{app.dailyLimitMinutes} minutes</Text>.{"\n"}
            Your limit is final for today — come back tomorrow.
          </Text>

          <View style={styles.tipBox}>
            <Feather name="zap" size={16} color="white" style={styles.tipIcon} />
            <Text style={styles.tipText}>
              You've already made great progress on your screen time goal today.
              Use this time to do something offline instead.
            </Text>
          </View>

          <View style={[styles.finalNotice, { backgroundColor: "rgba(255,255,255,0.12)" }]}>
            <Feather name="shield" size={15} color="rgba(255,255,255,0.7)" />
            <Text style={styles.finalNoticeText}>
              Limits cannot be extended once reached
            </Text>
          </View>

          <TouchableOpacity style={styles.dismissBtn} onPress={handleDismiss}>
            <Text style={styles.dismissText}>I'll take a break</Text>
          </TouchableOpacity>
        </View>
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
  content: {
    alignItems: "center",
    paddingHorizontal: 32,
    maxWidth: 380,
    width: "100%",
  },
  lockIconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    color: "white",
    marginBottom: 4,
  },
  appName: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 20,
  },
  message: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  bold: {
    fontFamily: "Inter_600SemiBold",
    color: "white",
  },
  tipBox: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 16,
  },
  tipIcon: {
    marginTop: 1,
  },
  tipText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    flex: 1,
    lineHeight: 19,
  },
  finalNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 28,
  },
  finalNoticeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
  },
  dismissBtn: {
    backgroundColor: "white",
    borderRadius: 28,
    paddingHorizontal: 36,
    paddingVertical: 14,
  },
  dismissText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#0A84FF",
  },
});
