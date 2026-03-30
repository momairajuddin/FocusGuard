import React, { useEffect, useState } from "react";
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
import { useAppContext } from "@/context/AppContext";

interface SessionTimerProps {
  appId: string;
  appName: string;
  color: string;
}

export function SessionTimer({ appId, appName, color }: SessionTimerProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const { activeSession, startSession, stopSession } = useAppContext();

  const isActive = activeSession?.appId === appId;
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setElapsed(0);
      return;
    }
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - (activeSession?.startTime ?? 0)) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isActive, activeSession?.startTime]);

  const formatElapsed = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleToggle = () => {
    if (isActive) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      stopSession();
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      startSession(appId);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.inputBackground, borderRadius: 12 }]}>
      <View style={styles.info}>
        {isActive && (
          <View style={[styles.activeDot, { backgroundColor: colors.danger }]} />
        )}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {isActive ? `Tracking ${appName}` : "Track a session"}
        </Text>
        {isActive && (
          <Text style={[styles.elapsed, { color: colors.text }]}>
            {formatElapsed(elapsed)}
          </Text>
        )}
      </View>
      <TouchableOpacity
        style={[styles.btn, { backgroundColor: isActive ? colors.danger : color }]}
        onPress={handleToggle}
      >
        <Feather name={isActive ? "square" : "play"} size={16} color="white" />
        <Text style={styles.btnText}>{isActive ? "Stop" : "Start"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  elapsed: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  btnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "white",
  },
});
