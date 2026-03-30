import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";

interface UsageRingProps {
  used: number;
  limit: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  showMinutes?: boolean;
}

export function UsageRing({
  used,
  limit,
  size = 80,
  strokeWidth = 8,
  label,
  showMinutes = true,
}: UsageRingProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = limit > 0 ? Math.min(used / limit, 1) : 0;
  const strokeDashoffset = circumference * (1 - pct);

  const ringColor =
    pct >= 1
      ? colors.danger
      : pct >= 0.8
        ? colors.warning
        : colors.tint;

  const formatTime = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.separator}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        {showMinutes && (
          <Text style={[styles.time, { color: colors.text, fontSize: size < 70 ? 11 : 14 }]}>
            {formatTime(used)}
          </Text>
        )}
        {label && (
          <Text style={[styles.label, { color: colors.textSecondary, fontSize: size < 70 ? 9 : 10 }]}>
            {label}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  svg: {
    position: "absolute",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  time: {
    fontFamily: "Inter_600SemiBold",
  },
  label: {
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
});
