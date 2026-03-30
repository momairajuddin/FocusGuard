import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";

interface BarChartProps {
  data: { label: string; value: number }[];
  maxValue?: number;
  color?: string;
  height?: number;
}

export function BarChart({ data, maxValue, color, height = 120 }: BarChartProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);
  const barColor = color ?? colors.tint;

  const formatVal = (v: number) => {
    if (v < 60) return `${v}m`;
    return `${Math.round(v / 60)}h`;
  };

  return (
    <View style={styles.container}>
      <View style={[styles.chartArea, { height }]}>
        {data.map((item, i) => {
          const pct = max > 0 ? item.value / max : 0;
          const barH = Math.max(pct * (height - 24), item.value > 0 ? 4 : 2);
          const isLast = i === data.length - 1;
          return (
            <View key={i} style={styles.barCol}>
              {item.value > 0 && (
                <Text style={[styles.valueLabel, { color: colors.textMuted }]}>
                  {formatVal(item.value)}
                </Text>
              )}
              <View style={[styles.barTrack, { height: height - 20, backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barH,
                      backgroundColor: barColor,
                      opacity: isLast ? 1 : 0.55,
                      borderRadius: 5,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.labels}>
        {data.map((item, i) => (
          <Text
            key={i}
            style={[
              styles.label,
              {
                color: i === data.length - 1 ? colors.text : colors.textMuted,
                fontFamily: i === data.length - 1 ? "Inter_600SemiBold" : "Inter_400Regular",
              },
            ]}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  chartArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingBottom: 4,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  valueLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    marginBottom: 3,
  },
  barTrack: {
    width: "100%",
    borderRadius: 6,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
    borderRadius: 6,
  },
  labels: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  label: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
  },
});
